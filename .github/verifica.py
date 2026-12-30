"""Verifică site-ul înainte și după publicare: linkuri și imagini interne, sitemap, fluxuri, date structurate, titluri și descrieri.
    python3 .github/verifica.py            # erori → cod 1
    python3 .github/verifica.py --anunta   # trimite la IndexNow (Bing, Yandex) paginile cu lastmod de azi
"""
import datetime, html.parser, json, pathlib, re, sys, urllib.parse, urllib.request, xml.dom.minidom
S, B = pathlib.Path(__file__).resolve().parents[1], 'https://automatizari1c.github.io'
class P(html.parser.HTMLParser):
    def __init__(s): super().__init__(); s.l, s.id, s.t, s.d, s.h1, s.ld, s.in_t, s.in_ld, s.alt, s.a, s.gol = [], set(), '', '', 0, [], 0, 0, [], None, []
    def handle_starttag(s, t, a):
        a = dict(a); s.id.add(a.get('id'))
        for k in ('href', 'src', 'poster'):
            if a.get(k): s.l.append(a[k])
        for x in (a.get('srcset') or '').split(','):
            if x.strip(): s.l.append(x.split()[0])
        if t == 'img' and 'alt' not in a: s.alt.append(a.get('src'))
        if t == 'meta' and a.get('name') == 'description': s.d = a.get('content', '')
        if t == 'meta' and a.get('property') == 'og:image': s.l.append(a['content'])
        if t in ('a', 'button') and a.get('aria-hidden') != 'true': s.a = [t, a.get('href') or a.get('id'), a.get('aria-label') or '']
        if t == 'img' and s.a: s.a[2] += a.get('alt') or ''
        s.h1 += t == 'h1'; s.in_t = t == 'title' and not s.t; s.in_ld = t == 'script' and a.get('type') == 'application/ld+json'
    def handle_endtag(s, t):
        s.in_t = s.in_ld = 0
        if s.a and t == s.a[0]:
            if not s.a[2].strip(): s.gol.append(s.a[1])
            s.a = None
    def handle_data(s, d):
        if s.a: s.a[2] += d
        if s.in_t: s.t += d
        if s.in_ld: s.ld.append(d)
def cale(u):
    p = S/urllib.parse.unquote(u.split('?')[0]).lstrip('/'); return p/'index.html' if u.split('?')[0].endswith('/') else p
def verifica():
    rau, pag = [], {}
    for f in sorted(S.rglob('*.html')):
        if f.name.startswith('google') or '.git' in f.parts: continue
        p = P(); p.feed(f.read_text('utf-8')); pag[f] = p
    titluri = {}
    for f, p in pag.items():
        n = f.relative_to(S).as_posix(); e = lambda m: rau.append(f'{n}: {m}')
        for u in p.l:
            u = u.replace(B, '') or '/'
            if not u.startswith('/') or u.startswith('//'):
                if u.startswith('#') and u not in ('#', '#top') and u[1:] not in p.id: e('ancoră inexistentă ' + u)
                continue
            c, _, a = u.partition('#'); d = cale(c)
            if not d.is_file(): e('link rupt ' + u)
            elif a and d in pag and a not in pag[d].id: e('ancoră inexistentă ' + u)
        for x in p.ld:
            try: json.loads(x)
            except ValueError: e('date structurate stricate')
        if p.h1 != 1: e(f'{p.h1} titluri h1')
        if not p.t or not p.d: e('lipsește titlul sau descrierea')
        if p.alt: e('imagine fără alt: ' + str(p.alt[0]))
        if p.gol: e('link sau buton fără nume: ' + str(p.gol[0]))
        if p.t in titluri: e('același titlu ca ' + titluri[p.t])
        titluri[p.t] = n
    m = (S/'sitemap.xml').read_text('utf-8'); xml.dom.minidom.parseString(m)
    for u in re.findall(r'<loc>([^<]+)</loc>', m):
        if not cale(u.replace(B, '')).is_file(): rau.append('sitemap: ' + u)
    for f in S.rglob('feed.xml'): xml.dom.minidom.parse(str(f))
    return rau, len(pag)
def anunta():
    cheie = next(f.stem for f in S.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}', f.stem)); azi = datetime.date.today().isoformat()
    u = re.findall(rf'<loc>([^<]+)</loc><lastmod>{azi}<', (S/'sitemap.xml').read_text('utf-8'))
    if not u: print('Nicio pagină schimbată azi.'); return
    r = urllib.request.Request('https://api.indexnow.org/indexnow', json.dumps({'host': B[8:], 'key': cheie, 'keyLocation': f'{B}/{cheie}.txt', 'urlList': u}).encode(), {'Content-Type': 'application/json; charset=utf-8'})
    with urllib.request.urlopen(r, timeout=30) as x: print('IndexNow', x.status, len(u), 'pagini')
if __name__ == '__main__':
    if '--anunta' in sys.argv: anunta()
    else:
        rau, n = verifica(); print('\n'.join('::error::' + r for r in rau) or f'{n} pagini, totul e în regulă'); sys.exit(bool(rau))

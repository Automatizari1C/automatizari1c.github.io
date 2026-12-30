(() => {
'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRu = () => root.classList.contains('ru');
const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ |,/g, ' ');

/* ---------- limba ---------- */
// fiecare limbă are pagina ei (/ și /ru/), ca Google să le indexeze separat
$$('.lng a').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.lang) } catch (e) {} a.hash = location.hash }));

/* ---------- antet, progres, meniu mobil ---------- */
const hd = $('#hd'), prog = $('#prog'), mbar = $('#mbar');
const onScroll = () => {
  const y = scrollY, h = document.body.scrollHeight - innerHeight;
  hd.classList.toggle('sc', y > 20);
  prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  mbar.classList.toggle('on', y > innerHeight * .8 && !laContact);
};
let laContact = false; // lângă formular bara de jos ar acoperi câmpurile
new IntersectionObserver(es => { laContact = es[0].isIntersecting || es[0].boundingClientRect.top < 0; onScroll() }).observe($('#contact'));
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const burger = $('#burger');
// cât meniul e deschis, restul paginii nu primește focus
const setMenu = o => { document.body.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); $$('main,footer,#mbar').forEach(x => x.inert = o) };
const closeMenu = () => setMenu(false);
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
matchMedia('(min-width: 1061px)').addEventListener('change', closeMenu);
$$('#mnu a').forEach(a => a.addEventListener('click', closeMenu));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { closeMenu(); burger.focus() } });

// secțiunea curentă în meniu
const navLinks = $$('.nav a');
const secIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['top', 'servicii', 'calcul', 'cum', 'preturi', 'intrebari', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) secIO.observe(el) });

/* ---------- banda: conținut dublat pentru buclă continuă, oprită când nu se vede ---------- */
const tape = $('#tape'); tape.innerHTML += tape.innerHTML;
new IntersectionObserver(es => $('.tape').classList.toggle('off', !es[0].isIntersecting)).observe($('.tape'));

/* ---------- carduri: lumina urmează cursorul ---------- */
$$('.card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

/* ---------- calculator ---------- */
const sal = $('#sal'), shr = $('#shr');
let shown = { y: 57600, m: 4800, h: 64 };
const tweenNum = (el, from, to) => {
  if (RM || !window.gsap) { el.textContent = fmt(to); return }
  const o = { v: from }; gsap.to(o, { v: to, duration: .5, ease: 'power2.out', overwrite: true, onUpdate: () => el.textContent = fmt(o.v) });
};
const calc = () => {
  const s = +sal.value, p = +shr.value / 100;
  [sal, shr].forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
  $('#salo').textContent = fmt(s); $('#shro').textContent = shr.value + '%'; shr.setAttribute('aria-valuetext', shr.value + '%');
  const n = { m: s * p, y: s * p * 12, h: 160 * p };
  tweenNum($('#ry'), shown.y, n.y); tweenNum($('#rm'), shown.m, n.m); tweenNum($('#rh'), shown.h, n.h);
  shown = n;
};
// cititorul de ecran află rezultatul o singură dată, după ce cursorul s-a oprit
let spune; const anunta = () => { clearTimeout(spune); spune = setTimeout(() => { $('#calcs').textContent = isRu() ? `${fmt(shown.y)} лей в год, ${fmt(shown.m)} лей в месяц, ${fmt(shown.h)} ч в месяц` : `${fmt(shown.y)} lei pe an, ${fmt(shown.m)} lei pe lună, ${fmt(shown.h)} ${shown.h % 100 < 20 ? '' : 'de '}ore pe lună` }, 700) };
[sal, shr].forEach(r => r.addEventListener('input', () => { calc(); anunta() }));

/* ---------- întrebări ---------- */
$$('.q button').forEach(b => b.addEventListener('click', () => {
  const a = b.nextElementSibling, open = b.getAttribute('aria-expanded') === 'true';
  b.setAttribute('aria-expanded', !open);
  if (open) { a.style.height = a.scrollHeight + 'px'; requestAnimationFrame(() => a.style.height = '0px') }
  else { a.style.height = a.scrollHeight + 'px'; a.addEventListener('transitionend', () => { if (b.getAttribute('aria-expanded') === 'true') a.style.height = 'auto' }, { once: true }) }
}));

/* ---------- formular ---------- */
const f = $('#ff'), fs = $('#fs');
const T = { send: ['Se trimite…', 'Отправляется…'], err: ['Nu s-a trimis. Scrieți-mi direct la automatizari1cmd@gmail.com.', 'Не отправилось. Напишите мне напрямую: automatizari1cmd@gmail.com.'] };
const t = k => T[k][isRu() ? 1 : 0];
const okEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const check = () => {
  const e = f.email, m = f.mesaj;
  e.parentElement.classList.toggle('bad', !okEmail(e.value));
  m.parentElement.classList.toggle('bad', m.value.trim().length < 3);
  [e, m].forEach(x => x.setAttribute('aria-invalid', x.parentElement.classList.contains('bad')));
  return okEmail(e.value) && m.value.trim().length >= 3;
};
[f.email, f.mesaj].forEach(x => x.addEventListener('input', () => { if (x.parentElement.classList.contains('bad')) check() }));
f.addEventListener('submit', async e => {
  e.preventDefault(); fs.className = 'fs'; fs.textContent = '';
  if (!check()) { (f.querySelector('.bad input,.bad textarea') || f.email).focus(); return }
  if (f._honey.value) return;
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true; f.classList.add('busy'); fs.textContent = t('send');
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: '354663d2-324e-46b1-b1c2-480ac1022d91', subject: 'Mesaj nou de pe site — Automatizări 1C', from_name: 'Site Automatizări 1C', name: f.nume.value.trim() || '(fără nume)', email: f.email.value.trim(), message: f.mesaj.value.trim(), limba: isRu() ? 'ru' : 'ro' }) });
    const j = await r.json().catch(() => ({}));
    if (!(r.ok && j.success)) throw 0;
    f.reset(); fs.textContent = ''; f.classList.add('ok'); $('.done', f).inert = false; $('#again').focus();
  } catch (_) { fs.className = 'fs err'; fs.textContent = t('err') }
  clearTimeout(to); btn.disabled = false; f.classList.remove('busy');
});
$('#again').addEventListener('click', () => { f.classList.remove('ok'); $('.done', f).inert = true; f.nume.focus() });

/* ---------- scena din hero: hârtia → 1C → ștampila ---------- */
const D = [['01.12', 'Lumina Prim SRL', '18 400,00'], ['01.12', 'Agro-Nord SA', '-6 250,50'], ['02.12', 'Comision bancar', '-35,00'], ['03.12', 'Vinaria Codru SRL', '42 000,00'],
  ['04.12', 'Energocom', '-3 118,20'], ['05.12', 'Tipografia Nouă', '-1 980,00'], ['05.12', 'Client Retail SRL', '9 760,00'], ['08.12', 'Salarii decembrie', '-48 300,00'],
  ['09.12', 'Transfer cont propriu', '-20 000,00'], ['10.12', 'Moldtelecom', '-412,00'], ['11.12', 'Lactis SRL', '15 230,00'], ['12.12', 'Comision bancar', '-35,00']];
const feed = $('#feed');
feed.innerHTML = `<div class="ph"><span>EXTRAS / ВЫПИСКА</span><span>12.2026</span></div>` + D.concat(D).map(d => `<div class="pl"><span>${d[0]}</span><span>${d[1]}</span><span class="${d[2][0] === '-' ? 'm' : ''}">${d[2]}</span></div>`).join('');
const rows = $('#rows'), empty = $('#empty'), cnt = $('#cnt'), ibtn = $('#ibtn'), stamp = $('#stamp');
const scene = $('#scene'), file = $('#file'), cur = $('#cur'), drop = $('#drop'), win = $('#win');
const build = d => { const r = document.createElement('div'); r.className = 'row'; r.innerHTML = `<span>${d[0]}</span><span>${d[1]}</span><span class="${d[2][0] === '-' ? 'm' : ''}">${d[2]}</span>`; return r };
const reset = () => { $$('.row', rows).forEach(r => r.remove()); empty.style.opacity = 1; cnt.textContent = '0'; stamp.classList.remove('on'); win.classList.remove('hot'); drop.classList.remove('on') };
const finalState = () => { reset(); empty.style.opacity = 0; D.slice(0, 9).forEach(d => rows.appendChild(build(d))); cnt.textContent = '214'; stamp.classList.add('on') };
// poziția centrului unui element, relativ la scenă
const at = (el, dx = 0, dy = 0) => { const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2 + dx, y: r.top - s.top + r.height / 2 + dy } };
let tl = null, visible = false, oprit = false;
const demo = () => {
  if (tl) tl.kill();
  reset();
  if (RM || !window.gsap) { finalState(); return }
  const sw = scene.clientWidth, fw = file.offsetWidth, fh = file.offsetHeight;
  const fStart = { x: sw - fw - 4, y: -8 };                      // fișierul apare sus, în dreapta
  const fGrab = { x: fStart.x + fw * .35, y: fStart.y + fh * .6 }; // punctul unde îl „apucă” cursorul
  const dropPt = at(rows, 0, 10), btn = at(ibtn, 6, 4);
  const cnt0 = { v: 0 };
  tl = gsap.timeline({ onComplete: () => { if (visible) demo() } });
  tl.set(file, { x: fStart.x, y: fStart.y - 24, opacity: 0, scale: 1, rotate: 4 })
    .set(cur, { x: sw + 30, y: fStart.y + 160, opacity: 1, scale: 1 })
    // 1. apare fișierul exportat din bancă
    .to(file, { y: fStart.y, opacity: 1, rotate: -3, duration: .6, ease: 'back.out(1.6)' }, .3)
    // 2. cursorul vine și îl apucă
    .to(cur, { x: fGrab.x, y: fGrab.y, duration: .8, ease: 'power3.inOut' }, .6)
    .to(cur, { scale: .82, duration: .12 }, '>')
    .to(file, { scale: 1.06, rotate: 0, duration: .15 }, '<')
    // 3. îl trage în fereastra 1C
    .to(file, { x: dropPt.x - fw * .35, y: dropPt.y - fh * .6, duration: 1.3, ease: 'power2.inOut' }, '>.05')
    .to(cur, { x: dropPt.x, y: dropPt.y, duration: 1.3, ease: 'power2.inOut' }, '<')
    .call(() => { win.classList.add('hot'); drop.classList.add('on') }, null, '<.75')
    // 4. îl lasă: fișierul intră în listă
    .to(cur, { scale: 1, duration: .12 }, '>.45')
    .to(file, { scale: .35, opacity: 0, duration: .35, ease: 'power2.in' }, '<')
    .call(() => { win.classList.remove('hot'); drop.classList.remove('on') }, null, '>-.05')
    // 5. apasă „Import extras”
    .to(cur, { x: btn.x, y: btn.y, duration: .7, ease: 'power3.inOut' }, '>.1')
    .to(cur, { scale: .82, duration: .1 }, '>')
    .call(() => { ibtn.classList.add('pr'); empty.style.opacity = 0 }, null, '<')
    .to(cur, { scale: 1, duration: .12 }, '>.05')
    .call(() => { ibtn.classList.remove('pr'); empty.style.opacity = 0 }, null, '<')
    // 6. rândurile se completează, contorul urcă
    .to(cnt0, { v: 214, duration: 2.3, ease: 'power1.inOut', onUpdate: () => cnt.textContent = Math.round(cnt0.v) }, '>')
    .to(cur, { x: '+=40', y: '+=70', opacity: 0, duration: .6, ease: 'power2.in' }, '<.2');
  const tRows = tl.duration() - 2.3;
  D.slice(0, 9).forEach((d, i) => tl.call(() => { const r = build(d); r.classList.add('nw'); rows.prepend(r) }, null, tRows + i * .25));
  // 7. ștampila, apoi pauză și se reia
  tl.call(() => stamp.classList.add('on'), null, tRows + 2.5).to({}, { duration: 3.2 });
  if (!visible || oprit) tl.pause();
};
new IntersectionObserver(es => {
  visible = es[0].isIntersecting;
  if (!tl) { if (visible) demo() } else visible && !oprit ? tl.resume() : tl.pause();
}, { threshold: .25 }).observe(scene);
// mișcarea care ține mai mult de 5 secunde trebuie să poată fi oprită
const stop = $('#stop');
if (!RM) {
  stop.hidden = false;
  stop.addEventListener('click', () => {
    oprit = !oprit; stop.textContent = oprit ? stop.dataset.porneste : stop.dataset.stop; $('.tape').classList.toggle('stop', oprit);
    if (tl) oprit ? tl.pause() : tl.resume();
  });
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (tl) demo() }, 300) });

/* ---------- GSAP: intrare, scroll ---------- */
const boot = () => {
  calc();
  if (!window.gsap || !window.ScrollTrigger) { $$('.rv').forEach(el => { el.style.opacity = 1; el.style.transform = 'none' }); return }
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)', desk: '(min-width: 981px)' }, ctx => {
    const { motion, desk } = ctx.conditions;
    if (!motion) { gsap.set('.rv', { opacity: 1, y: 0 }); gsap.set('#sline', { scaleY: 1 }); $$('.step').forEach(s => s.classList.add('on')); return }

    // momentul de deschidere
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero h1 .ln>span', { yPercent: 110, duration: 1.1, stagger: .09 })
      .from('.hx', { y: 24, opacity: 0, duration: .9, stagger: .08 }, '-=.75')
      .from('#paper', { y: 120, rotate: -14, opacity: 0, duration: 1.3 }, .15)
      .from('#win', { y: 80, opacity: 0, scale: .94, duration: 1.2 }, .35);

    if (desk) {
      // paralaxa merge prin variabile CSS (translate/rotate), separat de transform-ul animației de intrare,
      // ca la revenirea sus elementele să ajungă exact în poziția lor
      gsap.to('#paper', { '--py': '-60px', '--pr': '4deg', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });
      gsap.to('#win', { '--py': '24px', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });
    }
    // banda se înclină cu viteza de scroll
    gsap.to('.tape', { rotate: -3, ease: 'none', scrollTrigger: { trigger: '.tape', start: 'top bottom', end: 'bottom top', scrub: true } });

    // intrări la scroll, în grup
    ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .09, overwrite: true }) });

    // linia procesului se desenează odată cu scroll-ul
    gsap.to('#sline', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top 70%', end: 'bottom 60%', scrub: .5 } });
    $$('.step').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 65%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on') }));

    // titlurile secțiunilor alunecă ușor
    if (desk) $$('.sec h2').forEach(h => gsap.from(h, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 40%', scrub: true } }));
  });
  addEventListener('load', () => ScrollTrigger.refresh());
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

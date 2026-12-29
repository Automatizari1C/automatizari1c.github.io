// calculatorul de salariu net 2026 / 2027. Aceleași cifre ca în site/pagini.py (AN); testul din site/test_salariu.py le compară.
(root => {
'use strict';
const AN = { 2026: { p: 2475, m: 2885, i: 825 }, 2027: { p: 3335, m: 3890, i: 920 } }; // scutiri pe lună: personală, majorată, persoană întreținută
const b = x => Math.round((x + Number.EPSILON) * 100) / 100;
const calc = (an, brut, tip, pers) => {
  const med = b(brut * .09), scut = (AN[an][tip] || 0) + pers * AN[an].i, baza = b(Math.max(0, brut - med - scut)), imp = b(baza * .12), cas = b(brut * .24);
  return { brut: b(brut), med, scut, baza, imp, net: b(brut - med - imp), cas, cost: b(brut + cas) };
};
const dinNet = (an, net, tip, pers) => {
  const s = (AN[an][tip] || 0) + pers * AN[an].i;
  return calc(an, b(net <= s ? net / .91 : (net - .12 * s) / (.91 * .88)), tip, pers);
};
if (typeof module !== 'undefined') { module.exports = { calc, dinNet, AN }; return; }
const f = root.document.getElementById('salf'); if (!f) return;
const nr = new Intl.NumberFormat('ro-MD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), $ = id => root.document.getElementById(id);
const scrie = x => nr.format(x).replace(/[.\s\u202f]/g, '\u00a0');
const arata = () => {
  const v = parseFloat(f.suma.value.replace(/\s/g, '').replace(',', '.')), bun = v > 0 && v < 1e7, pers = Math.min(20, Math.max(0, parseInt(f.pers.value, 10) || 0));
  f.suma.setAttribute('aria-invalid', String(!bun)); $('sale').hidden = bun; if (!bun) return;
  const fel = f.fel.value === 'net' ? dinNet : calc, a = fel(2026, v, f.tip.value, pers), z = fel(2027, v, f.tip.value, pers);
  for (const k in a) { $('a-' + k).textContent = scrie(a[k]); $('z-' + k).textContent = scrie(z[k]); const d = b(z[k] - a[k]); $('d-' + k).textContent = d ? (d > 0 ? '+' : '\u2212') + scrie(Math.abs(d)) : '0'; }
  $('sal-plafon').hidden = !(f.tip.value !== 'n' && Math.max(a.brut, z.brut) * 12 >= 360000);
  $('sal-minim').hidden = z.brut >= 7000;
};
f.addEventListener('input', arata); f.addEventListener('submit', e => e.preventDefault()); arata();
})(typeof window === 'undefined' ? globalThis : window);

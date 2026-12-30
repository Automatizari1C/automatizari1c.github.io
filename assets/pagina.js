// paginile de servicii: antetul și meniul mobil
(() => {
'use strict';
const hd = document.getElementById('hd'), burger = document.getElementById('burger'), prog = document.getElementById('prog');
const scroll = () => { hd.classList.toggle('sc', scrollY > 20); const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})` };
addEventListener('scroll', scroll, { passive: true }); scroll();
// cât meniul e deschis, restul paginii nu primește focus
const meniu = o => { document.body.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); document.querySelectorAll('main,footer').forEach(x => x.inert = o) };
const inchide = () => meniu(false);
burger.addEventListener('click', () => meniu(!document.body.classList.contains('menu-open')));
matchMedia('(min-width: 1061px)').addEventListener('change', inchide);
document.querySelectorAll('#mnu a').forEach(a => a.addEventListener('click', inchide));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { inchide(); burger.focus() } });
document.querySelectorAll('.lng a').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.lang) } catch (e) {} }));
})();

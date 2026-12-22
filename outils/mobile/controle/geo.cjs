const { chromium } = require('playwright');
(async () => {
  const W = +(process.env.LARG || 390), th = process.env.TH || 'jour';
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: 844 } });
  await c.addInitScript(t => { localStorage.setItem('ascension-vu', '1'); sessionStorage.setItem('ascension-shoji', '1'); sessionStorage.setItem('ascension-portes', '1'); sessionStorage.setItem('ascension-theme', t); }, th);
  const p = await c.newPage(); await p.route(/script\.google\.com/, r => r.abort());
  await p.goto('http://127.0.0.1:8770/', { waitUntil: 'load' }); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const R = e => { if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top + scrollY), Math.round(q.width), Math.round(q.height)]; };
    const out = {};
    const car = document.querySelector('#bilan-accueil .bh-pan:not([hidden]) .bh-carte');
    out.carte = car && [...car.querySelectorAll(':scope > *, :scope > * > *')].map(e => e.tagName + '.' + (e.className || '') + ' ' + JSON.stringify(R(e))).slice(0, 30);
    out.bhn = R(document.querySelector('#bilan-accueil .bh-n'));
    out.bhnPar = document.querySelector('#bilan-accueil .bh-n')?.parentElement.className;
    out.rangs = [...document.querySelectorAll('#prestations a.card-p')].map(a => { const c = x => { const q = R(a.querySelector(x)); return q && q[1] + q[3] / 2; }; const A = R(a); return { card: A, vgx: c('.vgx'), t: (() => { const t = a.querySelector('.m2-t').getBoundingClientRect(), pp = a.querySelector(':scope > p').getBoundingClientRect(); return Math.round(((t.top + pp.bottom) / 2) + scrollY); })(), sc: c('.m2-sc'), vgxL: R(a.querySelector('.vgx')) }; });
    const ap = document.querySelector('#apropos'); out.ap = [...ap.querySelectorAll('.wrap > *, .col-txt > *')].map(e => e.tagName + '.' + e.className + ' ' + JSON.stringify(R(e)));
    out.apPseudo = ['::before', '::after'].map(k => getComputedStyle(ap, k).content);
    out.htxt = R(document.querySelector('.hero .h-txt'));
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();

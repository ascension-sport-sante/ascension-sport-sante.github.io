const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [320, 390, 430]) for (const th of ['jour', 'nuit']) {
    const c = await b.newContext({ viewport: { width: w, height: 844 } });
    await c.addInitScript((TH) => { localStorage.setItem('ascension-vu', '1'); sessionStorage.setItem('ascension-theme', TH); sessionStorage.setItem('ascension-shoji', '1'); sessionStorage.setItem('ascension-portes', '1'); }, th);
    const p = await c.newPage(); await p.route(/script\.google\.com/, r => r.abort()); await p.goto('http://127.0.0.1:8770/', { waitUntil: 'load' }); await p.waitForTimeout(400);
    console.log(w, th, await p.evaluate(() => { const e = document.querySelector('section.hero h1.eyebrow .to-t>b'), s = getComputedStyle(e), r = e.getBoundingClientRect(), h = document.querySelector('#p-accueil>section.hero').getBoundingClientRect();
      return [s.fontSize, s.letterSpacing, s.color, Math.round(r.width), Math.round(r.height), Math.round(r.left), Math.round(innerWidth - r.right), 'hero', Math.round(h.height), document.documentElement.classList.contains('clair')].join(' '); }));
    await c.close();
  }
  await b.close();
})();

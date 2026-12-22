const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +(process.env.LARG||390), height: 844 } });
  await c.addInitScript(() => { localStorage.setItem('ascension-vu', '1'); sessionStorage.setItem('ascension-shoji', '1'); sessionStorage.setItem('ascension-portes', '1'); });
  const p = await c.newPage(); await p.route(/script\.google\.com/, r => r.abort()); await p.goto('http://127.0.0.1:8770/', { waitUntil: 'load' }); await p.waitForTimeout(500);
  console.log(await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return s + ' ?'; const b = e.getBoundingClientRect(); return s + ' ' + [b.top, b.bottom, b.height].map(Math.round).join(','); };
    return ['header', '#p-accueil>section.hero', 'section.hero h1.eyebrow', 'section.hero p.slogan', 'section.hero .actions', 'section.hero a.h-creds-l', '#apropos'].map(r).join('\n'); }));
  await b.close();
})();

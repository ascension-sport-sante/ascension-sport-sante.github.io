// usage : node cap.cjs <largeur> <jour|nuit> <sortie.png> [aa]
const { chromium } = require('playwright');
(async () => {
  const [w, th, out, aa] = [parseInt(process.argv[2]), process.argv[3], process.argv[4], process.argv[5]];
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: +(process.env.DPR || 1) });
  await c.addInitScript(([t, aa]) => { localStorage.setItem('ascension-vu', '1'); sessionStorage.setItem('ascension-shoji', '1'); sessionStorage.setItem('ascension-portes', '1'); sessionStorage.setItem('ascension-theme', t); if (aa) { try { localStorage.setItem('ascension-aa', '1'); } catch (e) {} } }, [th, aa]);
  const p = await c.newPage();
  const err = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') err.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => err.push('pageerror: ' + e.message));
  p.on('requestfailed', r => { if (!/script\.google/.test(r.url())) err.push('reqfail: ' + r.url()); });
  p.on('response', r => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url()); });
  await p.route(/script\.google\.com/, r => r.abort());
  await p.goto('http://127.0.0.1:8770/', { waitUntil: 'load' });
  if (aa) await p.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(900);
  const info = await p.evaluate(() => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top + scrollY), Math.round(b.height), Math.round(b.left), Math.round(b.width)]; };
    return { cls: document.documentElement.className, W: getComputedStyle(document.querySelector('#p-accueil')).getPropertyValue('--W'), sw: document.documentElement.scrollWidth,
      hero: r('#p-accueil>section.hero'), appel: r('.h-appel'), parc: r('.h-parcours'), creds: r('.h-creds-l'), apropos: r('#apropos'), photo: r('#apropos figure.photo-res'), cadre: r('#apropos .m2-cadre'), cart: r('#apropos .m2-cart'),
      bilan: r('#bilan-accueil'), carte: r('#bilan-accueil .bh-pan:not([hidden]) .bh-carte'), prest: r('#prestations'), tete: r('#prestations .sec-head'), c1: r('#prestations a.card-p'), quiz: r('#prestations p.quiz-ouvre'), pied: r('footer.pied') };
  });
  console.log(JSON.stringify(info));
  await p.screenshot({ path: out, fullPage: true, animations: 'disabled' });
  if (err.length) console.log('ERREURS', JSON.stringify(err.slice(0, 12)));
  await b.close();
})();

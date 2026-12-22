// contrôle : débordements, cibles tactiles, chevauchements de texte, à plusieurs largeurs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const th of ['jour', 'nuit']) for (const [w, aa] of [[320, 0], [360, 0], [375, 0], [390, 0], [414, 0], [430, 0], [390, 1], [600, 0], [767, 0], [1280, 0]]) {
    const c = await b.newContext({ viewport: { width: w, height: 844 } });
    await c.addInitScript(([t]) => { localStorage.setItem('ascension-vu', '1'); sessionStorage.setItem('ascension-shoji', '1'); sessionStorage.setItem('ascension-portes', '1'); sessionStorage.setItem('ascension-theme', t); }, [th]);
    const p = await c.newPage(); const err = [];
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url()); });
    await p.route(/script\.google\.com/, r => r.abort());
    await p.goto('http://127.0.0.1:8770/', { waitUntil: 'load' });
    if (aa) await p.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(30); }
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const P = document.querySelector('#p-accueil'), W = innerWidth, out = { mob2: document.documentElement.classList.contains('mob2'), sw: document.documentElement.scrollWidth, petits: [], deb: [], ordre: [...P.children].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id || e.className.split(' ')[0]).join('>') };
      if (!out.mob2) return out;
      P.querySelectorAll('a,button').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && b.height && getComputedStyle(e).visibility !== 'hidden' && (b.height < 44 || b.width < 44) && !e.closest('[hidden]')) out.petits.push((e.textContent.trim().slice(0, 24) || e.className) + ' ' + Math.round(b.width) + '×' + Math.round(b.height)); });
      P.querySelectorAll('h1,h2,h3,p,li,a,button,span,b,small,em').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && (b.right > W + 0.5 || b.left < -0.5) && !e.closest('.bh-doc,svg')) out.deb.push(e.tagName + '.' + e.className + ' ' + Math.round(b.left) + '..' + Math.round(b.right)); });
      // texte des rangées : ne touche ni l'anneau ni le bouton rond
      out.rangs = [...P.querySelectorAll('#prestations a.card-p')].map(a => { const t = a.querySelector('.m2-t').getBoundingClientRect(), d = a.querySelector('p:not(.cp-tag)').getBoundingClientRect(), v = a.querySelector('.vgx').getBoundingClientRect(), s = a.querySelector('.m2-sc').getBoundingClientRect(), A = a.getBoundingClientRect(); return [Math.round(Math.min(t.left, d.left) - v.right), Math.round(s.left - Math.max(t.right, d.right)), Math.round(A.height), Math.round(t.top - A.top), Math.round(A.bottom - d.bottom)]; });
      const k = (s) => { const e = P.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return Math.round(b.height); };
      out.h = { hero: k('section.hero'), qui: k('#apropos'), bil: k('#bilan-accueil'), pre: k('#prestations') };
      const pl = P.querySelector('a.h-creds-l'), ul = pl.querySelector('ul').getBoundingClientRect(), B = pl.getBoundingClientRect(), u = B.width / 1024; out.plaque = [Math.round(ul.top - B.top), Math.round(B.bottom - ul.bottom), Math.round(62 * u + 6), Math.round(128 * u)];
      return out;
    });
    console.log(th, w, aa ? 'Aa' : '', JSON.stringify(r), err.length ? 'ERR ' + JSON.stringify(err.slice(0, 4)) : '');
    await c.close();
  }
  await b.close();
})();

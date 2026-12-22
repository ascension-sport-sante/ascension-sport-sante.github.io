// usage : node regles.cjs <sélecteur> <motif de propriété>
const { chromium } = require('playwright');
(async () => {
  const [sel, pat] = [process.argv[2], new RegExp(process.argv[3])];
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +(process.env.LARG || 390), height: 844 } });
  await c.addInitScript(() => { localStorage.setItem('ascension-vu', '1'); sessionStorage.setItem('ascension-shoji', '1'); sessionStorage.setItem('ascension-portes', '1'); sessionStorage.setItem('ascension-theme', 'jour'); });
  const p = await c.newPage();
  await p.route(/script\.google\.com/, r => r.abort());
  await p.goto('http://127.0.0.1:8770/', { waitUntil: 'load' });
  await p.waitForTimeout(400);
  const out = await p.evaluate(([sel, src]) => {
    const pat = new RegExp(src), e = document.querySelector(sel), res = [];
    const walk = (rules, med) => { for (const r of rules) { if (r.cssRules && !r.selectorText) { if (r.media && !matchMedia(r.media.mediaText).matches) continue; walk(r.cssRules, med); continue; } if (!r.selectorText) continue; let m = false; try { m = e.matches(r.selectorText); } catch (x) {} if (!m) continue; for (const k of r.style) if (pat.test(k)) res.push((r.style.getPropertyPriority(k) ? '!' : ' ') + k + ':' + r.style.getPropertyValue(k) + '   ⟵ ' + r.selectorText.slice(0, 140) + ' [' + (r.parentStyleSheet.href || 'inline').split('/').pop() + ']'); } };
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (x) {} }
    return res;
  }, [sel, pat.source]);
  console.log(out.join('\n'));
  await b.close();
})();

// Mesure des sauts de mise en page (CLS) avec leurs causes, et temps bloqué, sur téléphone ralenti.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8802';
const PAGES = (process.argv[2] || '/').split(',');
const PC = process.argv[3] === 'pc';
(async () => {
  const b = await chromium.launch();
  for (const p of PAGES) {
    const ctx = await b.newContext(PC ? { viewport: { width: 1311, height: 800 } } : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    if (!PC) {
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    }
    await page.addInitScript(() => {
      window.__ls = []; window.__tbt = 0; window.__lcp = 0;
      new PerformanceObserver(l => { for (const e of l.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__ls.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), s: (e.sources || []).map(s => ({ n: (s.node && (s.node.nodeName + '.' + (s.node.className && s.node.className.baseVal === undefined ? s.node.className : '') + (s.node.id ? '#' + s.node.id : ''))) || '?', de: s.previousRect && [Math.round(s.previousRect.x), Math.round(s.previousRect.y), Math.round(s.previousRect.width), Math.round(s.previousRect.height)], a: s.currentRect && [Math.round(s.currentRect.x), Math.round(s.currentRect.y), Math.round(s.currentRect.width), Math.round(s.currentRect.height)] })) });
      } }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
      new PerformanceObserver(l => { const x = l.getEntries(); window.__lcp = Math.round(x[x.length - 1].startTime); }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    await page.goto(BASE + p, { waitUntil: 'load' });
    await page.waitForTimeout(4500);
    const r = await page.evaluate(() => ({ cls: +window.__ls.reduce((a, x) => a + x.v, 0).toFixed(4), n: window.__ls.length, tbt: Math.round(window.__tbt), lcp: window.__lcp, ls: window.__ls }));
    console.log('\n##', p, PC ? 'PC' : 'tel', '| CLS', r.cls, '| sauts', r.n, '| blocage(ms)', r.tbt, '| LCP', r.lcp);
    r.ls.forEach(x => console.log('  t=' + x.t + 'ms v=' + x.v, JSON.stringify(x.s.slice(0, 3))));
    await ctx.close();
  }
  await b.close();
})();

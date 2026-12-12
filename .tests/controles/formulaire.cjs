// Test du formulaire « Être appelé » SANS jamais envoyer de vraie demande :
// toute requête vers script.google.com est interceptée (réponse simulée ou coupée).
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8802/';
const OUT = process.argv[2] || '.';
const fs = require('fs');
fs.mkdirSync(OUT, { recursive: true });

const SCENARIOS = [
  { nom: 'ok', desc: 'Google répond 200 « ok »', route: r => r.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' }) },
  { nom: 'serveur500', desc: 'Google répond une erreur 500 (script cassé)', route: r => r.fulfill({ status: 500, contentType: 'text/plain', body: 'Erreur' }) },
  { nom: 'reseau', desc: 'Connexion coupée / service bloqué', route: r => r.abort('failed') },
  { nom: 'lent', desc: 'Google ne répond jamais (attente 25 s)', route: r => new Promise(res => setTimeout(() => res(r.abort('timedout')), 29000)) },
  { nom: 'horsligne', desc: 'Téléphone hors ligne au moment d’envoyer', offline: true, route: r => r.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' }) },
];

(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const sc of SCENARIOS) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const vues = [];
    await ctx.route(/^https:\/\/script\.google\.com\//, async r => {
      vues.push({ methode: r.request().method(), corps: (r.request().postData() || '').slice(0, 400) });
      await sc.route(r);
    });
    // Garde-fou : aucune requête réelle vers Google ne doit sortir
    const sortis = [];
    page.on('requestfinished', rq => { if (/script\.google\.com/.test(rq.url())) sortis.push(rq.url()); });
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(800);
    // le petit formulaire (prénom + téléphone) de la fin de l'accueil
    const f = page.locator('.tf-form').first();
    await f.scrollIntoViewIfNeeded();
    await f.locator('input[name="fin-prenom"]').fill('Test');
    await f.locator('input[name="fin-tel"]').fill('0612345678');
    if (sc.offline) await ctx.setOffline(true);
    const t0 = Date.now();
    await f.locator('button[type=submit]').click();
    // attendre un état final
    const etat = async () => page.evaluate(() => {
      const vis = el => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      const R = document.getElementById('rituel');
      const txt = el => el ? el.innerText.replace(/\s+/g, ' ').trim().slice(0, 260) : null;
      const q = s => R && R.querySelector(s);
      return {
        lanterne: vis(document.querySelector('.lt.on')),
        texteLanterne: vis(document.querySelector('.lt.on')) ? txt(document.querySelector('.lt.on .lt-carte')) : null,
        ok: vis(q('.r-ok')), choix: vis(q('.r-choix')), reessai: vis(q('.r-reessai')),
        texteOk: vis(q('.r-ok')) ? txt(q('.r-ok')) : null,
        texteEchec: vis(q('.r-choix')) ? txt(q('.r-choix')) : null,
        annonce: txt(document.querySelector('.r-annonce')),
        file: (() => { try { return localStorage.getItem('ascension-envois'); } catch (e) { return 'illisible'; } })(),
        bouton: txt(document.querySelector('.tf-form .r-ici-go')),
      };
    });
    const attente = sc.nom === 'lent' ? 28000 : 3500;
    await page.waitForTimeout(attente);
    const e1 = await etat();
    await page.screenshot({ path: `${OUT}/${sc.nom}.png` });
    let e2 = null;
    if (sc.offline) {
      await ctx.setOffline(false);
      await page.evaluate(() => window.dispatchEvent(new Event('online')));
      await page.waitForTimeout(2500);
      e2 = await etat();
      await page.screenshot({ path: `${OUT}/${sc.nom}-retour.png` });
    }
    res.push({ scenario: sc.nom, desc: sc.desc, secondes: Math.round((Date.now() - t0) / 1000), requetesIntercepteesVersGoogle: vues.length, corpsEnvoye: vues[0] ? vues[0].corps : null, reellementSortiesVersGoogle: sortis.length, etat: e1, apresRetourReseau: e2 });
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(res, null, 1));
})();

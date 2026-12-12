// Test du formulaire « Être appelé » SANS jamais envoyer de vraie demande :
// toute requête vers script.google.com est interceptée (réponse simulée ou coupée).
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8802/';
const OUT = process.argv[2] || '.';
const fs = require('fs'), os = require('os'), path = require('path'), https = require('https');
const { execFileSync } = require('child_process');
fs.mkdirSync(OUT, { recursive: true });

// Faux « Google Apps Script » local : POST → réponse 302 → réponse finale, comme le vrai.
// Il ne sort jamais de cette machine. Sert à tester les vraies règles CORS du navigateur
// (réponse lisible ou non), ce que de simples réponses simulées ne permettent pas.
let faux = null;
function demarrerFaux() {
  try {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'faux-google-'));
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', dir + '/k.pem', '-out', dir + '/c.pem',
      '-days', '2', '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1'], { stdio: 'ignore' });
    const opt = { key: fs.readFileSync(dir + '/k.pem'), cert: fs.readFileSync(dir + '/c.pem') };
    const PA = 9442, PB = 9443;
    const finale = https.createServer(opt, (q, r) => {
      const cas = q.url.replace(/^\//, '');
      const cors = cas.indexOf('cors') === 0 ? { 'access-control-allow-origin': '*' } : {};
      if (cas.endsWith('ok')) { r.writeHead(200, { 'content-type': 'text/plain', ...cors }); r.end('ok'); }
      else { r.writeHead(500, { 'content-type': 'text/html', ...cors }); r.end('<html>Erreur</html>'); }
    }).listen(PB, '127.0.0.1');
    const debut = https.createServer(opt, (q, r) => {
      q.resume(); q.on('end', () => { r.writeHead(302, { location: 'https://127.0.0.1:' + PB + q.url, 'access-control-allow-origin': '*' }); r.end(); });
    }).listen(PA, '127.0.0.1');
    faux = { url: cas => 'https://127.0.0.1:' + PA + '/' + cas, fermer: () => { finale.close(); debut.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
  } catch (e) { faux = null; }
}
demarrerFaux();
const versFaux = cas => async r => { r.continue({ url: faux.url(cas) }); };

const CORS = { 'access-control-allow-origin': '*' };
// « attendu » : ce que le visiteur doit voir. succes = lanterne « C'est parti » ; echec = écran « Pas encore envoyée » ; garde = demande gardée hors ligne.
const SCENARIOS0 = [
  { nom: 'ok', attendu: 'succes', desc: 'Google répond 200 « ok », lisible (cas normal)', route: r => r.fulfill({ status: 200, contentType: 'text/plain', headers: CORS, body: 'ok' }) },
  { nom: 'ok-json', attendu: 'succes', desc: 'Google répond 200 en JSON {ok:true}', route: r => r.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: '{"ok":true}' }) },
  { nom: 'serveur500', attendu: 'echec', desc: 'Google répond une erreur 500, lisible (script cassé)', route: r => r.fulfill({ status: 500, contentType: 'text/plain', headers: CORS, body: 'Erreur' }) },
  { nom: 'page-erreur', attendu: 'echec', desc: 'Google répond 200 mais avec une page d’erreur HTML (script qui plante)', route: r => r.fulfill({ status: 200, contentType: 'text/html', headers: CORS, body: '<!DOCTYPE html><html><body>Erreur : TypeError</body></html>' }) },
  { nom: 'refus-json', attendu: 'echec', desc: 'Google répond 200 en JSON {ok:false}', route: r => r.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: '{"ok":false,"error":"quota"}' }) },
  // Vrais échanges (redirection 302 puis réponse), règles CORS réelles du navigateur :
  { nom: 'script-lisible-ok', local: true, attendu: 'succes', desc: 'Faux Apps Script : redirection puis « ok » lisible', route: r => versFaux('cors-ok')(r) },
  { nom: 'script-lisible-500', local: true, attendu: 'echec', desc: 'Faux Apps Script : redirection puis erreur 500 lisible', route: r => versFaux('cors-erreur')(r) },
  { nom: 'script-illisible-500', local: true, attendu: 'echec', desc: 'Faux Apps Script : erreur 500 sans en-tête CORS (illisible)', route: r => versFaux('sans-erreur')(r) },
  { nom: 'script-illisible-ok', local: true, attendu: 'echec', desc: 'LIMITE CONNUE : « ok » sans en-tête CORS (illisible) compte comme échec', route: r => versFaux('sans-ok')(r) },
  { nom: 'reseau', attendu: 'echec', desc: 'Connexion coupée / service bloqué', route: r => r.abort('failed') },
  { nom: 'lent', attendu: 'echec', desc: 'Google ne répond jamais (attente 25 s)', route: r => new Promise(res => setTimeout(() => res(r.abort('timedout')), 29000)) },
  { nom: 'horsligne', attendu: 'garde', desc: 'Téléphone hors ligne au moment d’envoyer', offline: true, route: r => r.fulfill({ status: 200, contentType: 'text/plain', headers: CORS, body: 'ok' }) },
];

const SCENARIOS = SCENARIOS0.filter(sc => !sc.local || faux);
if (!faux) console.log('(openssl absent : les 4 essais « faux Apps Script » sont sautés)');
(async () => {
  const b = await chromium.launch({ args: [] });
  const res = [];
  for (const sc of SCENARIOS) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    const vues = [];
    await ctx.route(/^https:\/\/script\.google\.com\//, async r => {
      vues.push({ methode: r.request().method(), corps: (r.request().postData() || '').slice(0, 400) });
      await sc.route(r);
    });
    // Garde-fou : aucune requête réelle vers Google ne doit sortir
    const sortis = [];
    page.on('requestfinished', rq => { if (/script\.google\.com/.test(rq.url()) && !sc.local) sortis.push(rq.url()); });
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
    res.push({ scenario: sc.nom, attendu: sc.attendu, desc: sc.desc, secondes: Math.round((Date.now() - t0) / 1000), requetesIntercepteesVersGoogle: vues.length, corpsEnvoye: vues[0] ? vues[0].corps : null, reellementSortiesVersGoogle: sortis.length, etat: e1, apresRetourReseau: e2 });
    await ctx.close();
  }
  await b.close(); if (faux) faux.fermer();
  const lu = e => e.lanterne ? 'succes' : (e.choix ? 'echec' : 'rien');
  let ko = 0;
  for (const r of res) {
    const vu = r.attendu === 'garde' ? (r.etat.choix && r.etat.file ? 'garde' : 'rien') : lu(r.etat);
    r.verdict = vu === r.attendu ? 'OK' : 'ÉCART (vu : ' + vu + ')';
    if (vu !== r.attendu) ko++;
  }
  console.log(JSON.stringify(res, null, 1));
  console.log('\n== Bilan formulaire');
  res.forEach(r => console.log((r.verdict === 'OK' ? 'ok     ' : 'ÉCART  ') + r.scenario + ' — ' + r.desc + ' → ' + r.verdict));
  console.log('écarts ' + ko);
})();

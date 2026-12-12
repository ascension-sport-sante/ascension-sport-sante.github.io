// Fabrique les images d'aperçu (1200 × 630) affichées quand on envoie le lien d'une page
// dans WhatsApp, un SMS ou un réseau social : une image par page, en français et en anglais.
// Les textes viennent tous de phrases déjà écrites sur le site (menus et descriptions).
// Utilisation (depuis le dossier du site) : node .tests/outils/cartes-de-partage.cjs [dossier-de-sortie]
// Sortie par défaut : apercu/<page>.jpg et apercu/<page>-en.jpg
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');

const RACINE = path.resolve(__dirname, '..', '..');
const SORTIE = process.argv[2] ? path.resolve(process.argv[2]) : path.join(RACINE, 'apercu');
fs.mkdirSync(SORTIE, { recursive: true });
const PORT = 8830 + Math.floor(Math.random() * 100);

const MARQUE = {
  fr: { mark: 'COACH SPORT-SANTÉ ET APA À DOMICILE', pied: 'À domicile · Paris et proche banlieue' },
  en: { mark: 'HEALTH & FITNESS COACH AT HOME', pied: 'At your home · Paris and inner suburbs' },
};

// nuit = fond de montagne la nuit ; jour = estampe dorée. On alterne pour les reconnaître dans une conversation.
const CARTES = [
  { id: 'eveil', fond: 'nuit',
    fr: ['Éveil', 'Repartir de loin : douleurs, maladie, handicap'],
    en: ['Éveil', 'Starting from far: pain, illness, disability'] },
  { id: 'elan', fond: 'jour',
    fr: ['Élan', 'Retrouver la forme : énergie, force, endurance'],
    en: ['Élan', 'Getting back in shape: energy, strength, stamina'] },
  { id: 'envol', fond: 'nuit',
    fr: ['Envol', 'Se dépasser : s’entraîner plus intensément'],
    en: ['Envol', 'Pushing further: training harder'] },
  { id: 'plume', fond: 'jour',
    fr: ['Plume', 'Enfants et ados : bouger, prendre confiance'],
    en: ['Plume', 'Children and teens: moving, gaining confidence'] },
  { id: 'tarifs', fond: 'jour',
    fr: ['Tarifs', 'Première séance, séance à l’unité, parcours de 12 semaines, séance à deux'],
    en: ['Pricing', 'First session, single session, 12-week program, session for two'] },
  { id: 'methode', fond: 'nuit',
    fr: ['Tout le corps, à chaque séance', 'Force, mobilité, endurance et coordination'],
    en: ['Your whole body, every session', 'Strength, mobility, endurance and coordination'] },
  { id: 'a-propos', fond: 'jour',
    fr: ['Qui suis-je ?', 'Ilyas, coach sportif et enseignant en activité physique adaptée'],
    en: ['About me', 'Ilyas, personal trainer and adapted physical activity teacher'] },
  { id: 'etre-appele', fond: 'nuit',
    fr: ['Être appelé', 'Votre prénom et votre numéro suffisent. Je vous rappelle sous 48 h.'],
    en: ['Request a call', 'Your first name and number are enough. I’ll call you back within 48 hours.'] },
  { id: 'questions', fond: 'jour',
    fr: ['Questions fréquentes', 'Le bilan, la première séance, le crédit d’impôt, la mutuelle, l’annulation'],
    en: ['Frequently asked questions', 'The assessment, the first session, the tax credit, health insurance, cancelling'] },
  { id: 'sport-sur-ordonnance', fond: 'nuit',
    fr: ['Sport sur ordonnance, à domicile', 'Activité physique adaptée · Paris'],
    en: ['Exercise on prescription, at home', 'Adapted physical activity · Paris'] },
  { id: 'mal-de-dos', fond: 'jour',
    fr: ['Mal de dos : bouger, mais bien', 'Séances chez vous, à Paris'],
    en: ['Back pain: move, but the right way', 'Sessions at your home, in Paris'] },
  { id: 'reprise-apres-maladie', fond: 'nuit',
    fr: ['Reprendre après une maladie, chez vous', 'À votre rythme, en lien avec votre médecin'],
    en: ['Exercising again after an illness, at home', 'At your own pace, in liaison with your doctor'] },
  { id: 'coach-sportif-senior', fond: 'jour',
    fr: ['Après 60 ans : fort, stable, autonome. Chez vous.', 'Des séances adaptées chez vous, à Paris et en proche banlieue'],
    en: ['After 60: strong, steady, independent. At home.', 'Adapted sessions at your home, in Paris and the inner suburbs'] },
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function page(c, langue, base) {
  const nuit = c.fond === 'nuit';
  const [titre, sous] = c[langue];
  const m = MARQUE[langue];
  const logo = nuit
    ? `<img class="ring" src="${base}/enso.webp"><img class="plume" src="${base}/plume_nuit.webp">`
    : `<img class="logo-jour" src="${base}/porte_logo_jour.webp">`;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Cinzel;font-weight:600;src:url(${base}/polices/6f582a53d6.woff2)}
@font-face{font-family:'Shippori Mincho';font-weight:800;src:url(${base}/polices/b675b4374d.woff2)}
@font-face{font-family:Manrope;font-weight:400 800;src:url(${base}/polices/58ee1998cb.woff2)}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Manrope,sans-serif;
 background:${nuit ? '#0b0e24' : '#f3e7c8'} url(${base}/${nuit ? 'poster_l.webp' : 'fond/essai/kin_lum_pc.webp'}) center/cover}
.voile{position:absolute;inset:0;background:${nuit
    ? 'linear-gradient(180deg,rgba(7,9,26,.04) 0%,rgba(7,9,26,.30) 36%,rgba(7,9,26,.72) 62%,rgba(7,9,26,.90) 100%)'
    : 'linear-gradient(180deg,rgba(252,247,236,.22) 0%,rgba(252,247,236,.78) 38%,rgba(252,247,236,.94) 100%)'}}
.c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:26px 70px 28px;
 color:${nuit ? '#F6EEDC' : '#1B1814'}}
.logo{position:relative;width:130px;height:130px;flex:none}
.ring{position:absolute;left:0;top:6px;width:122px;opacity:.9}
.plume{position:absolute;left:34px;top:0;height:128px}
.logo-jour{width:126px;height:132px;object-fit:contain}
.mot{font:600 38px/1 Cinzel,serif;letter-spacing:.3em;margin:8px 0 0 .3em;color:${nuit ? '#D9B66A' : '#8A5A12'}}
.mark{font-weight:700;font-size:15px;letter-spacing:.2em;margin-top:9px;color:${nuit ? '#D9B66A' : '#8A5A12'}}
.zone{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;width:100%}
h1{text-wrap:balance;font:800 84px/1.1 'Shippori Mincho',Georgia,serif;max-width:1040px;color:${nuit ? '#FBF3E1' : '#1B1814'}}
p.s{text-wrap:balance;font-weight:500;font-size:29px;line-height:1.3;margin-top:18px;max-width:980px;color:${nuit ? '#EFE4CB' : '#2F2A22'}}
.pied{font-weight:700;font-size:21px;letter-spacing:.04em;color:${nuit ? '#D9B66A' : '#1F4A3E'}}
</style>
<div class="voile"></div>
<div class="c"><div class="logo">${logo}</div>
<div class="mot">ASCENSION</div><div class="mark">${esc(m.mark)}</div>
<div class="zone"><h1 id="t">${esc(titre)}</h1><p class="s" id="s">${esc(sous)}</p></div>
<div class="pied">${esc(m.pied)}</div></div>`;
}

(async () => {
  const srv = spawn('node', [path.join(__dirname, '..', 'serveur.cjs'), RACINE, String(PORT)], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700));
  const base = `http://127.0.0.1:${PORT}`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const bilan = [];
  for (const c of CARTES) for (const langue of ['fr', 'en']) {
    await p.route('**/_carte.html', r => r.fulfill({ contentType: 'text/html', body: page(c, langue, base) }));
    await p.goto(`${base}/_carte.html`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    // réduit le titre si besoin : 2 lignes au plus ; réduit la phrase si elle passe sur plus de 2 lignes
    const mesure = await p.evaluate(() => {
      const t = document.getElementById('t'), s = document.getElementById('s'), zone = document.querySelector('.zone');
      let fs = 84; t.style.fontSize = fs + 'px';
      const lignes = el => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
      while ((lignes(t) > 2 || t.scrollWidth > t.clientWidth) && fs > 40) { fs -= 2; t.style.fontSize = fs + 'px'; }
      let ss = 29; while (lignes(s) > 2 && ss > 20) { ss -= 1; s.style.fontSize = ss + 'px'; }
      const pied = document.querySelector('.pied').getBoundingClientRect(), z = zone.getBoundingClientRect();
      return { titre: fs, phrase: ss, lt: lignes(t), ls: lignes(s), debordeBas: z.bottom > pied.top + 1,
        police: document.fonts.check("800 40px 'Shippori Mincho'") };
    });
    const nom = c.id + (langue === 'en' ? '-en' : '') + '.jpg';
    await p.screenshot({ path: path.join(SORTIE, nom), type: 'jpeg', quality: 80 });
    await p.unroute('**/_carte.html');
    bilan.push({ nom, ...mesure, ko: fs.statSync(path.join(SORTIE, nom)).size / 1024 | 0 });
  }
  await b.close(); srv.kill();
  console.table(bilan);
  const pb = bilan.filter(x => x.debordeBas || !x.police || x.ko > 250);
  console.log(pb.length ? 'À VÉRIFIER : ' + pb.map(x => x.nom).join(', ') : 'Toutes les cartes sont bien rangées (taille < 250 Ko, rien ne déborde).');
})();

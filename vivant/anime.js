/* Accueil — ordinateur (≥ 1200 px), mode jour.
   La page reste celle du site : défilement libre, tableaux du site. En plus :
   - en haut, la statue qui frappe en boucle (vidéo muette ; image fixe avec le mouvement réduit) ;
   - sur les 4 parcours, chaque médaillon s'anime au survol de sa carte (ou quand elle a le focus du clavier) ;
   - au clic sur un parcours, une animation mène à sa page ; au retour, elle se joue à l'envers.
   Mode nuit, tablette, téléphone : page d'origine. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  if (W.__an) return; W.__an = 1;

  // adresses absolues : après pushState, l'adresse du document devient celle du parcours et un chemin relatif mènerait ailleurs
  var ACCUEIL = location.href.split('#')[0], BASE = new URL('/vivant/', ACCUEIL).href, M = BASE + 'media/', IPS = 24;
  // même chose pour les images que l'accueil charge plus tard (bilans…) : leur base reste l'accueil pendant que la page d'un parcours est posée dessus
  if (!D.querySelector('base[href]') && D.head) { var bz = D.createElement('base'); bz.href = ACCUEIL; D.head.insertBefore(bz, D.head.firstChild); }
  // Médaillons : centre dans le tableau des parcours (fractions de sa largeur / hauteur), images de la boucle du survol,
  // nombre d'images de sa vidéo (la boucle + 6 images de marge : un retard du navigateur ne la fait jamais buter sur la fin)
  var MED = {
    eveil: { x: 229.4 / 1280, y: 330.5 / 720, b: [54, 126], n: 133 },   // jambe pliée → tendue (tenue) → pliée
    elan: { x: 502.7 / 1280, y: 330.7 / 720, b: [68, 136], n: 143 },
    envol: { x: 775.5 / 1280, y: 330.5 / 720, b: [90, 139], n: 146 },
    plume: { x: 1047.0 / 1280, y: 330.7 / 720, b: [69, 165], n: 172 }
  };
  var R_MED = 96 / 1280, R_MED_INT = 0.925;       // rayon extérieur du médaillon (part de la largeur du tableau) ; part animée (dans l'or)
  // liens des 4 parcours : ceux de l'accueil anglais (/en/) ou de l'accueil français
  var LIENS = /^\/en\//.test(location.pathname) ? {
    '/en/adapted-physical-activity-at-home/': 'eveil', '/en/get-fit-at-home/': 'elan',
    '/en/athletic-training-at-home/': 'envol', '/en/children-and-teens/': 'plume'
  } : {
    '/activite-physique-adaptee-domicile/': 'eveil', '/remise-en-forme-domicile/': 'elan',
    '/preparation-physique-domicile/': 'envol', '/coach-sportif-enfants/': 'plume'
  };
  // les clics durent 6 à 8,5 s en vitesse réelle : deux fois plus vite à l'aller, 2,5 fois au retour, toujours interruptibles
  var CLIC_VITESSE = 2, RETOUR_VITESSE = 2.5;
  // teinte moyenne de la dernière image de chaque clic : couleur d'attente si l'image n'est pas encore affichée
  var COUL = { eveil: '#c4a989', elan: '#b59c81', envol: '#b1a99f', plume: '#cfb596' };

  var mqPC = W.matchMedia('(min-width: 1200px)'), mqRM = W.matchMedia('(prefers-reduced-motion: reduce)');
  function jour() { return H.classList.contains('peint-jour'); }
  function reduit() { return mqRM.matches; }
  function el(tag, cls, parent) { var e = D.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function video(src, boucle) {
    var v = D.createElement('video');
    v.muted = true; v.playsInline = true; v.loop = !!boucle; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
    v.dataset.src = src; return v;
  }
  function charger(v) { if (!v.src && v.dataset.src) { v.preload = 'auto'; v.src = v.dataset.src; v.load(); } }
  function jouer(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function vitesse(v, r) { v.defaultPlaybackRate = r; v.playbackRate = r; }
  function tempsImage(k) { return (k + 0.5) / IPS; }
  // les vidéos des clics finissent par ~20 images immobiles (et celles du retour commencent par elles) : on ne les attend pas
  var FIN_CLIC = { eveil: 145, elan: 146, envol: 206, plume: 146 };     // dernière image où quelque chose bouge (+2)
  var DEBUT_RETOUR = { eveil: 17, elan: 18, envol: 15, plume: 19 };   // première image où quelque chose bouge (-3)
  // l'image de fin de chaque clic est gardée dans la session : la page du parcours (et l'accueil au retour) l'affiche dès le premier instant, sans attendre le réseau
  function garderImage(nom) {
    try { if (sessionStorage.getItem('vv-img-' + nom)) return; } catch (e) { return; }
    if (garderImage[nom]) return; garderImage[nom] = 1;
    fetch(BASE + 'img/page-' + nom + '.webp').then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
      if (!b) return; var f = new FileReader();
      f.onload = function () { try { sessionStorage.setItem('vv-img-' + nom, f.result); } catch (e) {} };
      f.readAsDataURL(b);
    }).catch(function () {});
  }

  var actif = false, hero, parc, boucle, meds = {}, voile, obsHaut, obsParc, ecouteurs = [];
  function ecouter(cible, type, f, opt) { cible.addEventListener(type, f, opt); ecouteurs.push([cible, type, f, opt]); }

  /* ---------- la statue en boucle ---------- */
  function statue() {
    boucle = video(M + 's1-boucle.mp4', true); boucle.className = 'an-statue';
    hero.insertBefore(boucle, hero.firstChild);
    // la vidéo ne se montre qu'une fois lancée : dessous, le tableau est déjà sa première image
    boucle.addEventListener('playing', function () { boucle.classList.add('an-on'); });
    var voir = function (oui) { if (!boucle) return; if (oui && !reduit()) { charger(boucle); jouer(boucle); } else boucle.pause(); };
    if (W.IntersectionObserver) { obsHaut = new IntersectionObserver(function (e) { voir(e[0].isIntersecting); }); obsHaut.observe(hero); }
    else voir(true);
  }

  /* ---------- survols des médaillons ---------- */
  function taillerMeds() {
    // le cercle animé et sa vidéo, en part du médaillon du site : ils suivent son léger soulèvement au survol
    var rs = parc.getBoundingClientRect();
    Object.keys(meds).forEach(function (nom) {
      var m = meds[nom], rv = m.vgx.getBoundingClientRect(); if (!(rv.width > 10 && rs.width > 100)) return;
      m.el.style.setProperty('--an-d', (2 * R_MED * R_MED_INT * rs.width / rv.width * 100) + '%');
    });
  }
  function survols() {
    Array.prototype.forEach.call(parc.querySelectorAll('a.card-p'), function (a) {
      var nom = LIENS[a.getAttribute('href')], vgx = a.querySelector('.vgx'); if (!nom || !vgx || !MED[nom]) return;
      if (getComputedStyle(vgx).position === 'static') vgx.style.position = 'relative';
      var e = el('span', 'an-med', vgx), fwd = video(M + 'survol-' + nom + '-v2.mp4'), ret = video(M + 'survol-' + nom + '-retour-v2.mp4');
      e.appendChild(fwd); e.appendChild(ret);
      var b = MED[nom].b, Dr = MED[nom].n / IPS, fin = (b[1] + 1) / IPS, etat = 'repos', suivi = 0, jeton = 0;
      // l'image qui suit la boucle est sa première : on y revient en gardant l'avance prise (pas d'à-coup même si l'image a été vue en retard)
      function boucler() {
        suivi = 0; if (etat !== 'avance') return;
        var t = fwd.currentTime;
        if (t >= fin && !fwd.seeking) fwd.currentTime = (b[0] + Math.max(0.5, Math.min((t - fin) * IPS, 5))) / IPS;
        else if (fwd.paused && !fwd.seeking && fwd.readyState >= 2) jouer(fwd);
        suivi = W.requestAnimationFrame(boucler);
      }
      fwd.addEventListener('ended', function () { if (etat === 'avance') { fwd.currentTime = tempsImage(b[0]); jouer(fwd); } });
      function entrer() {
        if (!actif || reduit()) return;
        charger(fwd); charger(ret); preparer(nom);   // le clic suit souvent le survol : sa vidéo (en mémoire) et sa page se préparent, une fois la souris posée
        if (etat === 'avance') return;
        var j = ++jeton, va = false;
        // la vidéo ne se montre qu'une fois sur la bonne image : jamais celle où un survol précédent l'avait laissée
        var montrer = function () { if (j !== jeton || etat !== 'avance') return; fwd.classList.add('an-on'); ret.classList.remove('an-on'); e.classList.add('an-on'); };
        if (etat === 'retour') { var t = Math.max(0, Dr - ret.currentTime); ret.pause(); fwd.currentTime = t; va = true; }
        else if (fwd.currentTime > 0.6 / IPS) { fwd.currentTime = 0; va = true; }
        etat = 'avance'; fwd.playbackRate = 1; jouer(fwd);
        if (va && fwd.readyState >= 1) { fwd.addEventListener('seeked', montrer, { once: true }); setTimeout(montrer, 300); }
        else if (fwd.readyState >= 2) montrer();
        else fwd.addEventListener('loadeddata', montrer, { once: true });
        if (!suivi) suivi = W.requestAnimationFrame(boucler);
      }
      function sortir() {
        oublierPrep(nom);
        if (etat !== 'avance') return;
        etat = 'retour'; var t = fwd.currentTime; fwd.pause();
        if (ret.readyState < 1) { e.classList.remove('an-on'); etat = 'repos'; return; }
        var go = function () { if (etat !== 'retour') return; ret.classList.add('an-on'); fwd.classList.remove('an-on'); ret.playbackRate = 2; jouer(ret); };
        ret.addEventListener('seeked', go, { once: true }); ret.currentTime = Math.max(0, Dr - t - 0.5 / IPS);
      }
      ret.addEventListener('ended', function () { if (etat === 'retour') { etat = 'repos'; e.classList.remove('an-on'); } });
      meds[nom] = { el: e, vgx: vgx, fwd: fwd, ret: ret, a: a };
      ecouter(a, 'mouseenter', entrer); ecouter(a, 'mouseleave', sortir);
      ecouter(a, 'focus', entrer); ecouter(a, 'blur', sortir);
    });
    taillerMeds();
    // les survols se préparent quand les parcours approchent de l'écran
    if (W.IntersectionObserver) {
      obsParc = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting || reduit()) return;
        Object.keys(meds).forEach(function (n) { charger(meds[n].fwd); charger(meds[n].ret); });
        obsParc.disconnect(); obsParc = null;
      }, { rootMargin: '100% 0px' });
      obsParc.observe(parc);
    }
  }

  /* ---------- clic sur un parcours : l'animation, puis la page du parcours se pose par-dessus l'accueil ----------
     L'accueil n'est jamais déchargé : la page du parcours est préparée en arrière-plan (cadre invisible) dès le survol,
     la vidéo est lue depuis la mémoire, et le retour (flèche du navigateur) rejoue l'animation à l'envers sur l'accueil
     resté en place : rien ne se recharge, rien n'attend le réseau. Si la page ne peut pas être préparée, on y va
     comme avant (chargement de la page, même image de fin). */
  var HREF = {}; Object.keys(LIENS).forEach(function (h) { HREF[LIENS[h]] = h; });
  var DISQUE = { eveil: '#f1e8d0', elan: '#ece2ca', envol: '#f6ecd4', plume: '#f6ecd4' };
  var clicV2 = function (n) { return M + 'clic-' + n + '-v2.mp4'; }, retourV2 = function (n) { return M + 'clic-' + n + '-retour-v2.mp4'; };
  function urlPage(nom) { return new URL(HREF[nom], ACCUEIL).href; }
  function sansAncre(u) { return String(u).split('#')[0]; }
  var accueilUrl = sansAncre(location.href);

  // vidéos gardées en mémoire (lecture sans attente ni saccade réseau)
  var memo = {};
  function enMemoire(url) {
    var m = memo[url]; if (m) return m;
    m = memo[url] = { u: null };
    m.p = fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (bl) { m.u = URL.createObjectURL(bl); return m.u; })
      .catch(function () { delete memo[url]; return null; });
    return m;
  }
  function film(url, vit) {
    var v = D.createElement('video'), m = memo[url];
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
    v.src = m && m.u ? m.u : url; vitesse(v, vit); return v;
  }

  // la page du parcours, préparée dans un cadre invisible
  var pages = {}, recents = [], etat = 'repos', courant = null;
  function retirerPage(nom) { var P = pages[nom]; if (!P) return; P.ferme = true; P.f.remove(); delete pages[nom]; }
  function preparerPage(nom) {
    var P = pages[nom];
    recents = recents.filter(function (n) { return n !== nom; }); recents.push(nom);
    while (recents.length > 2) { var vieux = recents.shift(); if (!courant || courant.nom !== vieux) retirerPage(vieux); }
    if (P) return P;
    var f = D.createElement('iframe');
    f.className = 'vv-page'; f.setAttribute('aria-hidden', 'true'); f.setAttribute('tabindex', '-1'); f.title = '';
    // le cadre a sa taille finale AVANT de charger la page : sinon elle naît à 300 × 150, voit sa largeur changer et se recharge
    // (le site recharge une page qui franchit 1200 px), ce qui effacerait les réglages posés ici
    f.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;margin:0;padding:0';
    P = pages[nom] = { nom: nom, f: f, pret: false, echec: false, charges: 0 };
    D.body.appendChild(f); void f.offsetWidth;
    f.src = urlPage(nom);
    var t0 = performance.now();
    (function sonder() {
      if (P.ferme || P.doc) return;
      var d = null; try { d = f.contentDocument; } catch (e) { P.echec = true; return; }
      if (d && d.URL !== 'about:blank' && d.readyState !== 'loading' && d.querySelector('section.p-hero')) { amenager(P, d); return; }
      if (performance.now() - t0 > 12000) { P.echec = true; return; }
      setTimeout(sonder, 40);
    })();
    // si la page du cadre change d'adresse malgré tout (navigateur sans « navigation »), l'accueil y va pour de bon
    f.addEventListener('load', function () {
      var u = null; try { u = f.contentWindow.location.href; } catch (e) {}
      if (!u || u === 'about:blank') return;
      if (++P.charges < 2 || P.ferme) return;
      if (u && sansAncre(u) !== sansAncre(urlPage(nom))) location.href = u;
    });
    return P;
  }
  function amenager(P, d) {
    P.doc = d; P.win = P.f.contentWindow;
    var h = d.documentElement;
    // même image que la fin de la vidéo : lune claire et vide, textes cachés ; ils apparaîtront à l'arrivée (plus vite qu'avant)
    h.classList.add('vv-lune', 'vv-vite'); h.style.setProperty('--vv-disque', DISQUE[P.nom] || '#f2e9d2');
    var st = d.createElement('style');
    st.textContent = 'html.vv-lune.vv-vite:is(#_a #_b #_c #_d #_e #_f,html) .p-hero .moon::after{transition:opacity .85s ease .15s!important}' +
      'html.vv-lune.vv-vite:is(#_a #_b #_c #_d #_e #_f,html) .p-hero .txt,html.vv-lune.vv-vite:is(#_a #_b #_c #_d #_e #_f,html) .p-hero nav.fil{transition:opacity .5s ease .05s!important}';
    (d.head || h).appendChild(st);
    try { P.win.scrollTo(0, 0); } catch (e) {}
    // un lien de la page : retour à l'accueil = l'animation à l'envers ; autre page = l'accueil y va pour de bon
    // d'abord le clic lui-même (avant les scripts de la page, qui jouent sinon leur propre transition), puis l'événement « navigate » en secours
    try {
      P.win.addEventListener('click', function (e) {
        // jour / nuit dans la page posée : le site enregistre le choix et la place, puis recharge ; ici c'est toute la fenêtre qui recharge, sur la vraie page du parcours
        if (!e.button && e.target && e.target.closest && e.target.closest('.theme-btn')) { setTimeout(function () { location.reload(); }, 0); return; }
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return;
        var t = (a.getAttribute('target') || '').toLowerCase(); if (t && t !== '_self' && t !== '_top' && t !== '_parent') return;
        var u = a.href; if (!/^https?:/i.test(u)) return;
        if (sansAncre(u) === sansAncre(P.win.location.href) && u.indexOf('#') >= 0) return;
        e.preventDefault(); e.stopImmediatePropagation(); allerVers(u);
      }, true);
    } catch (e) {}
    try {
      if (P.win.navigation) P.win.navigation.addEventListener('navigate', function (e) {
        if (!e.cancelable || e.hashChange || e.downloadRequest || e.navigationType === 'traverse' || e.navigationType === 'reload') return;
        var u = e.destination.url; if (sansAncre(u) === sansAncre(P.win.location.href)) return;
        e.preventDefault(); allerVers(u);
      });
    } catch (e) {}
    // les images du haut de la page sont décodées avant de la montrer
    var L = [], s = d.querySelector('section.p-hero'), mo = d.querySelector('.p-hero .moon');
    [[s, '::after'], [mo, null]].forEach(function (x) {
      if (!x[0]) return; var u = /url\(["']?([^"')]+)/.exec(P.win.getComputedStyle(x[0], x[1]).backgroundImage || ''); if (u) L.push(u[1]);
    });
    var fini = function () { P.pret = true; if (P.quandPret) { var q = P.quandPret; P.quandPret = null; q(); } };
    Promise.all(L.map(function (u) { var i = new Image(); i.src = u; return i.decode ? i.decode().catch(function () {}) : 0; })).then(fini);
    setTimeout(fini, 2500);
  }
  function allerVers(u) {
    if (etat !== 'ouvert') return;
    if (sansAncre(u) === accueilUrl && u.indexOf('#') < 0) { history.back(); return; }
    location.href = u;
  }
  // survol ou focus d'un parcours : sa vidéo en mémoire et sa page, une fois la souris posée sur la carte (pas pour un simple passage).
  // Pendant un défilement, les cartes passent sous la souris immobile : rien ne se prépare tant que la page bouge,
  // car la page préparée en arrière-plan ferait saccader le défilement.
  var tPrep = 0, nomPrep = null, sansPrep = false, defile = -1e9;
  function surDefile() { defile = performance.now(); }
  function preparer(nom, tout) {
    if (sansPrep) return;
    clearTimeout(tPrep); nomPrep = null;
    if (tout) { enMemoire(clicV2(nom)); garderImage(nom); preparerPage(nom); return; }
    nomPrep = nom;
    (function attendre(ms) {
      tPrep = setTimeout(function () {
        if (!actif || nomPrep !== nom) return;
        var calme = performance.now() - defile;
        if (calme < 300) { attendre(320 - calme); return; }
        var m = meds[nom]; nomPrep = null;
        if (!m || !(m.a.matches(':hover') || D.activeElement === m.a)) return;
        enMemoire(clicV2(nom)); garderImage(nom); preparerPage(nom);
      }, ms);
    })(220);
  }
  function oublierPrep(nom) { if (nomPrep === nom) { clearTimeout(tPrep); nomPrep = null; } }

  function calqueClic() {
    if (voile) return voile;
    voile = el('div', '', D.body); voile.id = 'vv-clic'; voile.setAttribute('aria-hidden', 'true');
    voile._f = el('div', 'vv-clic-fond', voile);                     // bords flous, comme les côtés des tableaux du site
    voile._b = el('div', 'vv-boite', voile);
    return voile;
  }
  // la vidéo du clic couvre exactement le tableau des parcours, là où il est à l'écran
  function poserBoite(r) { var b = voile._b.style; b.left = r.left + 'px'; b.top = r.top + 'px'; b.width = r.width + 'px'; b.height = r.height + 'px'; }
  function placerClic(nom, r) {
    poserBoite(r);
    var b = voile._b.style, f = voile._f.style;
    b.transition = 'none'; b.transform = 'none'; b.opacity = '0'; b.transformOrigin = '0 0';
    f.transition = 'none'; f.opacity = '0';
    f.backgroundImage = nom ? 'url(' + BASE + 'img/page-' + nom + '.webp)' : ''; f.backgroundColor = COUL[nom] || '#c0a888';
    voile.classList.remove('vv-haut');
  }
  // cadre du haut de page d'un parcours (même moteur que le haut de l'accueil) : une copie vide du haut de l'accueil, mesurée puis retirée
  function cadrePage() {
    var par = D.getElementById('p-accueil');
    if (!hero || !par) return null;
    var c = hero.cloneNode(false); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.style.visibility = 'hidden';
    c.style.position = 'absolute'; c.style.left = '0'; c.style.top = '0';
    par.appendChild(c); var r = c.getBoundingClientRect(); c.remove();
    if (!(r.width > 200 && r.height > 100)) return null;
    return { l: (H.clientWidth - r.width) / 2, t: 0, w: r.width, h: r.height, vw: H.clientWidth, vh: W.innerHeight };
  }
  // transformation qui amène le tableau des parcours (vidéo plein cadre) sur le haut de page du parcours
  function versPage(c, r) { return 'translate(' + (c.l - r.left) + 'px,' + (c.t - r.top) + 'px) scale(' + (c.w / r.width) + ')'; }
  function hautParc() { return parc.getBoundingClientRect().top + W.scrollY; }
  function hautEnTete() { var e = D.querySelector('header'); return e ? Math.max(0, e.getBoundingClientRect().bottom) : 0; }
  var EV_MAIN = ['keydown', 'pointerdown', 'wheel'];

  function surClic(ev) {
    if (!actif || reduit() || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest('#prestations a.card-p'); if (!a) return;
    var nom = LIENS[a.getAttribute('href')]; if (!nom || !meds[nom]) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (etat !== 'repos') return;
    ouvrir(nom, a, false);
  }

  function ouvrir(nom, a, parHistoire) {
    etat = 'aller';
    var P = preparerPage(nom); preparer(nom, true);
    var r = parc.getBoundingClientRect(), cadre = cadrePage();
    var v = calqueClic(); placerClic(nom, r); v._b.innerHTML = '';
    var b = v._b.style, f = v._f.style;
    var fi = film(clicV2(nom), CLIC_VITESSE); fi.className = '';
    v._b.appendChild(fi); v.classList.add('vv-on');
    var C = courant = { nom: nom, a: a, P: P, r: r, cadre: cadre, fi: fi, parHistoire: parHistoire, y: W.scrollY, hp: hautParc() };
    var glisse = false, arrive = false, montre = false;
    var nettoyer = function () { EV_MAIN.forEach(function (t) { W.removeEventListener(t, presse, true); }); };
    // vers la fin du mouvement, l'image glisse doucement à la place exacte du haut de la page (pendant que la vidéo joue encore)
    var glisser = function (dur) {
      if (glisse) return; glisse = true;
      if (!cadre) return;
      b.transition = 'transform ' + dur + 's cubic-bezier(.45,0,.25,1)'; b.transform = versPage(cadre, r);
      f.transition = 'opacity ' + dur + 's ease'; f.opacity = '1';
    };
    var veiller = function () {
      if (C !== courant || arrive) return;
      var d = fi.duration, t = fi.currentTime;
      if (d && t >= d * 0.55) glisser(Math.max(0.25, (d - t) / CLIC_VITESSE - 0.12));
      // dernier instant de la vidéo (même image que le haut de la page) : la page apparaît déjà, en fondu, sans attendre la toute fin
      if (d && glisse && t >= d - 0.3 && P.pret && !P.echec) { arriver(); return; }
      W.requestAnimationFrame(veiller);
    };
    // fin de la vidéo : la page du parcours apparaît (fondu des deux mêmes images), sans rien recharger
    var arriver = function () {
      if (arrive || C !== courant) return; arrive = true; nettoyer();
      if (!glisse) { glisser(0.25); }
      var attendre = function () {
        if (C !== courant) return;
        if (P.pret && !P.echec) return glisse ? montrer(C) : setTimeout(function () { montrer(C); }, 260);
        if (P.echec) return partirPage(C);
        P.quandPret = attendre;
      };
      attendre();
      setTimeout(function () { if (C === courant && etat === 'aller' && !montre) partirPage(C); }, 3000);
    };
    C.montre = function () { montre = true; };
    // un second clic, la molette, Entrée, Espace ou Échap : on y va tout de suite ; un clic dans l'en-tête annule l'animation
    var presse = function (e) {
      if (e.type === 'pointerdown' && e.target.closest && e.target.closest('header')) { nettoyer(); annuler(); return; }
      if (e.type === 'keydown' && !/^(Enter| |Escape|Spacebar)$/.test(e.key)) return;
      if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation();
      fi.pause(); arriver();
    };
    setTimeout(function () { if (C === courant && !arrive) EV_MAIN.forEach(function (t) { W.addEventListener(t, presse, { capture: true, passive: false }); }); }, 250);
    // la vidéo apparaît en fondu par-dessus le tableau (sa première image est le tableau lui-même, sans les textes)
    fi.addEventListener('playing', function () { fi.classList.add('vv-on'); H.classList.add('an-clic'); b.transition = 'opacity .3s ease'; b.opacity = '1'; veiller(); }, { once: true });
    fi.addEventListener('ended', arriver, { once: true });
    fi.addEventListener('error', function () { if (C === courant) partirPage(C); }, { once: true });
    setTimeout(function () { if (C === courant && !fi.classList.contains('vv-on')) partirPage(C); }, 2500);
    jouer(fi);
  }

  function annuler() {
    var C = courant; if (!C || etat !== 'aller') return;
    courant = null; etat = 'repos'; C.fi.pause(); H.classList.remove('an-clic');
    var b = voile._b.style, f = voile._f.style;
    b.transition = f.transition = 'opacity .25s linear'; b.opacity = f.opacity = '0';
    setTimeout(function () { if (!courant) { voile.classList.remove('vv-on'); voile._b.innerHTML = ''; } }, 260);
  }

  function montrer(C) {
    if (C !== courant || etat !== 'aller') return;
    var P = C.P; C.montre();
    try { P.win.scrollTo(0, 0); } catch (e) {}
    P.f.style.transition = ''; P.f.classList.add('vv-vue'); P.f.removeAttribute('aria-hidden'); P.f.removeAttribute('tabindex');
    W.requestAnimationFrame(function () { try { P.doc.documentElement.classList.add('vv-lune-on'); } catch (e) {} });
    etat = 'ouvert';
    // l'adresse devient celle du parcours (la flèche du navigateur ramène à l'accueil, l'actualisation ouvre la vraie page)
    if (!C.parHistoire) {
      try { history.replaceState(Object.assign({}, history.state || {}, { vvRetour: C.nom, vvCadre: C.cadre, vvDy: C.y - hautParc(), vvY: Math.round(C.y) }), ''); } catch (x) {}
      try { history.pushState({ vvPage: C.nom }, '', urlPage(C.nom)); } catch (x) {}
    }
    C.titre = D.title; try { D.title = P.doc.title; } catch (x) {}
    setTimeout(function () {
      if (C !== courant || etat !== 'ouvert') return;
      voile.classList.remove('vv-on'); voile._b.innerHTML = ''; C.fi.pause();
      // l'accueil reste dessous, figé et inerte (pas de double barre de défilement, pas de tabulation vers lui)
      H.classList.add('vv-cache'); if (boucle) boucle.pause();
      C.inertes = Array.prototype.filter.call(D.body.children, function (e) { return e !== P.f && e !== voile && !e.inert && !(e.classList && e.classList.contains('vv-page')); });
      C.inertes.forEach(function (e) { e.inert = true; });
      try { P.f.focus({ preventScroll: true }); P.win.focus(); } catch (x) {}
    }, 340);
    // la vidéo du retour se met en mémoire pendant la lecture de la page
    setTimeout(function () { if (courant === C) enMemoire(retourV2(C.nom)); }, 900);
  }

  // retour (flèche du navigateur, lien vers l'accueil) : la page s'efface sur l'image de fin, puis l'animation se joue à l'envers
  function fermer() {
    var C = courant; if (!C) return;
    if (etat === 'aller') { annuler(); return; }
    if (etat !== 'ouvert') return;
    etat = 'retour';
    var P = C.P, nom = C.nom;
    H.classList.remove('vv-cache'); if (C.titre) D.title = C.titre;
    var dy = C.y - C.hp, cf = null; try { cf = localStorage.getItem('ascension-confort') === '1'; } catch (x) {}
    if (cf !== null && cf !== H.classList.contains('confort')) { var bc = D.getElementById('confort'); if (bc) { bc.click(); C.y = Math.max(0, hautParc() + dy); } }
    if (Math.abs(W.scrollY - C.y) > 1) W.scrollTo({ top: C.y, left: 0, behavior: 'instant' });
    var r = parc.getBoundingClientRect(), cadre = cadrePage() || C.cadre;
    var v = calqueClic(); placerClic(nom, r); v._b.innerHTML = '';
    var b = v._b.style, f = v._f.style;
    if (cadre) b.transform = versPage(cadre, r);
    var img = el('img', '', v._b); img.alt = ''; img.src = BASE + 'img/page-' + nom + '.webp';
    var fi = film(retourV2(nom), RETOUR_VITESSE); fi.className = ''; v._b.appendChild(fi);
    // 1. l'image de fin (la même que le haut de la page) se pose en fondu court sur la page, au-dessus d'elle et sous son en-tête
    v.style.setProperty('--vv-ht', hautEnTete() + 'px');
    v.classList.add('vv-on', 'vv-haut');
    void v._b.offsetWidth;
    b.transition = 'opacity .16s ease'; b.opacity = '1'; f.transition = 'opacity .16s ease'; f.opacity = '1';
    var fini = false, lance = false, cachee = false, EV = ['wheel', 'keydown', 'pointerdown'];
    // 2. la page disparaît dessous ; la boîte repasse sous l'en-tête de l'accueil (identique)
    // (d'un coup, sans son fondu : l'image de fin, identique, la couvre déjà entièrement ; un fondu la laisserait réapparaître par-dessus)
    var cacherPage = function () {
      if (cachee) return; cachee = true;
      P.f.style.transition = 'none'; P.f.classList.remove('vv-vue'); P.f.setAttribute('aria-hidden', 'true'); P.f.setAttribute('tabindex', '-1');
      void P.f.offsetWidth; v.classList.remove('vv-haut');
      if (C.inertes) { C.inertes.forEach(function (e) { e.inert = false; }); C.inertes = null; }
    };
    setTimeout(cacherPage, 180);
    var fin = function () {
      if (fini) return; fini = true; cacherPage();
      EV.forEach(function (t) { W.removeEventListener(t, fin, true); });
      H.classList.remove('an-clic');
      b.transition = f.transition = 'opacity .4s ease'; b.opacity = '0'; f.opacity = '0';
      setTimeout(function () {
        v.classList.remove('vv-on', 'vv-haut'); v._b.innerHTML = ''; retirerPage(nom);
        if (courant === C) { courant = null; etat = 'repos'; }
        try { var s2 = Object.assign({}, history.state || {}); delete s2.vvRetour; history.replaceState(s2, ''); } catch (x) {}
        sansPrep = true; try { C.a.focus({ preventScroll: true }); } catch (x) {} sansPrep = false;
        if (boucle && hero.getBoundingClientRect().bottom > 0 && !reduit()) jouer(boucle);
      }, 420);
    };
    var demarrer = function () {
      if (fini || lance) return; lance = true; fi.classList.add('vv-on');
      // 3. la boîte revient sur le tableau des parcours pendant le début du mouvement, le flou des côtés s'efface
      var d = (fi.duration || 6) * 0.38 / RETOUR_VITESSE;
      b.transition = 'transform ' + d.toFixed(2) + 's cubic-bezier(.45,0,.25,1)'; b.transform = 'none';
      f.transition = 'opacity ' + d.toFixed(2) + 's ease'; f.opacity = '0';
    };
    // 3. la vidéo part presque tout de suite (elle est déjà en mémoire) ; sa première image est la même que la page
    fi.addEventListener('playing', demarrer, { once: true });
    fi.addEventListener('ended', fin, { once: true });
    fi.addEventListener('error', fin, { once: true });
    setTimeout(function () { if (!fini) jouer(fi); }, 40);
    setTimeout(function () { if (!fini) EV.forEach(function (t) { W.addEventListener(t, fin, { capture: true, passive: true }); }); }, 250);
    setTimeout(function () { if (!lance) fin(); }, 1600);
  }

  // repli : la page ne peut pas être préparée ici, on y va comme avant (la page montre la même image dès son premier instant)
  function partirPage(C) {
    if (C !== courant || etat !== 'aller') return;
    etat = 'parti';
    var nom = C.nom, cadre = C.cadre, b = voile._b.style;
    if (cadre) { b.transition = 'transform .25s ease'; b.transform = versPage(cadre, C.r); }
    setTimeout(function () {
      W.__anPart = true;
      try { W.name = 'vv-clic:' + nom + ':' + Date.now() + (cadre ? ':' + [cadre.l, cadre.t, cadre.w, cadre.h].map(function (x) { return Math.round(x * 100) / 100; }).join(':') : ''); } catch (x) {}
      var yP = Math.round(W.scrollY);
      try { sessionStorage.setItem('ascension-pos', JSON.stringify({ p: location.pathname, h: location.hash, y: yP })); } catch (x) {}
      try { history.replaceState(Object.assign({}, history.state || {}, { vvRetour: nom, vvCadre: cadre, vvDy: C.y - hautParc(), vvY: yP }), ''); } catch (x) {}
      location.href = urlPage(nom);
    }, cadre ? 270 : 0);
  }
  // flèche du navigateur : le site remettrait l'accueil en haut (sa propre gestion de l'historique) ; ici l'animation passe avant lui
  function surHistoire(e) {
    var s = e.state || {};
    if (s.vvPage && etat === 'repos' && MED[s.vvPage]) {
      var a = parc.querySelector('a.card-p[href="' + HREF[s.vvPage] + '"]');
      if (a) { e.stopImmediatePropagation(); ouvrir(s.vvPage, a, true); }
      return;
    }
    if (!s.vvPage && courant && (etat === 'ouvert' || etat === 'aller' || etat === 'retour')) { e.stopImmediatePropagation(); fermer(); }
  }

  function retour() {
    var st = null; try { st = history.state; } catch (x) {}
    var nom = st && st.vvRetour; if (!nom || !MED[nom]) { H.classList.add('vv-retour-pret'); return; }
    try { var s2 = Object.assign({}, st); delete s2.vvRetour; history.replaceState(s2, ''); } catch (x) {}
    // revenir aux parcours, à l'endroit d'où l'on était parti (le site remet la page en haut à l'ouverture : on tient la position un instant)
    var dy = +st.vvDy || 0, y = function () { return st.vvY != null ? +st.vvY : Math.max(0, hautParc() + dy); }, t0 = performance.now(), fini = false;
    var tenir = function () {
      if (fini || !actif) return;
      if (Math.abs(W.scrollY - y()) > 2) W.scrollTo({ top: y(), left: 0, behavior: 'instant' });
      if (performance.now() - t0 < 1500) W.requestAnimationFrame(tenir);
    };
    tenir();
    // même image que la fin du clic : le haut de la page du parcours, avec le flou des côtés
    var r = parc.getBoundingClientRect();
    var v = calqueClic(); placerClic(nom, r); v._b.innerHTML = '';
    var cadre = st.vvCadre && st.vvCadre.vw === H.clientWidth && st.vvCadre.vh === W.innerHeight ? st.vvCadre : cadrePage();
    var b = v._b.style, f = v._f.style; b.transformOrigin = '0 0';
    if (cadre) b.transform = versPage(cadre, r);
    b.opacity = '1'; f.opacity = '1';
    var garde = null; try { garde = sessionStorage.getItem('vv-img-' + nom); } catch (x) {}
    var img = el('img', '', v._b); img.alt = ''; img.src = garde || (BASE + 'img/page-' + nom + '.webp');
    if (garde) f.backgroundImage = 'url("' + garde + '")';
    // la tête de page a déjà commencé à charger la vidéo du retour : on la reprend telle quelle
    var film = W.__vvFilmRetour && W.__vvFilmRetour.dataset.nom === nom ? W.__vvFilmRetour : video(M + 'clic-' + nom + '-retour.mp4');
    W.__vvFilmRetour = null;
    film.removeAttribute('style'); film.className = ''; film.setAttribute('aria-hidden', 'true'); v._b.appendChild(film);
    H.classList.add('an-clic'); v.classList.add('vv-on');
    var pret = function () { H.classList.add('vv-retour-pret'); };
    if (img.decode) img.decode().then(pret, pret); else img.onload = pret;
    setTimeout(pret, 1200);
    var lance = false, EV = ['wheel', 'keydown', 'pointerdown', 'touchstart'];
    // fin : la vidéo s'efface en fondu et les textes des parcours réapparaissent doucement
    var fin = function () {
      if (fini) return; fini = true; pret(); H.classList.remove('an-clic');
      EV.forEach(function (t) { W.removeEventListener(t, fin, true); });
      b.transition = f.transition = 'opacity .45s ease'; b.opacity = '0'; f.opacity = '0';
      setTimeout(function () { v.classList.remove('vv-on'); v._b.innerHTML = ''; }, 480);
    };
    // le visiteur reprend la main (molette, touche, clic) : l'animation s'efface aussitôt
    EV.forEach(function (t) { W.addEventListener(t, fin, { capture: true, passive: true }); });
    var demarrer = function () {
      if (fini || lance) return; lance = true; film.classList.add('vv-on'); pret();
      // la boîte revient sur le tableau des parcours pendant que le flou des côtés s'efface
      var r2 = parc.getBoundingClientRect(); poserBoite(r2); if (cadre) b.transform = versPage(cadre, r2);
      void v._b.offsetWidth;
      b.transition = 'transform .55s cubic-bezier(.4,0,.2,1)'; b.transform = 'none';
      f.transition = 'opacity .55s ease'; f.opacity = '0';
    };
    film.addEventListener('playing', demarrer, { once: true });
    film.addEventListener('ended', fin, { once: true });
    film.addEventListener('error', fin, { once: true });
    charger(film); vitesse(film, RETOUR_VITESSE);
    // la vidéo du retour commence là où le mouvement commence (ses premières images sont la même image immobile)
    var debut = (DEBUT_RETOUR[nom] || 0) / IPS;
    if (debut && film.currentTime < debut) { try { film.currentTime = debut; } catch (x) {} }
    // elle ne part qu'une fois la page affichée (sinon son début se jouerait avant que rien ne soit à l'écran)
    var lancer = function () {
      if (fini) return;
      jouer(film);
      if (!film.paused && film.readyState >= 3) demarrer();
      // la vidéo ne vient pas (réseau lent) : un simple fondu ramène aux parcours, sans longue attente
      setTimeout(function () { if (!lance && film.readyState < 1) fin(); }, 1000);
      setTimeout(function () { if (!lance) fin(); }, 2200);
    };
    var parti2 = false, go = function () { if (parti2) return; parti2 = true; W.requestAnimationFrame(function () { W.requestAnimationFrame(lancer); }); };
    try {
      if (performance.getEntriesByType('paint').length) go();
      else new PerformanceObserver(function (l, o) { o.disconnect(); go(); }).observe({ type: 'paint', buffered: true });
    } catch (x) { go(); }
    setTimeout(go, 1500);
  }

  /* ---------- mise en place / retrait ---------- */
  var tRedim = 0;
  function surRedim() { clearTimeout(tRedim); tRedim = setTimeout(function () { if (actif) taillerMeds(); }, 150); }
  function surMouvement() { if (!actif || !boucle) return; if (reduit()) { boucle.pause(); boucle.classList.remove('an-on'); } else if (hero.getBoundingClientRect().bottom > 0) { charger(boucle); jouer(boucle); } }
  function activer() {
    if (actif) return;
    hero = D.querySelector('#p-accueil > section.hero'); parc = D.getElementById('prestations');
    if (!hero || !parc) return;
    actif = true; H.classList.add('an');
    statue(); survols();
    ecouter(W, 'resize', surRedim, { passive: true });
    ecouter(W, 'scroll', surDefile, { passive: true });
    ecouter(W, 'load', taillerMeds, { once: true });
    ecouter(W, 'click', surClic, true);
    ecouter(W, 'popstate', surHistoire);
    // en partant vers un parcours par l'animation : pas de fondu du navigateur par-dessus
    ecouter(W, 'pageswap', function (e) { if (W.__anPart && e.viewTransition) e.viewTransition.skipTransition(); });
    if (mqRM.addEventListener) ecouter(mqRM, 'change', surMouvement);
  }
  function desactiver() {
    if (!actif) return;
    actif = false; H.classList.remove('an');
    ecouteurs.forEach(function (x) { x[0].removeEventListener(x[1], x[2], x[3]); }); ecouteurs = [];
    if (obsHaut) obsHaut.disconnect(); if (obsParc) obsParc.disconnect(); obsHaut = obsParc = null;
    if (boucle) { boucle.pause(); boucle.remove(); boucle = null; }
    Object.keys(meds).forEach(function (n) { meds[n].fwd.pause(); meds[n].el.remove(); }); meds = {};
    Object.keys(pages).forEach(retirerPage); H.classList.remove('vv-cache');
  }
  function evaluer() { if (mqPC.matches && jour()) activer(); else desactiver(); }

  W.__anEtat = function () {
    return { actif: actif, boucle: boucle && [boucle.readyState, +boucle.currentTime.toFixed(2), boucle.paused, boucle.classList.contains('an-on')],
      meds: Object.keys(meds).map(function (n) { var m = meds[n]; return [n, m.el.classList.contains('an-on'), m.fwd.readyState, +m.fwd.currentTime.toFixed(2)]; }), y: W.scrollY };
  };
  evaluer();
  if (mqPC.addEventListener) mqPC.addEventListener('change', evaluer);
  new MutationObserver(function () { var j = jour(); if (j !== evaluer._j) { evaluer._j = j; evaluer(); } }).observe(H, { attributes: true, attributeFilter: ['class'] });
  evaluer._j = jour();
  W.addEventListener('pageshow', function (e) { W.__anPart = false; if (e.persisted) { if (actif) retour(); else H.classList.add('vv-retour-pret'); } });
  var auChargement = function () { if (actif) retour(); else H.classList.add('vv-retour-pret'); };
  // au retour, l'animation démarre dès que les parcours sont lus (sans attendre la fin du chargement de la page)
  if (D.readyState !== 'loading' || actif) auChargement(); else D.addEventListener('DOMContentLoaded', auChargement);
})();

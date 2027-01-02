/* Calque : au-dessus du tableau (::after, passé à -2), sous tout le contenu de la section.
   Tableaux vivants — ordinateur (≥ 1200 px), mode jour.
   Sur certains tableaux, le personnage peint bouge : une courte vidéo, recollée au pixel près sur le tableau
   (autour du personnage, la vidéo reprend les pixels du tableau), joue toute seule quand la section est à l'écran.
   Jamais liée au défilement. Nuit, tablette, téléphone, mouvement réduit : le tableau reste immobile. */
(function () {
  'use strict';
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); } else { go(); }
  function go() {
  var D = document, H = D.documentElement, W = window;
  if (W.__fj || !H.classList.contains('ant') || !W.IntersectionObserver) return; W.__fj = 1;
  // pour chaque tableau : la zone de chaque vidéo, en % du tableau ; b = 1 : en boucle, b = 0 : une seule fois (puis la dernière image reste)
  var Z = {
    "02-eveil_03-avant-de-commencer":[{f:"eveil",x:1.196,y:18.703,w:29.426,h:77.152,b:1}],
    "03-elan_04-avant-de-commencer":[{f:"elan",x:77.751,y:24.336,w:19.139,h:70.988,b:1}],
    "05-plume_04-avant-de-commencer":[{f:"plume",x:0.419,y:13.178,w:24.761,h:85.228,b:1}],
    "04-envol_03-avant-de-vous-lancer":[{f:"envol-swing",x:0.419,y:18.703,w:27.871,h:76.939,b:1},{f:"envol-coureur",x:82.416,y:40.914,w:16.507,h:29.118,b:0}],
    "08-qui-suis-je_03c-pourquoi-ascension":[{f:"pourquoi",x:55.861,y:34.006,w:31.101,h:65.887,b:0}],
    "08-qui-suis-je_03b-le-corps-une-oeuvre-vivante":[{f:"sculpteur",x:52.033,y:3.507,w:45.933,h:96.493,b:1}]
  };
  var DOSSIER = '/fond/flow/', V = '20270102d';
  var mqPC = W.matchMedia('(min-width: 1200px)'), mqRM = W.matchMedia('(prefers-reduced-motion: reduce)');
  function jour() { return H.classList.contains('peint-jour'); }
  function permis() { return mqPC.matches && !mqRM.matches && jour() && !D.hidden; }
  var P = 'html.ant:is(#_a #_b #_c #_d #_e,html) .ant-s > .fj';
  var st = D.createElement('style');
  st.textContent =
    P + '{position:absolute!important;left:0!important;right:0!important;top:calc(-1 * var(--an-pre,0px))!important;bottom:calc(-1 * var(--an-coupe,0px))!important;' +
      'width:auto!important;height:auto!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;z-index:-1!important;pointer-events:none!important;overflow:hidden!important;display:block!important;' +
      '-webkit-mask:linear-gradient(90deg,transparent,#000 1.6%,#000 98.4%,transparent);mask:linear-gradient(90deg,transparent,#000 1.6%,#000 98.4%,transparent)}' +
    P + ' > video{position:absolute!important;display:block!important;margin:0!important;padding:0!important;border:0!important;max-width:none!important;max-height:none!important;' +
      'object-fit:fill!important;opacity:0;transition:opacity .25s linear;pointer-events:none!important;background:transparent!important;' +
      // chaque vidéo n'est visible que sur son personnage (masque fondu) : autour, l'image nette du tableau reste visible
      '-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}' +
    P + ' > video.on{opacity:1}' +
    'html.ant:is(#_a #_b #_c #_d #_e,html) .ant-s.fj-on::after{z-index:-2!important}' +
    // nuit, tablette, téléphone, mouvement réduit : calque caché (même poids de sélecteur que la règle d'affichage)
    'html.ant:is(#_a #_b #_c #_d #_e,html):not(.peint-jour) .ant-s > .fj{display:none!important}' +
    '@media (max-width:1199.98px),(prefers-reduced-motion:reduce){' + P + '{display:none!important}}';
  D.head.appendChild(st);

  var tous = [];
  function jouer(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function charger(v) {
    if (v.getAttribute('src')) return;
    var m = 'url(' + v.dataset.src.replace('.mp4', '-masque.png') + ')';
    v.style.webkitMaskImage = m; v.style.maskImage = m;
    v.preload = 'auto'; v.src = v.dataset.src;
  }
  function maj(s) {
    s.vids.forEach(function (v) {
      var ok = permis() && (v.dataset.b === '1' ? s.vu > 0 : s.vu >= 0.35) && v.dataset.fini !== '1';
      if (ok) { charger(v); jouer(v); } else if (!v.paused) v.pause();
    });
  }
  [].forEach.call(D.querySelectorAll('.ant-s[data-an]'), function (sec) {
    var zs = Z[sec.getAttribute('data-an')]; if (!zs) return;
    var box = D.createElement('div'); box.className = 'fj'; box.setAttribute('aria-hidden', 'true');
    var s = { sec: sec, vids: [], vu: 0 };
    zs.forEach(function (z) {
      var v = D.createElement('video');
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = !!z.b; v.preload = 'none';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', '');
      v.tabIndex = -1; v.dataset.src = DOSSIER + z.f + '.mp4?v=' + V; v.dataset.b = z.b ? '1' : '0';
      v.style.left = z.x + '%'; v.style.top = z.y + '%'; v.style.width = z.w + '%'; v.style.height = z.h + '%';
      // la vidéo ne se montre qu'une fois lancée : dessous, le tableau est déjà sa première image
      v.addEventListener('playing', function () { v.classList.add('on'); });
      v.addEventListener('ended', function () { if (!v.loop) v.dataset.fini = '1'; });
      box.appendChild(v); s.vids.push(v);
    });
    sec.appendChild(box); sec.classList.add('fj-on');  // en dernier : le site place le contenu d'après le rang des enfants (:nth-child)
    tous.push(s);
  });
  if (!tous.length) return;
  // préparer la vidéo un peu avant que la section arrive ; la lancer quand elle est à l'écran
  var pres = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && permis()) { tous.forEach(function (s) { if (s.sec === e.target) s.vids.forEach(charger); }); pres.unobserve(e.target); } });
  }, { rootMargin: '60% 0px' });
  var vis = new IntersectionObserver(function (es) {
    es.forEach(function (e) { tous.forEach(function (s) { if (s.sec === e.target) { s.vu = e.isIntersecting ? e.intersectionRatio : 0; maj(s); } }); });
  }, { threshold: [0, 0.01, 0.2, 0.35, 0.5, 0.75, 1] });
  tous.forEach(function (s) { pres.observe(s.sec); vis.observe(s.sec); });
  function tout() { tous.forEach(maj); }
  new MutationObserver(tout).observe(H, { attributes: true, attributeFilter: ['class'] });
  [mqPC, mqRM].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', tout); else if (m.addListener) m.addListener(tout); });
  D.addEventListener('visibilitychange', tout);
  }
})();

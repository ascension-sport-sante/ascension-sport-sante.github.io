/* Médaillons vivants de la Méthode — ordinateur (≥ 1200 px), mode jour.
   Au survol (ou au clavier) d'un des quatre médaillons du grand cadre « Vous », le personnage peint bouge :
   un court début qui part exactement de l'image du médaillon, puis une boucle sans coupure.
   Quand on s'en va, l'image fixe revient. Les vidéos (256 px, 290 Ko en tout) ne se chargent qu'au premier mouvement de souris, une fois la page chargée.
   Nuit, tablette, téléphone, mouvement réduit, mode « Aa » : rien ne bouge. */
(function () {
  'use strict';
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); } else { go(); }
  function go() {
  var D = document, H = D.documentElement, W = window;
  if (W.__mm || !H.classList.contains('ant')) return; W.__mm = 1;
  var venn = D.querySelector('#grades .venn.constel'); if (!venn) return;
  var NOMS = ['muscles', 'genou', 'coeur', 'cerveau'], DOSSIER = '/fond/medf/anim/', V = '20270102a';
  var mqPC = W.matchMedia('(min-width: 1200px)'), mqRM = W.matchMedia('(prefers-reduced-motion: reduce)');
  function permis() { return mqPC.matches && !mqRM.matches && H.classList.contains('peint-jour') && !H.classList.contains('confort') && !D.hidden; }
  var st = D.createElement('style');
  st.textContent =
    '.mm-v{position:absolute;margin:0;padding:0;border:0;pointer-events:none;opacity:0;transition:opacity .2s linear;' +
      '-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}' +
    '.mm-v.on{opacity:1}' +
    '.mm-v>video{position:absolute;left:0;top:0;width:100%;height:100%;display:block;margin:0;padding:0;border:0;max-width:none;object-fit:fill;visibility:hidden;background:transparent;pointer-events:none}' +
    '.mm-v>video.vu{visibility:visible}' +
    'html:not(.peint-jour) .mm-v,html.confort .mm-v{display:none!important}' +
    '@media (max-width:1199.98px),(prefers-reduced-motion:reduce){.mm-v{display:none!important}}';
  D.head.appendChild(st);

  function video(loop) {
    var v = D.createElement('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = loop; v.preload = 'none'; v.tabIndex = -1;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', ''); v.setAttribute('aria-hidden', 'true');
    return v;
  }
  function jouer(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  // à la première image affichée de la vidéo (ou, à défaut, quand elle joue)
  function aLaPremiere(v, f) {
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function () { f(); });
    else v.addEventListener('playing', function once() { v.removeEventListener('playing', once); requestAnimationFrame(f); });
  }

  var meds = [];
  [].forEach.call(venn.querySelectorAll('.c-astre'), function (a) {
    var i = +a.getAttribute('data-i'), svg = a.querySelector('.c-med > svg'), nom = NOMS[i];
    if (!svg || !nom) return;
    var box = D.createElement('div'); box.className = 'mm-v'; box.setAttribute('aria-hidden', 'true');
    var masque = 'url(/fond/medf/' + nom + '-v2.webp)';    // même forme que l'image fixe : la vidéo ne déborde jamais du médaillon
    box.style.webkitMaskImage = masque; box.style.maskImage = masque;
    var vI = video(false), vB = video(true);
    box.appendChild(vI); box.appendChild(vB);
    svg.parentNode.insertBefore(box, svg.nextSibling);
    var m = { a: a, svg: svg, box: box, vI: vI, vB: vB, nom: nom, on: false, tFin: 0 };
    vI.addEventListener('ended', function () {
      if (!m.on) return;
      vB.currentTime = 0; jouer(vB);
      aLaPremiere(vB, function () { if (m.on) { vB.classList.add('vu'); vI.classList.remove('vu'); } });
    });
    meds.push(m);
  });
  if (!meds.length) return;

  // la vidéo se pose exactement sur l'image fixe (mêmes position et taille calculées que le médaillon)
  function caler() {
    meds.forEach(function (m) {
      var c = getComputedStyle(m.svg), b = m.box.style;
      b.left = c.left; b.top = c.top; b.width = c.width; b.height = c.height;
    });
  }
  caler();
  if (W.ResizeObserver) new ResizeObserver(caler).observe(venn);
  W.addEventListener('resize', caler);

  var charge = false;
  function charger() {
    if (charge || !permis()) return; charge = true;
    meds.forEach(function (m) {
      m.vI.preload = 'auto'; m.vI.src = DOSSIER + m.nom + '-intro.mp4?v=' + V;
      m.vB.preload = 'auto'; m.vB.src = DOSSIER + m.nom + '-boucle.mp4?v=' + V;
    });
  }
  // le médaillon « respire » (léger grossissement toutes les 3,6 s) : la vidéo suit exactement le même battement
  function synchro(m) {
    if (m.anim) { m.anim.cancel(); m.anim = null; }
    if (!m.svg.getAnimations || !m.box.animate) return;
    var a = m.svg.getAnimations().filter(function (x) { return x.animationName === 'g-recoit'; })[0];
    if (!a || !a.effect) return;
    try {
      var kf = a.effect.getKeyframes().map(function (k) { return { offset: k.computedOffset, easing: k.easing, scale: k.scale || '1' }; });
      var t = a.effect.getTiming();
      m.anim = m.box.animate(kf, { duration: t.duration, delay: t.delay, iterations: Infinity });
      if (a.startTime != null) m.anim.startTime = a.startTime;
      else { m.anim.pause(); m.anim.currentTime = a.currentTime; }
    } catch (e) { if (m.anim) { m.anim.cancel(); m.anim = null; } }
  }
  function demarrer(m) {
    if (m.on || !permis()) return;
    charger(); caler(); synchro(m); clearTimeout(m.tFin); m.on = true;
    m.vB.pause(); m.vB.classList.remove('vu');
    try { m.vI.currentTime = 0; } catch (e) {}
    jouer(m.vI);
    aLaPremiere(m.vI, function () { if (m.on) { m.vI.classList.add('vu'); m.box.classList.add('on'); } });
  }
  function arreter(m) {
    if (!m.on) return; m.on = false;
    m.box.classList.remove('on');
    clearTimeout(m.tFin);
    m.tFin = setTimeout(function () {
      if (m.on) return;
      m.vI.pause(); m.vB.pause(); m.vI.classList.remove('vu'); m.vB.classList.remove('vu');
      if (m.anim) { m.anim.cancel(); m.anim = null; }
    }, 260);
  }
  function med(t) { var a = t && t.closest ? t.closest('.c-astre') : null; for (var k = 0; k < meds.length; k++) if (meds[k].a === a) return meds[k]; return null; }
  venn.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch') return;
    charger();
    var m = med(e.target); if (m) demarrer(m);
  });
  venn.addEventListener('pointerout', function (e) {
    var m = med(e.target); if (!m) return;
    if (e.relatedTarget && m.a.contains(e.relatedTarget)) return;
    arreter(m);
  });
  venn.addEventListener('focusin', function (e) { var m = med(e.target); if (m) demarrer(m); });
  venn.addEventListener('focusout', function (e) { var m = med(e.target); if (m && !(e.relatedTarget && m.a.contains(e.relatedTarget))) arreter(m); });

  // chargement des vidéos au premier mouvement de souris après le chargement de la page (jamais avant)
  function premierMouvement(e) { if (e && e.pointerType === 'touch') return; D.removeEventListener('pointermove', premierMouvement); charger(); }
  function apresChargement() { D.addEventListener('pointermove', premierMouvement, { passive: true }); }
  if (D.readyState === 'complete') apresChargement(); else W.addEventListener('load', apresChargement);

  function tout() { if (!permis()) meds.forEach(arreter); }
  new MutationObserver(tout).observe(H, { attributes: true, attributeFilter: ['class'] });
  [mqPC, mqRM].forEach(function (q) { if (q.addEventListener) q.addEventListener('change', tout); else if (q.addListener) q.addListener(tout); });
  D.addEventListener('visibilitychange', tout);
  }
})();

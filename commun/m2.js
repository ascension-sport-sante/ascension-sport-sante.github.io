/* ASCENSION — couche téléphone (< 1200 px) : ordre des sections, vrais liens, menu, action de contact, fonds paresseux.
   Chargé seulement par le chargeur de <head> quand l'écran est étroit ; rien ici ne touche l'ordinateur. */
(function () {
  'use strict';
  var d = document, H = d.documentElement;
  if (!H.classList.contains('mob2')) return;
  var CH = location.pathname.replace(/index\.html$/, '');
  var ACCUEIL = CH === '/' || CH === '/en/';
  /* version anglaise (/en/) : mêmes pièces, libellés et adresses anglais */
  var EN = /^en/i.test(H.lang || ''), U = window.ASC_URL || {};
  function T(fr, en) { return EN ? en : fr; }
  function url(k, fr) { return U[k] || fr; }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function el(t, cls, at) { var e = d.createElement(t); if (cls) e.className = cls; if (at) for (var k in at) e.setAttribute(k, at[k]); return e; }

  /* Fonds peints : chargés seulement à l'approche (sauf le premier tableau, déjà demandé par le chargeur) */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('m2-on'); io.unobserve(e.target); } });
  }, { rootMargin: '700px 0px' }) : null;
  function paresseux(e) { if (io) io.observe(e); else e.classList.add('m2-on'); return e; }
  function bande(cls, deco) { return paresseux(el('div', 'm2-bd ' + cls, deco === false ? null : { 'aria-hidden': 'true' })); }

  /* Mot mis en valeur, sans toucher au texte */
  function accent(root, mot, dernier) {
    if (!root) return;
    var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, t = [];
    while ((n = w.nextNode())) t.push(n);
    if (dernier) t.reverse();
    for (var i = 0; i < t.length; i++) {
      var s = t[i].nodeValue, k = dernier ? s.lastIndexOf(mot) : s.indexOf(mot);
      if (k < 0) continue;
      var r = t[i].splitText(k); r.splitText(mot.length);
      var sp = el('span', 'm2-acc'); r.parentNode.insertBefore(sp, r); sp.appendChild(r);
      return sp;
    }
  }

  /* Accueil : présentation → Ilyas → bilan → parcours → pied de page, posés sur les quatre tableaux (disposition de l'ancien accueil téléphone) */
  function accueil() {
    var p = $('#p-accueil'); if (!p || p.m2) return; p.m2 = 1;
    var qui = $('#apropos', p), bil = $('#bilan-accueil', p), pre = $('#prestations', p);
    /* ordre réel (lecteurs d'écran, clavier) ; l'ancien script téléphone, lancé après, remet l'ancien ordre : on repasse derrière lui */
    function ordre() { if (qui && pre) p.insertBefore(qui, pre); if (bil && pre) p.insertBefore(bil, pre); }
    ordre(); d.addEventListener('DOMContentLoaded', ordre); addEventListener('load', ordre);
    /* repère des tableaux : la largeur réelle de la colonne (les coins peints restent à l'échelle exacte) */
    function larg() { var w = p.clientWidth; if (w) p.style.setProperty('--W', w + 'px'); }
    larg(); addEventListener('resize', larg, { passive: true });

    if (qui) {
      var fig = $('figure.photo-res', qui), wq = $('.wrap', qui), ct = $('.col-txt', qui);
      if (fig && wq && !$('.m2-scene', qui)) {
        /* trop tard : la section est déjà montrée par le secours, pas de second fondu */
        if (window.performance && performance.now() > 3800) d.documentElement.classList.add('m2-tard');
        var sc = el('div', 'm2-scene');
        wq.insertBefore(sc, wq.firstChild);
        sc.appendChild(fig);
        sc.appendChild(el('div', 'm2-cadre', { 'aria-hidden': 'true' }));
        $$('img', fig).forEach(function (i) { i.setAttribute('sizes', '(max-width:600px) 46vw, 270px'); });
      }
      /* surtitre au-dessus du portrait, nom dans le cartouche sous le cadre, « pas le bon coach » sur une seule plaque */
      var ey = ct && $(':scope > .eyebrow', ct), h2 = ct && $(':scope > h2', ct), sc2 = $('.m2-scene', qui);
      if (ey && sc2) sc2.parentNode.insertBefore(ey, sc2);
      if (h2 && !$('.m2-cart', ct)) { var k = el('div', 'm2-cart'); ct.insertBefore(k, h2); k.appendChild(h2); }
      var pt = $(':scope > h3.pasbon-t', ct), pl = $(':scope > ul.pasbon', ct);
      if (pt && pl && !$('.m2-pb', ct)) { var pb = el('div', 'm2-pb'); ct.insertBefore(pb, pt); pb.appendChild(pt); pb.appendChild(pl); }
      paresseux(qui);
    }
    if (bil) {
      accent($('.bh-t1', bil), T('on vous les montre', 'we show it to you'), true);
      /* le bilan en trois plaques (textes figés dans build.py, indépendants du déroulé de Méthode), puis un exemple dans la fenêtre des bilans, puis la mention « exemples fictifs » */
      var bw = $(':scope > .wrap', bil), DB = DONNEES[LG];
      if (bw && DB && DB.etapes && !$('.m2-bil', bw)) {
        var ob = el('ol', 'm2-pas-l m2-bil');
        (DB.bilan || [1, 2, 4].map(function (i) { return [i, DB.etapes[i]]; })).forEach(function (b) { if (b[1]) ob.appendChild(pas(b[1], b[0], false)); });
        var vb = el('button', 'm2-btn2 m2-bil-voir', { type: 'button', 'data-bilan': 'odette' }); vb.textContent = T('Voir ses bilans', 'See their assessments');
        var bn = $(':scope > .bh-n', bw), hi = histoire(bil, vb);
        /* sous l'exemple : ce que couvre la première séance (texte repris de la page, une seule source) */
        var dc = $('.bh-decouv', bil), dp = null;
        if (dc) { dp = el('p', 'm2-decouv'); dp.textContent = dc.textContent.replace(/\s+/g, ' ').trim(); }
        bw.insertBefore(paresseux(ob), bn || null); if (hi) bw.insertBefore(hi, bn || null); if (dp) bw.insertBefore(dp, bn || null); bw.insertBefore(vb, bn || null);
      }
      paresseux(bil);
    }
    if (pre) {
      if (!$('.m2-lierre', pre)) pre.insertBefore(el('div', 'm2-lierre', { 'aria-hidden': 'true' }), pre.firstChild);
      $$('a.card-p', pre).forEach(function (c) {
        var h = $('h3', c), t = $('.cp-tag', c);
        if (h && t && !$('.m2-t', c)) { var w = el('div', 'm2-t'); c.insertBefore(w, h); w.appendChild(h); w.appendChild(t); }
        if (!$('.m2-sc', c)) {
          var b = el('span', 'm2-sc', { 'aria-hidden': 'true' });
          b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/></svg>';
          c.appendChild(b);
        }
      });
      var qo = $('p.quiz-ouvre', pre);
      if (qo && !$('.m2-q1', qo)) { var q1 = accent($('button', qo), T('Vous hésitez\u00a0?', 'Not sure?')) || accent($('button', qo), T('Vous hésitez ?', 'Not sure?')); if (q1) q1.className = 'm2-q1'; }
      accent($('h2 .ti', pre), T('vous', 'you'));
      paresseux(pre);
    }
  }

  /* Accueil : les exemples de bilan racontés en accéléré (une personne après l'autre, sans choix de parcours).
     Ses 3 bilans se posent l'un sur l'autre, la frise avance, le chiffre monte ; « Voir ses bilans » ouvre ceux de la personne affichée.
     Léger : 3 images de 420 px par personne, chargées à l'approche ; rien ne tourne hors de l'écran, onglet caché ou fenêtre ouverte.
     Mouvement réduit : pas de défilement automatique, les 3 bilans sont posés (bouton lecture pour lancer). */
  function histoire(bil, voir) {
    var SLUG = { odette: 'eveil-senior', thomas: 'elan-adulte', julien: 'envol-adulte', lina: 'plume-enfant' };
    var MI = { odette: 5, thomas: 2280, julien: 234, lina: 5 };   /* valeurs lues sur les bilans à 6 semaines */
    var ET = EN ? [['at the start', 'Sept 7'], ['at 6 weeks', 'Oct 18'], ['at the end', 'Nov 29']]
                : [['au départ', '7 sept.'], ['à 6 semaines', '18 oct.'], ['à la fin', '29 nov.']];
    function tx(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
    function nb(e) { var v = parseInt(tx(e).replace(/[^\d]/g, ''), 10); return isNaN(v) ? null : v; }
    var gens = $$('.bh-pan', bil).map(function (p) {
      var b = $('[data-bilan]', p), nom = b && b.getAttribute('data-bilan'), c = $('.bh-chif', p);
      if (!nom || !SLUG[nom] || !c) return null;
      var g = { nom: nom, slug: SLUG[nom], who: tx($('.bh-who', p)), obj: tx($('.bh-obj', p)), d: nb($('.bh-d', c)), f: nb($('.bh-f', c)), u: tx($('small', c)), mi: MI[nom] };
      return g.d === null || g.f === null ? null : g;
    }).filter(Boolean);
    if (gens.length < 2) return null;
    var ex = tx($('.bh-ex', bil));
    var h = el('div', 'm2-hist', { role: 'group', 'aria-label': T('Exemples de bilan', 'Sample assessments') });
    h.innerHTML = '<div class="m2-hf" aria-hidden="true"><i class="m2-hp"></i><i class="m2-hp"></i><i class="m2-hp"></i>' + (ex ? '<span class="m2-hex"></span>' : '') + '</div>'
      + '<div class="m2-ht"><p class="m2-hw"></p><p class="m2-ho"></p><p class="m2-hc"><span class="vh"></span><span class="m2-hd"></span><span class="m2-hfl" aria-hidden="true">→</span><span class="vh"></span><span class="m2-hn"></span> <small></small></p></div>'
      + '<ol class="m2-hfr">' + ET.map(function (e) { return '<li><b aria-hidden="true"></b><span>' + e[0] + '</span><small>' + e[1] + '</small></li>'; }).join('') + '</ol>'
      + '<button type="button" class="m2-hpp"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="m2-hpp-p" d="M8 6v12M16 6v12"/><path class="m2-hpp-l" d="M8 5.5v13l11-6.5z"/></svg></button>';
    if (ex) $('.m2-hex', h).textContent = ex;
    var fs = $$('.m2-hp', h), fr = $('.m2-hfr', h), lis = $$('li', fr), pp = $('.m2-hpp', h);
    var W = $('.m2-hw', h), O = $('.m2-ho', h), D = $('.m2-hd', h), N = $('.m2-hn', h), U = $('.m2-hc small', h), V = $$('.m2-hc .vh', h);
    V[0].textContent = T('De ', 'From '); V[1].textContent = T(' à ', ' to ');
    var RM = true;   /* téléphone sobre : les 3 bilans restent posés, rien ne défile */
    var P = { main: RM, hors: true, cache: d.hidden }, cur = 0, pas = -1, tm = 0, due = 0, reste = 0, vu = false, cpt = 0;
    function nuit() { return !H.classList.contains('clair'); }
    function img(g, k) { return '/sys/bilans/m/' + g.slug + '-' + k + (nuit() ? '-nuit' : '') + '.webp'; }
    function charger(g) { [1, 2, 3].forEach(function (k) { var i = new Image(); i.decoding = 'async'; i.src = img(g, k); }); }
    function fonds() { var g = gens[cur]; fs.forEach(function (f, j) { f.style.setProperty('background-image', 'url("' + img(g, j + 1) + '")', 'important'); }); }
    function compter(a, b) {
      cancelAnimationFrame(cpt); if (RM || a === b) { N.textContent = b; return; }
      var t0 = performance.now();
      (function f(t) { var k = Math.min(1, (t - t0) / 900); N.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) cpt = requestAnimationFrame(f); })(t0);
    }
    function etape(i) {
      fr.style.setProperty('--p', i / 2); fr.setAttribute('data-e', i);
      lis.forEach(function (l, j) { l.classList.toggle('on', j <= i); });
      fs.forEach(function (f, j) { f.classList.toggle('pose', j <= i); f.classList.toggle('dessous', j < i); f.classList.remove('part'); });
    }
    function montrer(i, fin) {
      var g = gens[cur = i]; fonds(); voir.setAttribute('data-bilan', g.nom);
      W.textContent = g.who; O.textContent = g.obj; D.textContent = g.d; U.textContent = g.u;
      h.classList.toggle('m2-h0', !fin); N.textContent = fin ? g.f : g.d; etape(fin ? 2 : 0);
    }
    /* 0 : 1er bilan ; 1 : 6 semaines ; 2 : la fin ; 3 : les feuilles s'en vont, personne suivante */
    var DUREE = [2300, 2300, 3600, 420];
    function avancer() {
      tm = 0; pas = (pas + 1) % 4; var g = gens[cur];
      if (pas === 0) { montrer((cur + (vu ? 1 : 0)) % gens.length, false); vu = true; }
      else if (pas === 1) { etape(1); compter(g.d, g.mi); }
      else if (pas === 2) { etape(2); compter(g.mi, g.f); h.classList.remove('m2-h0'); charger(gens[(cur + 1) % gens.length]); }
      else { fs.forEach(function (f) { f.classList.add('part'); }); }
      planifier(DUREE[pas]);
    }
    function planifier(ms) { reste = ms; if (!arret()) { due = Date.now() + ms; tm = setTimeout(avancer, ms); } }
    function arret() { return P.main || P.hors || P.cache || H.classList.contains('bilv-on'); }
    function maj() {
      if (arret()) { if (tm) { clearTimeout(tm); tm = 0; reste = Math.max(0, due - Date.now()); } }
      else if (!tm) { if (pas < 0) avancer(); else { due = Date.now() + reste; tm = setTimeout(avancer, reste); } }
      pp.setAttribute('aria-label', P.main ? T('Lancer le défilement des exemples', 'Play the examples') : T('Mettre en pause le défilement des exemples', 'Pause the examples'));
      h.classList.toggle('m2-hpause', P.main);
    }
    pp.addEventListener('click', function () { P.main = !P.main; maj(); });
    /* toucher les feuilles = voir ses bilans */
    $('.m2-hf', h).addEventListener('click', function () { voir.click(); });
    d.addEventListener('visibilitychange', function () { P.cache = d.hidden; maj(); });
    new MutationObserver(function (m) { if (pas >= 0 || RM) fonds(); maj(); }).observe(H, { attributes: true, attributeFilter: ['class'] });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { P.hors = !e.isIntersecting; if (e.isIntersecting && !h.m2c) { h.m2c = 1; charger(gens[cur]); if (RM) montrer(0, true); } maj(); });
    }, { threshold: 0.35 }).observe(h); else { P.hors = false; }
    montrer(0, true);                  /* état posé tant que l'histoire n'a pas commencé (images posées à l'approche seulement) */
    fs.forEach(function (f) { f.style.removeProperty('background-image'); });
    maj();
    return h;
  }

  /* Mots à ne jamais couper (balisage seulement, texte inchangé) */
  function insecable(root, mot) {
    if (!root || $('.m2-nw', root)) return;
    var sp = accent(root, mot); if (sp) sp.className = 'm2-nw';
  }

  /* Bouton d'appel : le libellé forme un seul bloc (le numéro ne se coupe jamais) */
  function appelLib() {
    var ap = $('#p-accueil .hero .h-appel'); if (!ap || $('.m2-lib', ap)) return;
    var lib = el('span', 'm2-lib');
    [].slice.call(ap.childNodes).forEach(function (n) { if (n.nodeType === 3 || (n.nodeType === 1 && n.tagName.toLowerCase() !== 'svg')) lib.appendChild(n); });
    ap.appendChild(lib); insecable(lib, '07 82 34 87 91');
  }

  /* Accueil : les quatre parcours sont de vrais liens (plus de volet qui se déplie) */
  function cartesLiens() {
    $$('#prestations .card-p').forEach(function (c) {
      c.removeAttribute('role'); c.removeAttribute('aria-expanded'); c.removeAttribute('aria-controls');
    });
  }
  addEventListener('keydown', function (e) {
    if (e.key === ' ' && e.target.closest && e.target.closest('#prestations .card-p')) e.stopPropagation();
  }, true);

  /* Menu : « Accueil » en tête ; vrais médaillons sur les quatre parcours (CSS) */
  /* clair / sombre : rangé dans le menu, à côté de « Fermer » (la barre du haut garde le téléphone et « Menu ») */
  function themeMenu(som) {
    var tete = som && $('.sm-tete', som), x = tete && $('.som-x', tete), t = $('header.top .theme-btn');
    if (!x || !t) return;
    tete.insertBefore(t, x);
  }
  function menu() {
    var som = $('#sommaire'), corps = som && $('.sm-corps', som);
    themeMenu(som);
    if (!corps || $('.m2-sm-acc', corps)) return;
    var modele = $('.sm-liste a', corps), a;
    if (modele) {
      a = modele.cloneNode(true);
      ['data-id', 'aria-current', 'id'].forEach(function (k) { a.removeAttribute(k); });
      a.classList.remove('sm-ici', 'ici', 'on');
      var t = $('.t', a) || $('span', a);
      if (t) t.textContent = T('Accueil', 'Home'); else a.textContent = T('Accueil', 'Home');
      $$('.sm-ici', a).forEach(function (x) { x.remove(); });
    } else { a = el('a', 'sm-l'); a.textContent = T('Accueil', 'Home'); }
    a.setAttribute('href', url('accueil', '/'));
    if (ACCUEIL) a.setAttribute('aria-current', 'page');
    var ul = el('ul', 'sm-liste m2-sm-acc'), li = el('li');
    li.appendChild(a); ul.appendChild(li);
    corps.insertBefore(ul, corps.firstChild);
    /* ce qui était dans le pied de page : situations particulières, téléphone, liens légaux (le pied ne garde qu'une ligne) */
    function lien(href, txt) {
      var x = el('a', 'sm-l', { href: href }); x.innerHTML = '<span class="t"></span><span class="sm-ch" aria-hidden="true">›</span>';
      $('.t', x).textContent = txt;
      if (CH === href) { x.setAttribute('aria-current', 'page'); x.classList.add('ici'); var ic = el('span', 'sm-ici', { 'aria-hidden': 'true' }); ic.textContent = T('Vous êtes ici', 'You are here'); x.appendChild(ic); }
      return x;
    }
    var site = $$(':scope > ul.sm-liste', corps).filter(function (u) { return u !== ul; }).pop();
    if (site && !$('.m2-sm-sit', corps)) {
      var t = el('p', 'sm-ey m2-sm-sit-t'); t.textContent = T('Situations particulières', 'Specific situations');
      var us = el('ul', 'sm-liste m2-sm-sit');
      (EN ? [['/en/exercise-on-prescription/', 'Exercise on prescription'], ['/en/back-pain/', 'Back pain'], ['/en/exercise-after-illness/', 'Exercising again after an illness'], ['/en/fitness-after-60/', 'After 60']]
        : [['/sport-sur-ordonnance/', 'Sport sur ordonnance'], ['/mal-de-dos/', 'Mal de dos'], ['/reprise-apres-maladie/', 'Reprendre après une maladie'], ['/coach-sportif-senior/', 'Après 60 ans']])
        .forEach(function (x) { var l = el('li'); l.appendChild(lien(x[0], x[1])); us.appendChild(l); });
      site.parentNode.insertBefore(t, site.nextSibling); t.parentNode.insertBefore(us, t.nextSibling);
    }
    var aides = $('.sm-aides', corps), mail = aides && $('a.sm-mail:not(.sm-lang)', aides);
    if (aides && !$('.m2-sm-tel', aides)) {
      var tel = el('a', 'sm-mail m2-sm-tel', { href: 'tel:+33782348791' }); tel.textContent = T('07 82 34 87 91', '+33 7 82 34 87 91');
      aides.insertBefore(tel, mail || null);
    }
    if (!$('.m2-sm-leg', corps)) {
      var lg = el('p', 'm2-sm-leg');
      [[url('mentions', '/mentions-legales/'), T('Mentions légales', 'Legal notice (in French)')], [url('confidentialite', '/confidentialite/'), T('Confidentialité', 'Privacy')], [url('cgv', '/cgv/'), T('Conditions de vente', 'Terms of sale (in French)')]]
        .forEach(function (x) { var l = el('a', '', { href: x[0] }); l.textContent = x[1]; lg.appendChild(l); });
      corps.appendChild(lg);
    }
  }
  function guetteMenu() {
    menu();
    d.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.som-btn, .nv-menu-btn')) { H.classList.add('m2-som'); setTimeout(menu, 0); setTimeout(menu, 80); setTimeout(menu, 300); }
    }, true);
    /* médaillons du menu : on les charge dès que le doigt (ou le clavier) approche du bouton, pas avant */
    ['pointerdown', 'touchstart', 'focusin'].forEach(function (t) {
      d.addEventListener(t, function (e) { if (e.target.closest && e.target.closest('.som-btn, .nv-menu-btn')) H.classList.add('m2-som'); }, { capture: true, passive: true });
    });
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () { var s = $('#sommaire'); if (s && $('.sm-corps', s)) menu(); });
      mo.observe(d.body, { childList: true });
      var s0 = $('#sommaire'); if (s0) mo.observe(s0, { childList: true });
    }
  }

  /* Être appelé : sur l'accueil (formulaire retiré), le menu mène à la page « Être appelé » */
  d.addEventListener('click', function (e) {
    if (!ACCUEIL || !e.target.closest) return;
    var b = e.target.closest('.som .sm-cta');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    location.href = url('reserver', '/etre-appele/');
  }, true);

  /* Données officielles (étapes de Méthode) : recopiées à la fabrication depuis ces deux pages, jamais à la main */
  var DONNEES = {"fr":{"etapes":[["Étape 1","On s’appelle","Vous me dites ce qui vous amène et on fixe une heure chez vous."],["Étape 2","La séance découverte","Une heure pour découvrir ma méthode, puis vous choisissez la suite."],["Étape 3","Vos objectifs, ensemble","On définit vos objectifs grâce à un bilan et plusieurs tests."],["Étape 4","Des séances sur mesure","Adaptées à votre forme du jour, chez vous, avec le matériel que j’apporte."],["Étape 5","Vos progrès, suivis","Un bilan est refait régulièrement pour mesurer vos progrès et adapter les séances."]],"bilan":[[1,["Étape 2","Le bilan, chez vous","Votre santé, vos habitudes, puis des tests simples qui donnent votre point de départ."]],[2,["Étape 3","Vos objectifs, ensemble","Des objectifs concrets, qui comptent pour vous."]],[4,["Étape 5","Vos progrès, en chiffres","On refait les tests régulièrement : vous voyez clairement ce qui a changé."]]]},"en":{"etapes":[["Step 1","We talk on the phone","You tell me what brings you, and we set a time at your home."],["Step 2","The discovery session","One hour to discover my method, then you choose what comes next."],["Step 3","Your goals, together","We set your goals using an assessment and several tests."],["Step 4","Tailor-made sessions","Adapted to how you feel that day, at your home, with the equipment I bring."],["Step 5","Your progress, tracked","An assessment is repeated regularly to measure your progress and adapt the sessions."]],"bilan":[[1,["Step 2","The assessment, at your home","Your health, your habits, then simple tests that give your starting point."]],[2,["Step 3","Your goals, together","Concrete goals that matter to you."]],[4,["Step 5","Your progress, in figures","We repeat the tests regularly: you see clearly what has changed."]]]}};
  var LG = /^en/i.test(H.lang || '') ? 'en' : 'fr';
  var L = { fr: { etapes: 'Comment ça se passe ?', lienTarifs: '/tarifs/', fermer: 'Fermer', prec: 'Formule précédente', suiv: 'Formule suivante', glisser: 'glissez pour comparer' }, en: { etapes: 'How does it work?', lienTarifs: url('tarifs', '/en/pricing/'), fermer: 'Close', prec: 'Previous plan', suiv: 'Next plan', glisser: 'swipe to compare' } }[LG];
  function sansAccent(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }

  /* Fenêtre commune (détail d'une formule…) : thème du site, titre, croix 44 px, défilement interne ; Échap, focus gardé puis rendu */
  var DLG = null;
  /* nav (facultatif) : { prec: fn|null, suiv: fn|null, pos: '2 / 4', sens: -1|1 } — flèches dans l'en-tête, bouton d'action et position dans un pied fixe, glissé horizontal et flèches du clavier */
  function fenetre(titre, sous, corps, retour, nav) {
    if (!DLG) {
      var FLD = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      DLG = el('dialog', 'm2-dlg', { 'aria-labelledby': 'm2-dlg-t' });
      DLG.innerHTML = '<div class="m2-dlg-h"><div class="m2-dlg-tt"><h2 id="m2-dlg-t"></h2><p class="m2-dlg-s"></p></div><div class="m2-dlg-nav" hidden><button type="button" class="m2-dlg-p">' + FL + '</button><button type="button" class="m2-dlg-n">' + FLD + '</button></div><button type="button" class="m2-dlg-x"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div><div class="m2-dlg-b"></div><div class="m2-dlg-f" hidden></div>';
      $('.m2-dlg-x', DLG).setAttribute('aria-label', L.fermer);
      $('.m2-dlg-p', DLG).setAttribute('aria-label', L.prec);
      $('.m2-dlg-n', DLG).setAttribute('aria-label', L.suiv);
      d.body.appendChild(DLG);
      var aller = function (s) { var n = DLG.m2Nav; if (n && n[s < 0 ? 'prec' : 'suiv']) n[s < 0 ? 'prec' : 'suiv'](); };
      $('.m2-dlg-p', DLG).addEventListener('click', function () { aller(-1); });
      $('.m2-dlg-n', DLG).addEventListener('click', function () { aller(1); });
      DLG.addEventListener('keydown', function (e) {
        if (!DLG.m2Nav || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); aller(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); aller(1); }
      });
      var gx = null, gy = 0;
      DLG.addEventListener('touchstart', function (e) { gx = DLG.m2Nav && e.touches.length === 1 ? e.touches[0].clientX : null; gy = gx === null ? 0 : e.touches[0].clientY; }, { passive: true });
      DLG.addEventListener('touchend', function (e) {
        if (gx === null) return;
        var t = e.changedTouches[0], dx = t.clientX - gx, dy = t.clientY - gy; gx = null;
        if (Math.abs(dx) > 56 && Math.abs(dx) > 1.6 * Math.abs(dy)) aller(dx < 0 ? 1 : -1);
      }, { passive: true });
      $('.m2-dlg-x', DLG).addEventListener('click', function () { DLG.close(); });
      /* « Choisir … » dans la fenêtre : on la ferme avant que le site n'ouvre « Je vous rappelle » (sinon la demande s'ouvre cachée dessous) */
      window.addEventListener('click', function (e) {
        if (DLG.open && e.target.closest && e.target.closest('.m2-dlg a.btn[href="#contact"], .m2-dlg a.btn[href="#reserver"]')) { DLG.m2Retour = null; DLG.close(); }
      }, true);
      DLG.addEventListener('click', function (e) { if (e.target === DLG) DLG.close(); });
      DLG.addEventListener('close', function () {
        H.classList.remove('m2-dlg-on');
        var r = DLG.m2Retour; DLG.m2Retour = null;
        if (r && r.isConnected) { try { r.focus({ preventScroll: true }); } catch (x) { r.focus(); } }
      });
    }
    $('#m2-dlg-t', DLG).textContent = titre;
    var s = $('.m2-dlg-s', DLG); s.innerHTML = sous || ''; s.hidden = !sous;
    var b = $('.m2-dlg-b', DLG); b.innerHTML = ''; b.appendChild(corps); b.scrollTop = 0;
    var nv = $('.m2-dlg-nav', DLG), f = $('.m2-dlg-f', DLG), P = $('.m2-dlg-p', DLG), N = $('.m2-dlg-n', DLG);
    DLG.m2Nav = nav || null;
    DLG.classList.toggle('m2-dlg-nv', !!nav);
    nv.hidden = !nav; f.innerHTML = ''; f.hidden = !nav;
    if (nav) {
      P.disabled = !nav.prec; N.disabled = !nav.suiv;
      var act = $('.m2-dlg-act', b);
      if (act) f.appendChild(act);
      f.appendChild(el('p', 'm2-dlg-pos')).textContent = nav.pos + ' · ' + L.glisser;
      if (nav.sens && DLG.open) {
        [b, $('.m2-dlg-tt', DLG)].forEach(function (x) { x.classList.remove('m2-gl-p', 'm2-gl-n'); void x.offsetWidth; x.classList.add(nav.sens < 0 ? 'm2-gl-p' : 'm2-gl-n'); });
      }
    }
    DLG.m2Retour = retour || DLG.m2Retour || d.activeElement;
    H.classList.add('m2-dlg-on');
    var deja = DLG.open;
    if (!deja) { if (DLG.showModal) DLG.showModal(); else DLG.setAttribute('open', ''); }
    var a = d.activeElement;
    if (!deja || !a || !DLG.contains(a) || a.disabled) {
      var cible = !deja ? $('.m2-dlg-x', DLG) : (nav && nav.prec && !P.disabled && a === N ? P : nav && nav.suiv && !N.disabled ? N : nav && nav.prec ? P : $('.m2-dlg-x', DLG));
      try { cible.focus({ preventScroll: true }); } catch (x) {}
    }
  }

  /* « Vous hésitez ? » : le questionnaire s'ouvre dans une fenêtre, comme sur ordinateur (même parchemin, même croix, même progression).
     Fenêtre native : Échap et le retour d'Android la ferment, le focus reste dedans puis revient au bouton ; toucher hors du panneau ferme aussi. */
  function quizFenetre() {
    var b = $('#prestations .quiz-ouvre button'), q = $('#quiz-bloc');
    if (!b || !q || q.m2) return; q.m2 = 1;
    var place = q.parentNode, suite = q.nextSibling, D = null, dep = null;
    function croix() { return $('.quiz-x', q); }
    function ouvrir() {
      if (!D) {
        D = el('dialog', 'm2-qdlg', { 'aria-labelledby': 'quiz-t' });
        d.body.appendChild(D);
        D.addEventListener('click', function (e) { if (e.target === D) D.close(); });
        D.addEventListener('close', ranger);
      }
      q.hidden = false; b.setAttribute('aria-expanded', 'true');
      if (q.parentNode !== D) D.appendChild(q);
      var k = croix(); if (k) k.hidden = false;
      H.classList.add('m2-dlg-on');
      if (!D.open) { if (D.showModal) D.showModal(); else D.setAttribute('open', ''); }
      D.scrollTop = 0;
      var f = $('.q-etape:not([hidden]) button[aria-pressed="true"]', q) || $('.q-etape:not([hidden]) button', q);
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
    }
    function ranger() {
      H.classList.remove('m2-dlg-on');
      q.hidden = true; b.setAttribute('aria-expanded', 'false');
      if (q.parentNode !== place) place.insertBefore(q, suite);
      var k = croix(); if (k) k.hidden = true;
      try { (dep || b).focus({ preventScroll: true }); } catch (e) {}
      dep = null;
    }
    function fermer() { if (D && D.open) { if (D.close) D.close(); else { D.removeAttribute('open'); ranger(); } } }
    b.addEventListener('click', function () { if (!q.hidden) ouvrir(); else fermer(); });
    /* le bouton du haut de l'accueil ouvre les mêmes deux questions, sans faire défiler la page ; sans script, il descend aux parcours */
    var hp = $('#p-accueil a.h-parcours');
    if (hp && !hp.m2q) {
      hp.m2q = 1; hp.setAttribute('aria-haspopup', 'dialog');
      hp.addEventListener('click', function (e) { e.preventDefault(); dep = hp; ouvrir(); });
    }
    /* Une question par « page » : la fenêtre passe à la page suivante dès qu'on répond (glissement doux, sans défilement) ;
       « Retour » revient à la question 1, « Recommencer » repart du début. */
    var E1 = $('.q-etape[data-e="1"]', q), E2 = $('.q-etape[data-e="2"]', q), R = $('.q-res', q), P = $('.q-prog', q), page = 1;
    if (E2 && !$('.m2-q-ret', E2)) {
      var rt = el('button', 'm2-q-ret', { type: 'button' });
      rt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + T('Retour', 'Back') + '</span>';
      E2.appendChild(rt);
    }
    function aller(n, sens) {
      var av = page; page = n;
      if (D) D.setAttribute('data-page', n);
      if (P) [].forEach.call(P.children, function (x, i) { x.className = i < (n > 1 ? 2 : 1) ? 'on' : ''; });
      var cible = n === 3 ? R : n === 2 ? E2 : E1;
      if (D && D.open && cible && n !== av) {
        cible.classList.remove('m2-q-av', 'm2-q-ar'); void cible.offsetWidth;
        cible.classList.add(sens < 0 ? 'm2-q-ar' : 'm2-q-av');
        D.scrollTop = 0;
        var f = n === 3 ? $('a.q-voir', R) : ($('button[aria-pressed="true"]', cible) || $('button', cible));
        if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      }
    }
    q.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null;
      if (!t) return;
      if (t.classList.contains('quiz-x')) fermer();
      else if (t.classList.contains('m2-q-ret')) aller(1, -1);
      else if (t.classList.contains('q-re')) aller(1, -1);
      else if (t.hasAttribute('data-pour')) aller(R && !R.hidden ? 3 : 2, 1);
      else if (t.hasAttribute('data-p')) aller(3, 1);
    });
    var ouvrir0 = ouvrir;
    ouvrir = function () { ouvrir0(); aller(R && !R.hidden ? 3 : (page === 2 && E2 && !E2.hidden ? 2 : 1), 0); };
    if (location.hash === '#trouver' || !q.hidden) setTimeout(function () { if (!(D && D.open)) ouvrir(); }, 0);
  }


  /* « Comment ça se passe ? » : les cinq étapes réelles de Méthode, sur plaques (anneau + médaillon), avant la FAQ */
  var MED_ETAPES = ['lampe', 'maison', 'objectif', 'halteres', 'progression'];
  /* une étape : petit médaillon à gauche, texte à droite, sur une plaque (textes de la page Méthode, inchangés) */
  function pas(e, i, num) {
    var li = el('li', 'm2-pas');
    li.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_ETAPES[i] || 'suivi') + '.webp)');
    li.innerHTML = '<span class="m2-k" aria-hidden="true"></span><div class="m2-pas-t">' + (num ? '<small></small>' : '') + '<h3></h3><p></p></div>';
    if (num) $('small', li).innerHTML = e[0];
    $('h3', li).innerHTML = e[1]; $('p', li).innerHTML = e[2];
    return li;
  }
  /* Votre première séance (parcours + Tarifs) : le bloc écrit dans la page est la seule source.
     Version courte : les quatre temps (titres) puis l'essentiel sur une ligne. */
  function premiereCourte() {
    var b = $('main .ps1'); if (!b) return null;
    var hs = $$('.ps1-l > li > h3', b); if (!hs.length) return null;
    var fr = d.createDocumentFragment(), o = el('ol', 'm2-ps1');
    hs.forEach(function (h) { var li = el('li'); li.textContent = h.textContent.trim(); o.appendChild(li); });
    fr.appendChild(o);
    var cs = $$('.ps1-f > li[data-court]', b); if (!cs.length) cs = $$('.ps1-f > li', b);
    var fa = cs.map(function (x, i) { var t = x.textContent.trim(); return i ? t.charAt(0).toLowerCase() + t.slice(1) : t; });
    if (fa.length) { var f = el('p', 'm2-ps1-f'); f.textContent = fa.join(' · '); fr.appendChild(f); }
    return fr;
  }
  function etapes() {
    var D = DONNEES[LG];
    if (!D || !D.etapes || !D.etapes.length) return null;
    var s = el('section', 'sec m2-etapes', { 'aria-labelledby': 'm2-et-t' });
    s.innerHTML = '<div class="wrap"><div class="m2-9 m2-et-titre"><p class="eyebrow">' + T('Le déroulé', 'The process') + '</p><h2 id="m2-et-t"></h2></div><ol class="m2-pas-l"></ol></div>';
    $('h2', s).textContent = L.etapes;
    paresseux($('.m2-et-titre', s));
    var ol = $('ol', s);
    D.etapes.forEach(function (e, i) { ol.appendChild(pas(e, i, true)); });
    paresseux(ol);
    return s;
  }

  /* Titre posé dans la zone calme du haut d'un tableau quand il y tient ; sinon il passe au-dessus, sur la pierre (fond prolongé) */
  var plafonds = [];
  function plafond(tete, zone) {
    var h = $('h2', tete), b = $('.m2-bd', tete);
    if (!h || !b) return;
    tete.style.setProperty('--m2-x0', zone[0]); tete.style.setProperty('--m2-x1', zone[1]);
    plafonds.push(function () {
      tete.classList.add('m2-sur');
      var ok = h.getBoundingClientRect().height + 10 <= b.getBoundingClientRect().height * zone[2] && h.scrollWidth <= h.clientWidth + 1;
      if (!ok) tete.classList.remove('m2-sur');
    });
  }
  var attPl = 0;
  function majPlafonds() {
    if (attPl) return; attPl = 1;
    requestAnimationFrame(function () { attPl = 0; plafonds.forEach(function (f) { f(); }); });
  }

  /* Parcours : chaque section posée sur les bandes de son tableau (lots 02 à 05) */
  var PARC = { 'p-sante': 'eveil', 'p-forme': 'elan', 'p-envol': 'envol', 'p-enfants': 'plume' };
  function neuf(e, cls) { if (e) { e.classList.add('m2-9'); cls.split(' ').forEach(function (c) { e.classList.add(c); }); } return e; }
  function decor(cls) { return el('div', 'm2-fx ' + cls, { 'aria-hidden': 'true' }); }
  var FL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';

  /* Carrousel (citations, étapes, vertus) : une carte à la fois, glissé (accroche), boutons précédente / suivante, position lue.
     o.liste : garde la sémantique de liste (ol) ; o.un : nom d'une carte ; o.change(i) : appelé quand la carte affichée change */
  function carrousel(z, box, o) {
    o = o || {};
    var it = $$(o.sel || ':scope > figure', z);
    if (it.length < 2 || $('.m2-car', box)) return;
    z.setAttribute('tabindex', '0'); z.classList.add('m2-car-z');
    if (!o.liste) {
      z.setAttribute('role', 'region'); z.setAttribute('aria-roledescription', 'carrousel');
      if (!z.getAttribute('aria-label')) z.setAttribute('aria-label', o.nom || T('Citations', 'Quotes'));
      it.forEach(function (f, i) { if (f.tagName !== 'ARTICLE') f.setAttribute('role', 'group'); f.setAttribute('aria-roledescription', o.un || 'citation'); f.setAttribute('aria-label', (i + 1) + ' sur ' + it.length); });
    }
    var nav = el('div', 'm2-car');
    nav.innerHTML = '<button type="button" class="m2-car-b" data-d="-1">' + FL + '</button><span class="m2-car-n" aria-live="polite"></span><button type="button" class="m2-car-b" data-d="1">' + FL.replace('M15 5l-7 7 7 7', 'M9 5l7 7-7 7') + '</button>';
    var n = $('.m2-car-n', nav), bs = $$('button', nav), cur = -1, raf = 0;
    bs[0].setAttribute('aria-label', o.prec || T('Citation précédente', 'Previous quote')); bs[1].setAttribute('aria-label', o.suiv || T('Citation suivante', 'Next quote'));
    box.appendChild(nav);
    function maj() {
      raf = 0;
      var i = Math.max(0, Math.min(it.length - 1, Math.round(z.scrollLeft / Math.max(1, z.clientWidth))));
      if (i === cur) return; cur = i;
      n.textContent = (i + 1) + '\u00a0/\u00a0' + it.length;
      bs[0].setAttribute('aria-disabled', i === 0 ? 'true' : 'false'); bs[1].setAttribute('aria-disabled', i === it.length - 1 ? 'true' : 'false');
      if (o.change) o.change(i);
    }
    z.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true });
    nav.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b || b.getAttribute('aria-disabled') === 'true') return;
      var j = Math.max(0, Math.min(it.length - 1, cur + (+b.getAttribute('data-d'))));
      z.scrollTo({ left: j * z.clientWidth, behavior: 'auto' });
    });
    maj();
  }

  /* Cercle animé de l'anneau : la lune du PC en boucle vidéo légère, chargée après l'affichage,
     lue seulement quand elle est à l'écran ; image fixe si animations réduites, mode confort ou économie de données */
  function lune(om, k) {
    var mq = matchMedia('(prefers-reduced-motion: reduce)'), eco = navigator.connection && navigator.connection.saveData;
    function calme() { return mq.matches || H.classList.contains('confort'); }
    if (eco || calme() || !('IntersectionObserver' in window)) return;
    var v = document.createElement('video'), vu = false;
    v.className = 'm2-lv'; v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = 'none';
    ['muted', 'playsinline', 'disablepictureinpicture', 'disableremoteplayback'].forEach(function (a) { v.setAttribute(a, ''); });
    v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.addEventListener('playing', function () { v.classList.add('m2-lv-on'); });
    function joue() {
      if (vu && !document.hidden && !calme()) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
      else { v.pause(); if (calme()) v.classList.remove('m2-lv-on'); }
    }
    function charge() {
      v.src = '/fond/m/lune/' + k + '.mp4'; om.appendChild(v);
      new IntersectionObserver(function (es) { vu = es[es.length - 1].isIntersecting; joue(); }).observe(om);
      document.addEventListener('visibilitychange', joue);
      if (mq.addEventListener) mq.addEventListener('change', joue);
    }
    function plusTard() { if ('requestIdleCallback' in window) requestIdleCallback(charge, { timeout: 1500 }); else setTimeout(charge, 600); }
    if (document.readyState === 'complete') plusTard(); else addEventListener('load', plusTard, { once: true });
  }

  function parcours() {
    var p = $('#p-sante, #p-forme, #p-envol, #p-enfants');
    if (!p || p.m2) return; p.m2 = 1;
    H.classList.add('m2-parc', 'm2-' + PARC[p.id]);
    function larg() { var w = p.clientWidth; if (w) p.style.setProperty('--W', w + 'px'); }
    larg(); addEventListener('resize', larg, { passive: true });

    /* 01 Ouverture : haut du tableau + médaillon réel dans l'anneau ; surtitre et titre dans le cartouche ; textes et appel dans le panneau ; socle */
    var hero = $('section.p-hero', p), tx = hero && $('.txt', hero);
    if (tx && !$('.m2-oh', hero)) {
      var haut = decor('m2-oh m2-ouvm'), om = haut.appendChild(el('span', 'm2-om')); lune(om, PARC[p.id]);
      hero.insertBefore(haut, $('.wrap', hero));
      var ti = neuf(el('div'), 'm2-ot'), pa = neuf(el('div'), 'm2-op');
      var ey = $(':scope > .eyebrow', tx), h1 = $(':scope > h1, :scope > h2', tx);
      [].slice.call(tx.children).forEach(function (c) {
        if (c === ey || c === h1) ti.appendChild(c); else if (!c.classList.contains('moonbox')) pa.appendChild(c);
      });
      tx.insertBefore(pa, tx.firstChild); tx.insertBefore(ti, pa);
      hero.appendChild(decor('m2-obas'));
    }

    /* 02 Ce qui vous retient : cartouche, une carte peinte par inquiétude, lien bilan sur la pierre, décor du bas */
    var aida = $('section.aida', p);
    if (aida) {
      neuf($('.sec-head', aida), 'm2-rt');
      $$('.peurs-r', aida).forEach(function (r, i) { neuf(r, 'm2-rc m2-rc' + (i < 4 ? i + 1 : 2 + (i % 2))); });
      var ex = $('.peurs-ex', aida); if (ex) ex.classList.add('m2-rl');
      aida.appendChild(decor('m2-rb'));
      paresseux(aida);
    }

    /* 03 OMS (Élan, Plume) : cartouche, citations en carrousel dans le panneau, décor du bas */
    var fu = $('section.fusion', p);
    if (fu) {
      neuf($('.sec-head', fu), 'm2-st');
      var bc = $('.bes-cites', fu);
      if (bc) { var g = neuf(el('div'), 'm2-sg'); bc.parentNode.insertBefore(g, bc); g.appendChild(bc); carrousel(bc, g); }
      fu.appendChild(decor('m2-sb'));
      paresseux(fu);
    }

    /* Comment ça se passe ? (avant la FAQ), la FAQ, puis Tarifs */
    var faq = $('section[id^="faq-"]', p);
    var et = etapes();
    /* le déroulé avant les sources de l'OMS (le pratique d'abord) */
    var avant = (fu && fu.parentNode === p) ? fu : faq;
    if (et) { if (avant) p.insertBefore(et, avant); else p.appendChild(et); }
    var pc = et && premiereCourte(), e2 = et && $$('.m2-pas', et)[1];
    if (pc && e2) { var w = el('div', 'm2-ps1-w'); w.appendChild(pc); e2.appendChild(w); e2.classList.add('m2-pas-ps1'); }
    if (faq) {
      neuf($('.sec-head', faq), 'm2-ft');
      $$('details.acc-i', faq).forEach(function (q, i) { neuf(q, 'm2-fr m2-fr' + (i < 4 ? i + 1 : 2 + (i % 2))); });
      faq.appendChild(decor('m2-fb'));
      paresseux(faq);
    }
    /* Tarifs : plus de grand bloc dans la page ; un lien « Voir les tarifs » sous le prix, dans « Je vous rappelle » (parcoursFin) */

    majPlafonds();
    addEventListener('resize', majPlafonds);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(majPlafonds);
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(majPlafonds); $$('.m2-tete', p).forEach(function (x) { ro.observe(x); }); }
  }

  /* Après les scripts de la page (le formulaire « Je vous rappelle » existe alors) : juste après Tarifs, posé sur l'écritoire */
  function parcoursFin() {
    var p = $('#p-sante, #p-forme, #p-envol, #p-enfants, #p-methode'), f = $('#tel-fin');
    if (!p || !f) return;
    var w = $('.wrap', f), sh = w && $('.sec-head', w), fo = w && $('form', w);
    if (!f.m2) {
      f.m2 = 1;
      var faq = $('section[id^="faq-"]', p);
      if (faq && faq.parentNode === p && faq.nextElementSibling !== f) p.insertBefore(f, faq.nextSibling);
      if (sh) neuf(sh, 'm2-ct');
      if (fo) { var cf = neuf(el('div'), 'm2-cf'); fo.parentNode.insertBefore(cf, fo); var bd = sh && $('p.body', sh); if (bd) cf.appendChild(bd); cf.appendChild(fo); }
      f.appendChild(decor('m2-cb'));
      paresseux(f);
    }
    /* appel et mention : dans le second panneau (le formulaire peut les écrire après coup) */
    var cf2 = $('.m2-cf', f), ap = fo && $('.r-appel', fo), no = w && $(':scope > .tf-note', w), ca = $('.m2-ca', f);
    var px = fo && $('p.tf-prix', fo);
    if (px && p.id !== 'p-methode' && !$('.m2-vt', fo)) {
      var vt = el('p', 'm2-vt'), va = el('a', '', { href: L.lienTarifs }); va.textContent = T('Voir les tarifs', 'See pricing');
      vt.appendChild(va); px.parentNode.insertBefore(vt, px.nextSibling);
    }
    if (cf2 && (ap || no)) {
      if (!ca) { ca = neuf(el('div'), 'm2-ca'); cf2.parentNode.insertBefore(ca, cf2.nextSibling); }
      if (ap) ca.appendChild(ap);
      if (no) ca.appendChild(no);
    }
  }

  /* Tarifs (lot 07) : ciel et mer ; titre dans le cartouche aux rameaux ; une plaque de couleur par formule (anneau du tableau, médaillon réel) ;
     informations réparties sur plusieurs panneaux ; socle. Tout le contenu reste celui de la page. */
  /* Typographie française : espace insécable avant : ; ! ? » et après « (le texte reste celui de la page) */
  function ponctuation(r) {
    if (EN) return;
    var w = d.createTreeWalker(r, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) ? 2 : 1; } }), n, t;
    while ((n = w.nextNode())) { t = n.nodeValue; if (/ [:;!?\u00bb]|\u00ab /.test(t)) n.nodeValue = t.replace(/ ([:;!?\u00bb])/g, '\u00a0$1').replace(/\u00ab /g, '\u00ab\u00a0'); }
  }
  function pieces(p, cls) {
    H.classList.add('m2-p2', cls);
    ponctuation(p);
    function larg() { var w = p.clientWidth; if (w) p.style.setProperty('--W', w + 'px'); }
    larg(); addEventListener('resize', larg, { passive: true });
  }
  function panneau(cls, enfants) {
    var b = neuf(el('div'), cls);
    enfants.forEach(function (n) { if (n) b.appendChild(n); });
    return paresseux(b);
  }
  function tarifsPage() {
    var p = $('#p-tarifs');
    if (!p || p.m2) return; p.m2 = 1;
    pieces(p, 'm2-tar');
    var hero = $('#tarifs', p), tx = hero && $('.txt', hero);
    if (tx) {
      hero.insertBefore(decor('m2-tar-haut'), $('.wrap', hero));
      neuf(tx, 'm2-tar-titre m2-cart');
      tx.insertBefore(el('div', 'm2-o', { 'aria-hidden': 'true' }), tx.firstChild);
    }
    var fo = $('#formules', p), tf = fo && $('.tf3', fo);
    if (!tf) return;
    var cartes = [], ps = $('main .ps1'), psF = null;
    /* « Votre première séance, concrètement » : dans la fenêtre d'Aube (titre et étapes, sans redire le prix déjà affiché) */
    if (ps) {
      psF = el('div', 'm2-tar-ps1 m2-dlg-ps1');
      var pst = $('.ps1-t', ps), psl = $('.ps1-l', ps), psb = $('.ps1-f', ps);
      if (pst) { var t3 = el('h3', 'ps1-t'); t3.textContent = pst.textContent; psF.appendChild(t3); }
      if (psl) psF.appendChild(psl.cloneNode(true));
      if (psb) { var fb = psb.cloneNode(true); $$('li', fb).forEach(function (li) { if (!li.hasAttribute('data-court') || /€/.test(li.textContent)) li.remove(); }); if (fb.children.length) psF.appendChild(fb); }
      ps.remove();
    }
    function formule(i, sens) {
      var c = cartes[i], a = c.a, corps = d.createDocumentFragment();
      ['.lune-p', '.lune-v', '.lune-tag', '.lune-cadeau', 'ul'].forEach(function (q) { var x = $(':scope > ' + q, a); if (x) corps.appendChild(x.cloneNode(true)); });
      if (psF && a.classList.contains('m2-tar-aube')) corps.appendChild(psF.cloneNode(true));
      if (c.choisir) {
        var q = el('p', 'm2-dlg-act'), b = c.choisir.cloneNode(true);
        b.className = 'btn';
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); DLG.m2Retour = null; DLG.close(); c.choisir.click(); });
        q.appendChild(b); corps.appendChild(q);
      }
      var nom = $('.lune-nom', a);
      fenetre(c.h3 ? c.h3.textContent : '', nom ? nom.innerHTML : '', corps, c.voir, {
        prec: i > 0 ? function () { formule(i - 1, -1); } : null,
        suiv: i < cartes.length - 1 ? function () { formule(i + 1, 1); } : null,
        pos: (i + 1) + ' / ' + cartes.length, sens: sens || 0
      });
    }
    $$('article.lune-c', tf).forEach(function (a) {
      var h3 = $('h3', a), k = sansAccent(h3 && h3.textContent);
      neuf(a, 'm2-tr m2-tar-' + k);
      a.insertBefore(el('span', 'm2-tk', { 'aria-hidden': 'true' }), a.firstChild);
      /* « Vous avez choisi » (Je vous rappelle) reprend l'image de la carte : c'est le médaillon de la plaque, pas l'ancien */
      var im = $(':scope > img.lune-m', a);
      if (im) { im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = '/fond/medf/' + k + '.webp'; }
      var act = el('div', 'm2-tr-act'), choisir = $(':scope > a.btn', a), voir = $(':scope > button.lune-voir', a);
      if (choisir) act.appendChild(choisir);
      if (voir) {
        act.appendChild(voir); voir.hidden = false;
        var idx = cartes.length; cartes.push({ a: a, h3: h3, choisir: choisir, voir: voir });
        voir.addEventListener('click', function () { DLG && (DLG.m2Retour = null); formule(idx, 0); });
        /* toute la tuile ouvre le détail (le bouton reste la cible du clavier) */
        a.addEventListener('click', function (e) { if (e.target.closest && !e.target.closest('a, button')) voir.click(); });
      }
      a.appendChild(act);
      paresseux(a);
    });
    var court = $(':scope > .tf-court', tf), sceau = $(':scope > .sap-sceau', tf), ai = $('#avance-immediate', tf),
        cond = $(':scope > details.tf-cond', tf), faq = $(':scope > .tf-faq', tf);
    if (cond) cond.classList.add('m2-repli');
    $$('details.ai-plus', tf).forEach(function (x) { x.classList.add('m2-repli'); });
    [panneau('m2-tar-infos', [court, sceau]), ai && panneau('m2-tar-infos m2-tar-ai', [ai]), panneau('m2-tar-infos', [cond, faq])]
      .forEach(function (b) { if (b && b.children.length) tf.appendChild(b); });
    tf.appendChild(paresseux(decor('m2-tar-socle')));
  }

  /* Méthode (lot 06), quatre tableaux. Tout le contenu reste celui de la page :
     13 voûte, grand cadre (le vrai schéma « Vous » et ses quatre médaillons, chacun ouvre sa fenêtre), cartouche (titre), panneau (introduction), bas-relief ;
     14 cartouche, pont et son anneau (médaillon de l'étape affichée), galerie (les 5 étapes en carrousel), ordonnance, socle ;
     15 cartouche, quatre rangées-liens (anneau du tableau, médaillon réel, bouton rond rouge), explication et source, frise ;
     16 cartouche, introduction, galerie des sept vertus (carrousel), frise des postures. */
  var MED_PIL = ['muscles-v2', 'genou-v2', 'coeur-v2', 'cerveau-v2'], MED_VERTUS = ['cible', 'relever', 'protege', 'amphore', 'lanterne', 'suivi', 'pont'];
  function cartouche(sh, cls) {
    var c = neuf(el('div'), cls + ' m2-cart');
    c.appendChild(el('div', 'm2-o', { 'aria-hidden': 'true' }));
    $$(':scope > .eyebrow, :scope > h1, :scope > h2', sh).forEach(function (x) { c.appendChild(x); });
    sh.parentNode.insertBefore(c, sh);
    return paresseux(c);
  }
  function methodePage() {
    var p = $('#p-methode');
    if (!p || p.m2) return; p.m2 = 1;
    pieces(p, 'm2-meth');

    /* 13 : le schéma dans le grand cadre ; titre et introduction dans leurs panneaux */
    var g = $('#grades', p), tr = g && $('.trio', g), tx = tr && $(':scope > .txt', tr), venn = tr && $('.venn.constel', tr);
    if (tr && tx) {
      /* voûte retirée sur téléphone : le cadre « La méthode » ouvre la page */
      var cadre = neuf(el('div'), 'm2-meth-cadre');
      tr.insertBefore(cadre, tr.firstChild);
      if (venn) cadre.appendChild(venn);
      var ti = neuf(el('div'), 'm2-meth-titre m2-cart');
      ti.appendChild(el('div', 'm2-o', { 'aria-hidden': 'true' }));
      $$(':scope > .eyebrow, :scope > h2', tx).forEach(function (x) { ti.appendChild(x); });
      tr.insertBefore(ti, cadre);
      neuf(tx, 'm2-meth-intro'); paresseux(tx);
      g.appendChild(paresseux(decor('m2-meth-relief')));
    }
    if (venn && !venn.m2) {
      venn.m2 = 1;
      /* les médaillons deviennent de vrais boutons (clavier compris) ; leur fenêtre reprend le texte du pilier correspondant */
      venn.setAttribute('role', 'group');
      var rot = $('.c-rot', venn); if (rot) { rot.removeAttribute('aria-hidden'); $$(':scope > svg', rot).forEach(function (x) { x.setAttribute('aria-hidden', 'true'); }); }
      $$('.c-astre', venn).forEach(function (a) {
        var i = +a.getAttribute('data-i'), pl = $('.pillar[data-i="' + i + '"]', tr), h4 = pl && $('h4', pl);
        a.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_PIL[i] || 'muscles-v2') + '.webp)');
        $$('svg', a).forEach(function (x) { x.setAttribute('aria-hidden', 'true'); });
        a.setAttribute('role', 'button'); a.setAttribute('tabindex', '0'); a.setAttribute('aria-haspopup', 'dialog');
        if (h4) a.setAttribute('aria-label', h4.textContent);
      });
      var ouvre = function (e) {
        var a = e.target.closest ? e.target.closest('.c-astre') : null;
        if (!a || !venn.contains(a)) return;
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); e.stopPropagation();
        var i = +a.getAttribute('data-i'), pl = $('.pillar[data-i="' + i + '"]', tr); if (!pl) return;
        var corps = d.createDocumentFragment(), m = el('span', 'm2-dlg-med', { 'aria-hidden': 'true' });
        m.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_PIL[i] || 'muscles-v2') + '.webp)'); corps.appendChild(m);
        $$(':scope > p', pl).forEach(function (x) { corps.appendChild(x.cloneNode(true)); });
        fenetre($('h4', pl).textContent, '', corps, a);
      };
      venn.addEventListener('click', ouvre, true);
      venn.addEventListener('keydown', ouvre, true);
    }

    /* 14 : titre ; anneau du pont = médaillon de l'étape affichée ; introduction et carrousel des étapes ; ordonnance ; socle */
    var pc = $('#parcours', p), sh = pc && $('.sec-head', pc), ol = pc && $('ol.chemin', pc);
    if (sh && ol) {
      var t2 = cartouche(sh, 'm2-meth-titre2'), DM = DONNEES[LG];
      if (DM && DM.etapes && DM.etapes.length) {
        /* les cinq étapes l'une sous l'autre (même plaque que « Comment ça se passe ? » des parcours) : tout se lit sans glisser */
        var intro = $(':scope > p.body', sh), li5 = el('ol', 'm2-pas-l m2-meth-pas');
        DM.etapes.forEach(function (e, i) { li5.appendChild(pas(e, i, true)); });
        var apres = t2;
        if (intro) { var pi = panneau('m2-meth-intro m2-meth-intro2', [intro]); t2.parentNode.insertBefore(pi, t2.nextSibling); apres = pi; }
        apres.parentNode.insertBefore(paresseux(li5), apres.nextSibling);
        ol.hidden = true; ol.classList.add('m2-plie');
        if (!sh.children.length) sh.remove();
        var md0 = $('.medecin', pc);
        if (md0) { neuf(md0, 'm2-meth-ordo'); paresseux(md0); li5.parentNode.insertBefore(md0, li5.nextSibling); }
      } else {
        var pont = paresseux(decor('m2-meth-pont')), pm = pont.appendChild(el('span', 'm2-pm'));
        t2.parentNode.insertBefore(pont, t2.nextSibling);
        var gal = panneau('m2-meth-galerie', [$(':scope > p.body', sh), ol]);
        pont.parentNode.insertBefore(gal, pont.nextSibling);
        if (!sh.children.length) sh.remove();
        var md = $('.medecin', pc);
        if (md) { neuf(md, 'm2-meth-ordo'); paresseux(md); gal.parentNode.insertBefore(md, gal.nextSibling); }
        pc.appendChild(paresseux(decor('m2-meth-socle')));
        var vu = -1;
        carrousel(ol, gal, { sel: ':scope > li', liste: true, prec: T('Étape précédente', 'Previous step'), suiv: T('Étape suivante', 'Next step'), change: function (i) {
          pm.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_ETAPES[i] || 'suivi') + '.webp)');
          if (vu > -1) { pm.classList.remove('m2-pm-ch'); void pm.offsetWidth; pm.classList.add('m2-pm-ch'); }
          vu = i;
        } });
        /* les autres médaillons, chargés au calme pour un changement sans attente */
        var pre = function () { MED_ETAPES.forEach(function (k) { new Image().src = '/fond/medf/' + k + '.webp'; }); };
        if (d.readyState === 'complete') setTimeout(pre, 800); else addEventListener('load', function () { setTimeout(pre, 800); }, { once: true });
      }
    }

    /* 15 : titre ; chaque rangée est le vrai lien (médaillon dans l'anneau, bouton rond rouge) ; explication et source ; frise */
    var ac = $('#accompagnements', p), sh3 = ac && $('.sec-head', ac);
    if (sh3) {
      cartouche(sh3, 'm2-meth-titre3'); if (!sh3.children.length) sh3.remove();
      $$('a.voie-c', ac).forEach(function (a) {
        var h3 = $('h3', a), k = sansAccent(h3 && h3.textContent);
        if (['eveil', 'elan', 'envol', 'plume'].indexOf(k) < 0) return;
        neuf(a, 'm2-vr m2-meth-' + k);
        a.style.setProperty('--m2-med', 'url(/fond/parcours/' + k + '-384.webp)');
        a.insertBefore(el('span', 'm2-tk', { 'aria-hidden': 'true' }), a.firstChild);
        var b = el('span', 'm2-sc', { 'aria-hidden': 'true' });
        b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/></svg>';
        a.appendChild(b);
        paresseux(a);
      });
      var vs = $('p.voies-source', ac);
      if (vs) { var ex = panneau('m2-meth-expl', [vs]), vo = $('.voies', ac); if (vo) vo.parentNode.insertBefore(ex, vo.nextSibling); }
      ac.appendChild(paresseux(decor('m2-meth-frise')));
    }

    /* 16 : titre ; introduction ; les sept vertus en carrousel (médaillon, nom, phrase) ; frise des postures */
    var lv = $('#la-voie', p), sh4 = lv && $('.sec-head', lv), code = lv && $('#code', lv), sc = code && $('.scrolls', code);
    if (sh4 && sc) {
      var t4 = cartouche(sh4, 'm2-meth-titre4'), bd = $(':scope > p.body', sh4);
      if (bd) t4.parentNode.insertBefore(panneau('m2-meth-intro4', [bd]), t4.nextSibling);
      if (!sh4.children.length) sh4.remove();
      $$(':scope > article.scroll', sc).forEach(function (a, i) { a.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_VERTUS[i] || 'suivi') + '.webp)'); });
      neuf(code, 'm2-meth-galerie4'); paresseux(code);
      carrousel(sc, code, { sel: ':scope > article', un: 'principe', prec: T('Principe précédent', 'Previous principle'), suiv: T('Principe suivant', 'Next principle') });
      lv.appendChild(paresseux(decor('m2-meth-postures')));
    }

    /* « Quatre parcours » en fin de page, après « Tomber sept fois… » : on lit la méthode d'un trait, puis on choisit */
    if (ac && lv && lv.parentNode === ac.parentNode && lv.nextElementSibling !== ac) lv.parentNode.insertBefore(ac, lv.nextSibling);
  }

  /* Qui suis-je (lot 08), neuf tableaux. Tout le contenu reste celui de la page :
     18 arche et anneau (le vrai portrait, la tête dépasse du cadre), nom, présentation, phrase finale ;
     19 titre, onglets (boutons modulaires, 44 px au moins), panneau de lecture ;
     20 titre, accroche, source, une carte par conviction (médaillon réel dans l'anneau, fenêtre au toucher), base ;
     21 et 22 titre, illustration d'origine dans le cadre doré, texte ;
     23 titre, grand panneau (les quatre estampes en carrousel) ;
     24 titre, trois diplômes (sceau dans l'anneau), sous-titre, expériences (médaillon réel) ;
     25 titre aux phares, huit accordéons sur leurs rangées, sous-titre ;
     26 citation. */
  var MEDV = { aube: 'envol', bambou: 'temple', cardio: 'coeur', cascade: 'fontaine', coord: 'cerveau', daruma: 'relever', eau: 'genou', enfant: 'plume',
    force: 'muscles', forme: 'elan', fude: 'protege', fuji: 'objectif', koi: 'protege', lanterne: 'lampe', pagode: 'halteres', pont: 'pont', sakura: 'rameau',
    sante: 'eveil', zen: 'maison', 'vgm-cible': 'cible', 'vgm-coeur': 'coeur', 'vgm-cordee': 'objectif', 'vgm-main': 'protege', 'vgm-parole': 'lanterne',
    'vgm-sceau': 'suivi', 'vgm-visite': 'maison', 'vgm-progres': 'progression' };
  function medDe(x, sur) {
    var u = x && $('use', x), h = (u && (u.getAttribute('href') || u.getAttribute('xlink:href'))) || '', k = h.replace(/^#(vg-)?/, '');
    var n = (sur && sur[k]) || MEDV[k] || 'suivi';
    /* Les quatre parcours ont leurs médaillons à personnages (fond/parcours) */
    return ['eveil', 'elan', 'envol', 'plume'].indexOf(n) < 0 ? 'url(/fond/medf/' + n + '.webp)' : 'url(/fond/parcours/' + n + '-256.webp)';
  }
  function qsjPage() {
    var p = $('#p-coach');
    if (!p || p.m2) return; p.m2 = 1;
    pieces(p, 'm2-qsj');

    /* 18 : portrait dans l'anneau ; nom ; présentation ; phrase finale */
    var se = $('#sensei', p), ca = se && $('.ap-carte', se), tx = ca && $('.ap-texte', ca);
    if (ca && tx) {
      var ouv = neuf(el('div'), 'm2-qsj-ouv'), fig = $('figure.ap-portrait', ca), h2 = $(':scope > h2', tx), ps = $$(':scope > p', tx);
      if (fig) ouv.appendChild(fig);
      var nom = neuf(el('div'), 'm2-qsj-nom m2-cart'); if (h2) nom.appendChild(h2);
      neuf(tx, 'm2-qsj-intro');
      var fin = neuf(el('div'), 'm2-qsj-fin'); if (ps[1]) fin.appendChild(ps[1]);
      [ouv, nom, tx, fin].forEach(function (x) { ca.appendChild(paresseux(x)); });
    }

    /* 19 : titre ; les onglets (et le lien « Ascension ») sur la rangée ; les deux récits dans le panneau */
    var hi = $('#histoire', p), sh = hi && $('.sec-head', hi), cl = hi && $('.cha-l', hi);
    if (sh && cl) {
      cartouche(sh, 'm2-qsj-t19'); if (!sh.children.length) sh.remove();
      neuf(cl, 'm2-qsj-ong'); paresseux(cl);
      var lect = panneau('m2-qsj-lect', $$('.cha-p', hi));
      cl.parentNode.insertBefore(lect, cl.nextSibling);
    }

    /* 20 : titre ; accroche ; source ; une carte par conviction (le texte complet s'ouvre dans la fenêtre) ; base */
    var vi = $('#vision', p), sh2 = vi && $('.sec-head', vi), ul = vi && $('ul.emas', vi);
    if (sh2 && ul) {
      var acr = $(':scope > p.ap-accroche', sh2), src = $(':scope > p.ap-accroche-src', sh2), t20 = cartouche(sh2, 'm2-qsj-t20');
      var a20 = panneau('m2-qsj-acc20', [acr]), s20 = panneau('m2-qsj-src20', [src]);
      t20.parentNode.insertBefore(a20, t20.nextSibling); a20.parentNode.insertBefore(s20, a20.nextSibling);
      if (!sh2.children.length) sh2.remove();
      var bts = [];
      $$(':scope > li', ul).forEach(function (li) {
        var b = $('button.ema', li); if (!b) return;
        neuf(li, 'm2-qsj-carte'); paresseux(li);
        b.style.setProperty('--m2-med', medDe($('.ema-k', b), { sante: 'vitalite', 'vgm-parole': 'amphore', pagode: 'maison' }));
        b.insertBefore(el('span', 'm2-tk', { 'aria-hidden': 'true' }), b.firstChild);
        b.setAttribute('aria-haspopup', 'dialog');
        bts.push(b);
      });
      ul.parentNode.insertBefore(paresseux(decor('m2-qsj-b20')), ul.nextSibling);
      ul.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button.ema') : null, i = bts.indexOf(b), t = $('#ema-' + (i + 1), vi);
        if (i < 0 || !t) return;
        e.preventDefault(); e.stopPropagation();
        var corps = d.createDocumentFragment(), m = el('span', 'm2-dlg-med', { 'aria-hidden': 'true' });
        m.style.setProperty('--m2-med', b.style.getPropertyValue('--m2-med')); corps.appendChild(m);
        $$(':scope > :not(h3)', t).forEach(function (x) { corps.appendChild(x.cloneNode(true)); });
        var h3 = $(':scope > h3', t);
        fenetre(h3 ? h3.textContent : $('.ema-t', b).textContent, '', corps, b);
      }, true);
    }

    /* 21 et 22 : tableau portrait entier (titre dans le haut calme, scène libre, puis sous-titre et texte ;
       la pierre se prolonge en aplat sous le tableau). Ordre : titre, tableau, sous-titre, paragraphes ; les éléments sont déplacés, jamais copiés. */
    ['#sculpteur', '#pourquoi-ascension'].forEach(function (q) {
      var s = $(q, p), h = s && $('.sec-head', s), v = s && $('.philo-vue', s), t = s && $('.philo-txt', s);
      if (!h || !v || !t) return;
      var sous = $(':scope > p.philo-sous', h);
      s.classList.add('m2-phi');
      v.parentNode.insertBefore(v, t);
      if (sous) v.parentNode.insertBefore(sous, t);
      paresseux(v);
      /* le tableau et le premier paragraphe ; la suite au toucher (textes inchangés) */
      var ps = $$(':scope > p', t);
      if (ps.length > 1 && !$('.m2-suite', t)) {
        ps.slice(1).forEach(function (x) { x.hidden = true; x.classList.add('m2-plie'); });
        var b = el('button', 'm2-suite', { type: 'button', 'aria-expanded': 'false' }); b.textContent = T('Lire la suite', 'Read more');
        b.addEventListener('click', function () {
          var r = ps.slice(1);
          r.forEach(function (x) { x.hidden = false; });
          b.setAttribute('aria-expanded', 'true'); b.hidden = true;
          r[0].setAttribute('tabindex', '-1'); r[0].focus({ preventScroll: true });
        });
        t.appendChild(b);
      }
    });

    /* 23 : titre ; introduction et les quatre estampes, une à une */
    var sp = $('#sport', p), sh3 = sp && $('.sec-head', sp), ro = sp && $('.rouleau', sp), es = ro && $('ol.estampes', ro);
    if (sh3 && es) {
      var t23 = cartouche(sh3, 'm2-qsj-t23'), pano = panneau('m2-qsj-pano', [$(':scope > p.body', sh3), ro]);
      t23.parentNode.insertBefore(pano, t23.nextSibling);
      if (!sh3.children.length) sh3.remove();
      carrousel(es, pano, { sel: ':scope > li', liste: true, prec: T('Étape précédente', 'Previous step'), suiv: T('Étape suivante', 'Next step') });
    }

    /* 24 : titre ; un diplôme par rangée, son sceau dans l'anneau ; « Sur le terrain » ; une expérience par cadre */
    var di = $('#diplomes', p), sh4 = di && $('.sec-head', di), sc = di && $('ul.sceaux', di), ss = di && $('h3.apr-sous', di), te = di && $('ul.apr-terrain', di);
    if (sh4 && sc) {
      cartouche(sh4, 'm2-qsj-t24'); if (!sh4.children.length) sh4.remove();
      $$(':scope > li.sceau', sc).forEach(function (li, i) {
        neuf(li, 'm2-qsj-dip' + (i % 3 + 1)); paresseux(li);
        var tk = el('span', 'm2-tk', { 'aria-hidden': 'true' }), sh = $(':scope > .sh', li);
        if (sh) tk.appendChild(sh);
        li.insertBefore(tk, li.firstChild);
      });
      if (ss) { neuf(ss, 'm2-qsj-sous24'); paresseux(ss); }
      if (te) $$(':scope > li', te).forEach(function (li, i, tous) {
        neuf(li, i === tous.length - 1 ? 'm2-qsj-exp5' : 'm2-qsj-exp'); paresseux(li);
        li.style.setProperty('--m2-med', medDe($('.k', li), { enfant: 'dauphins', pagode: 'relever' }));
      });
    }

    /* 25 : titre aux phares ; les huit accordéons, chacun sur sa rangée ; « Vous hésitez ? » sur le bandeau ; base */
    var fa = $('#facon', p), sh5 = fa && $('.wrap > .sec-head', fa), eng = fa && $('.ap-engs', fa), he = fa && $('#hesitations', fa);
    if (sh5 && eng) {
      cartouche(sh5, 'm2-qsj-t25'); if (!sh5.children.length) sh5.remove();
      $$('details.acc-i', fa).forEach(function (x) { neuf(x, 'm2-qsj-rang'); paresseux(x); });
      $$('.ap-et', eng).forEach(function (x) { x.style.setProperty('--m2-med', medDe($('.k', x), { aube: 'protege' })); });
      var sh6 = he && $(':scope > .sec-head', he);
      if (sh6) { cartouche(sh6, 'm2-qsj-sous25'); if (!sh6.children.length) sh6.remove(); }
      fa.appendChild(paresseux(decor('m2-qsj-b25')));
    }

    /* 26 : la citation */
    var fg = $('section.apr-fin figure.apr-grande', p);
    if (fg) { neuf(fg, 'm2-qsj-cit'); paresseux(fg); }
  }

  /* Être appelé (lot 09, tableau 27) : cloche et colombe ; titre au cartouche ; introduction ; le vrai formulaire et l'explication dans le grand panneau ;
     les quatre cartes sur les deux rangées ; « Vous préférez téléphoner ? » et le numéro ; répondeur, courriel et mention ; base. */
  function appelPage() {
    var p = $('#p-reserver'), w = p && $('section#contact > .wrap', p);
    if (!w || p.m2) return; p.m2 = 1;
    pieces(p, 'm2-app');
    var tx = $(':scope > .txt', w), fo = $(':scope > form.r-ici', w), x = $(':scope > p.r-ici-x', w), ul = $(':scope > ul.o-chips', w),
      tc = $(':scope > .tel-carte', w), lg = $(':scope > p.r-legal', w);
    w.insertBefore(decor('m2-app-haut'), w.firstChild);
    if (tx) { cartouche(tx, 'm2-app-titre'); neuf(tx, 'm2-app-intro'); }
    /* même formulaire que la fenêtre : les choix facultatifs (pour qui, quand) déjà visibles */
    var ouvreOpt = function () { var dto = fo && $('details.r-opt', fo); if (dto) dto.open = true; };
    ouvreOpt(); d.addEventListener('DOMContentLoaded', ouvreOpt); addEventListener('load', ouvreOpt);
    if (fo) { var pf = neuf(el('div'), 'm2-app-form'); fo.parentNode.insertBefore(pf, fo); pf.appendChild(fo); if (x) pf.appendChild(x); paresseux(pf); }
    if (ul) paresseux(neuf(ul, 'm2-app-cartes'));
    if (tc) {
      paresseux(neuf(tc, 'm2-app-tel1'));
      var t2 = neuf(el('div'), 'm2-app-tel2');
      $$(':scope > .tc-s, :scope > .tc-m', tc).forEach(function (y) { t2.appendChild(y); });
      if (lg) t2.appendChild(lg);
      tc.parentNode.insertBefore(paresseux(t2), tc.nextSibling);
    }
    w.appendChild(paresseux(decor('m2-app-base')));
  }

  /* Pied de page commun (lot 09, tableau 40), sur toutes les pages : identité ; les trois accordéons, chacun sur sa rangée ;
     « Contact » et le numéro sur le bandeau rouge ; écrire, être appelé, lecture confort et mentions dans le grand cadre ; socle. */
  function faqPage() {
    var p = $('#p-questions'), w = p && $('section#questions > .wrap', p);
    if (!w || p.m2) return; p.m2 = 1;
    pieces(p, 'm2-faq');
    var sh = $(':scope > .sec-head', w), mk = $(':scope > .makis', w);
    w.insertBefore(decor('m2-faq-haut'), w.firstChild);
    if (sh) { cartouche(sh, 'm2-faq-titre'); sh.hidden = true; }
    if (mk) { paresseux(neuf(mk, 'm2-faq-acc')); $$('details', mk).forEach(function (d) { d.classList.add('m2-qr'); }); }
    w.appendChild(paresseux(decor('m2-faq-base')));
  }
  function legalPage() {
    var p = $('#p-mentions') || $('#p-confidentialite') || $('#p-cgv'), w = p && $('section.legal-sec > .wrap', p);
    if (!w || p.m2) return; p.m2 = 1;
    pieces(p, 'm2-leg');
    var sh = $(':scope > .sec-head', w), ar = $(':scope > article.legal', w);
    w.insertBefore(decor('m2-leg-haut'), w.firstChild);
    if (sh) cartouche(sh, 'm2-leg-titre');
    if (sh && ar) { neuf(sh, 'm2-leg-lect'); sh.appendChild(ar); }
    w.appendChild(paresseux(decor('m2-leg-base')));
  }
  /* Quatre pages santé (lot 09, tableaux 29 à 38). Ouverture propre à chaque page : anneau et vrai médaillon, titre, introduction,
     deux plaques-boutons ; puis les tableaux partagés : pour qui (30), déroulé (31), sources (32, ou 37 OMS), questions (28),
     pour un parent (38, après 60 ans), signature (33). Le fil d'Ariane et le médaillon du haut restent dans la page, masqués. */
  var SANTE = { fude: ['ordo', 'suivi'], bambou: ['dos', 'temple'], aube: ['rep', 'olivier'], daruma: ['sen', 'maison'] };
  function santePage() {
    var m = $('main#contenu'), hero = m && $(':scope > section.bes-hero', m), w = hero && $(':scope > .wrap', hero);
    var u = w && $('.bes-lune use', w), P = u && SANTE[(u.getAttribute('href') || '').replace('#vg-', '')];
    if (!P || m.m2) return; m.m2 = 1;
    var pf = P[0], sen = pf === 'sen';
    pieces(m, 'm2-sa'); H.classList.add('m2-faq', 'm2-' + pf);
    var ouv = decor('m2-' + pf + '-ouv m2-ouvm'), md = el('div', 'm2-sa-med');
    md.style.setProperty('--m2-med', 'url(/fond/medf/g/' + P[1] + '.webp)');
    ouv.appendChild(md); w.insertBefore(ouv, w.firstChild);
    var t = cartouche(w, 'm2-' + pf + '-titre'); w.insertBefore(t, ouv.nextSibling);
    var it = neuf(el('div'), 'm2-' + pf + '-intro'), der = it;
    $$(':scope > .bes-promesse, :scope > .lede', w).forEach(function (x) { it.appendChild(x); });
    w.insertBefore(it, t.nextSibling);
    var ac = $(':scope > .bes-actions', w);
    if (ac) {
      $$(':scope > a', ac).slice(0, 2).forEach(function (a, i) {
        var b = paresseux(neuf(el('div'), 'm2-' + pf + '-btn' + (i + 1)));
        if (i) a.classList.add('m2-pbtn'); b.appendChild(a); w.insertBefore(b, der.nextSibling); der = b;
      });
      if (!ac.children.length) ac.hidden = true;
    }
    w.appendChild(paresseux(decor('m2-' + pf + '-base')));
    $$(':scope > section', m).forEach(function (s) {
      var sw = s !== hero && $(':scope > .wrap', s); if (!sw) return;
      var sh = $(':scope > .sec-head', sw), x;
      function titre(cls) { if (sh) { cartouche(sh, cls); sh.hidden = true; } }
      if ((x = $(':scope > ul.bes-situ', sw))) {
        titre('m2-sa-t30'); paresseux(neuf(x, 'm2-sa-pq'));
        if ((x = $(':scope > .bes-medecin', sw))) paresseux(neuf(x, 'm2-sa-pq2'));
        sw.appendChild(paresseux(decor('m2-sa-b30')));
      } else if ((x = $(':scope > ol.chemin', sw))) {
        titre('m2-sa-t31');
        $$(':scope > li', x).forEach(function (li, i, L) { paresseux(neuf(li, i === L.length - 1 ? 'm2-sa-et4' : 'm2-sa-et')); });
        sw.appendChild(paresseux(decor('m2-sa-b31')));
      } else if (s.classList.contains('bes-aidants')) {
        titre('m2-sen-t38');
        $$('details', sw).forEach(function (q) { paresseux(neuf(q, 'm2-sen-q m2-qr')); });
        if ((x = $(':scope > .bes-actions', sw))) { paresseux(neuf(x, 'm2-sen-cta')); $$('a', x).forEach(function (a) { a.classList.add('m2-pbtn'); }); }
        sw.appendChild(paresseux(decor('m2-sen-b38')));
      } else if ((x = $(':scope > .bes-cites', sw))) {
        titre(sen ? 'm2-sen-t37' : 'm2-sa-t32'); paresseux(neuf(x, sen ? 'm2-sen-lect37' : 'm2-sa-lect'));
        s.m2b = sen ? 'm2-sen-btn37' : 'm2-sa-btn32';
        if ((x = $(':scope > .bes-science-c', sw))) paresseux(neuf(x, 'm2-sen-suite37'));
        sw.appendChild(paresseux(decor(sen ? 'm2-sen-b37' : 'm2-sa-b32')));
      } else if ((x = $(':scope > .acc', sw))) {
        sw.insertBefore(paresseux(decor('m2-faq-haut')), sw.firstChild);
        titre('m2-faq-titre');
        paresseux(neuf(x, 'm2-faq-acc')); $$('details', x).forEach(function (q) { q.classList.add('m2-qr'); });
        sw.appendChild(paresseux(decor('m2-faq-base')));
      } else if ((x = $('.bes-coach', sw))) {
        paresseux(neuf(x, 'm2-sa-sig'));
      }
    });
    citesPlus();
  }
  /* « Voir l'autre texte » (créé par le script commun) sur sa plaque ; la plaque part avec le bouton */
  function citesPlus() {
    $$('main#contenu .cites-plus').forEach(function (b) {
      var s = b.closest('section'), cls = s && s.m2b;
      if (!cls || b.parentNode.classList.contains('m2-9')) return;
      var p = paresseux(neuf(el('div'), cls));
      b.parentNode.insertBefore(p, b); p.appendChild(b); b.classList.add('m2-pbtn');
    });
  }
  function piedPage() {
    var f = $('footer.pied'), g = f && $('.pied-g', f);
    if (!g || f.m2) return; f.m2 = 1;
    H.classList.add('m2-pied');
    function larg() { var w = f.clientWidth; if (w) f.style.setProperty('--W', Math.min(w, 600) + 'px'); }
    larg(); addEventListener('resize', larg, { passive: true });
    /* pied réduit à une ligne : liens légaux et ©. Parcours, situations, téléphone, e-mail sont dans le menu ;
       le reste du pied reste dans la page (moteurs de recherche) mais n'est plus affiché sur téléphone */
    var l = $('.pied-l', f);
    if (l && !$('.m2-pied-fin', f)) {
      var fin = el('div', 'm2-pied-fin'), ln = el('p', 'm2-pied-liens');
      [url('mentions', '/mentions-legales/'), url('confidentialite', '/confidentialite/'), url('cgv', '/cgv/')].forEach(function (h) { var x = $('a[href="' + h + '"]', l); if (x) ln.appendChild(x); });
      fin.appendChild(ln);
      var co = $(':scope > span', l); if (co) { co.classList.add('m2-pied-co'); fin.appendChild(co); }
      f.appendChild(fin);
    }
    if (!(!ACCUEIL && $('#tel-fin')) && !/^\/(etre-appele|en\/call-back)\//.test(CH)) {
      var r = neuf(el('div'), 'm2-pied-rappel');
      r.innerHTML = T('<p>Je vous rappelle <span class="m2-nw">moi-même</span>. L’appel ne vous engage à rien.</p>', '<p>I call you back <span class="m2-nw">myself</span>. The call commits you to nothing.</p>') + '<a class="m2-rappel-btn" href="' + url('reserver', '/etre-appele/') + '">' + T('Être appelé', 'Request a call') + '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>';
      g.insertBefore(paresseux(r), g.firstChild);
    }
  }


  /* assiettes : chaque section titrée (sauf la première de la page) est servie sur sa carte ;
     posées avant « m2-ok » pour que rien ne saute (l'accueil, montré tout de suite, est réglé dans la feuille de style) */
  var ASS = null;
  function sectionsTitrees() {
    var s = [].slice.call(d.querySelectorAll('main section')).filter(function (x) { return !x.parentElement.closest('main section') && x.offsetHeight > 0; });
    s.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    var out = [];
    s.forEach(function (x, i) {
      if (!i) return;
      var a = [].filter.call(x.querySelectorAll('.eyebrow,h2'), function (e) { return e.offsetHeight > 0 && !/absolute|fixed/.test(getComputedStyle(e).position); })[0];
      if (a) out.push([x, a]);
    });
    return out;
  }
  /* bas du dernier contenu visible : on ignore ce qui est caché ou rogné (réponses repliées, onglets fermés) */
  function basContenu(x) {
    var m = -1e9, clip = new Map();
    function borne(a) {
      if (!clip.has(a)) { var c = getComputedStyle(a); clip.set(a, (c.overflowY !== 'visible' || c.display === 'none') ? a.getBoundingClientRect().bottom : Infinity); }
      return clip.get(a);
    }
    [].forEach.call(x.querySelectorAll('*'), function (e) {
      if (e.children.length && ![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })) return;
      var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!(r.height > 0 && r.width > 0) || cs.visibility === 'hidden' || cs.opacity === '0') return;
      var dt = e.closest('details'); if (dt && !dt.open && !e.closest('summary')) return;
      var b = r.bottom;
      for (var a = e.parentElement; a && a !== x; a = a.parentElement) b = Math.min(b, borne(a));
      if (b > r.top + 1) m = Math.max(m, b);
    });
    return m;
  }
  function assiettes() {
    if (ASS) return;
    ASS = sectionsTitrees();
    var mes = ACCUEIL ? [] : ASS.map(function (p) {
      var x = p[0], cs = getComputedStyle(x), r = x.getBoundingClientRect();
      return [parseFloat(cs.paddingTop) + 40 - (p[1].getBoundingClientRect().top - r.top), parseFloat(cs.paddingBottom) + 40 - (r.bottom - basContenu(x))];
    });
    ASS.forEach(function (p, i) {
      p[0].classList.add('m2-pl'); p[1].classList.add('m2-pl-t');
      if (mes[i]) { p[0].style.setProperty('padding-top', Math.max(0, mes[i][0]) + 'px', 'important'); p[0].style.setProperty('padding-bottom', Math.max(0, mes[i][1]) + 'px', 'important'); }
    });
  }
  /* chapitre : le nom de la partie lue reste en haut de l'écran, avec un fil d'or qui avance (rien ne bouge dans la page) */
  function chapitres() {
    if (!ASS || !ASS.length || $('.m2-chap')) return;
    var hd = $('header.top'), bar = el('div', 'm2-chap');
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span></span><i><b></b></i>';
    d.body.appendChild(bar);
    var lab = bar.firstChild, fil = bar.querySelector('b'), cur = -2, t = 0, u = 0;
    var noms = ASS.map(function (p) { return p[1].textContent.replace(/\s+/g, ' ').trim().replace(/[.:]$/, ''); });
    function maj() {
      var hb = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0, y = hb + 44, k = -1, r = null, i, q;
      for (i = 0; i < ASS.length; i++) { q = ASS[i][0].getBoundingClientRect(); if (q.top < y) { k = i; r = q; } }
      if (r && r.bottom < y) k = -1;
      if (k !== cur) { cur = k; if (k >= 0) lab.textContent = noms[k]; bar.classList.toggle('on', k >= 0); }
      bar.classList.toggle('m2-chap-haut', hb <= 0);
      bar.style.transform = hb ? 'translateY(' + hb + 'px)' : '';
      if (k >= 0) fil.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (y - r.top) / r.height)) + ')';
    }
    addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(function () { t = 0; maj(); }); clearTimeout(u); u = setTimeout(maj, 180); }, { passive: true });
    addEventListener('resize', maj, { passive: true });
    maj();
  }

  function apres() {
    parcoursFin();
    citesPlus();
    /* le formulaire « Je vous rappelle » est déjà dans la page : pas de second appel en bas */
    var rp = $('footer.pied .m2-pied-rappel');
    if (rp && !ACCUEIL && $('#tel-fin')) rp.parentNode.removeChild(rp);
    /* mise en page posée : la page peut s'afficher (voir m2.css, « m2-ok ») ; après le secours de 4 s, pas de second fondu */
    var cl = d.documentElement.classList;
    if (!cl.contains('m2-ok')) assiettes();
    if (!cl.contains('m2-ok')) { if (window.performance && performance.now() > 3800) cl.add('m2-tard'); cl.add('m2-ok'); }
    chapitres();
  }

  function pret() {
    if (ACCUEIL) { accueil(); cartesLiens(); d.addEventListener('DOMContentLoaded', cartesLiens); addEventListener('load', cartesLiens); insecable($('#p-accueil .hero .to-m'), 'sport-santé'); appelLib(); quizFenetre(); }
    else { parcours(); tarifsPage(); methodePage(); qsjPage(); appelPage(); faqPage(); legalPage(); santePage(); }
    piedPage();
    guetteMenu();
    apres();   /* texte montré dès que la page est lue, sans attendre les images */
    if (d.readyState !== 'complete') addEventListener('load', apres);   /* repassé au chargement complet : le formulaire peut écrire après coup */
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', pret); else pret();
})();

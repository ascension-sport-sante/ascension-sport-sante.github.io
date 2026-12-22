/* ASCENSION — couche téléphone (< 1200 px) : ordre des sections, vrais liens, menu, action de contact, fonds paresseux.
   Chargé seulement par le chargeur de <head> quand l'écran est étroit ; rien ici ne touche l'ordinateur. */
(function () {
  'use strict';
  var d = document, H = d.documentElement;
  if (!H.classList.contains('mob2')) return;
  var CH = location.pathname.replace(/index\.html$/, '');
  var ACCUEIL = CH === '/';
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
      accent($('.bh-t1', bil), 'on vous les montre', true);
      /* mention « exemples fictifs » dans le cadre de l'exemple, sous le bouton */
      var bn = $('.bh-n', bil), bc = $('.bh-pan:not([hidden]) .bh-carte', bil);
      if (bn && bc) bc.appendChild(bn);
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
      if (qo && !$('.m2-q1', qo)) { var q1 = accent($('button', qo), 'Vous hésitez\u00a0?') || accent($('button', qo), 'Vous hésitez ?'); if (q1) q1.className = 'm2-q1'; }
      accent($('h2 .ti', pre), 'vous');
      paresseux(pre);
    }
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
  function menu() {
    var som = $('#sommaire'), corps = som && $('.sm-corps', som);
    if (!corps || $('.m2-sm-acc', corps)) return;
    var modele = $('.sm-liste a', corps), a;
    if (modele) {
      a = modele.cloneNode(true);
      ['data-id', 'aria-current', 'id'].forEach(function (k) { a.removeAttribute(k); });
      a.classList.remove('sm-ici', 'ici', 'on');
      var t = $('.t', a) || $('span', a);
      if (t) t.textContent = 'Accueil'; else a.textContent = 'Accueil';
      $$('.sm-ici', a).forEach(function (x) { x.remove(); });
    } else { a = el('a', 'sm-l'); a.textContent = 'Accueil'; }
    a.setAttribute('href', '/');
    if (ACCUEIL) a.setAttribute('aria-current', 'page');
    var ul = el('ul', 'sm-liste m2-sm-acc'), li = el('li');
    li.appendChild(a); ul.appendChild(li);
    corps.insertBefore(ul, corps.firstChild);
  }
  function guetteMenu() {
    menu();
    d.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.som-btn, .nv-menu-btn')) { setTimeout(menu, 0); setTimeout(menu, 80); setTimeout(menu, 300); }
    }, true);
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
    location.href = '/etre-appele/';
  }, true);

  /* Action de contact compacte : toujours à portée, jamais sur le pied de page, un formulaire ou le clavier */
  function contact() {
    if (/^\/etre-appele\//.test(CH) || $('.m2-fab')) return;
    var form = !ACCUEIL && $('#tel-fin');
    var a = el('a', 'm2-fab m2-cache', { href: form ? '#tel-fin' : '/etre-appele/' });
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg><span>Être appelé</span>';
    d.body.appendChild(a);
    if (form) a.addEventListener('click', function (e) { if (window.ascVersFin) { e.preventDefault(); window.ascVersFin(); } });
    var vus = [], cibles = [$('footer.pied')].concat($$('main form'), $$('#tel-fin')).filter(Boolean);
    function maj() {
      var f = d.activeElement, saisie = f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName);
      a.classList.toggle('m2-cache', scrollY < innerHeight * 0.6 || vus.length > 0 || !!saisie);
    }
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var i = vus.indexOf(e.target);
          if (e.isIntersecting && i < 0) vus.push(e.target); else if (!e.isIntersecting && i >= 0) vus.splice(i, 1);
        });
        maj();
      }, { rootMargin: '0px 0px -24px 0px' });
      cibles.forEach(function (c) { o.observe(c); });
    }
    addEventListener('scroll', maj, { passive: true });
    d.addEventListener('focusin', maj);
    d.addEventListener('focusout', function () { setTimeout(maj, 60); });
    maj();
  }

  /* Données officielles (formules de Tarifs, étapes de Méthode) : recopiées à la fabrication depuis ces deux pages, jamais à la main */
  var DONNEES = {"fr":{"formules":[["lc-nouvelle-lune","<p class=\"o-k\">Pour commencer</p><h3>Aube</h3><p class=\"lune-d lune-nom\">1<sup>re</sup> séance</p><p class=\"lune-tag\"><em>Le jour se lève sur votre corps.</em></p><p class=\"lune-p\"><b>38<small>€</small></b><span>la première séance</span></p><p class=\"lune-v\">Soit <b>19€ pour vous</b> après crédit d’impôt*</p><a class=\"btn ghost\" href=\"#contact\" data-formule=\"Aube\" data-prix=\"38€ la première séance\">Choisir la première séance</a><ul><li><strong>1h chez vous</strong> : séance découverte de ma méthode</li><li><strong>Satisfait ou remboursé</strong> : à me signaler dans les 7 jours</li></ul><button type=\"button\" class=\"lune-voir\" aria-label=\"Voir le détail de la formule Aube\" aria-haspopup=\"dialog\" hidden>Voir le détail</button>"],["lc-clair-de-lune","<p class=\"o-k\">Ensuite</p><h3>Éclat</h3><p class=\"lune-d lune-nom\">À la séance</p><p class=\"lune-tag\"><em>Une heure qui brille, quand vous le voulez.</em></p><p class=\"lune-p\"><b>78<small>€</small></b><span>la séance</span></p><p class=\"lune-v\">Soit <b>39€ pour vous</b> après crédit d’impôt*</p><a class=\"btn ghost\" href=\"#contact\" data-formule=\"Éclat\" data-prix=\"78€ la séance\">Choisir la séance à l’unité</a><ul><li><strong>Après la première séance</strong>, chaque séance à 78€</li><li><strong>Votre objectif</strong> : vous me dites ce que vous voulez travailler, corriger ou améliorer</li><li><strong>Sans engagement</strong> : vous arrêtez quand vous le souhaitez</li><li>Passage au <strong>parcours 12 semaines</strong> possible à tout moment</li></ul><button type=\"button\" class=\"lune-voir\" aria-label=\"Voir le détail de la formule Éclat\" aria-haspopup=\"dialog\" hidden>Voir le détail</button>"],["lc-trois-lunes","<p class=\"lune-badge\">Recommandé</p><p class=\"o-k\">Ensuite</p><h3>Zénith</h3><p class=\"lune-d lune-nom\">12 semaines · avec engagement</p><p class=\"lune-tag\"><em>Douze semaines pour monter au plus haut.</em></p><p class=\"lune-p\"><b>58<small>€</small></b><span>la séance</span></p><p class=\"lune-v\">Soit <b>29€ pour vous</b> après crédit d’impôt*</p><a class=\"btn\" href=\"#contact\" data-formule=\"Zénith\" data-prix=\"58€ la séance\">Choisir le parcours 12 semaines</a><div class=\"lune-cadeau\"><span class=\"lc-sceau\">240€</span><span class=\"lc-t\"><b>offerts</b><small>sur 12 séances, par rapport à Éclat</small></span></div><ul><li><strong>Engagement de 12 semaines</strong>, prix fixe : 58€ la séance au lieu de 78€</li><li><strong>1, 2 ou 3 séances</strong> par semaine ; le total est donné au devis</li><li>Seules les <strong>séances faites</strong> sont facturées, chaque fin de mois (et celles annulées moins de 24 h avant ou manquées sans motif légitime) ; rien à payer d’avance</li><li><strong>Fin au terme</strong>, sans reconduction automatique</li><li>Report sans frais d’une séance annulée au moins 24 h avant ; pause en cas de souci de santé</li><li><strong>Bilan complet</strong> au départ, <strong>progrès mesurés</strong> à 6 et 12 semaines · <a class=\"bil-lien\" href=\"/#bilan-accueil\" data-bilan=\"odette\">voir un exemple</a></li><li>Confirmé par un devis et les <a href=\"/cgv/\">conditions de vente</a> signés</li></ul><button type=\"button\" class=\"lune-voir\" aria-label=\"Voir le détail de la formule Zénith\" aria-haspopup=\"dialog\" hidden>Voir le détail</button>"],["lc-eclipse","<p class=\"o-k\">Pour un même foyer fiscal</p><h3>Éclipse</h3><p class=\"lune-d lune-nom\">À deux · même foyer fiscal</p><p class=\"lune-tag\"><em>Deux personnes, une même lumière.</em></p><p class=\"lune-p\"><b>98<small>€</small></b><span>la séance pour deux</span></p><p class=\"lune-v\">Soit <b>49€ pour vous</b> après crédit d’impôt*</p><a class=\"btn ghost\" href=\"#contact\" data-formule=\"Éclipse\" data-prix=\"98€ la séance pour deux\">Choisir à deux</a><ul><li>Une séance d’une heure pour deux personnes d’un <strong>même foyer fiscal</strong> (couple marié ou pacsé, parent et enfant à charge…)</li><li><strong>98€ la séance pour deux</strong>, soit 49€ après crédit d’impôt*</li></ul><button type=\"button\" class=\"lune-voir\" aria-label=\"Voir le détail de la formule Éclipse\" aria-haspopup=\"dialog\" hidden>Voir le détail</button>"]],"court":"* Crédit d’impôt de 50% des services à la personne, sous conditions.","etapes":[["Étape 1","On s’appelle","Vous me dites ce qui vous amène, et on fixe une heure chez vous."],["Étape 2","Le bilan initial, chez vous","Votre santé, vos habitudes, puis des tests simples qui donnent votre point de départ."],["Étape 3","Vos objectifs, ensemble","Des objectifs concrets, qui comptent pour vous."],["Étape 4","Des séances sur mesure","Adaptées à votre forme du jour, chez vous, avec le matériel que j’apporte."],["Étape 5","Vos progrès, en chiffres","On refait les tests régulièrement : vous voyez clairement ce qui a changé."]]}};
  var LG = /^en/i.test(H.lang || '') ? 'en' : 'fr';
  var L = { fr: { etapes: 'Comment ça se passe ?', tarifs: 'Tarifs', toutes: 'Voir toutes les formules', lienTarifs: '/tarifs/', fermer: 'Fermer' } }[LG];
  function sansAccent(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }

  /* Fenêtre commune (détail d'une formule…) : thème du site, titre, croix 44 px, défilement interne ; Échap, focus gardé puis rendu */
  var DLG = null;
  function fenetre(titre, sous, corps, retour) {
    if (!DLG) {
      DLG = el('dialog', 'm2-dlg', { 'aria-labelledby': 'm2-dlg-t' });
      DLG.innerHTML = '<div class="m2-dlg-h"><div><h2 id="m2-dlg-t"></h2><p class="m2-dlg-s"></p></div><button type="button" class="m2-dlg-x"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div><div class="m2-dlg-b"></div>';
      $('.m2-dlg-x', DLG).setAttribute('aria-label', L.fermer);
      d.body.appendChild(DLG);
      $('.m2-dlg-x', DLG).addEventListener('click', function () { DLG.close(); });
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
    DLG.m2Retour = retour || d.activeElement;
    H.classList.add('m2-dlg-on');
    if (DLG.showModal) DLG.showModal(); else DLG.setAttribute('open', '');
    try { $('.m2-dlg-x', DLG).focus({ preventScroll: true }); } catch (x) {}
  }

  /* « Vous hésitez ? » : le questionnaire s'ouvre dans une fenêtre, comme sur ordinateur (même parchemin, même croix, même progression).
     Fenêtre native : Échap et le retour d'Android la ferment, le focus reste dedans puis revient au bouton ; toucher hors du panneau ferme aussi. */
  function quizFenetre() {
    var b = $('#prestations .quiz-ouvre button'), q = $('#quiz-bloc');
    if (!b || !q || q.m2) return; q.m2 = 1;
    var place = q.parentNode, suite = q.nextSibling, D = null;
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
      try { b.focus({ preventScroll: true }); } catch (e) {}
    }
    function fermer() { if (D && D.open) { if (D.close) D.close(); else { D.removeAttribute('open'); ranger(); } } }
    b.addEventListener('click', function () { if (!q.hidden) ouvrir(); else fermer(); });
    /* Une question par « page » : la fenêtre passe à la page suivante dès qu'on répond (glissement doux, sans défilement) ;
       « Retour » revient à la question 1, « Recommencer » repart du début. */
    var E1 = $('.q-etape[data-e="1"]', q), E2 = $('.q-etape[data-e="2"]', q), R = $('.q-res', q), P = $('.q-prog', q), page = 1;
    if (E2 && !$('.m2-q-ret', E2)) {
      var rt = el('button', 'm2-q-ret', { type: 'button' });
      rt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Retour</span>';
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

  /* Tarifs (parcours) : les quatre formules de la page Tarifs sur leurs plaques, détail dans la fenêtre, « Choisir » → formulaire de la page */
  function tarifs() {
    var D = DONNEES[LG];
    if (!D || !D.formules || !D.formules.length) return null;
    var s = el('section', 'sec m2-tarifs', { 'aria-labelledby': 'm2-tz-t' });
    s.innerHTML = '<div class="wrap"><h2 id="m2-tz-t"></h2><div class="m2-tz-l"></div><p class="m2-tz-n"></p><p class="m2-tz-p"><a class="m2-lien"></a></p></div>';
    $('h2', s).textContent = L.tarifs;
    $('.m2-tz-n', s).innerHTML = D.court;
    var lien = $('.m2-tz-p a', s); lien.href = L.lienTarifs; lien.textContent = L.toutes;
    var liste = $('.m2-tz-l', s);
    D.formules.forEach(function (f) {
      var t = d.createElement('template'); t.innerHTML = f[1];
      var a = el('article', 'm2-tz'), c = t.content;
      var h3 = $('h3', c), k = sansAccent(h3 && h3.textContent);
      a.classList.add('m2-tz-' + k);
      a.setAttribute('aria-labelledby', 'm2-tz-' + k);
      if (h3) h3.id = 'm2-tz-' + k;
      a.appendChild(el('span', 'm2-k', { 'aria-hidden': 'true' }));
      var det = el('div', 'm2-tz-det'); det.hidden = true;
      var act = el('div', 'm2-tz-act');
      [].slice.call(c.childNodes).forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.matches('.lune-tag, .lune-cadeau, ul, .o-k')) det.appendChild(n);
        else if (n.matches('a.btn, button.lune-voir')) act.appendChild(n);
        else a.appendChild(n);
      });
      a.appendChild(act); a.appendChild(det);
      var voir = $('button.lune-voir', act), choisir = $('a.btn', act);
      if (voir) {
        voir.hidden = false;
        voir.addEventListener('click', function () {
          var corps = d.createDocumentFragment();
          [].forEach.call(a.querySelectorAll(':scope > .lune-p, :scope > .lune-v'), function (x) { corps.appendChild(x.cloneNode(true)); });
          [].forEach.call(det.children, function (x) { if (!x.matches('.o-k')) corps.appendChild(x.cloneNode(true)); });
          if (choisir) {
            var p = el('p', 'm2-dlg-act'), b = choisir.cloneNode(true);
            b.className = 'btn';
            b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); DLG.m2Retour = null; DLG.close(); choisir.click(); });
            p.appendChild(b); corps.appendChild(p);
          }
          var nom = $('.lune-nom', a);
          fenetre(h3 ? h3.textContent : '', nom ? nom.innerHTML : '', corps, voir);
        });
      }
      liste.appendChild(a);
    });
    return s;
  }

  /* « Comment ça se passe ? » : les cinq étapes réelles de Méthode, sur plaques (anneau + médaillon), avant la FAQ */
  var MED_ETAPES = ['lampe', 'maison', 'objectif', 'halteres', 'progression'];
  function etapes() {
    var D = DONNEES[LG];
    if (!D || !D.etapes || !D.etapes.length) return null;
    var s = el('section', 'sec m2-etapes', { 'aria-labelledby': 'm2-et-t' });
    s.innerHTML = '<div class="m2-tete"></div><div class="wrap"><ol class="m2-et-l"></ol></div>';
    var h = el('h2', 'm2-ti', { id: 'm2-et-t' }); h.textContent = L.etapes;
    var tete = $('.m2-tete', s); tete.appendChild(bande('m2-ht')); tete.appendChild(h);
    var ol = $('ol', s);
    D.etapes.forEach(function (e, i) {
      var li = el('li', 'm2-et');
      li.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_ETAPES[i] || 'suivi') + '.webp)');
      li.innerHTML = '<span class="m2-k" aria-hidden="true"></span><div class="m2-et-t"><small></small><h3></h3><p></p></div>';
      $('small', li).innerHTML = e[0]; $('h3', li).innerHTML = e[1]; $('p', li).innerHTML = e[2];
      ol.appendChild(li);
    });
    s.appendChild(el('div', 'm2-socle', { 'aria-hidden': 'true' }));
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

  var PARC = {
    'p-sante': { k: 'eveil', h1: 'en confiance', qa: 'ou de vous faire mal', z: [.07, .78, .34] },
    'p-forme': { k: 'elan', h1: 'se sentir bien', qa: 'seul', z: [.2, .78, .32] },
    'p-envol': { k: 'envol', h1: 'plus haut', qa: 'progressez', z: [.36, .97, .44] },
    'p-enfants': { k: 'plume', h1: 'bien dans son corps', qa: null, z: [.15, .64, .45] }
  };
  function parcours() {
    var p = $('#p-sante, #p-forme, #p-envol, #p-enfants');
    if (!p || p.m2) return; p.m2 = 1;
    var P = PARC[p.id]; H.classList.add('m2-parc', 'm2-' + P.k);

    /* 01 Présentation : scène carrée, médaillon réel dans l'anneau, puis le texte en flux sur la pierre */
    var hero = $('section.p-hero', p);
    if (hero) {
      var sc = el('div', 'm2-hs', { 'aria-hidden': 'true' });
      sc.innerHTML = '<span class="m2-hk"></span>';
      hero.insertBefore(sc, hero.firstChild);
      var h1 = $('.txt > h2, .txt > h1', hero);
      accent(h1, P.h1, true);
    }

    /* 02 Inquiétudes / réponses : haut du tableau, titre dans la zone calme s'il y tient, paires en flux, socle */
    var aida = $('section.aida', p);
    if (aida) {
      var wa = $('.wrap', aida), sh = wa && $('.sec-head', wa);
      if (sh) {
        var tete = el('div', 'm2-tete');
        aida.insertBefore(tete, wa);
        tete.appendChild(bande('m2-ht'));
        var t2 = $('h2', sh);
        if (t2) { tete.appendChild(t2); t2.classList.add('m2-ti'); if (P.qa) accent(t2, P.qa, true); }
        plafond(tete, P.z);
      }
      aida.appendChild(el('div', 'm2-socle', { 'aria-hidden': 'true' }));
    }

    /* 03 OMS (Élan, Plume) : pupitre haut + lecture bas, citations toutes visibles */
    var fu = $('section.fusion', p);
    if (fu) {
      var wf = $('.wrap', fu);
      fu.insertBefore(bande('m2-ht'), wf);
      fu.appendChild(bande('m2-bs'));
    }

    /* Comment ça se passe ? (avant la FAQ) puis la FAQ, puis Tarifs */
    var faq = $('section[id^="faq-"]', p);
    var et = etapes();
    if (et) { if (faq) p.insertBefore(et, faq); else p.appendChild(et); plafond($('.m2-tete', et), [.09, .91, .42]); }
    if (faq) {
      var wq = $('.wrap', faq);
      faq.insertBefore(bande('m2-ht'), wq);
      faq.appendChild(el('div', 'm2-socle', { 'aria-hidden': 'true' }));
    }
    var tz = tarifs();
    if (tz) {
      if (faq && faq.parentNode === p) p.insertBefore(tz, faq.nextSibling); else p.appendChild(tz);
      tz.appendChild(el('div', 'm2-socle', { 'aria-hidden': 'true' }));
    }

    majPlafonds();
    addEventListener('resize', majPlafonds);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(majPlafonds);
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(majPlafonds); $$('.m2-tete', p).forEach(function (x) { ro.observe(x); }); }
  }

  /* Après les scripts de la page (le formulaire « Je vous rappelle » existe alors) : écritoire autour du formulaire, juste après Tarifs */
  function parcoursFin() {
    var p = $('#p-sante, #p-forme, #p-envol, #p-enfants'), f = $('#tel-fin');
    if (!p || !f || f.m2) return; f.m2 = 1;
    var tz = $('.m2-tarifs', p);
    if (tz && tz.nextElementSibling !== f) tz.parentNode.insertBefore(f, tz.nextSibling);
    var w = $('.wrap', f);
    if (w) { f.insertBefore(bande('m2-ht'), w); f.appendChild(bande('m2-bs')); }
  }

  function apres() {
    parcoursFin();
    contact();
  }

  function pret() {
    if (ACCUEIL) { accueil(); cartesLiens(); d.addEventListener('DOMContentLoaded', cartesLiens); addEventListener('load', cartesLiens); insecable($('#p-accueil .hero .to-m'), 'sport-santé'); appelLib(); quizFenetre(); }
    else parcours();
    guetteMenu();
    if (d.readyState === 'complete') apres(); else { d.addEventListener('DOMContentLoaded', apres); addEventListener('load', apres); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', pret); else pret();
})();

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
    telMenu(som);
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
  /* bouton « Appeler » du bas du menu : présent partout (les 4 pages santé ne l'avaient pas) ; numéro repris de la page */
  function telMenu(som) {
    var bas = som && $('.sm-bas-l', som), t = $('a[href^="tel:"]');
    if (!bas || !t || $('.sm-tel', bas)) return;
    var a = el('a', 'sm-tel m2-tel', { href: t.getAttribute('href'), 'aria-label': 'Appeler le ' + ($('.pied-tel') || t).textContent.trim() });
    a.innerHTML = '<svg class="ic-tel" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.7.5 1.3 4.1-2 1.6a12.5 12.5 0 0 0 5.7 5.7l1.6-2 4.1 1.3.5 2.7c.1 1-.6 1.8-1.6 1.9C11.2 19.7 4.3 12.8 4.7 5.1c.1-1 .9-1.7 1.9-1.6z"></path></svg><span>Appeler</span>';
    bas.insertBefore(a, bas.firstChild);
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
      a.classList.toggle('m2-cache', f !== a && (scrollY < innerHeight * 0.6 || vus.length > 0 || !!saisie));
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
      if (!z.getAttribute('aria-label')) z.setAttribute('aria-label', o.nom || 'Citations');
      it.forEach(function (f, i) { if (f.tagName !== 'ARTICLE') f.setAttribute('role', 'group'); f.setAttribute('aria-roledescription', o.un || 'citation'); f.setAttribute('aria-label', (i + 1) + ' sur ' + it.length); });
    }
    var nav = el('div', 'm2-car');
    nav.innerHTML = '<button type="button" class="m2-car-b" data-d="-1">' + FL + '</button><span class="m2-car-n" aria-live="polite"></span><button type="button" class="m2-car-b" data-d="1">' + FL.replace('M15 5l-7 7 7 7', 'M9 5l7 7-7 7') + '</button>';
    var n = $('.m2-car-n', nav), bs = $$('button', nav), cur = -1, raf = 0;
    bs[0].setAttribute('aria-label', o.prec || 'Citation précédente'); bs[1].setAttribute('aria-label', o.suiv || 'Citation suivante');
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
      z.scrollTo({ left: j * z.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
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
      var haut = decor('m2-oh'), om = haut.appendChild(el('span', 'm2-om')); lune(om, PARC[p.id]);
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
    if (et) { if (faq) p.insertBefore(et, faq); else p.appendChild(et); plafond($('.m2-tete', et), [.09, .91, .42]); }
    if (faq) {
      neuf($('.sec-head', faq), 'm2-ft');
      $$('details.acc-i', faq).forEach(function (q, i) { neuf(q, 'm2-fr m2-fr' + (i < 4 ? i + 1 : 2 + (i % 2))); });
      faq.appendChild(decor('m2-fb'));
      paresseux(faq);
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

  /* Après les scripts de la page (le formulaire « Je vous rappelle » existe alors) : juste après Tarifs, posé sur l'écritoire */
  function parcoursFin() {
    var p = $('#p-sante, #p-forme, #p-envol, #p-enfants, #p-methode'), f = $('#tel-fin');
    if (!p || !f) return;
    var w = $('.wrap', f), sh = w && $('.sec-head', w), fo = w && $('form', w);
    if (!f.m2) {
      f.m2 = 1;
      var tz = $('.m2-tarifs', p);
      if (tz && tz.nextElementSibling !== f) tz.parentNode.insertBefore(f, tz.nextSibling);
      if (sh) neuf(sh, 'm2-ct');
      if (fo) { var cf = neuf(el('div'), 'm2-cf'); fo.parentNode.insertBefore(cf, fo); var bd = sh && $('p.body', sh); if (bd) cf.appendChild(bd); cf.appendChild(fo); }
      f.appendChild(decor('m2-cb'));
      paresseux(f);
    }
    /* appel et mention : dans le second panneau (le formulaire peut les écrire après coup) */
    var cf2 = $('.m2-cf', f), ap = fo && $('.r-appel', fo), no = w && $(':scope > .tf-note', w), ca = $('.m2-ca', f);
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
    $$('article.lune-c', tf).forEach(function (a) {
      var h3 = $('h3', a), k = sansAccent(h3 && h3.textContent);
      neuf(a, 'm2-tr m2-tar-' + k);
      a.insertBefore(el('span', 'm2-tk', { 'aria-hidden': 'true' }), a.firstChild);
      var act = el('div', 'm2-tr-act'), choisir = $(':scope > a.btn', a), voir = $(':scope > button.lune-voir', a);
      if (choisir) act.appendChild(choisir);
      if (voir) {
        act.appendChild(voir); voir.hidden = false;
        voir.addEventListener('click', function () {
          var corps = d.createDocumentFragment();
          ['.lune-p', '.lune-v', '.lune-tag', '.lune-cadeau', 'ul'].forEach(function (q) { var x = $(':scope > ' + q, a); if (x) corps.appendChild(x.cloneNode(true)); });
          if (choisir) {
            var q = el('p', 'm2-dlg-act'), b = choisir.cloneNode(true);
            b.className = 'btn';
            b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); DLG.m2Retour = null; DLG.close(); choisir.click(); });
            q.appendChild(b); corps.appendChild(q);
          }
          var nom = $('.lune-nom', a);
          fenetre(h3 ? h3.textContent : '', nom ? nom.innerHTML : '', corps, voir);
        });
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
  var MED_PIL = ['muscles', 'genou', 'coeur', 'cerveau'], MED_VERTUS = ['cible', 'relever', 'protege', 'amphore', 'lanterne', 'suivi', 'pont'];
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
        a.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_PIL[i] || 'muscles') + '.webp)');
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
        m.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_PIL[i] || 'muscles') + '.webp)'); corps.appendChild(m);
        $$(':scope > p', pl).forEach(function (x) { corps.appendChild(x.cloneNode(true)); });
        fenetre($('h4', pl).textContent, '', corps, a);
      };
      venn.addEventListener('click', ouvre, true);
      venn.addEventListener('keydown', ouvre, true);
    }

    /* 14 : titre ; anneau du pont = médaillon de l'étape affichée ; introduction et carrousel des étapes ; ordonnance ; socle */
    var pc = $('#parcours', p), sh = pc && $('.sec-head', pc), ol = pc && $('ol.chemin', pc);
    if (sh && ol) {
      var t2 = cartouche(sh, 'm2-meth-titre2');
      var pont = paresseux(decor('m2-meth-pont')), pm = pont.appendChild(el('span', 'm2-pm'));
      t2.parentNode.insertBefore(pont, t2.nextSibling);
      var gal = panneau('m2-meth-galerie', [$(':scope > p.body', sh), ol]);
      pont.parentNode.insertBefore(gal, pont.nextSibling);
      if (!sh.children.length) sh.remove();
      var md = $('.medecin', pc);
      if (md) { neuf(md, 'm2-meth-ordo'); paresseux(md); gal.parentNode.insertBefore(md, gal.nextSibling); }
      pc.appendChild(paresseux(decor('m2-meth-socle')));
      var vu = -1;
      carrousel(ol, gal, { sel: ':scope > li', liste: true, prec: 'Étape précédente', suiv: 'Étape suivante', change: function (i) {
        pm.style.setProperty('--m2-med', 'url(/fond/medf/' + (MED_ETAPES[i] || 'suivi') + '.webp)');
        if (vu > -1) { pm.classList.remove('m2-pm-ch'); void pm.offsetWidth; pm.classList.add('m2-pm-ch'); }
        vu = i;
      } });
      /* les autres médaillons, chargés au calme pour un changement sans attente */
      var pre = function () { MED_ETAPES.forEach(function (k) { new Image().src = '/fond/medf/' + k + '.webp'; }); };
      if (d.readyState === 'complete') setTimeout(pre, 800); else addEventListener('load', function () { setTimeout(pre, 800); }, { once: true });
    }

    /* 15 : titre ; chaque rangée est le vrai lien (médaillon dans l'anneau, bouton rond rouge) ; explication et source ; frise */
    var ac = $('#accompagnements', p), sh3 = ac && $('.sec-head', ac);
    if (sh3) {
      cartouche(sh3, 'm2-meth-titre3'); if (!sh3.children.length) sh3.remove();
      $$('a.voie-c', ac).forEach(function (a) {
        var h3 = $('h3', a), k = sansAccent(h3 && h3.textContent);
        if (['eveil', 'elan', 'envol', 'plume'].indexOf(k) < 0) return;
        neuf(a, 'm2-vr m2-meth-' + k);
        a.style.setProperty('--m2-med', 'url(/fond/m/med/' + k + '-384.webp)');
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
      carrousel(sc, code, { sel: ':scope > article', un: 'principe', prec: 'Principe précédent', suiv: 'Principe suivant' });
      lv.appendChild(paresseux(decor('m2-meth-postures')));
    }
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
    return 'url(/fond/medf/' + ((sur && sur[k]) || MEDV[k] || 'suivi') + '.webp)';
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
    });

    /* 23 : titre ; introduction et les quatre estampes, une à une */
    var sp = $('#sport', p), sh3 = sp && $('.sec-head', sp), ro = sp && $('.rouleau', sp), es = ro && $('ol.estampes', ro);
    if (sh3 && es) {
      var t23 = cartouche(sh3, 'm2-qsj-t23'), pano = panneau('m2-qsj-pano', [$(':scope > p.body', sh3), ro]);
      t23.parentNode.insertBefore(pano, t23.nextSibling);
      if (!sh3.children.length) sh3.remove();
      carrousel(es, pano, { sel: ':scope > li', liste: true, prec: 'Étape précédente', suiv: 'Étape suivante' });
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
    var ouv = decor('m2-' + pf + '-ouv'), md = el('div', 'm2-sa-med');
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
    var a = $(':scope > .pied-a', g), c = $(':scope > .pied-c', g), l = $('.pied-l', f);
    if (a) paresseux(neuf(a, 'm2-pied-ident'));
    $$(':scope > nav', g).forEach(function (n, i) { paresseux(neuf(n, 'm2-pied-nav' + (i % 3 + 1))); });
    if (c) {
      var m = neuf(el('div'), 'm2-pied-ment');
      $$(':scope > :not(h3):not(.pied-tel)', c).forEach(function (x) { m.appendChild(x); });
      if (l) m.appendChild(l);
      paresseux(neuf(c, 'm2-pied-cta'));
      c.parentNode.insertBefore(paresseux(m), c.nextSibling);
    }
    f.appendChild(paresseux(decor('m2-pied-socle')));
  }

  function apres() {
    parcoursFin();
    contact();
    citesPlus();
  }

  function pret() {
    if (ACCUEIL) { accueil(); cartesLiens(); d.addEventListener('DOMContentLoaded', cartesLiens); addEventListener('load', cartesLiens); insecable($('#p-accueil .hero .to-m'), 'sport-santé'); appelLib(); quizFenetre(); }
    else { parcours(); tarifsPage(); methodePage(); qsjPage(); appelPage(); faqPage(); legalPage(); santePage(); }
    piedPage();
    guetteMenu();
    if (d.readyState === 'complete') apres(); else { d.addEventListener('DOMContentLoaded', apres); addEventListener('load', apres); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', pret); else pret();
})();

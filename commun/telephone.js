/* Téléphone seulement : formulaires raccourcis (questions facultatives repliées) et pied de page en volets */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;

  // 1) Formulaires « Être appelé » : prénom, téléphone et le bouton ; le reste se déplie si l'on veut
  document.querySelectorAll("form.r-ici").forEach(function (f) {
    if (f.querySelector(".r-opt")) return;
    var subs = [].filter.call(f.querySelectorAll(".r-sub"), function (p) { return /facultatif|optional/i.test(p.textContent); });
    if (!subs.length) return;
    var d = document.createElement("details");
    d.className = "r-opt";
    var s = document.createElement("summary");
    s.textContent = "Préciser (facultatif) : pour qui, quand vous appeler";
    d.appendChild(s);
    var avant = subs[0];
    f.insertBefore(d, avant);
    subs.forEach(function (p) {
      var n = p.nextElementSibling;
      d.appendChild(p);
      if (n && n.classList.contains("r-chips")) d.appendChild(n);
    });
  });

  // 2) Pied de page : chaque groupe de liens s'ouvre d'un toucher (le contact reste visible)
  document.querySelectorAll("footer.pied nav").forEach(function (n, i) {
    var h = n.querySelector("h3");
    if (!h || n.querySelector(".pied-bt")) return;
    var liens = [].filter.call(n.children, function (c) { return c !== h; });
    var box = document.createElement("div");
    box.className = "pied-liste";
    box.id = "pied-liste-" + i;
    box.hidden = true;
    liens.forEach(function (a) { box.appendChild(a); });
    n.appendChild(box);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pied-bt";
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", box.id);
    b.textContent = h.textContent;
    h.textContent = "";
    h.appendChild(b);
    b.addEventListener("click", function () {
      var ouvert = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", ouvert ? "false" : "true");
      box.hidden = ouvert;
    });
  });
})();

/* Téléphone : hauteur d'écran stable (elle ne change pas quand la barre du navigateur apparaît ou disparaît,
   ce qui faisait bouger la page toute seule), et petites sections regroupées pour remplir un écran sans grands vides */
(function () {
  if (!window.matchMedia) return;
  var R = document.documentElement, largeur = 0;
  function ecran() {
    if (Math.abs(innerWidth - largeur) < 2 && R.style.getPropertyValue("--ecran")) return false;
    largeur = innerWidth;
    R.style.setProperty("--ecran", innerHeight + "px");
    return true;
  }
  function ranger() {
    if (!matchMedia("(max-width:860px)").matches) return;
    var page = document.querySelector("main .page.on") || document.querySelector("main .page") || document.querySelector("main");
    if (!page) return;
    var L = [].filter.call(page.children, function (s) { return s.tagName === "SECTION" && !s.hidden && getComputedStyle(s).display !== "none"; });
    if (L.length < 3) return;
    var tete = document.querySelector("header.top"), hd = tete ? Math.max(0, tete.getBoundingClientRect().bottom) : 56;
    var E = (parseFloat(R.style.getPropertyValue("--ecran")) || innerHeight) - hd;
    var HAUT = 18, BAS = 64, serre = function (s, h, bs) { s.style.setProperty("padding-top", h + "px", "important"); s.style.setProperty("padding-bottom", bs + "px", "important"); };
    L.forEach(function (s) { s.removeAttribute("data-avec"); ["min-height", "align-content", "padding-top", "padding-bottom"].forEach(function (k) { s.style.removeProperty(k); }); });
    /* hauteur de chaque section, tassée (petites marges) */
    L.forEach(function (s) { s.style.setProperty("min-height", "0px", "important"); serre(s, 6, 12); });
    var H = L.map(function (s) { return s.offsetHeight; });
    L.forEach(function (s) { ["min-height", "padding-top", "padding-bottom"].forEach(function (k) { s.style.removeProperty(k); }); });
    for (var i = 1; i < L.length;) {
      var tot = H[i], j = i, marge = (HAUT - 6) + (BAS - 12);
      while (j + 1 < L.length && tot + H[j + 1] + marge <= E) { j++; tot += H[j]; }
      if (j > i) {
        for (var k = i; k <= j; k++) {
          if (k > i) L[k].setAttribute("data-avec", "");
          serre(L[k], k === i ? HAUT : 6, k === j ? BAS : 12);
          L[k].style.setProperty("min-height", "0px", "important");
        }
        var reste = 0; for (var m = i; m < j; m++) reste += L[m].offsetHeight;
        L[j].style.setProperty("min-height", Math.ceil(E - reste) + "px", "important");
        L[j].style.setProperty("align-content", "start", "important");
      }
      i = j + 1;
    }
  }
  var t = 0;
  function plus_tard() { clearTimeout(t); t = setTimeout(ranger, 120); }
  ecran();
  addEventListener("resize", ecran);
})();

/* Téléphone : « Être appelé » aux seuls moments où l'on décide : fin du quiz (les deux réponses reprises dans le formulaire), Tarifs
   (sous les formules et leurs notes) et fin de Méthode et des quatre parcours. Jamais deux boutons d'appel à l'écran : la barre du bas
   se cache quand l'un d'eux est visible. Même fenêtre « Être appelé » que le haut. */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  var T = { appel: "Être appelé", etape: "Prochaine étape", texte: "Je vous rappelle pour répondre à vos questions. L’appel ne vous engage à rien.", tel: "Vous préférez appeler ?", num: "07 82 34 87 91", page: "/etre-appele/" };
  var fenetre = !!document.querySelector("#rituel, .source-rituel");
  function bouton(cls, modele) {
    var a = document.createElement("a");
    a.className = "btn" + (cls ? " " + cls : "");
    a.href = fenetre ? "#contact" : T.page;
    a.textContent = modele ? modele.textContent.trim() : T.appel;
    if (modele) ["data-pour", "data-besoin"].forEach(function (k) { var v = modele.getAttribute(k); if (v != null) a.setAttribute(k, v); });
    return a;
  }
  function bloc(modele) {
    var d = document.createElement("div");
    d.className = "tel-suite";
    d.innerHTML = '<p class="tel-suite-e">' + T.etape + '</p><p class="tel-suite-p">' + T.texte + '</p>';
    d.appendChild(bouton("", modele));
    var p = document.createElement("p");
    p.className = "tel-suite-tel";
    p.innerHTML = T.tel + ' <a href="tel:+33782348791">' + T.num + '</a>';
    d.appendChild(p);
    return d;
  }
  // 1) Quiz : « Être appelé » sous « Découvrir … » ; pour qui et le besoin passent dans le formulaire (mêmes valeurs que les pages parcours)
  var quiz = document.querySelector(".quiz"), act = quiz && quiz.querySelector(".q-act");
  if (act && !act.querySelector(".q-appel")) {
    var qa = bouton("ghost q-appel"), voir = act.querySelector(".q-voir");
    act.insertBefore(qa, voir ? voir.nextSibling : act.firstChild);
    var POUR = { moi: "0", enfant: "1", proche: "2" }, BESOIN = { eveil: "Prendre soin de sa santé", elan: "Être en forme", envol: "Être en forme" };
    quiz.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (!b) return;
      if (b.dataset.pour) {
        qa.setAttribute("data-pour", POUR[b.dataset.pour] || "0");
        if (b.dataset.pour === "enfant") qa.setAttribute("data-besoin", "Enfants et ados"); else qa.removeAttribute("data-besoin");
      } else if (b.dataset.p && BESOIN[b.dataset.p]) qa.setAttribute("data-besoin", BESOIN[b.dataset.p]);
    });
  }
  // 2) Tarifs : après les formules et leurs notes (l'astérisque reste juste sous les prix), avant le lien vers les questions
  var faq = document.querySelector("#formules .tf-faq");
  if (faq && !document.querySelector(".tel-suite")) faq.parentNode.insertBefore(bloc(), faq);
  // 3) Fin de Méthode et des quatre parcours : « Prochaine étape », si la dernière partie n'a pas déjà de bouton
  var page = document.querySelector("#p-sante, #p-forme, #p-envol, #p-enfants, #p-methode");
  if (page && !document.querySelector(".tel-suite")) {
    var L = [].filter.call(page.querySelectorAll("section"), function (s) { return !s.hidden && !s.parentElement.closest("section") && s.offsetHeight > 40; });
    L.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    var der = L[L.length - 1];
    if (der && !der.querySelector('a.btn[href="#contact"], a.btn[href$="/etre-appele/"], a.btn[href$="/call-back/"]')) {
      (der.querySelector(":scope > .wrap") || der).appendChild(bloc(document.querySelector('.p-hero .actions a.btn[href="#contact"]')));
    }
  }
})();

/* Téléphone : barre du bas « Appeler · Être appelé », toujours à portée de pouce. Elle se cache en haut de page (le bouton est déjà là),
   dès qu'un autre bouton d'appel est à l'écran (jamais deux à la fois), sur le pied de page, sur un formulaire, pendant la saisie, et quand le menu ou la fenêtre « Être appelé » est ouvert (règles du CSS). */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  var R = document.documentElement;
  var bar = document.createElement("div");
  bar.className = "barre-bas";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Contact rapide");
  bar.innerHTML = '<a class="bb-tel" href="tel:+33782348791"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg><span>Appeler</span></a><a class="bb-cta" href="/etre-appele/">Être appelé</a>';
  document.body.appendChild(bar);
  // « Être appelé » ouvre la même petite fenêtre que le bouton du haut ; sans elle, le lien mène à la page
  bar.querySelector(".bb-cta").addEventListener("click", function (e) {
    var o = document.querySelector(".nv-cta");
    if (o) { e.preventDefault(); o.click(); }
  });
  var hero = document.querySelector("main .page.on > section, main .page > section, main section");
  // (les zones invisibles posées sur les formules de Tarifs ne comptent pas : la barre reste pendant qu'on regarde les prix)
  var cachent = [].slice.call(document.querySelectorAll('footer, main form, main a.btn[href="#contact"], main a.btn[href$="/etre-appele/"], main a.btn[href$="/call-back/"]')).filter(function (c) { return getComputedStyle(c).opacity !== "0"; });
  var heroVu = true, cacheVu = false, tape = false;
  function maj() {
    var on = !heroVu && !cacheVu && !tape;
    bar.classList.toggle("on", on);
    R.classList.toggle("bb-vue", on);
  }
  // Haut de page : barre cachée tant que le premier écran est encore bien visible (même quand la première partie est très longue)
  var raf = 0;
  function haut() {
    raf = 0;
    var h = innerHeight, v = !!hero && scrollY < h * 0.65 && hero.getBoundingClientRect().bottom > h * 0.35;
    if (v !== heroVu) { heroVu = v; maj(); }
  }
  function plusTard() { if (!raf) raf = requestAnimationFrame(haut); }
  addEventListener("scroll", plusTard, { passive: true });
  addEventListener("resize", plusTard);
  haut();
  if ("IntersectionObserver" in window) {
    var vus = new Set();
    var io = new IntersectionObserver(function (E) {
      E.forEach(function (x) { if (x.isIntersecting) vus.add(x.target); else vus.delete(x.target); });
      cacheVu = vus.size > 0; maj();
    });
    cachent.forEach(function (c) { io.observe(c); });
  }
  document.addEventListener("focusin", function (e) { tape = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName); maj(); });
  document.addEventListener("focusout", function () { tape = false; setTimeout(maj, 50); });
  maj();
})();

/* Téléphone : pages longues. Sommaire « Sur cette page » juste sous le haut de page (situations, À propos, Méthode),
   et extraits de sources empilés repliés : le premier reste visible, les autres s'ouvrent d'un toucher (chacun garde sa source) */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  var main = document.querySelector("main");
  if (!main) return;
  var hero = main.querySelector("section.bes-hero, #sensei, #grades");
  var parent = hero && hero.parentNode;
  if (hero && !parent.querySelector(".tel-som")) {
    var parties = [], s = hero.nextElementSibling;
    for (; s; s = s.nextElementSibling) {
      if (s.tagName !== "SECTION" || s.hidden) continue;
      var h = s.querySelector("h2");
      if (!h) continue;
      var t = (h.innerText || h.textContent).replace(/\s+/g, " ").trim();
      if (!t) continue;
      if (!s.id) s.id = "s-" + t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
      parties.push([s.id, t]);
    }
    if (parties.length >= 3) {
      var nav = document.createElement("nav");
      nav.className = "tel-som";
      nav.setAttribute("aria-label", "Sur cette page");
      var html = '<p class="tel-som-t" aria-hidden="true">Sur cette page</p><ul>';
      parties.forEach(function (p) { html += '<li><a href="#' + p[0] + '"></a></li>'; });
      nav.innerHTML = html + "</ul>";
      [].forEach.call(nav.querySelectorAll("a"), function (a, i) { a.textContent = parties[i][1]; });
      parent.insertBefore(nav, hero.nextSibling);
      nav.addEventListener("click", function (e) {
        var a = e.target.closest("a");
        var cible = a && document.getElementById(a.getAttribute("href").slice(1));
        if (!cible) return;
        e.preventDefault();
        var tete = document.querySelector("header.top");
        var hd = tete ? tete.offsetHeight : 56;
        var debut = cible.querySelector(".sec-head, .eyebrow, h2") || cible;
        var y = debut.getBoundingClientRect().top + scrollY - hd - 14;
        scrollTo({ top: Math.max(0, y), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        var h2 = cible.querySelector("h2");
        if (h2) { h2.setAttribute("tabindex", "-1"); h2.focus({ preventScroll: true }); }
      });
    }
  }
  [].forEach.call(main.querySelectorAll(".bes-cites"), function (c) {
    if (c.closest(".fusion") || /auto|scroll/.test(getComputedStyle(c).overflowX)) return;
    var L = [].filter.call(c.children, function (x) { return x.classList.contains("washi-c"); });
    if (L.length < 2) return;
    var reste = L.slice(1);
    reste.forEach(function (x) { x.classList.add("cite-repli"); });
    var b = document.createElement("button");
    b.type = "button";
    b.className = "cites-plus";
    b.textContent = reste.length > 1 ? "Voir les N autres textes".replace("N", reste.length) : "Voir l’autre texte";
    c.parentNode.insertBefore(b, c.nextSibling);
    b.addEventListener("click", function () {
      reste.forEach(function (x) { x.classList.remove("cite-repli"); });
      b.parentNode.removeChild(b);
      reste[0].setAttribute("tabindex", "-1");
      reste[0].focus({ preventScroll: true });
    });
  });
})();

/* Téléphone : les zones à faire glisser se voient (barre d'avancement + « 1 / 3 », comme sur Méthode) */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  [].forEach.call(document.querySelectorAll("main .fusion .bes-cites, main ol.estampes"), function (z) {
    var L = [].filter.call(z.children, function (x) { return x.offsetWidth > 0; });
    if (L.length < 2 || z.scrollWidth <= z.clientWidth + 10) return;
    var t = document.createElement("div");
    t.className = "pst-tel glisse-tel";
    t.setAttribute("aria-hidden", "true");
    t.innerHTML = '<div class="pst-tel-b"><i></i></div><span class="pst-tel-n"></span>';
    z.parentNode.insertBefore(t, z.nextSibling);
    if (z.classList.contains("bes-cites")) {
      var aide = document.createElement("p");
      aide.className = "glisse-aide";
      aide.setAttribute("aria-hidden", "true");
      aide.textContent = "Faites glisser pour lire la suite";
      t.parentNode.insertBefore(aide, t.nextSibling);
    }
    var barre = t.querySelector("i"), n = t.querySelector(".pst-tel-n"), raf = 0;
    function maj() {
      raf = 0;
      var max = z.scrollWidth - z.clientWidth, p = max > 0 ? Math.min(1, Math.max(0, z.scrollLeft / max)) : 0;
      var c = z.getBoundingClientRect(), m = c.left + c.width / 2, best = 0, d = 1e9;
      L.forEach(function (x, i) { var r = x.getBoundingClientRect(), e = Math.abs(r.left + r.width / 2 - m); if (e < d) { d = e; best = i; } });
      if (p > 0.98) best = L.length - 1;
      barre.style.transform = "scaleX(" + (1 / L.length + (1 - 1 / L.length) * p).toFixed(3) + ")";
      n.textContent = best + 1 + " / " + L.length;
    }
    z.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true });
    maj();
  });
})();

/* Téléphone : couleur de la barre du navigateur accordée à l'en-tête (clair ou sombre), et ajout possible à l'écran d'accueil */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  var R = document.documentElement;
  var meta = document.querySelector('meta[name="theme-color"][media]');
  if (meta && window.MutationObserver) {
    var teinte = function () { meta.setAttribute("content", R.classList.contains("clair") ? "#32584E" : "#0C1222"); };
    teinte();
    new MutationObserver(teinte).observe(R, { attributes: true, attributeFilter: ["class"] });
  }
  // Ajout à l'écran d'accueil (menu du navigateur) : nom court, icône, ouverture sur l'accueil ; le navigateur ne le propose pas tout seul
  if (!document.querySelector('link[rel="manifest"]')) {
    var l = document.createElement("link");
    l.rel = "manifest";
    l.href = "/site.webmanifest";
    document.head.appendChild(l);
  }
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); });
})();

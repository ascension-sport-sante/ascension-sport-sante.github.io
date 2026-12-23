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
    s.textContent = "More details (optional): who it’s for, when to call you";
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

/* Téléphone : l'accueil, les parcours et Méthode se terminent par « Comment ça se passe » puis le formulaire, directement dans la page
   (le défilement mène jusqu'à lui, sans fenêtre ni bouton en plus). Sur l'accueil, toucher un parcours le déplie (« c'est moi »)
   et le retient pour la demande ; avant la fin, l'accueil montre aussi les exemples de bilans de Méthode et les formules de Tarifs
   (textes et prix recopiés de ces deux pages : à changer ici aussi quand ils changent). « Être appelé » (haut de l'accueil, barre du bas) descend en douceur jusqu'au formulaire.
   La demande part par le même chemin que la fenêtre « Être appelé » (mêmes vérifications, même envoi, même confirmation). */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  // Arrivée sur l'accueil par un lien vers le quiz : le quiz est déjà ouvert
  if (location.hash === "#trouver") {
    var qb = document.getElementById("quiz-bloc"), qo = document.querySelector('.quiz-ouvre button[aria-controls="quiz-bloc"]');
    if (qb && qb.hidden) { qb.hidden = false; if (qo) qo.setAttribute("aria-expanded", "true"); }
  }
  var T = {"sur": "The process", "titre": "How it works", "etapes": [["I’ll call you back", "To answer your questions and set up the first session, at your home.", ""], ["The first session, at your home", "It lasts 1 hour.", "<strong>1<sup>st</sup> session: €38</strong> · that is <span class=\"pv\">€19 for you</span> after tax credit*"], ["Your sessions", "Progressive, adapted to how you feel that day. The tests are repeated regularly: you see your progress in figures.", ""]], "note": "* 50% French tax credit for home services, conditions apply (article 199 sexdecies of the French General Tax Code), for French tax residents. Satisfaction or your money back: just let me know within 7 days of the first session.", "form": "Request a call", "lead": "Your first name and number are enough.", "prenom": "First name", "tel": "Phone", "go": "Request a call", "rassure": "I call you back myself. The call commits you to nothing. Your details are only used to call you back. <a href=\"/en/privacy/\">Privacy</a>", "prix": "First session: <b>€38</b> · so <span class='pvx'><strong>€19 for you</strong></span> <span class='apr'>after tax credit*</span>", "wa": "Message me on WhatsApp", "garantie": "First session: satisfaction or your money back, just let me know within 7 days.", "sap": "<b>Registered personal-services provider</b> · SAP no. 133247395", "appel": "Prefer to call?", "num": "+33 7 82 34 87 91", "choix": "Chosen program: ", "lire": "Read all about ", "envoye": "<strong>Request sent.</strong> I’ll call you back to set a time at your home. Your details are only used to call you back.", "errPrenom": "Please enter your first name.", "errVide": "Please enter your phone number.", "errCourt": "A digit is missing: a French number has 10 digits (for another country, start with +).", "errLong": "One digit too many: a French number has 10 digits (for another country, start with +).", "errInvalide": "This number doesn’t seem valid. Please check it.", "page": "/en/call-back/", "A": {"tarSur": "Pricing", "tarTitre": "The plans", "tarAide": "Tap a plan to choose it.", "tarLire": "See all terms", "tarLien": "/en/pricing/", "foChoix": "Chosen plan: ", "tar": {"f": [["lc-nouvelle-lune", "formule-aube", "", "Aube", "1<sup>st</sup> session", "<small>€</small>38", "the first session", "That is <b>€19 for you</b> after tax credit*", "Aube", "€38 for the first session"], ["lc-clair-de-lune", "formule-eclat", "", "Éclat", "Per session", "<small>€</small>78", "per session", "That is <b>€39 for you</b> after tax credit*", "Éclat", "€78 per session"], ["lc-trois-lunes", "formule-zenith", "Recommended", "Zénith", "12 weeks · with commitment", "<small>€</small>58", "per session", "That is <b>€29 for you</b> after tax credit*", "Zénith", "€58 per session"], ["lc-eclipse", "formule-eclipse", "", "Éclipse", "For two · same tax household", "<small>€</small>98", "per session for two", "That is <b>€49 for you</b> after tax credit*", "Éclipse", "€98 per session for two"]], "notes": "Zénith: <strong>12-week commitment</strong>, with no automatic renewal: you can start another 12 weeks if you wish. You can stop at any time: free of charge and without notice for a legitimate reason (health, moving, job loss…), or with 2 weeks’ notice without a reason.", "mentions": "* 50% French tax credit for home services, within the annual ceilings, conditions apply (article 199 sexdecies of the French General Tax Code), for French tax residents: only sessions at your home, not paid in cash, are eligible. Prices per session including all taxes, travel and equipment included; VAT not applicable, art. 293 B of the French General Tax Code (“TVA non applicable, art. 293 B du CGI”). Type of service: provider (“prestataire”). The seller provides a personalized quote free of charge to any consumer to whom they offer a service or set of services with a total price of €100 incl. VAT or more, or to any consumer who asks for one. Contractual documents (quote, terms of sale, invoices) are in French.", "court": "* 50% French tax credit for home services, conditions apply.", "voir": "See the conditions"}, "visLire": "Read my full vision", "visLien": "/en/about/#vision", "vis": {"sur": "My vision", "titre": "What I believe", "lire": "Read", "fermer": "Close", "e": [["tel-ema-1", "#2E6B57", "vg-sante", "Health, to me", "Moving within your own possibilities, without pain, and efficiently.", "<p class=\"cha-lead\">It means moving your body within your own possibilities, without pain, and efficiently, while reaching your goal.</p><p>To me, not being in pain isn’t enough: you need to adapt movement to your own possibilities and to the goal you want.</p><p><strong>Within your own possibilities</strong>, because the same goal can be reached in different ways from one person to another. “Walking”, for example, is different for someone who uses a wheelchair and for someone who doesn’t. Not losing your balance when you slip is different for a young person and for a senior.</p><p><strong>Efficiently</strong>, because if, to reach your goal, you have to spend more energy than necessary, or if you only get there after many attempts, then there is work to do. For example, catching a ball while tense is different from catching it while relaxed. Walking without thinking about it is different from walking while concentrating on every single step we take.</p><p><strong>To reach your goal</strong>, because you can move within your possibilities, without pain, and still not use them at 100%. Often, it’s not that the body can’t: it’s that this ability hasn’t been trained. For example, you can walk without pain, but you get out of breath too fast to go to the bakery on your own: you always have to ask someone else. Or you’re in good shape, with no pain, and your child’s ball is stuck in a tree or on a fairly low structure: with a little more strength or agility, you would have climbed up to get it. It doesn’t matter what the goal is. To me, health means not being blocked: it’s what you manage to do with your possibilities, and those possibilities can be trained.</p><p class=\"apr-src\">Researchers have in fact proposed defining health as the ability to adapt and to self-manage in the face of physical, emotional and social challenges. <a href=\"https://doi.org/10.1136/bmj.d4163\" target=\"_blank\" rel=\"noopener\">Huber et al., BMJ, 2011</a></p><p class=\"apr-src\">Along the same lines, another researcher defines health as a person’s ability to achieve their vital goals. <a href=\"https://doi.org/10.1007/978-94-011-0241-4\" target=\"_blank\" rel=\"noopener\">Nordenfelt, On the Nature of Health, 2<sup>nd</sup> ed., 1995</a></p>"], ["tel-ema-2", "#A8302A", "vgm-parole", "What annoys me", "Believing that a muscular body necessarily means good health.", "<p class=\"cha-lead\">The narrow view of the human body: people think a muscular physique is necessarily a sign of good health.</p><p>Yet you can be very muscular and live with pain, have a metabolic disease or be depressed.</p><p>Something else that annoys me: pretending that pain can be fixed with a few exercises. Sometimes movement does heal, but pain can also come from the nerves, the mind or social life. <strong>When it doesn’t work, I adapt: the exercise, the load, the pace.</strong> That is what I did for my knee, and what I do with you.</p><p class=\"apr-src\">Pain is always a personal experience, influenced by biological, psychological and social factors: that is the international definition of pain. <a href=\"https://doi.org/10.1097/j.pain.0000000000001939\" target=\"_blank\" rel=\"noopener\">Raja et al., Pain, 2020</a></p>"], ["tel-ema-3", "#9A7430", "vg-pagode", "Why at your home", "To remove the friction between you and your session.", "<p class=\"cha-lead\">To remove friction: the more obstacles there are between you and your session, the more likely you are to skip it.</p><p>If you’re back on the sofa a week after your good resolutions, it’s often because of this friction: packed metro, rain, a gym full of people, no program, not knowing if you’re doing the movement right.</p><p>Many people also prefer to be away from the noise, or are simply introverts. Besides, in my view, reducing the input around us (noise, people, ads, music) improves <strong>the attention and intention that matter enormously for progress</strong>. And some people can’t travel, for a variety of reasons: I still want to get them moving and show them that even without equipment, you can reach your goals.</p><p class=\"apr-src\">In trained athletes, focusing on the working muscle increases its activity, up to 60% of maximum load. <a href=\"https://doi.org/10.1007/s00421-015-3305-7\" target=\"_blank\" rel=\"noopener\">Calatayud et al., 2016</a></p>"], ["tel-ema-4", "#B0566F", "vg-sakura", "“Be kinder to yourself”", "Demanding in training, kind to yourself in order to progress.", "<p class=\"cha-lead\">My wife is the one who pointed out that I say it often.</p><p>You can be demanding during training, as long as there’s no risk of injury. But to progress, you need to be kinder to yourself: every body changes differently, there are days and weeks when you feel less good, and progress doesn’t come from movement alone. <strong>Rest matters too</strong>, and many people don’t know how to rest.</p><p class=\"apr-src\">People who are kinder to themselves report more health-promoting behaviors: physical activity, sleep, stress management. <a href=\"https://doi.org/10.1037/hea0000158\" target=\"_blank\" rel=\"noopener\">Sirois et al., Health Psychology, 2015</a></p>"]]}}, "P": {"/en/adapted-physical-activity-at-home/": ["I help people who are starting from far to move again, at home, at their own pace and safely.", "Trained in adapted physical activity, <strong>I build each session around your health</strong> and how you feel that day, without rushing you.", 0, "Prendre soin de sa santé"], "/en/get-fit-at-home/": ["I help people who want to get back into exercise to keep it up over time, at home, with no gym and nobody watching.", "Energy, stamina, flexibility, posture, sleep: <strong>the program starts from you</strong>, at any age.", 0, "Être en forme"], "/en/athletic-training-at-home/": ["I help people who want to train harder to go further, at home, with a precise plan and measured progress.", "We work on <strong>strength, power, explosiveness and endurance</strong> according to your profile, step by step.", 0, "Être en forme"], "/en/children-and-teens/": ["I help children and teenagers develop a taste for sport and confidence in themselves, through play, at your home.", "Plume adapts to their goal: starting again gently, getting back in shape or progressing in their sport.", 1, "Enfants et ados"]}}, BULLE = "<svg class=\"ic-wa\" viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.4 21.6l4.7-1.2A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.2 14.8l-.3-.2-2.2.6.6-2.1-.2-.3A8 8 0 0 1 12 4z\"/><path fill=\"currentColor\" d=\"M9 7.6c.2-.4.9-.4 1.1 0l.9 1.7c.1.3 0 .6-.2.8l-.5.6a7 7 0 0 0 2.6 2.6l.6-.5c.2-.2.6-.3.8-.2l1.7.9c.4.2.4.9 0 1.1-.9.9-2 1.2-3.2.7A9.2 9.2 0 0 1 8.2 11C7.7 9.700 8 8.600 9 7.600z\"/></svg>", SVG = "<svg class=\"ic-tel\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6.6 3.5l2.7.5 1.3 4.1-2 1.6a12.5 12.5 0 0 0 5.7 5.7l1.6-2 4.1 1.3.5 2.7c.1 1-.6 1.8-1.6 1.9C11.2 19.7 4.3 12.8 4.7 5.1c.1-1 .9-1.7 1.9-1.6z\"/></svg>";
  var accueil = document.getElementById("p-accueil");
  var voie = document.querySelector("#p-sante, #p-forme, #p-envol, #p-enfants");
  var page = accueil || voie || document.getElementById("p-methode");
  if (!page || document.querySelector(".tel-fin")) return;
  // Les formules et « On en parle ? » de l'accueil PC : remplacés ici par ceux du téléphone
  if (accueil) [].forEach.call(accueil.querySelectorAll("#formules, #on-en-parle"), function (x) { x.remove(); });
  var SCEAU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="ck" d="M8 12.3l2.7 2.6L16.2 9.3"/></svg>';
  var R = document.documentElement, choix = { pour: null, besoin: "" };
  function doux() { return !(R.classList.contains("confort") || matchMedia("(prefers-reduced-motion: reduce)").matches); }

  // 1) La fin de page : les trois étapes, le formulaire, la note du crédit d'impôt
  var L = [].filter.call(page.querySelectorAll("section"), function (s) { return !s.hidden && !s.parentElement.closest("section") && s.offsetHeight > 40; });
  L.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
  var der = L[L.length - 1];
  if (!der) return;
  var A = T.A, tar = null, formule = null;
  if (accueil) {
    // « Ce que je crois » : la vision, en phrases courtes ; le détail est sur À propos
    var sb = document.createElement("section");
    sb.className = "sec pro-sec tel-vis";
    sb.id = "tel-vis";
    sb.setAttribute("aria-labelledby", "tv-t");
    var VE = A.vis.e;
    sb.innerHTML = '<div class="wrap"><div class="sec-head"><p class="eyebrow">' + A.vis.sur + '</p><h2 id="tv-t">' + A.vis.titre + '</h2></div><ul class="emas">' +
      VE.map(function (e, n) {
        return '<li><button type="button" class="ema" data-ema="' + e[0] + '" style="--e1:' + e[1] + ';--e2:' + e[1] + '" aria-haspopup="dialog"><span class="ema-corde" aria-hidden="true"></span><span class="ema-b"><span class="ema-k" aria-hidden="true"><span class="vgx"><svg class="vg" aria-hidden="true" focusable="false"><use href="#' + e[2] + '"/></svg></span></span><span class="ema-t">' + e[3] + '</span><span class="ema-p">' + e[4] + '</span><span class="ema-l">' + A.vis.lire + "</span></span></button></li>";
      }).join("") + "</ul>" +
      VE.map(function (e) {
        return '<div class="ema-txt" id="' + e[0] + '" hidden><h3>' + e[3] + "</h3>" + e[5] + "</div>";
      }).join("") +
      '<dialog class="ema-dlg" aria-labelledby="ema-dlg-t"><div class="ema-dlg-h"><p class="ema-dlg-k">' + A.vis.sur + '</p><h3 id="ema-dlg-t"></h3><button type="button" class="ema-dlg-x" aria-label="' + A.vis.fermer + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="ema-dlg-b"></div></dialog></div>';
    // « Les formules » : les mêmes cartes que Tarifs ; en toucher une la note pour la demande et descend jusqu'au formulaire
    tar = document.createElement("section");
    tar.className = "sec pro-sec tel-tar";
    tar.id = "tel-tar";
    tar.setAttribute("aria-labelledby", "tz-t");
    tar.innerHTML = '<div class="wrap"><div class="sec-head"><p class="eyebrow">' + A.tarSur + '</p><h2 id="tz-t">' + A.tarTitre + '</h2><p class="body">' + A.tarAide + '</p></div><div class="tf3"><div class="lunes"><div class="lunes-g">' +
      A.tar.f.map(function (o) {
        return '<div class="offre lune-c' + (o[2] ? " lune-reco" : "") + '" id="' + o[0] + '" role="button" tabindex="0" aria-pressed="false" data-formule="' + o[8] + '" data-prix="' + o[9] + '">' + (o[2] ? '<p class="lune-badge">' + o[2] + "</p>" : "") +
          '<img class="lune-m" src="/sys/' + o[1] + '-160.webp" alt="" width="160" height="160" loading="lazy" decoding="async"><h3>' + o[3] + '</h3><p class="lune-d lune-nom">' + o[4] + '</p><p class="lune-p"><b>' + o[5] + "</b><span>" + o[6] + '</span></p><p class="lune-v">' + o[7] + "</p></div>";
      }).join("") + '</div></div></div><p class="tf-court">' + A.tar.court + '</p><p class="sap-sceau">' + SCEAU + '<span>' + T.sap + '</span></p><details class="tf-cond"><summary>' + A.tar.voir + '</summary><p class="tf-notes"><span>' + A.tar.notes + '</span></p><p class="tf-mentions">' + A.tar.mentions + '</p></details><a class="tel-lire" href="' + A.tarLien + '">' + A.tarLire + "</a></div>";
    der.parentNode.insertBefore(sb, der.nextSibling);
    der.parentNode.insertBefore(tar, sb.nextSibling);
    der = tar;
  }
  var sec = document.createElement("section");
  sec.className = "sec pro-sec tel-fin";
  sec.id = "tel-fin";
  sec.setAttribute("aria-labelledby", "tf-t");
  // Accueil : le déroulé en trois étapes. Pages intérieures : « Je vous rappelle » seulement (le déroulé complet est sur l'accueil et Méthode),
  // et le prix est dit une seule fois, juste avant le bouton
  sec.innerHTML = '<div class="wrap">' + (accueil ?
    '<div class="sec-head"><p class="eyebrow">' + T.sur + '</p><h2 id="tf-t">' + T.titre + "</h2></div>" +
    '<ol class="tf-etapes">' + T.etapes.map(function (e, i) {
      return '<li><span class="tf-n" aria-hidden="true">' + (i + 1) + "</span><div><h3>" + e[0] + "</h3><p>" + e[1] + "</p></div></li>";
    }).join("") + "</ol>" :
    '<div class="sec-head"><h2 id="tf-t">' + T.etapes[0][0] + '</h2><p class="body">' + T.etapes[0][1] + "</p></div>") +
    '<form class="tf-form" novalidate aria-label="' + T.form + '">' +
    '<p class="tf-choix" hidden></p><p class="tf-choix tf-fo" hidden></p><p class="tf-lead">' + T.lead + "</p>" +
    '<div class="r-grid r-grid2"><label class="r-field"><span>' + T.prenom + '</span><input name="fin-prenom" autocomplete="given-name" aria-describedby="tf-e1"><small class="r-err-c" id="tf-e1" role="alert" hidden></small></label>' +
    '<label class="r-field"><span>' + T.tel + '</span><input name="fin-tel" type="tel" inputmode="tel" autocomplete="tel" aria-describedby="tf-e2"><small class="r-err-c" id="tf-e2" role="alert" hidden></small></label></div>' +
    (accueil ? '<p class="prix-fin">' + T.prix + '</p>' : '<p class="tf-prix">' + T.etapes[1][2] + '</p>') + '<button type="submit" class="btn r-ici-go">' + T.go + '</button><p class="garantie">' + SCEAU + '<span>' + T.garantie + '</span></p>' + (accueil ? '<p class="note-credit">' + T.A.tar.court + '</p>' : "") + '<p class="tf-ok" role="status" hidden></p>' +
    '<p class="r-ici-n">' + T.rassure + "</p>" +
    '<div class="r-appel"><span>' + T.appel + '</span><a class="tel-btn" href="tel:+33782348791">' + SVG + "<b>" + T.num + "</b></a>" + (accueil ? '<a class="tel-btn tel-wa" href="https://wa.me/33782348791" target="_blank" rel="noopener noreferrer">' + BULLE + "<b>" + T.wa + "</b></a>" : "") + "</div></form>" +
    (accueil ? "" : '<p class="tf-note">' + T.note + "</p>") + "</div>";
  der.parentNode.insertBefore(sec, der.nextSibling);
  // Accueil, téléphone : le haut montre un visage, l'appel et les trois diplômes ; les parcours viennent tout de suite après,
  // puis un exemple de bilan, « Qui vient chez vous », une phrase de prix (les formules complètes sont sur Tarifs) et le formulaire
  if (accueil) {
    var hc = accueil.querySelector(".h-creds-l"), dc = document.querySelector("#apropos .creds");
    if (hc && dc && dc.children.length && !hc.querySelector(".h-creds li")) { // la liste est déjà écrite dans la page : rien à recopier, le haut ne grandit plus après l'affichage
      var cl = dc.cloneNode(true);
      cl.className = "creds h-creds";
      hc.appendChild(cl);
    }
    var bil = document.getElementById("bilan-accueil"), pre = document.getElementById("prestations"), apr = document.getElementById("apropos");
    if (bil && pre && bil.parentNode) bil.parentNode.insertBefore(pre, bil);
    if (bil && apr && bil.parentNode) bil.parentNode.insertBefore(apr, bil.nextSibling);
    var pn = accueil.querySelector(".tp-n"), on = accueil.querySelector(".hero .offre-note");
    if (pn && on) pn.innerHTML = on.innerHTML;
    var pp = document.getElementById("tel-prix");
    if (pp && sec.parentNode) sec.parentNode.insertBefore(pp, sec);
  }
  var f = sec.querySelector("form"), pr = f.elements["fin-prenom"], tl = f.elements["fin-tel"], ok = f.querySelector(".tf-ok"), vu = f.querySelector(".tf-choix"), vf = f.querySelector(".tf-fo");

  function retenir(nom, pour, besoin) {
    choix.pour = pour; choix.besoin = besoin || "";
    vu.textContent = nom ? T.choix + nom : "";
    vu.hidden = !nom;
  }
  // Page d'un parcours : la demande porte déjà sur ce parcours (mêmes valeurs que son bouton du haut)
  var b0 = voie && voie.querySelector('a.btn[href="#contact"][data-pour]');
  if (b0) retenir("", +b0.getAttribute("data-pour"), b0.getAttribute("data-besoin"));

  // 2) Accueil : toucher un parcours le déplie (deux phrases de sa page et un lien pour tout lire) et le retient
  var cartes = [];
  if (accueil) [].forEach.call(accueil.querySelectorAll("#prestations .card-p"), function (c, i) {
    var d = T.P[c.pathname];
    if (!d) return;
    var nom = (c.querySelector("h3") || {}).textContent || "";
    var p = document.createElement("div");
    p.className = "cp-plus";
    p.id = "cp-plus-" + i;
    p.hidden = true;
    p.innerHTML = "<p>" + d[0] + "</p><p>" + d[1] + '</p><a class="cp-lire" href="' + c.getAttribute("href") + '">' + T.lire + nom + "</a>";
    c.parentNode.insertBefore(p, c.nextSibling);
    c.setAttribute("role", "button");
    c.setAttribute("aria-expanded", "false");
    c.setAttribute("aria-controls", p.id);
    c.ascFin = { nom: nom, pour: d[2], besoin: d[3], plus: p };
    cartes.push(c);
    c.addEventListener("keydown", function (e) { if (e.key === " " && matchMedia("(max-width:860px)").matches) { e.preventDefault(); basculer(c); } });
  });
  function basculer(c) {
    var ouvrir = c.getAttribute("aria-expanded") !== "true", avant = c.getBoundingClientRect().top;
    cartes.forEach(function (x) {
      var on = ouvrir && x === c;
      x.setAttribute("aria-expanded", on ? "true" : "false");
      x.ascFin.plus.hidden = !on;
    });
    // la carte touchée reste sous le doigt, même quand une autre se replie au-dessus
    var dy = c.getBoundingClientRect().top - avant;
    if (Math.abs(dy) > 1) scrollTo({ top: scrollY + dy, behavior: "instant" });
    if (ouvrir) retenir(c.ascFin.nom, c.ascFin.pour, c.ascFin.besoin); else retenir("", null, "");
  }

  // 3) « Être appelé » : on descend en douceur jusqu'au formulaire, le curseur dans « Prénom »
  function glisse(el, apres) {
    var tete = document.querySelector("header.top"), hd = tete ? Math.max(0, tete.getBoundingClientRect().bottom) : 56;
    var y = scrollY + el.getBoundingClientRect().top - hd - 16, d = doux(), fait = false;
    scrollTo({ top: Math.max(0, y), behavior: d ? "smooth" : "instant" });
    function arrive() {
      if (fait) return;
      fait = true;
      removeEventListener("scrollend", arrive);
      if (apres) apres();
    }
    if (d && "onscrollend" in window) { addEventListener("scrollend", arrive); setTimeout(arrive, 1600); } else setTimeout(arrive, d ? 900 : 30);
  }
  function versFin() {
    glisse(f, function () { try { pr.focus({ preventScroll: true }); } catch (x) { pr.focus(); } });
  }
  window.ascVersFin = versFin;
  // Accueil : une formule touchée est notée pour la demande (comme « Choisir » sur Tarifs), puis on descend jusqu'au formulaire ;
  // l'encadré du prix, en haut, descend jusqu'aux formules
  function choisir(o) {
    [].forEach.call(tar.querySelectorAll(".lune-c"), function (x) {
      var on = x === o;
      x.classList.toggle("choisie", on);
      x.setAttribute("aria-pressed", on ? "true" : "false");
    });
    formule = { f: o.getAttribute("data-formule"), p: o.getAttribute("data-prix") };
    vf.textContent = A.foChoix + formule.f;
    vf.hidden = false;
    versFin();
  }
  function versFormules() { glisse(tar.querySelector(".sec-head")); }
  if (tar) {
    tar.addEventListener("keydown", function (e) {
      var o = e.target.closest && e.target.closest(".lune-c[data-formule]");
      if (o && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); choisir(o); }
    });
    var hc = accueil.querySelector(".hero .offre-une");
    if (hc) {
      hc.setAttribute("role", "link");
      hc.setAttribute("tabindex", "0");
      hc.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); versFormules(); } });
    }
  }
  addEventListener("click", function (e) {
    // (tablette tournée en paysage : la version PC reprend la main, les cartes redeviennent des liens)
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest || !matchMedia("(max-width:860px)").matches) return;
    var c = e.target.closest("#prestations .card-p[aria-expanded]");
    if (c) { e.preventDefault(); e.stopPropagation(); basculer(c); return; }
    var o = tar && e.target.closest(".tel-tar .lune-c[data-formule]");
    if (o) { e.preventDefault(); e.stopPropagation(); choisir(o); return; }
    if (tar && e.target.closest("#p-accueil .hero .offre-une, #p-accueil .hero .offre-note")) { e.preventDefault(); e.stopPropagation(); versFormules(); return; }
    var b = e.target.closest('main a.btn[href="#contact"]');
    if (!b || b.closest(".r-modal, .at")) return;
    e.preventDefault(); e.stopPropagation();
    var dp = b.getAttribute("data-pour");
    if (dp !== null && dp !== "") retenir(vu.hidden ? "" : vu.textContent.slice(T.choix.length), +dp, b.getAttribute("data-besoin"));
    // une formule choisie dans « Tarifs » (parcours) est notée pour la demande, comme sur l'accueil
    var df = b.getAttribute("data-formule");
    if (df) { formule = { f: df, p: b.getAttribute("data-prix") || "" }; vf.textContent = A.foChoix + df; vf.hidden = false; }
    versFin();
  }, true);

  // 4) Envoi : les mêmes vérifications que la fenêtre, puis la demande part par la fenêtre « Être appelé »
  function erreur(champ, msg) {
    [pr, tl].forEach(function (x) {
      var m = document.getElementById(x.getAttribute("aria-describedby")), lui = x === champ;
      x.setAttribute("aria-invalid", lui ? "true" : "false");
      m.textContent = lui ? msg : "";
      m.hidden = !lui;
    });
    if (champ) champ.focus();
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    ok.hidden = true;
    if (!pr.value.trim()) { erreur(pr, T.errPrenom); return; }
    var tn = tl.value.trim().replace(/[\s.\-()\/]/g, "").replace(/^00/, "+"), tc = tn.replace(/\D/g, "");
    if (!(/^0[1-9]\d{8}$/.test(tn) || /^\+33[1-9]\d{8}$/.test(tn) || /^\+(?!33)\d{8,15}$/.test(tn))) {
      var court = /^\+33/.test(tn) ? tc.length < 11 : /^\+/.test(tn) ? tc.length < 8 : tc.length < 10,
        long = /^\+33/.test(tn) ? tc.length > 11 : !/^\+/.test(tn) && tc.length > 10;
      erreur(tl, !tc ? T.errVide : court ? T.errCourt : long ? T.errLong : T.errInvalide);
      return;
    }
    erreur(null);
    var F = document.getElementById("rituel");
    if (!F || !window.ascRappel) { location.href = T.page; return; }
    F.elements.prenom.value = pr.value.trim();
    F.elements.tel.value = tl.value.trim();
    if (F.elements.formule) F.elements.formule.value = formule ? formule.f + (formule.p ? " (" + formule.p + ")" : "") : "";
    var fo = F.querySelector(".r-formule");
    if (fo) { fo.hidden = true; fo.innerHTML = ""; }
    if (choix.pour !== null) {
      var r = F.querySelectorAll("input[name=pour]")[choix.pour], r2 = r && F.querySelector('.r-pour input[value="' + r.value + '"]');
      if (r2 || r) { (r2 || r).checked = true; (r2 || r).dispatchEvent(new Event("change", { bubbles: true })); }
    }
    if (F.elements.besoin) F.elements.besoin.setAttribute("data-page", choix.besoin || "");
    window.ascRappel();
    setTimeout(function () { F.requestSubmit ? F.requestSubmit() : F.querySelector(".r-go").click(); }, 60);
    // Demande partie (la lanterne s'affiche) : le formulaire de la page se vide et le dit
    var t0 = Date.now();
    (function voir() {
      var lt = document.querySelector(".lt");
      if (lt) {
        if (!lt.querySelector(".lt-copie")) { pr.value = ""; tl.value = ""; ok.innerHTML = T.envoye; ok.hidden = false; }
        return;
      }
      if (Date.now() - t0 < 30000) setTimeout(voir, 300);
    })();
  });
})();

/* Téléphone : bouton « Être appelé » dans la barre du haut (plus de barre en bas). Il se cache en haut de page (le bouton est déjà là),
   dès qu'un autre bouton d'appel est à l'écran (jamais deux à la fois), sur le pied de page, sur un formulaire, pendant la saisie, et quand le menu ou la fenêtre « Être appelé » est ouvert (règles du CSS). */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  var R = document.documentElement;
  var bar = document.createElement("div");
  bar.className = "haut-cta";
  bar.innerHTML = '<a class="bb-cta" href="/en/call-back/" aria-label="Request a call" title="Request a call"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.7.5 1.3 4.1-2 1.6a12.5 12.5 0 0 0 5.7 5.7l1.6-2 4.1 1.3.5 2.7c.1 1-.6 1.8-1.6 1.9C11.2 19.7 4.3 12.8 4.7 5.1c.1-1 .9-1.7 1.9-1.6z"/></svg></a>';
  var hd = document.querySelector("header.top");
  if (!hd) return;
  hd.appendChild(bar);
  // Petit rond posé par-dessus l'espace libre entre le nom et le menu : rien ne bouge dans la barre
  function place() {
    var nom = hd.querySelector(".brand b") || hd.querySelector(".brand"), menu = hd.querySelector(".som-btn, .nv-menu-btn"), h = hd.getBoundingClientRect();
    if (!nom || !menu) return;
    var a = nom.getBoundingClientRect(), m = menu.getBoundingClientRect();
    bar.style.left = Math.round((a.right + m.left) / 2 - h.left - 20) + "px";
    bar.style.top = Math.round(m.top + m.height / 2 - h.top - 20) + "px";
  }
  // « Être appelé » descend jusqu'au formulaire de la page s'il y en a un ; sinon il ouvre la même petite fenêtre que le bouton du haut ; sans elle, le lien mène à la page
  bar.querySelector(".bb-cta").addEventListener("click", function (e) {
    if (window.ascVersFin) { e.preventDefault(); window.ascVersFin(); return; }
    var o = document.querySelector(".nv-cta");
    if (o) { e.preventDefault(); o.click(); }
  });
  var hero = document.querySelector("main .page.on > section, main .page > section, main section");
  // (les zones invisibles posées sur les formules de Tarifs ne comptent pas : la barre reste pendant qu'on regarde les prix)
  var cachent = [].slice.call(document.querySelectorAll('footer, main form, main a.btn[href="#contact"], main a.btn[href$="/etre-appele/"], main a.btn[href$="/call-back/"]')).filter(function (c) { return getComputedStyle(c).opacity !== "0"; });
  var heroVu = true, cacheVu = false, tape = false;
  function maj() {
    var on = !heroVu && !cacheVu && !tape;
    if (on && !bar.classList.contains("on")) place();
    bar.classList.toggle("on", on);
    R.classList.toggle("hc-vue", on);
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
  addEventListener("resize", function () { plusTard(); place(); });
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
      nav.setAttribute("aria-label", "On this page");
      var html = '<p class="tel-som-t" aria-hidden="true">On this page</p><ul>';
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
    b.textContent = reste.length > 1 ? "See the N other texts".replace("N", reste.length) : "See the other text";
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
      aide.textContent = "Swipe to read more";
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
    l.href = "/site-en.webmanifest";
    document.head.appendChild(l);
  }
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); });
})();

/* Téléphone : toujours la dernière version. Le téléphone garde les pages en mémoire (jusqu'à 10 min chez GitHub, parfois plus
   quand l'onglet reste ouvert ou que le site est sur l'écran d'accueil). À l'ouverture et au retour sur le site, une petite
   demande (en-tête seulement, sans télécharger la page) compare la date de la page affichée à celle du serveur ; si le serveur
   a plus récent, la page est rechargée une fois. Jamais pendant une saisie, jamais en boucle. */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches || !window.fetch) return;
  if (!/^https?:$/.test(location.protocol)) return;
  var url = location.pathname + location.search, dernier = 0;
  function date(s) { // document.lastModified : « MM/JJ/AAAA hh:mm:ss » en heure locale
    var m = /(\d+)\/(\d+)\/(\d+) (\d+):(\d+):(\d+)/.exec(s || "");
    return m ? new Date(+m[3], m[1] - 1, +m[2], +m[4], +m[5], +m[6]).getTime() : NaN;
  }
  function saisie() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    return [].some.call(document.querySelectorAll("form input:not([type=hidden]):not([type=radio]):not([type=checkbox]), form textarea"), function (c) { return c.value; });
  }
  function verifier() {
    var t = Date.now();
    if (t - dernier < 30000 || document.hidden) return;
    dernier = t;
    var ici = date(document.lastModified);
    if (isNaN(ici)) return;
    fetch(url, { method: "HEAD", cache: "no-store" }).then(function (r) {
      var lm = r.ok && r.headers.get("last-modified"), serveur = lm ? Date.parse(lm) : NaN;
      if (isNaN(serveur) || serveur - ici < 2000 || saisie()) return;
      try { if (sessionStorage.getItem("ascension-maj") === lm) return; sessionStorage.setItem("ascension-maj", lm); } catch (x) { return; }
      // la nouvelle page remplace l'ancienne dans la mémoire du téléphone, puis on l'affiche
      fetch(url, { cache: "reload" }).then(function () { location.reload(); }, function () {});
    }, function () {});
  }
  verifier();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) verifier(); });
  addEventListener("pageshow", function (e) { if (e.persisted) { dernier = 0; verifier(); } });
})();

/* Téléphone : un trait de pinceau entre les sections */
(function () {
  if (!window.matchMedia || !matchMedia("(max-width:860px)").matches) return;
  var secs = [].filter.call(document.querySelectorAll("main .page > section.sec"), function (s) { return !s.hidden; });
  secs.slice(1).forEach(function (s) {
    var t = document.createElement("div");
    t.className = "trait";
    t.setAttribute("aria-hidden", "true");
    s.parentNode.insertBefore(t, s);
  });
})();

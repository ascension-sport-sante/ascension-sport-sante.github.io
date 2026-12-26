/* Parcours guidé (ordinateur seulement) : accueil → parcours choisi → votre coach → tarifs → on en parle.
   Sur les 4 pages parcours, Votre coach et Tarifs (FR + EN), un bandeau de fin de page remplace le seuil « On en parle ? »
   et dit l'étape suivante. Sur l'accueil, les sorties anticipées sont retirées (Lire mon histoire, Voir les formules)
   et les garanties du haut ne sont plus des liens. Le téléphone n'est jamais touché. */
(function () {
  var D = document, H = D.documentElement;
  if (!H.classList.contains("ant") || H.classList.contains("mob2") || !matchMedia("(min-width:1200px)").matches || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var P = location.pathname, EN = (H.lang || "").indexOf("en") === 0;

  /* Accueil : rien après le choix du parcours, sauf « On en parle ? » en filet de sécurité */
  if (/^\/(en\/)?(index\.html)?$/.test(P)) {
    var c = D.createElement("style"); c.id = "pgs-accueil";
    c.textContent = "html.ant:is(#_a #_b #_c #_d #_e,html) #apropos a.lien:is([href=\"/a-propos/\"],[href=\"/en/about/\"]),html.ant:is(#_a #_b #_c #_d #_e,html) .bh-alt>a{display:none!important}";
    D.head.appendChild(c);
    [].forEach.call(D.querySelectorAll(".h-conf li > a"), function (a) {
      var s = D.createElement("span"); s.className = a.className; s.innerHTML = a.innerHTML; a.replaceWith(s);
    });
    return;
  }

  var PAGES = EN
    ? { "/en/adapted-physical-activity-at-home/": "eveil", "/en/get-fit-at-home/": "elan", "/en/athletic-training-at-home/": "envol", "/en/children-and-teens/": "plume" }
    : { "/activite-physique-adaptee-domicile/": "eveil", "/remise-en-forme-domicile/": "elan", "/preparation-physique-domicile/": "envol", "/coach-sportif-enfants/": "plume" };
  var NOMS = { eveil: "Éveil", elan: "Élan", envol: "Envol", plume: "Plume" };
  var LIENS = EN
    ? { eveil: "/en/adapted-physical-activity-at-home/", elan: "/en/get-fit-at-home/", envol: "/en/athletic-training-at-home/", plume: "/en/children-and-teens/" }
    : { eveil: "/activite-physique-adaptee-domicile/", elan: "/remise-en-forme-domicile/", envol: "/preparation-physique-domicile/", plume: "/coach-sportif-enfants/" };
  var etape, k = PAGES[P] || null;
  if (k) { etape = 1; try { sessionStorage.setItem("ascension-parcours", k); } catch (e) {} }
  else if (/^\/(a-propos|en\/about)\//.test(P)) etape = 2;
  else if (/^\/(tarifs|en\/pricing)\//.test(P)) etape = 3;
  else return;
  if (!k) try { k = sessionStorage.getItem("ascension-parcours"); if (k && k.charAt(0) === "[") k = JSON.parse(k)[0]; if (!NOMS[k]) k = null; } catch (e) { k = null; }
  var F = D.querySelector("footer.pied"); if (!F || D.querySelector(".pgs")) return;
  var nom = k ? NOMS[k] : "";

  var T = EN ? {
    1: { t: "Next step: your coach", x: "You know how " + nom + " works. Now meet the person who will come to your home.", b: "Meet your coach", h: "/en/about/" },
    2: { t: "Next step: pricing", x: "The plans, their prices, and what is left for you to pay after the tax credit.", b: "See pricing", h: "/en/pricing/" },
    3: { t: "Last step: let’s talk", x: "Leave your first name and number: I call you back myself. The call commits you to nothing.", b: "Request a call", h: "/en/call-back/" },
    noms: ["Your program", "Your coach", "Pricing", "Let’s talk"], h: ["/en/#prestations", "/en/about/", "/en/pricing/", "/en/call-back/"],
    deja: "Already decided?", ou: "or call me:", tel: "+33 7 82 34 87 91", appel: "Request a call", fil: "Your path"
  } : {
    1: { t: "Prochaine étape : votre coach", x: "Vous savez comment se passe " + nom + ". Découvrez maintenant qui viendra chez vous.", b: "Découvrir votre coach", h: "/a-propos/" },
    2: { t: "Prochaine étape : les tarifs", x: "Les formules, leurs prix, et ce qu’il vous reste à payer après le crédit d’impôt.", b: "Voir les tarifs", h: "/tarifs/" },
    3: { t: "Dernière étape : on en parle", x: "Laissez votre prénom et votre numéro : je vous rappelle moi-même. L’appel ne vous engage à rien.", b: "Être appelé", h: "/etre-appele/" },
    noms: ["Votre parcours", "Votre coach", "Les tarifs", "On en parle"], h: ["/#prestations", "/a-propos/", "/tarifs/", "/etre-appele/"],
    deja: "Déjà décidé ?", ou: "ou appelez‑moi :", tel: "07 82 34 87 91", appel: "Être appelé", fil: "Votre chemin"
  };
  if (k) T.h[0] = LIENS[k];
  var E = T[etape];

  var css = ".pgs{position:relative;z-index:5;background:rgb(18,12,7);color:rgb(234,220,192);padding:56px 24px 64px;text-align:center}" +
    ".pgs-in{max-width:820px;margin:0 auto}" +
    ".pgs ol{list-style:none;display:flex;justify-content:center;margin:0 0 34px;padding:0}" +
    ".pgs li{position:relative;width:150px;font:600 15px/1.3 \"Atkinson Hyperlegible Next\",system-ui,sans-serif;color:rgba(234,220,192,.6)}" +
    ".pgs li:not(:last-child)::after{content:\"\";position:absolute;top:31px;left:calc(50% + 36px);width:calc(100% - 72px);height:2px;background:rgba(210,169,94,.28)}" +
    ".pgs li.fait:not(:last-child)::after{background:linear-gradient(90deg,#D2A95E,#E2C07A)}" +
    ".pgs li>a,.pgs li>span{display:block;color:inherit!important;-webkit-text-fill-color:currentColor!important;text-decoration:none;border-radius:8px;padding:0 4px 4px}" +
    ".pgs li>a:hover .pgs-n{text-decoration:underline;text-underline-offset:4px}" +
    ".pgs .pt{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 10px;border-radius:50%;border:2px solid rgba(210,169,94,.35);font:700 20px/1 \"Cormorant Garamond\",Georgia,serif;color:rgba(234,220,192,.65);position:relative}" +
    ".pgs li.fait{color:#E2C07A}.pgs li.fait .pt{border-color:#D2A95E;background:rgba(210,169,94,.14);color:#F6EAD0}" +
    ".pgs .pt img{width:64px;height:64px;border-radius:50%;object-fit:cover;display:block}" +
    ".pgs .ok{position:absolute;right:-4px;bottom:-2px;width:24px;height:24px;border-radius:50%;background:#D2A95E;color:#1b1209;display:grid;place-items:center;font:700 14px/1 system-ui}" +
    ".pgs li.ici{color:#F6EAD0}.pgs li.ici .pt{border-color:#F2D58E;box-shadow:0 0 0 6px rgba(242,213,142,.14),0 0 22px rgba(242,213,142,.35);color:#F6EAD0}" +
    ".pgs h2{font-family:\"Cormorant Garamond\",Georgia,serif;font-weight:700;font-size:42px;line-height:1.1;color:#F6EAD0;margin:0 0 14px;letter-spacing:0;text-transform:none}" +
    ".pgs p.x{font-size:19px;line-height:1.55;margin:0 auto 26px;max-width:38em;text-wrap:balance;color:rgb(234,220,192)}" +
    "html:is(#_a #_b #_c #_d,html) .pgs .go{display:inline-flex;align-items:center;gap:12px;min-height:56px;padding:0 34px;border-radius:7px;background:linear-gradient(rgb(162,55,42),rgb(132,42,29) 55%,rgb(118,37,26));color:rgb(251,238,219)!important;-webkit-text-fill-color:rgb(251,238,219)!important;font:700 19px/1.2 \"Atkinson Hyperlegible Next\",system-ui,sans-serif;text-decoration:none;box-shadow:0 1px 0 rgba(255,255,255,.18) inset,0 6px 16px rgba(0,0,0,.35)}" +
    ".pgs .go:hover{filter:brightness(1.08)}" +
    ".pgs .aut{margin:20px 0 0;font:600 17px/1.4 \"Atkinson Hyperlegible Next\",system-ui,sans-serif;color:rgba(234,220,192,.82)}" +
    "html:is(#_a #_b #_c #_d,html) .pgs .aut a{color:rgb(226,192,122)!important;-webkit-text-fill-color:rgb(226,192,122)!important;text-decoration:underline;text-underline-offset:5px}" +
    ".pgs :is(a,button):focus-visible{outline:3px solid #F2D58E;outline-offset:3px}";
  var st = D.createElement("style"); st.id = "pgs-css"; st.textContent = css; D.head.appendChild(st);

  var li = T.noms.map(function (n, i) {
    var e = i + 1, c = e <= etape && (e > 1 || k) ? "fait" : (e === etape + 1 ? "ici" : "");
    var dedans = (e === 1 && k) ? '<img src="/fond/parcours/' + k + '-256.webp" alt="" width="64" height="64">' : String(e);
    var corps = '<span class="pt">' + dedans + (c === "fait" ? '<span class="ok" aria-hidden="true">✓</span>' : "") + '</span><span class="pgs-n">' + (e === 1 && k ? nom : n) + "</span>";
    var lien = e === etape ? '<span aria-current="page">' + corps + "</span>" : (e <= etape ? '<a href="' + T.h[i] + '">' + corps + "</a>" : "<span>" + corps + "</span>");
    return '<li class="' + c + '">' + lien + "</li>";
  }).join("");
  var aut = etape < 3
    ? '<p class="aut">' + T.deja + ' <a class="pgs-appel" href="' + T[3].h + '">' + T.appel + "</a> " + T.ou + ' <a href="tel:+33782348791">' + T.tel + "</a></p>"
    : '<p class="aut">' + T.ou + ' <a href="tel:+33782348791">' + T.tel + "</a></p>";
  var S = D.createElement("section"); S.className = "pgs"; S.setAttribute("aria-labelledby", "pgs-t");
  S.innerHTML = '<div class="pgs-in"><ol aria-label="' + T.fil + '">' + li + '</ol><h2 id="pgs-t">' + E.t + '</h2><p class="x">' + E.x + '</p><a class="go" href="' + E.h + '">' + E.b + "</a>" + aut + "</div>";

  var old = D.querySelector(".pp-seuil"); if (old) old.remove();
  F.parentNode.insertBefore(S, F);

  /* « Être appelé » ouvre la fenêtre de rappel de la page quand elle existe, comme le bouton de l'en-tête */
  var HB = D.querySelector('main a.btn[href="#contact"]'), HC = HB || D.querySelector("header a.nv-cta"), M = D.querySelector(".r-modal");
  if (M && HC) [].forEach.call(S.querySelectorAll(etape === 3 ? "a.go" : "a.pgs-appel"), function (a) {
    a.setAttribute("href", "#contact");
    a.addEventListener("click", function () { if (!M.hidden) return; setTimeout(function () { if (M.hidden) HC.click(); }, 0); });
  });
})();

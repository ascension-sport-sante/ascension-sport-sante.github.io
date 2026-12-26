/* Conclusion des pages (ordinateur seulement) : « guider sans imposer ».
   Un seul composant, une configuration par page (FR + EN). Chaque fin de page propose
   une étape principale, une seconde plus discrète et, si utile, le rappel ou le téléphone.
   Aucune étape n'est cochée ni numérotée ; une page déjà vue dans la visite n'est pas reproposée
   en second choix. Remplace le bandeau « Prochaine étape » et le seuil « On en parle ? ».
   Le téléphone et la tablette ne sont jamais touchés. */
(function () {
  var D = document, H = D.documentElement;
  if (!H.classList.contains("ant") || H.classList.contains("mob2") || !matchMedia("(min-width:1200px)").matches || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var P = location.pathname, EN = (H.lang || "").indexOf("en") === 0;

  /* Accueil : rien après le choix du parcours (sorties anticipées retirées, garanties sans lien) */
  if (/^\/(en\/)?(index\.html)?$/.test(P)) {
    var c = D.createElement("style"); c.id = "cc-accueil";
    c.textContent = "html.ant:is(#_a #_b #_c #_d #_e,html) #apropos a.lien:is([href=\"/a-propos/\"],[href=\"/en/about/\"]),html.ant:is(#_a #_b #_c #_d #_e,html) .bh-alt>a{display:none!important}";
    D.head.appendChild(c);
    [].forEach.call(D.querySelectorAll(".h-conf li > a"), function (a) {
      var s = D.createElement("span"); s.className = a.className; s.innerHTML = a.innerHTML; a.replaceWith(s);
    });
    return;
  }

  /* Pages et destinations */
  var CHEMINS = EN ? {
    eveil: "/en/adapted-physical-activity-at-home/", elan: "/en/get-fit-at-home/", envol: "/en/athletic-training-at-home/", plume: "/en/children-and-teens/",
    methode: "/en/method/", coach: "/en/about/", tarifs: "/en/pricing/", faq: "/en/faq/", rappel: "/en/call-back/",
    dos: "/en/back-pain/", reprise: "/en/exercise-after-illness/", senior: "/en/fitness-after-60/", ordonnance: "/en/exercise-on-prescription/"
  } : {
    eveil: "/activite-physique-adaptee-domicile/", elan: "/remise-en-forme-domicile/", envol: "/preparation-physique-domicile/", plume: "/coach-sportif-enfants/",
    methode: "/methode/", coach: "/a-propos/", tarifs: "/tarifs/", faq: "/questions/", rappel: "/etre-appele/",
    dos: "/mal-de-dos/", reprise: "/reprise-apres-maladie/", senior: "/coach-sportif-senior/", ordonnance: "/sport-sur-ordonnance/"
  };
  var CLE = null;
  for (var k in CHEMINS) if (CHEMINS[k] === P || CHEMINS[k] === P + "/") { CLE = k; break; }
  if (!CLE || CLE === "rappel") return;

  var L = EN ? {
    coach: "Meet your coach", coachEnf: "Meet their coach", tarifs: "See pricing", methode: "Discover the method", faq: "Read the FAQ",
    rappel: "Request a call", ilyas: "Talk with Ilyas", echanger: "Would you rather talk?", ou: "or", appeler: "Or call me:",
    tel: "+33 7 82 34 87 91", telA: "Call +33 7 82 34 87 91", region: "To continue"
  } : {
    coach: "Rencontrer votre coach", coachEnf: "Rencontrer son coach", tarifs: "Consulter les tarifs", tarifsP: "Voir les tarifs", methode: "Découvrir la méthode", faq: "Lire les questions fréquentes",
    rappel: "Être appelé", ilyas: "Échanger avec Ilyas", echanger: "Vous préférez échanger ?", ou: "ou", appeler: "Ou appelez-moi :",
    tel: "07 82 34 87 91", telA: "Appeler le 07 82 34 87 91", region: "Pour continuer"
  };
  var RAPPEL_TXT = EN
    ? "Leave your first name and number: I call you back myself. The call commits you to nothing."
    : "Laissez votre prénom et votre numéro : je vous rappelle moi-même. L’appel ne vous engage à rien.";

  /* p = étape principale, s = secondes possibles dans l'ordre (la première pas encore vue est gardée) */
  var C = EN ? {
    eveil: { t: "Get to know me before we start.", x: "Discover my background, my qualifications and the person who will work with you at home.", p: "coach", s: ["tarifs", "methode"] },
    elan: { t: "Let’s build a comeback that lasts.", x: "See what we work on in every session: strength, mobility, endurance and coordination.", p: "methode", s: ["tarifs", "coach"] },
    envol: { t: "Let’s give your training a direction.", x: "See how each session is built from your level and your goal.", p: "methode", s: ["tarifs", "coach"] },
    plume: { t: "Let’s grow their confidence through movement.", x: "Discover who will come to your home: my background, my qualifications and my experience with young people.", p: "coach", pl: L.coachEnf, s: ["tarifs", "methode"] },
    methode: { t: "Choose the plan that suits you.", x: "The plans, their prices, and what is left for you to pay after the tax credit.", p: "tarifs", s: ["coach", "faq"] },
    coach: { scene: true, p: "tarifs", s: ["methode", "faq"] },
    tarifs: { t: "It all starts with a conversation.", x: RAPPEL_TXT, p: "rappel", s: [] },
    faq: { t: "Another question?", x: "Ask me directly: leave your first name and number, and I’ll call you back myself. The call commits you to nothing.", p: "rappel", s: ["tarifs", "coach"] },
    dos: { t: "Let’s talk about your back before we start.", x: RAPPEL_TXT, p: "rappel", pl: L.ilyas, s: ["tarifs", "methode"] },
    reprise: { t: "Let’s talk about your comeback before we start.", x: RAPPEL_TXT, p: "rappel", pl: L.ilyas, s: ["tarifs", "methode"] },
    senior: { t: "Let’s talk about your goals, or a loved one’s.", x: RAPPEL_TXT, p: "rappel", pl: L.ilyas, s: ["tarifs", "methode"] },
    ordonnance: { t: "Got a prescription? Let’s talk.", x: RAPPEL_TXT, p: "rappel", s: ["tarifs", "methode"] }
  } : {
    eveil: { t: "Faire connaissance, avant de commencer.", x: "Découvrez mon parcours, mes qualifications et la personne qui vous accompagnera chez vous.", p: "coach", s: ["tarifs", "methode"] },
    elan: { t: "Construisons une reprise qui dure.", x: "Découvrez ce que l’on travaille à chaque séance : la force, la mobilité, l’endurance et la coordination.", p: "methode", s: ["tarifs", "coach"] },
    envol: { t: "Donnons une direction à vos efforts.", x: "Découvrez comment chaque séance se construit à partir de votre niveau et de votre objectif.", p: "methode", s: ["tarifs", "coach"] },
    plume: { t: "Faisons grandir sa confiance par le mouvement.", x: "Découvrez qui viendra chez vous : mon parcours, mes qualifications et mon expérience auprès des jeunes.", p: "coach", pl: L.coachEnf, s: ["tarifs", "methode"] },
    methode: { t: "Choisir la formule qui vous convient.", x: "Les formules, leurs prix, et ce qu’il vous reste à payer après le crédit d’impôt.", p: "tarifs", pl: L.tarifsP, s: ["coach", "faq"] },
    coach: { scene: true, p: "tarifs", pl: L.tarifsP, s: ["methode", "faq"] },
    tarifs: { t: "Tout commence par un échange.", x: RAPPEL_TXT, p: "rappel", s: [] },
    faq: { t: "Une autre question ?", x: "Posez-la-moi directement : laissez votre prénom et votre numéro, je vous rappelle moi-même. L’appel ne vous engage à rien.", p: "rappel", s: ["tarifs", "coach"] },
    dos: { t: "Parlons de votre dos, avant de commencer.", x: RAPPEL_TXT, p: "rappel", pl: L.ilyas, s: ["tarifs", "methode"] },
    reprise: { t: "Parlons de votre reprise, avant de commencer.", x: RAPPEL_TXT, p: "rappel", pl: L.ilyas, s: ["tarifs", "methode"] },
    senior: { t: "Parlons de vos envies, ou de celles d’un proche.", x: RAPPEL_TXT, p: "rappel", pl: L.ilyas, s: ["tarifs", "methode"] },
    ordonnance: { t: "Vous avez une ordonnance ? Parlons-en.", x: RAPPEL_TXT, p: "rappel", s: ["tarifs", "methode"] }
  };
  var K = C[CLE]; if (!K) return;

  /* Mémoire de visite (onglet seulement) : pages vues, et parcours choisi pour le contexte du rappel */
  var VUS = [];
  try { VUS = JSON.parse(sessionStorage.getItem("ascension-vus") || "[]"); if (!Array.isArray(VUS)) VUS = []; } catch (e) { VUS = []; }
  if (VUS.indexOf(CLE) < 0) { VUS.push(CLE); try { sessionStorage.setItem("ascension-vus", JSON.stringify(VUS.slice(-30))); } catch (e) {} }
  if (/^(eveil|elan|envol|plume)$/.test(CLE)) try { sessionStorage.setItem("ascension-parcours", CLE); } catch (e) {}

  /* La fenêtre de rappel existe-t-elle sur cette page ? Alors un vrai bouton l'ouvre, sinon un lien mène à la page */
  var MODAL = !!D.querySelector("#rituel, .source-rituel form, .r-modal");
  var HC = D.querySelector("header a.nv-cta");
  function ouvrirRappel(b) {
    try { b.focus({ preventScroll: true }); } catch (e) {}
    var M = D.querySelector(".r-modal");
    if (M && HC) { if (M.hidden) HC.click(); } else location.href = CHEMINS.rappel;
  }
  var FL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function lib(cle, principal) { return cle === "tarifs" && principal && L.tarifsP ? L.tarifsP : L[cle]; }
  function action(cle, principal, label, cls) {
    var t = esc(label || lib(cle, principal)) + (principal ? FL : "");
    if (cle === "rappel" && MODAL) return '<button type="button" class="' + cls + '" data-cc-rappel>' + t + "</button>";
    return '<a class="' + cls + '" href="' + CHEMINS[cle] + '">' + t + "</a>";
  }
  function seconde() {
    for (var i = 0; i < K.s.length; i++) if (K.s[i] !== K.p && VUS.indexOf(K.s[i]) < 0) return K.s[i];
    return null;
  }
  function ligneContact() {
    var tel = '<a class="cc-l" href="tel:+33782348791" aria-label="' + esc(L.telA) + '"><b>' + esc(L.tel) + "</b></a>";
    if (K.p === "rappel") return esc(L.appeler) + " " + tel;
    return esc(L.echanger) + " " + action("rappel", false, L.rappel, "cc-l") + " " + esc(L.ou) + " " + tel;
  }
  function brancher(racine) {
    [].forEach.call(racine.querySelectorAll("[data-cc-rappel]"), function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); ouvrirRappel(b); });
    });
  }

  function construire() {
    var s = seconde();
    if (K.scene) {
      /* Qui suis-je : la citation du dernier tableau reste, les boutons deviennent la conclusion */
      var act = D.querySelector(".apr-fin .apr-fin-act");
      if (!act) return;
      act.innerHTML = '<a class="btn" href="' + CHEMINS[K.p] + '">' + esc(K.pl || lib(K.p, true)) + "</a>" + (s ? '<a class="btn ghost" href="' + CHEMINS[s] + '">' + esc(L[s]) + "</a>" : "");
      var ex = act.parentNode.querySelector(".cc-scene"); if (ex) ex.remove();
      var pl = D.createElement("p"); pl.className = "cc-scene"; pl.innerHTML = ligneContact();
      act.after(pl); brancher(pl);
      H.classList.add("cc-on");
      return;
    }
    var F = D.querySelector("footer.pied"); if (!F) return;
    [].forEach.call(D.querySelectorAll(".pp-seuil, .pgs, section.cc"), function (x) { x.remove(); });
    var S = D.createElement("section");
    S.className = "cc"; S.setAttribute("aria-labelledby", "cc-t");
    S.innerHTML = '<div class="cc-in"><h2 class="cc-t" id="cc-t">' + esc(K.t) + "</h2>" +
      '<p class="cc-x">' + esc(K.x) + "</p>" +
      '<div class="cc-act">' + action(K.p, true, K.pl, "cc-b cc-p") + (s ? action(s, false, null, "cc-b cc-s") : "") + "</div>" +
      '<p class="cc-c">' + ligneContact() + "</p></div>";
    F.parentNode.insertBefore(S, F);
    brancher(S);
    H.classList.add("cc-on");
  }
  construire();
  /* Retour arrière (page gardée en mémoire) : le second choix tient compte des pages vues depuis */
  addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    try { VUS = JSON.parse(sessionStorage.getItem("ascension-vus") || "[]") || []; } catch (x) { VUS = []; }
    if (VUS.indexOf(CLE) < 0) VUS.push(CLE);
    construire();
  });
})();

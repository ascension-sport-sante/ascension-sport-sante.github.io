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
  var T = {"sur": "Le déroulé", "titre": "Comment ça se passe", "etapes": [["Je vous rappelle", "Pour répondre à vos questions et fixer la première séance, chez vous.", ""], ["La première séance, chez vous", "Elle dure 1 h.", "<strong>1<sup>re</sup> séance : 38€</strong> · soit <span class=\"pv\">19€ pour vous</span> après crédit d’impôt*"], ["Vos séances", "Progressives, adaptées à votre forme du jour. Les tests sont refaits régulièrement : vous voyez vos progrès en chiffres.", ""]], "note": "* Crédit d’impôt de 50% des services à la personne, sous conditions (article 199 sexdecies du code général des impôts). Satisfait ou remboursé : à me signaler dans les 7 jours qui suivent la première séance.", "form": "Être appelé", "lead": "Votre prénom et votre numéro suffisent.", "prenom": "Prénom", "tel": "Téléphone", "go": "Être appelé", "rassure": "Je vous rappelle moi-même. L’appel ne vous engage à rien. Vos coordonnées servent uniquement à vous rappeler. <a href=\"/confidentialite/\">Confidentialité</a>", "prix": "Première séance : <b>38€</b> · soit <span class='pvx'><strong>19€ pour vous</strong></span> <span class='apr'>après crédit d’impôt*</span>", "wa": "Écrire sur WhatsApp", "garantie": "Première séance satisfait ou remboursé, à me signaler dans les 7 jours.", "sap": "<b>Organisme de services à la personne déclaré</b> · n° SAP 133247395", "appel": "Vous préférez appeler ?", "num": "07 82 34 87 91", "choix": "Parcours choisi : ", "lire": "Tout lire sur ", "envoye": "<strong>Demande envoyée.</strong> Je vous rappelle pour fixer une heure chez vous. Vos coordonnées servent uniquement à vous rappeler.", "errPrenom": "Indiquez votre prénom.", "errVide": "Indiquez votre numéro de téléphone.", "errCourt": "Il manque un chiffre : un numéro compte 10 chiffres.", "errLong": "Il y a un chiffre de trop : un numéro compte 10 chiffres.", "errInvalide": "Ce numéro ne semble pas valide. Vérifiez-le.", "page": "/etre-appele/", "A": {"tarSur": "Tarifs", "tarTitre": "Les formules", "tarAide": "Appuyez sur une formule pour la choisir.", "tarLire": "Voir toutes les conditions", "tarLien": "/tarifs/", "foChoix": "Formule choisie : ", "tar": {"f": [["lc-nouvelle-lune", "formule-aube", "", "Aube", "1<sup>re</sup> séance", "38<small>€</small>", "la première séance", "Soit <b>19€ pour vous</b> après crédit d’impôt*", "Aube", "38€ la première séance"], ["lc-clair-de-lune", "formule-eclat", "", "Éclat", "À la séance", "78<small>€</small>", "la séance", "Soit <b>39€ pour vous</b> après crédit d’impôt*", "Éclat", "78€ la séance"], ["lc-trois-lunes", "formule-zenith", "Recommandé", "Zénith", "12 semaines · avec engagement", "58<small>€</small>", "la séance", "Soit <b>29€ pour vous</b> après crédit d’impôt*", "Zénith", "58€ la séance"], ["lc-eclipse", "formule-eclipse", "", "Éclipse", "À deux · même foyer fiscal", "98<small>€</small>", "la séance pour deux", "Soit <b>49€ pour vous</b> après crédit d’impôt*", "Éclipse", "98€ la séance pour deux"]], "notes": "Zénith : <strong>engagement de 12 semaines</strong>, sans reconduction automatique : vous pouvez repartir pour 12 semaines si vous le souhaitez. Arrêt possible à tout moment : sans frais ni préavis pour un motif légitime (santé, déménagement, perte d’emploi…), ou sans motif avec un préavis de 2 semaines.", "mentions": "* Crédit d’impôt de 50% des services à la personne, dans la limite des plafonds annuels, sous conditions (article 199 sexdecies du code général des impôts) : seules les séances à votre domicile, non payées en espèces, y ouvrent droit. Prix TTC par séance, déplacement et matériel compris ; TVA non applicable, art. 293 B du CGI. Mode d’intervention : prestataire. Le vendeur remet gratuitement un devis personnalisé au consommateur à qui il propose une prestation ou un ensemble de prestations dont le prix total est supérieur ou égal à 100€ TTC ou au consommateur qui lui en fait la demande.", "court": "* Crédit d’impôt de 50% des services à la personne, sous conditions.", "voir": "Voir les conditions"}, "visLire": "Lire ma vision en entier", "visLien": "/a-propos/#vision", "vis": {"sur": "Ma vision", "titre": "Ce que je crois", "lire": "Lire", "fermer": "Fermer", "e": [["tel-ema-1", "#2E6B57", "vg-sante", "La santé, pour moi", "Bouger selon ses possibilités, sans douleur, et de façon efficiente.", "<p class=\"cha-lead\">C’est bouger son corps selon ses possibilités, sans douleur, et de façon efficiente, tout en atteignant son objectif.</p><p>Pour moi, ne pas avoir mal ne suffit pas : il faut adapter le mouvement à ses possibilités et à l’objectif voulu.</p><p><strong>Selon ses possibilités</strong>, car un même objectif peut être atteint de différentes façons d’une personne à une autre. « Marcher », par exemple, est différent pour une personne en fauteuil et pour une personne sans fauteuil. Ne pas perdre l’équilibre quand on glisse est différent pour une personne jeune, et pour un sénior.</p><p><strong>De façon efficiente</strong> car si, pour arriver à votre objectif, vous devez dépenser plus que nécessaire en termes d’énergie, ou bien si vous n’y arrivez qu’après de nombreuses tentatives, alors il y a du travail à faire. Par exemple, attraper un ballon en étant crispé est différent de l’attraper tout en étant relâché. Marcher sans y réfléchir est différent de marcher tout en se concentrant sur le moindre pas que nous faisons.</p><p><strong>Pour atteindre son objectif</strong>, car on peut bouger selon ses possibilités, sans douleur, et pourtant ne pas les exploiter à 100%. Souvent, ce n’est pas que le corps ne peut pas : c’est que cette possibilité n’a pas été entraînée. Par exemple, vous marchez sans douleur, mais vous vous essoufflez trop vite pour aller seul à la boulangerie : vous devez toujours demander à quelqu’un d’autre. Ou bien vous êtes en forme, sans douleur, et le ballon de votre enfant reste coincé dans un arbre ou sur une structure pas très haute : avec un peu plus de force ou d’agilité, vous seriez monté le chercher. Peu importe l’objectif. Pour moi, la santé, c’est ne pas être bloqué : c’est ce qu’on arrive à faire avec ses possibilités, et ces possibilités, ça s’entraîne.</p><p class=\"apr-src\">Des chercheurs proposent d’ailleurs de définir la santé comme la capacité à s’adapter et à se prendre en charge face aux difficultés physiques, émotionnelles et sociales. <a href=\"https://doi.org/10.1136/bmj.d4163\" target=\"_blank\" rel=\"noopener\">Huber et coll., BMJ, 2011</a></p><p class=\"apr-src\">Dans le même sens, un autre chercheur définit la santé comme la capacité d’atteindre ses buts vitaux. <a href=\"https://doi.org/10.1007/978-94-011-0241-4\" target=\"_blank\" rel=\"noopener\">Nordenfelt, On the Nature of Health, 2<sup>e</sup> éd., 1995</a></p>"], ["tel-ema-2", "#A8302A", "vgm-parole", "Ce qui m’agace", "Croire qu’un physique musclé veut forcément dire bonne santé.", "<p class=\"cha-lead\">La vision réductrice du corps humain : on pense qu’un physique musclé est forcément synonyme de bonne santé.</p><p>Pourtant, on peut être très musclé et traîner des douleurs, avoir une maladie métabolique ou être en dépression.</p><p>Autre chose qui m’agace : faire croire qu’une douleur se règle avec quelques exercices. Parfois, le mouvement soigne, mais la douleur peut aussi venir des nerfs, de la tête ou de la vie sociale. <strong>Quand ça ne marche pas, j’adapte : l’exercice, la charge, le rythme.</strong> C’est ce que j’ai fait pour mon genou, et c’est ce que je fais avec vous.</p><p class=\"apr-src\">La douleur est toujours une expérience personnelle, influencée par des facteurs biologiques, psychologiques et sociaux : c’est la définition internationale de la douleur. <a href=\"https://doi.org/10.1097/j.pain.0000000000001939\" target=\"_blank\" rel=\"noopener\">Raja et coll., Pain, 2020</a></p>"], ["tel-ema-3", "#9A7430", "vg-pagode", "Pourquoi chez vous", "Pour enlever les frictions entre vous et votre séance.", "<p class=\"cha-lead\">Pour enlever les frictions : plus il y a d’obstacles entre vous et votre séance, plus vous risquez de ne pas la faire.</p><p>Si l’on reste devant la télé une semaine après ses bonnes résolutions, c’est souvent à cause de ces frictions : métro bondé, pluie, salle pleine de monde, sans programme, sans savoir si on fait bien le mouvement.</p><p>Beaucoup préfèrent aussi être loin du bruit, ou sont tout simplement introvertis. D’ailleurs, selon moi, réduire ces informations autour de nous (bruit, personnes, pubs, musique) améliore <strong>l’attention et l’intention qui comptent énormément pour progresser</strong>. Et certaines personnes ne peuvent pas se déplacer pour plusieurs raisons : je veux quand même les faire bouger et leur montrer que même sans matériel, on peut atteindre ses objectifs.</p><p class=\"apr-src\">Chez des sportifs entraînés, se concentrer sur le muscle qui travaille augmente son activité, jusqu’à 60% de la charge maximale. <a href=\"https://doi.org/10.1007/s00421-015-3305-7\" target=\"_blank\" rel=\"noopener\">Calatayud et coll., 2016</a></p>"], ["tel-ema-4", "#B0566F", "vg-sakura", "« Sois plus gentil avec toi-même »", "Exigeant à l’entraînement, gentil avec soi pour progresser.", "<p class=\"cha-lead\">C’est ma femme qui m’a fait remarquer que je le répète souvent.</p><p>On peut être exigeant pendant l’entraînement, tant qu’on ne risque pas de se blesser. Mais pour progresser, il faut être plus gentil avec soi-même : chaque corps évolue différemment, il y a des jours et des semaines où l’on se sent moins bien, et la progression ne vient pas que du mouvement. <strong>Le repos compte aussi</strong>, et beaucoup de gens ne savent pas se reposer.</p><p class=\"apr-src\">Les personnes plus bienveillantes envers elles-mêmes déclarent davantage de comportements bons pour la santé : activité physique, sommeil, gestion du stress. <a href=\"https://doi.org/10.1037/hea0000158\" target=\"_blank\" rel=\"noopener\">Sirois et coll., Health Psychology, 2015</a></p>"]]}}, "P": {"/activite-physique-adaptee-domicile/": ["J’aide celles et ceux qui repartent de loin à bouger de nouveau, chez eux, à leur rythme et en sécurité.", "Formé à l’activité physique adaptée, <strong>je construis chaque séance à partir de votre santé</strong> et de votre forme du jour, sans vous brusquer.", 0, "Prendre soin de sa santé"], "/remise-en-forme-domicile/": ["J’aide celles et ceux qui veulent se remettre au sport à tenir dans la durée, chez eux, sans salle de sport et sans le regard des autres.", "Énergie, endurance, souplesse, posture, sommeil : <strong>le programme part de vous</strong>, à tout âge.", 0, "Être en forme"], "/preparation-physique-domicile/": ["J’aide celles et ceux qui veulent s’entraîner plus intensément à aller plus loin, chez eux, avec un plan précis et des progrès mesurés.", "On travaille <strong>la force, la puissance, l’explosivité et l’endurance</strong> selon votre profil, pas à pas.", 0, "Être en forme"], "/coach-sportif-enfants/": ["J’aide les enfants et les ados à prendre goût au sport et confiance en eux, par le jeu, chez vous.", "Plume s’adapte à son objectif : reprendre en douceur, se remettre en forme ou progresser dans son sport.", 1, "Enfants et ados"]}}, BULLE = "<svg class=\"ic-wa\" viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.4 21.6l4.7-1.2A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.2 14.8l-.3-.2-2.2.6.6-2.1-.2-.3A8 8 0 0 1 12 4z\"/><path fill=\"currentColor\" d=\"M9 7.6c.2-.4.9-.4 1.1 0l.9 1.7c.1.3 0 .6-.2.8l-.5.6a7 7 0 0 0 2.6 2.6l.6-.5c.2-.2.6-.3.8-.2l1.7.9c.4.2.4.9 0 1.1-.9.9-2 1.2-3.2.7A9.2 9.2 0 0 1 8.2 11C7.7 9.700 8 8.600 9 7.600z\"/></svg>", SVG = "<svg class=\"ic-tel\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6.6 3.5l2.7.5 1.3 4.1-2 1.6a12.5 12.5 0 0 0 5.7 5.7l1.6-2 4.1 1.3.5 2.7c.1 1-.6 1.8-1.6 1.9C11.2 19.7 4.3 12.8 4.7 5.1c.1-1 .9-1.7 1.9-1.6z\"/></svg>";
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
  bar.innerHTML = '<a class="bb-cta" href="/etre-appele/" aria-label="Être appelé" title="Être appelé"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.7.5 1.3 4.1-2 1.6a12.5 12.5 0 0 0 5.7 5.7l1.6-2 4.1 1.3.5 2.7c.1 1-.6 1.8-1.6 1.9C11.2 19.7 4.3 12.8 4.7 5.1c.1-1 .9-1.7 1.9-1.6z"/></svg></a>';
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

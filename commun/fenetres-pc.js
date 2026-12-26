/* Fenêtres de lecture (PC seulement) : jamais de défilement.
   Si le texte d'une fenêtre ne tient pas dans l'écran, il est découpé en pages
   (« Suite » / « Retour »), paragraphe par paragraphe, sans rien rapetisser. */
(function(){
  var H = document.documentElement;
  var pc = function(){ return H.classList.contains("ant") && !H.classList.contains("mob2")
    && matchMedia("(min-width:1200px) and (hover:hover) and (pointer:fine)").matches; };
  if (!pc()) return;
  var en = /^en/i.test(H.lang || "");
  var T = en ? { su: "Next", re: "Back", pg: "Page" } : { su: "Suite", re: "Retour", pg: "Page" };

  /* chaque sorte de fenêtre : où elle défile, quels blocs on range en pages, combien restent toujours en tête */
  var SORTES = [
    { sel: "dialog.ema-dlg", ouverte: function(e){ return e.open; },
      zone: function(e){ return e.querySelector(".ema-dlg-b"); },
      blocs: function(e){ var b = e.querySelector(".ema-dlg-b"); return b ? [].slice.call(b.children) : []; }, tete: 0 },
    { sel: ".nc-fen", ouverte: function(e){ return !e.hidden && e.getClientRects().length > 0; },
      zone: function(e){ return e; },
      blocs: function(e){ var c = e.querySelector(".nc-corps .acc-r") || e.querySelector(".nc-corps"); return c ? [].slice.call(c.children) : []; }, tete: 0 },
    { sel: ".pil-fen", ouverte: function(e){ return !e.hidden && e.getClientRects().length > 0; },
      zone: function(e){ return e; },
      blocs: function(e){ var c = e.querySelector(".pil-c"); return c ? [].slice.call(c.children) : []; }, tete: 2 }
  ];

  var defaire = function(f){
    var p = f.__fpg; if (!p) return;
    p.blocs.forEach(function(b){ b.classList.remove("fpg-cache"); });
    if (p.nav.parentNode) p.nav.parentNode.removeChild(p.nav);
    p.zone.classList.remove("fpg");
    ["height", "maxHeight", "boxSizing", "paddingBottom", "position"].forEach(function(k){ p.zone.style[k] = ""; });
    delete f.__fpg;
  };

  var montrer = function(f, k){
    var p = f.__fpg; if (!p) return;
    p.k = Math.max(0, Math.min(k, p.pages.length - 1));
    p.blocs.forEach(function(b, i){ b.classList.toggle("fpg-cache", i >= p.tete && p.pages[p.k].indexOf(b) < 0); });
    var der = p.k === p.pages.length - 1;
    p.re.hidden = p.k === 0; p.su.hidden = der;
    p.n.textContent = (p.k + 1) + " / " + p.pages.length;
    p.zone.scrollTop = 0;
    p.n.setAttribute("aria-label", T.pg + " " + (p.k + 1) + " / " + p.pages.length);
  };

  var paginer = function(s, f){
    defaire(f); f.classList.remove("fpg-grand");
    var z = s.zone(f); if (!z || z.scrollHeight <= z.clientHeight + 1) return;
    /* d'abord une fenêtre plus grande ; on ne découpe que si le texte ne tient toujours pas */
    f.classList.add("fpg-grand"); void f.offsetHeight;
    if (z.scrollHeight <= z.clientHeight + 1) return;
    var blocs = s.blocs(f).filter(function(b){ return b.getClientRects().length > 0; });
    if (blocs.length - s.tete < 2) return;
    var cs = getComputedStyle(z), haut = z.getBoundingClientRect().height;
    var nav = document.createElement("div"); nav.className = "fpg-nav";
    nav.innerHTML = '<button type="button" class="fpg-re">\u2190 ' + T.re + '</button><span class="fpg-n" aria-live="polite"></span><button type="button" class="fpg-su">' + T.su + ' \u2192</button>';
    z.appendChild(nav); z.scrollTop = 0;
    nav.style.left = cs.paddingLeft; nav.style.right = cs.paddingRight;
    if (cs.position === "static") z.style.position = "relative";
    z.classList.add("fpg"); z.style.boxSizing = "border-box"; z.style.maxHeight = "none"; z.style.height = haut + "px";
    z.style.paddingBottom = (parseFloat(cs.paddingBottom) + nav.offsetHeight + 14) + "px";
    var p = f.__fpg = { zone: z, nav: nav, blocs: blocs, tete: s.tete, pages: [], k: 0,
      re: nav.querySelector(".fpg-re"), su: nav.querySelector(".fpg-su"), n: nav.querySelector(".fpg-n") };
    var corps = blocs.slice(s.tete), page = [];
    corps.forEach(function(b){ b.classList.add("fpg-cache"); });
    corps.forEach(function(b){
      b.classList.remove("fpg-cache"); page.push(b);
      if (z.scrollHeight > z.clientHeight + 1 && page.length > 1){
        page.pop(); page.forEach(function(x){ x.classList.add("fpg-cache"); });
        p.pages.push(page); page = [b];
      }
    });
    p.pages.push(page);
    if (p.pages.length < 2){ defaire(f); return; }
    p.su.addEventListener("click", function(){ montrer(f, p.k + 1); (p.su.hidden ? p.re : p.su).focus(); });
    p.re.addEventListener("click", function(){ montrer(f, p.k - 1); (p.re.hidden ? p.su : p.re).focus(); });
    montrer(f, 0);
  };

  var suivre = function(){
    SORTES.forEach(function(s){
      [].forEach.call(document.querySelectorAll(s.sel), function(f){
        var o = s.ouverte(f);
        if (o && !f.__fpgVue){ f.__fpgVue = true; requestAnimationFrame(function(){ requestAnimationFrame(function(){ if (s.ouverte(f)) paginer(s, f); }); }); }
        else if (!o && f.__fpgVue){ f.__fpgVue = false; defaire(f); f.classList.remove("fpg-grand"); }
      });
    });
  };
  var attente = 0;
  new MutationObserver(function(){ if (!attente) attente = requestAnimationFrame(function(){ attente = 0; suivre(); }); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open", "hidden", "class"] });
  addEventListener("resize", function(){
    clearTimeout(suivre.t); suivre.t = setTimeout(function(){
      SORTES.forEach(function(s){ [].forEach.call(document.querySelectorAll(s.sel), function(f){ if (s.ouverte(f)) paginer(s, f); }); });
    }, 200);
  });
  /* flèches du clavier dans une fenêtre découpée */
  document.addEventListener("keydown", function(e){
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    SORTES.forEach(function(s){ [].forEach.call(document.querySelectorAll(s.sel), function(f){
      if (f.__fpg && s.ouverte(f)){ e.preventDefault(); montrer(f, f.__fpg.k + (e.key === "ArrowRight" ? 1 : -1)); }
    }); });
  });
})();

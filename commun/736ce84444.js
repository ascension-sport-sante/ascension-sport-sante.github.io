/* lot 177 : bilans d'exemple : la visionneuse */

/* Nouvelle DA des bilans : en mode nuit, les bilans, leurs PDF et les vignettes passent en version nuit (et reviennent au jour) */
window.ascBil=window.ascBil||(function(){var H=document.documentElement;
 var nuit=function(){return !(H.classList.contains("clair")||H.classList.contains("peint-jour"))};
 var sw=function(u,n){return String(u).replace(/\/sys\/bilans\/[\w.-]+/g,function(p){p=p.replace(/-nuit(?=-1[.-])/,"").replace(/-nuit(?=\.(webp|pdf)$)/,"");if(!n)return p;return p.replace(/-1(-hd)?\.webp$/,"-nuit-1$1.webp").replace(/(-vignette(?:-2x|-200)?)\.webp$/,"$1-nuit.webp").replace(/(-\d-[a-z-]+)\.pdf$/,"$1-nuit.pdf")})};
 var tout=function(){var n=nuit();[].forEach.call(document.querySelectorAll('img[src*="/sys/bilans/"],img[data-hd*="/sys/bilans/"],source[srcset*="/sys/bilans/"],a[href*="/sys/bilans/"]'),function(e){["src","srcset","href","data-hd"].forEach(function(a){var v=e.getAttribute(a);if(v&&v.indexOf("/sys/bilans/")>=0){var w=sw(v,n);if(w!==v)e.setAttribute(a,w)}})})};
 var der=null;new MutationObserver(function(){var n=nuit();if(n!==der){der=n;tout()}}).observe(H,{attributes:true,attributeFilter:["class"]});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){der=nuit();tout()});else{der=nuit();tout()}
 return function(u){return sw(u,nuit())}})();
(function(){
  var B = {"odette": {"n": "Odette", "e": [{"t": "Au départ", "p": ["/sys/bilans/eveil-senior-1-bilan-initial-1.webp"], "pdf": "/sys/bilans/eveil-senior-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/eveil-senior-2-six-semaines-1.webp"], "pdf": "/sys/bilans/eveil-senior-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/eveil-senior-3-bilan-final-1.webp"], "pdf": "/sys/bilans/eveil-senior-3-bilan-final.pdf"}]}, "karim": {"n": "Karim", "e": [{"t": "Au départ", "p": ["/sys/bilans/eveil-fauteuil-1-bilan-initial-1.webp"], "pdf": "/sys/bilans/eveil-fauteuil-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/eveil-fauteuil-2-six-semaines-1.webp"], "pdf": "/sys/bilans/eveil-fauteuil-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/eveil-fauteuil-3-bilan-final-1.webp"], "pdf": "/sys/bilans/eveil-fauteuil-3-bilan-final.pdf"}]}, "thomas": {"n": "Thomas", "e": [{"t": "Au départ", "p": ["/sys/bilans/elan-adulte-1-bilan-initial-1.webp"], "pdf": "/sys/bilans/elan-adulte-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/elan-adulte-2-six-semaines-1.webp"], "pdf": "/sys/bilans/elan-adulte-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/elan-adulte-3-bilan-final-1.webp"], "pdf": "/sys/bilans/elan-adulte-3-bilan-final.pdf"}]}, "lina": {"n": "Lina", "e": [{"t": "Au départ", "p": ["/sys/bilans/plume-enfant-1-bilan-initial-1.webp"], "pdf": "/sys/bilans/plume-enfant-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/plume-enfant-2-six-semaines-1.webp"], "pdf": "/sys/bilans/plume-enfant-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/plume-enfant-3-bilan-final-1.webp"], "pdf": "/sys/bilans/plume-enfant-3-bilan-final.pdf"}]}, "julien": {"n": "Julien", "e": [{"t": "Au départ", "p": ["/sys/bilans/envol-adulte-1-bilan-initial-1.webp"], "pdf": "/sys/bilans/envol-adulte-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/envol-adulte-2-six-semaines-1.webp"], "pdf": "/sys/bilans/envol-adulte-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/envol-adulte-3-bilan-final-1.webp"], "pdf": "/sys/bilans/envol-adulte-3-bilan-final.pdf"}]}};

  var m, ti, tabs, pages, scroller, dl, cur, from, bo, bi, br, bv;
  var z = 1, ZMAX = 4, pinch = null, tap = null, derTap = null, drag = null, raf = 0;
  var fin = window.matchMedia ? window.matchMedia("(hover:hover) and (pointer:fine)") : { matches: false };
  var fab = function(){
    m = document.createElement("div"); m.className = "bilv"; m.hidden = true; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "bilv-t");
    m.innerHTML = '<div class="bilv-fond"></div><div class="bilv-b"><div class="bilv-h"><div><p class="bilv-k">Exemple · personne fictive</p><h3 id="bilv-t"></h3></div><button type="button" class="bilv-x" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bilv-tabs" role="tablist"></div><div class="bilv-w"><div class="bilv-p" tabindex="0" role="region" aria-label="Pages du bilan"><div class="bilv-z"></div></div><div class="bilv-zb"><button type="button" class="bilv-zo" aria-label="Zoom arrière"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button type="button" class="bilv-zr" aria-label="Remettre à la taille de l’écran"><span class="bilv-zv">100 %</span></button><button type="button" class="bilv-zi" aria-label="Zoom avant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div></div><p class="bilv-pied"><a class="btn ghost bilv-dl" href="#" download>Télécharger ce bilan (PDF)</a></p></div>';
    document.body.appendChild(m);
    ti = m.querySelector("#bilv-t"); tabs = m.querySelector(".bilv-tabs"); scroller = m.querySelector(".bilv-p"); pages = m.querySelector(".bilv-z"); dl = m.querySelector(".bilv-dl");
    bo = m.querySelector(".bilv-zo"); bi = m.querySelector(".bilv-zi"); br = m.querySelector(".bilv-zr"); bv = m.querySelector(".bilv-zv");
    m.querySelector(".bilv-x").addEventListener("click", function(){ fermer(); }); m.querySelector(".bilv-fond").addEventListener("click", function(){ fermer(); });
    m.addEventListener("keydown", function(e){
      if (e.key === "Escape"){ e.preventDefault(); fermer(); }
      else if (e.key === "+" || e.key === "="){ e.preventDefault(); zoom(z * 1.5); }
      else if (e.key === "-" || e.key === "_"){ e.preventDefault(); zoom(z / 1.5); }
      else if (e.key === "0"){ e.preventDefault(); zoom(1); }
    });
    bo.addEventListener("click", function(){ zoom(z / 1.5); }); bi.addEventListener("click", function(){ zoom(z * 1.5); }); br.addEventListener("click", function(){ zoom(1); });
    gestes();
  };
  /* Zoom dans la fenêtre : la page reste fixe, seul le bilan grandit ; on se déplace en glissant (doigt ou souris). */
  var maj = function(){ bv.textContent = Math.round(z * 100) + " %"; bo.disabled = z <= 1.001; bi.disabled = z >= ZMAX - 0.001; scroller.classList.toggle("bilv-zm", z > 1.001); };
  var hd = function(){ [].forEach.call(pages.querySelectorAll("img[data-hd]"), function(im){ var h = im.getAttribute("data-hd"); im.removeAttribute("data-hd"); var t = new Image(); t.onload = function(){ if (im.isConnected) im.src = h; }; t.src = h; }); };
  var zoom = function(nz, fx, fy, cx, cy){
    nz = Math.max(1, Math.min(ZMAX, nz));
    if (fx == null){ fx = scroller.clientWidth / 2; fy = scroller.clientHeight / 2; }
    if (cx == null){ cx = (scroller.scrollLeft + fx) / Math.max(1, scroller.scrollWidth); cy = (scroller.scrollTop + fy) / Math.max(1, scroller.scrollHeight); }
    z = nz; scroller.style.setProperty("--z", String(Math.round(nz * 1000) / 1000));
    scroller.scrollLeft = cx * scroller.scrollWidth - fx; scroller.scrollTop = cy * scroller.scrollHeight - fy;
    maj(); if (nz > 1.15) hd();
  };
  var plan = function(nz, fx, fy, cx, cy){ if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(function(){ raf = 0; zoom(nz, fx, fy, cx, cy); }); };
  var gestes = function(){
    var rect = function(){ return scroller.getBoundingClientRect(); };
    var dist = function(a, b){ return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1; };
    scroller.addEventListener("touchstart", function(e){
      if (e.touches.length === 2){
        var a = e.touches[0], b = e.touches[1], r = rect(), fx = (a.clientX + b.clientX) / 2 - r.left, fy = (a.clientY + b.clientY) / 2 - r.top;
        pinch = { d: dist(a, b), z: z, cx: (scroller.scrollLeft + fx) / scroller.scrollWidth, cy: (scroller.scrollTop + fy) / scroller.scrollHeight }; tap = null;
      } else if (e.touches.length === 1 && !pinch){ tap = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), ok: true }; }
    }, { passive: true });
    scroller.addEventListener("touchmove", function(e){
      if (pinch && e.touches.length === 2){
        if (e.cancelable) e.preventDefault();
        var a = e.touches[0], b = e.touches[1], r = rect();
        plan(pinch.z * dist(a, b) / pinch.d, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top, pinch.cx, pinch.cy);
      } else if (tap && e.touches.length === 1 && (Math.abs(e.touches[0].clientX - tap.x) > 10 || Math.abs(e.touches[0].clientY - tap.y) > 10)){ tap.ok = false; }
    }, { passive: false });
    scroller.addEventListener("touchend", function(e){
      var etaitPince = !!pinch; if (e.touches.length < 2) pinch = null;
      if (tap && tap.ok && !etaitPince && e.touches.length === 0 && e.changedTouches.length === 1 && Date.now() - tap.t < 300){
        var c = e.changedTouches[0], now = Date.now();
        if (derTap && now - derTap.t < 320 && Math.abs(c.clientX - derTap.x) < 30 && Math.abs(c.clientY - derTap.y) < 30){ derTap = null; var r = rect(); zoom(z > 1.05 ? 1 : 2.5, c.clientX - r.left, c.clientY - r.top); }
        else derTap = { x: c.clientX, y: c.clientY, t: now };
      }
      if (e.touches.length === 0) tap = null;
    }, { passive: true });
    scroller.addEventListener("wheel", function(e){
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault(); var r = rect(); zoom(z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    scroller.addEventListener("pointerdown", function(e){
      if (e.pointerType !== "mouse" || e.button !== 0 || z <= 1.001) return;
      drag = { x: e.clientX, y: e.clientY, sl: scroller.scrollLeft, st: scroller.scrollTop, moved: false }; scroller.classList.add("bilv-gr");
    });
    document.addEventListener("pointermove", function(e){
      if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      scroller.scrollLeft = drag.sl - dx; scroller.scrollTop = drag.st - dy;
    });
    var finDrag = function(){ if (!drag) return; scroller.classList.remove("bilv-gr"); setTimeout(function(){ drag = null; }, 0); };
    document.addEventListener("pointerup", finDrag); document.addEventListener("pointercancel", finDrag);
    scroller.addEventListener("click", function(e){
      if (drag && drag.moved) return;
      if (!fin.matches || !(e.target.closest && e.target.closest("img"))) return;
      var r = rect(); zoom(z > 1.05 ? 1 : 2, e.clientX - r.left, e.clientY - r.top);
    });
  };
  var etape = function(k){
    var p = B[cur].e[k];
    [].forEach.call(tabs.children, function(b, i){ b.setAttribute("aria-selected", i === k ? "true" : "false"); });
    pages.innerHTML = p.p.map(function(s, i){ return '<img src="' + ascBil(s) + '" data-hd="' + ascBil(s.replace(/-1\.webp$/, "-1-hd.webp")) + '" alt="' + B[cur].n + ', ' + p.t.toLowerCase() + ', page ' + (i + 1) + '" width="910" height="1287" loading="' + (i ? "lazy" : "eager") + '" decoding="async" draggable="false">'; }).join("");
    z = 1; scroller.style.removeProperty("--z"); maj(); scroller.scrollTop = 0; scroller.scrollLeft = 0; dl.href = ascBil(p.pdf);
  };
  var ouvrir = function(id, b){
    if (!B[id]) return; if (!m) fab(); cur = id; from = b;
    ti.textContent = (/^[AEIOUYÉÈÊ]/.test(B[id].n) ? "Les bilans d’" : "Les bilans de ") + B[id].n;
    tabs.innerHTML = B[id].e.map(function(p){ return '<button type="button" role="tab">' + p.t + '</button>'; }).join("");
    [].forEach.call(tabs.children, function(x, i){ x.addEventListener("click", function(){ etape(i); }); });
    etape(B[id].e.length - 1);
    m.hidden = false; document.documentElement.classList.add("bilv-on");
    requestAnimationFrame(function(){ m.classList.add("on"); }); m.querySelector(".bilv-x").focus({preventScroll:true});
    setTimeout(function(){ if (m.classList.contains("on")) document.documentElement.classList.add("bilv-fige"); }, 320);
    if (window.ascCouche) window.ascCouche.ouvre(function(){ fermer(true); });
  };
  var fermer = function(parRetour){
    if (!m || m.hidden) return;
    m.classList.remove("on"); document.documentElement.classList.remove("bilv-on"); document.documentElement.classList.remove("bilv-fige");
    setTimeout(function(){ if (!m.classList.contains("on")){ m.hidden = true; pages.innerHTML = ""; } }, 260);
    if (parRetour !== true && window.ascCouche) window.ascCouche.ferme();
    if (from && from.focus) from.focus({preventScroll:true});
  };
  document.addEventListener("click", function(e){ var t = e.target.closest && e.target.closest("[data-bilan]"); if (!t) return; e.preventDefault(); e.stopPropagation(); ouvrir(t.getAttribute("data-bilan"), t); }, true);
})();
/* Boutons « départ » (côté sport) : petite flèche qui s'élance et éclat de lumière au survol, appui qui rebondit. Les cartes de Tarifs (.offre) ne sont pas touchées. Pendant le chargement, la flèche est posée dès que le bouton est lu (aucun saut). */
(function(){var FL='<path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
function fini(b){for(var n=b;n&&n!==document.documentElement;n=n.parentNode)if(n.nextSibling)return!0;return!1}
function deco(tous){[].forEach.call(document.querySelectorAll(".btn:not(.ghost)"),function(b){if(b.closest(".offre")||!tous&&!fini(b))return;
if(!b.classList.contains("nv-cta")){var s=b.querySelector(".d-fl");if(!s){s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","d-fl");s.setAttribute("aria-hidden","true");s.setAttribute("focusable","false");s.innerHTML=FL;b.insertBefore(s,b.querySelector(".braises,.d-ecl"))}}
if(!b.querySelector(".d-ecl")&&getComputedStyle(b).position!=="static"){var e=document.createElement("span");e.className="d-ecl";e.setAttribute("aria-hidden","true");b.appendChild(e)}})}
if(document.readyState==="loading"){var mo=window.MutationObserver&&new MutationObserver(function(){deco(!1)});mo&&mo.observe(document.documentElement,{childList:!0,subtree:!0});deco(!1);document.addEventListener("DOMContentLoaded",function(){mo&&mo.disconnect();deco(!0)})}else deco(!0);
var cur=null;addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest(".btn,.tel-btn,.nv-tel,.sm-tel");if(!b||b.closest(".offre"))return;cur=b;b.classList.remove("d-lache");b.classList.add("d-appui")},{passive:!0});
function lache(){if(!cur)return;var b=cur;cur=null;setTimeout(function(){b.classList.remove("d-appui");b.classList.add("d-lache");setTimeout(function(){b.classList.remove("d-lache")},450)},60)}
addEventListener("pointerup",lache,{passive:!0});addEventListener("pointercancel",lache,{passive:!0})})();
/* La Méthode comme une piste : ligne dorée qui se remplit au défilement et étapes qui s'allument (ordinateur), barre et numéro d'étape sous les cartes (téléphone). Défilement géré par le navigateur ; ancien navigateur : rien ne change. */
(function(){if(!(window.CSS&&CSS.supports("animation-timeline: view()")))return;var ol=document.querySelector("ol.chemin.frise");if(!ol)return;var lis=[].slice.call(ol.querySelectorAll(":scope > li.etape"));if(lis.length<2)return;
var ET="Étape ",p=null,t=null,att=0;
function place(){var r=ol.getBoundingClientRect(),a=lis[0].querySelector(".k"),z=lis[lis.length-1].querySelector(".k");if(!a||!z)return;a=a.getBoundingClientRect();z=z.getBoundingClientRect();p.style.left=(a.left+a.width/2-r.left)+"px";p.style.width=(z.left+z.width/2-a.left-a.width/2)+"px";p.style.top=(a.top+a.height/2-r.top-1.5)+"px"}
function numero(){var c=ol.getBoundingClientRect(),m=c.left+c.width/2,best=0,d=1e9;lis.forEach(function(li,i){var r=li.getBoundingClientRect(),x=Math.abs(r.left+r.width/2-m);if(x<d){d=x;best=i}});t.querySelector(".pst-tel-n").textContent=ET+(best+1)+" / "+lis.length}
function maj(){var g=getComputedStyle(ol).display==="grid";
if(g&&!p){p=document.createElement("div");p.className="pst";p.setAttribute("aria-hidden","true");p.innerHTML='<div class="pst-in"></div>';ol.appendChild(p);
lis.forEach(function(li,i){var k=li.querySelector(".k");if(!k)return;var h=document.createElement("span");h.className="pst-h";h.setAttribute("aria-hidden","true");h.style.animationName="pk"+Math.round(i*4/(lis.length-1));k.appendChild(h)})}
if(!g&&!t){t=document.createElement("div");t.className="pst-tel";t.setAttribute("aria-hidden","true");t.innerHTML='<div class="pst-tel-b"><i></i></div><span class="pst-tel-n"></span>';ol.parentNode.insertBefore(t,ol.nextSibling);numero();
ol.addEventListener("scroll",function(){if(att)return;att=requestAnimationFrame(function(){att=0;numero()})},{passive:!0})}
ol.classList.toggle("pst-on",g);ol.classList.toggle("pst-car",!g);ol.parentNode.classList.toggle("pst-sc",!g);
if(p)p.style.display=g?"":"none";if(t)t.style.display=g?"none":"";if(g)place()}
maj();var rz=0;addEventListener("resize",function(){if(rz)return;rz=requestAnimationFrame(function(){rz=0;maj()})})})();

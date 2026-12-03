/* lot 177 : bilans d'exemple : la visionneuse */
(function(){
  var B = {"odette": {"n": "Odette", "e": [{"t": "Au départ", "p": ["/sys/bilans/eveil-senior-1-bilan-initial-1.webp", "/sys/bilans/eveil-senior-1-bilan-initial-2.webp", "/sys/bilans/eveil-senior-1-bilan-initial-3.webp", "/sys/bilans/eveil-senior-1-bilan-initial-4.webp"], "pdf": "/sys/bilans/eveil-senior-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/eveil-senior-2-six-semaines-1.webp", "/sys/bilans/eveil-senior-2-six-semaines-2.webp", "/sys/bilans/eveil-senior-2-six-semaines-3.webp", "/sys/bilans/eveil-senior-2-six-semaines-4.webp"], "pdf": "/sys/bilans/eveil-senior-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/eveil-senior-3-bilan-final-1.webp", "/sys/bilans/eveil-senior-3-bilan-final-2.webp", "/sys/bilans/eveil-senior-3-bilan-final-3.webp", "/sys/bilans/eveil-senior-3-bilan-final-4.webp"], "pdf": "/sys/bilans/eveil-senior-3-bilan-final.pdf"}]}, "karim": {"n": "Karim", "e": [{"t": "Au départ", "p": ["/sys/bilans/eveil-fauteuil-1-bilan-initial-1.webp", "/sys/bilans/eveil-fauteuil-1-bilan-initial-2.webp", "/sys/bilans/eveil-fauteuil-1-bilan-initial-3.webp", "/sys/bilans/eveil-fauteuil-1-bilan-initial-4.webp"], "pdf": "/sys/bilans/eveil-fauteuil-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/eveil-fauteuil-2-six-semaines-1.webp", "/sys/bilans/eveil-fauteuil-2-six-semaines-2.webp", "/sys/bilans/eveil-fauteuil-2-six-semaines-3.webp", "/sys/bilans/eveil-fauteuil-2-six-semaines-4.webp"], "pdf": "/sys/bilans/eveil-fauteuil-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/eveil-fauteuil-3-bilan-final-1.webp", "/sys/bilans/eveil-fauteuil-3-bilan-final-2.webp", "/sys/bilans/eveil-fauteuil-3-bilan-final-3.webp", "/sys/bilans/eveil-fauteuil-3-bilan-final-4.webp"], "pdf": "/sys/bilans/eveil-fauteuil-3-bilan-final.pdf"}]}, "thomas": {"n": "Thomas", "e": [{"t": "Au départ", "p": ["/sys/bilans/elan-adulte-1-bilan-initial-1.webp", "/sys/bilans/elan-adulte-1-bilan-initial-2.webp", "/sys/bilans/elan-adulte-1-bilan-initial-3.webp", "/sys/bilans/elan-adulte-1-bilan-initial-4.webp"], "pdf": "/sys/bilans/elan-adulte-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/elan-adulte-2-six-semaines-1.webp", "/sys/bilans/elan-adulte-2-six-semaines-2.webp", "/sys/bilans/elan-adulte-2-six-semaines-3.webp", "/sys/bilans/elan-adulte-2-six-semaines-4.webp"], "pdf": "/sys/bilans/elan-adulte-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/elan-adulte-3-bilan-final-1.webp", "/sys/bilans/elan-adulte-3-bilan-final-2.webp", "/sys/bilans/elan-adulte-3-bilan-final-3.webp", "/sys/bilans/elan-adulte-3-bilan-final-4.webp"], "pdf": "/sys/bilans/elan-adulte-3-bilan-final.pdf"}]}, "lina": {"n": "Lina", "e": [{"t": "Au départ", "p": ["/sys/bilans/plume-enfant-1-bilan-initial-1.webp", "/sys/bilans/plume-enfant-1-bilan-initial-2.webp", "/sys/bilans/plume-enfant-1-bilan-initial-3.webp", "/sys/bilans/plume-enfant-1-bilan-initial-4.webp"], "pdf": "/sys/bilans/plume-enfant-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/plume-enfant-2-six-semaines-1.webp", "/sys/bilans/plume-enfant-2-six-semaines-2.webp", "/sys/bilans/plume-enfant-2-six-semaines-3.webp", "/sys/bilans/plume-enfant-2-six-semaines-4.webp"], "pdf": "/sys/bilans/plume-enfant-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/plume-enfant-3-bilan-final-1.webp", "/sys/bilans/plume-enfant-3-bilan-final-2.webp", "/sys/bilans/plume-enfant-3-bilan-final-3.webp", "/sys/bilans/plume-enfant-3-bilan-final-4.webp"], "pdf": "/sys/bilans/plume-enfant-3-bilan-final.pdf"}]}, "julien": {"n": "Julien", "e": [{"t": "Au départ", "p": ["/sys/bilans/envol-adulte-1-bilan-initial-1.webp", "/sys/bilans/envol-adulte-1-bilan-initial-2.webp", "/sys/bilans/envol-adulte-1-bilan-initial-3.webp", "/sys/bilans/envol-adulte-1-bilan-initial-4.webp"], "pdf": "/sys/bilans/envol-adulte-1-bilan-initial.pdf"}, {"t": "À 6 semaines", "p": ["/sys/bilans/envol-adulte-2-six-semaines-1.webp", "/sys/bilans/envol-adulte-2-six-semaines-2.webp", "/sys/bilans/envol-adulte-2-six-semaines-3.webp", "/sys/bilans/envol-adulte-2-six-semaines-4.webp"], "pdf": "/sys/bilans/envol-adulte-2-six-semaines.pdf"}, {"t": "À la fin", "p": ["/sys/bilans/envol-adulte-3-bilan-final-1.webp", "/sys/bilans/envol-adulte-3-bilan-final-2.webp", "/sys/bilans/envol-adulte-3-bilan-final-3.webp", "/sys/bilans/envol-adulte-3-bilan-final-4.webp"], "pdf": "/sys/bilans/envol-adulte-3-bilan-final.pdf"}]}};

  var m, ti, tabs, pages, dl, cur, from;
  var fab = function(){
    m = document.createElement("div"); m.className = "bilv"; m.hidden = true; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "bilv-t");
    m.innerHTML = '<div class="bilv-fond"></div><div class="bilv-b"><div class="bilv-h"><div><p class="bilv-k">Exemple · personne fictive</p><h3 id="bilv-t"></h3></div><button type="button" class="bilv-x" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bilv-tabs" role="tablist"></div><div class="bilv-p"></div><p class="bilv-pied"><a class="btn ghost bilv-dl" href="#" download>Télécharger ce bilan (PDF)</a></p></div>';
    document.body.appendChild(m);
    ti = m.querySelector("#bilv-t"); tabs = m.querySelector(".bilv-tabs"); pages = m.querySelector(".bilv-p"); dl = m.querySelector(".bilv-dl");
    m.querySelector(".bilv-x").addEventListener("click", function(){ fermer(); }); m.querySelector(".bilv-fond").addEventListener("click", function(){ fermer(); });
    m.addEventListener("keydown", function(e){ if (e.key === "Escape"){ e.preventDefault(); fermer(); } });
  };
  var etape = function(k){
    var p = B[cur].e[k];
    [].forEach.call(tabs.children, function(b, i){ b.setAttribute("aria-selected", i === k ? "true" : "false"); });
    pages.innerHTML = p.p.map(function(s, i){ return '<img src="' + s + '" alt="' + B[cur].n + ', ' + p.t.toLowerCase() + ', page ' + (i + 1) + '" width="910" height="1287" loading="' + (i ? "lazy" : "eager") + '" decoding="async">'; }).join("");
    pages.scrollTop = 0; dl.href = p.pdf;
  };
  var ouvrir = function(id, b){
    if (!B[id]) return; if (!m) fab(); cur = id; from = b;
    ti.textContent = (/^[AEIOUYÉÈÊ]/.test(B[id].n) ? "Les bilans d’" : "Les bilans de ") + B[id].n;
    tabs.innerHTML = B[id].e.map(function(p){ return '<button type="button" role="tab">' + p.t + '</button>'; }).join("");
    [].forEach.call(tabs.children, function(x, i){ x.addEventListener("click", function(){ etape(i); }); });
    etape(B[id].e.length - 1);
    m.hidden = false; document.documentElement.classList.add("bilv-on");
    requestAnimationFrame(function(){ m.classList.add("on"); }); m.querySelector(".bilv-x").focus({preventScroll:true});
    if (window.ascCouche) window.ascCouche.ouvre(function(){ fermer(true); });
  };
  var fermer = function(parRetour){
    if (!m || m.hidden) return;
    m.classList.remove("on"); document.documentElement.classList.remove("bilv-on");
    setTimeout(function(){ if (!m.classList.contains("on")){ m.hidden = true; pages.innerHTML = ""; } }, 260);
    if (parRetour !== true && window.ascCouche) window.ascCouche.ferme();
    if (from && from.focus) from.focus({preventScroll:true});
  };
  document.addEventListener("click", function(e){ var t = e.target.closest && e.target.closest("[data-bilan]"); if (!t) return; e.preventDefault(); e.stopPropagation(); ouvrir(t.getAttribute("data-bilan"), t); }, true);
})();
;(function(){/* Ordinateur : toucher une page l'agrandit à la largeur de la fenêtre, un second toucher revient aux pages entières */
document.addEventListener("click",function(e){var im=e.target.closest&&e.target.closest(".bilv-p img");if(!im||innerWidth<861)return;var p=im.parentNode,z=p.classList.toggle("bilv-zoom");requestAnimationFrame(function(){im.scrollIntoView({block:"start"})});im.setAttribute("title",z?"Revenir aux pages entières":"Agrandir cette page")});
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

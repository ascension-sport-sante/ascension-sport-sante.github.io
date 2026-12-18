/* Pages peintes (ordinateur) : texte posé directement sur le tableau, lisible grâce à un halo qui épouse les lettres (peint.css),
   sans voile ni nuage. Ce script garde seulement le tableau entier à l'écran quand une section est plus haute que lui
   (position collante, aucun calcul au défilement). La classe « nuages » sur <html> active ce mode dans peint.css. */
(function(){
  var D=document,H=D.documentElement;
  if(!H.classList.contains("peint")||!window.ResizeObserver)return;
  H.classList.add("nuages");

  function tableau(sec){
    var R=sec.getBoundingClientRect();
    if(!R.width||!R.height)return;
    var pf=sec.querySelector(":scope > .pf");
    var haut=parseFloat(getComputedStyle(sec,"::before").top)||0;
    var long=!sec.classList.contains("sans-fond")&&/url/.test(sec.style.getPropertyValue("--fond-j"))&&R.height-haut-R.width*941/1672>100;
    if(long&&!pf){pf=D.createElement("div");pf.className="pf";pf.setAttribute("aria-hidden","true");pf.appendChild(D.createElement("i"));sec.insertBefore(pf,sec.firstChild)}
    if(pf)pf.style.top=haut+"px";
    sec.classList.toggle("peint-long",long);
  }

  var SECS=[].slice.call(D.querySelectorAll(".peint-s")),file=new Set(),tm=0;
  function tout(){SECS.forEach(function(s){file.add(s)});plus()}
  function plus(){clearTimeout(tm);tm=setTimeout(function(){requestAnimationFrame(function(){var l=[];file.forEach(function(s){l.push(s)});file.clear();l.forEach(tableau)})},140)}
  var ro=new ResizeObserver(function(es){es.forEach(function(e){file.add(e.target)});plus()});
  function demarrer(){tout();SECS.forEach(function(s){ro.observe(s)})}
  (D.fonts&&D.fonts.ready?D.fonts.ready:Promise.resolve()).then(function(){
    if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",demarrer);else demarrer();
  });
  addEventListener("load",tout);
})();

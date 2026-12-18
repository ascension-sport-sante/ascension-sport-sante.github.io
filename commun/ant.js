/* Refonte antique (ordinateur) : chaque tableau se charge à l'approche de sa section. */
(function(){
  var D=document,H=D.documentElement;
  if(!H.classList.contains("ant"))return;
  var L=[].slice.call(D.querySelectorAll(".ant-s[data-scene]")).filter(function(e){return e.getAttribute("data-scene")===e.getAttribute("data-an")});
  function go(e){var n="/fond/ant/"+e.getAttribute("data-scene"),s=e.style;
    s.setProperty("--an-j","url("+n+"-jour.webp)");s.setProperty("--an-n","url("+n+"-nuit.webp)");
    s.setProperty("--an-fj","url("+n+"-jour-f.webp)");s.setProperty("--an-fn","url("+n+"-nuit-f.webp)");e.removeAttribute("data-scene")}
  if(!("IntersectionObserver" in window))L.forEach(go);
  else{var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){go(x.target);io.unobserve(x.target)}})},{rootMargin:"150% 0px"});L.forEach(function(e){io.observe(e)})}
})();

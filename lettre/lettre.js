/* La lettre messagère : après l'envoi du formulaire, une plume écrit le prénom sur un parchemin,
   la lettre se plie, reçoit le cachet au logo ASCENSION, puis une hirondelle l'emporte. */
(function(){"use strict";
if(window.__lm)return;window.__lm=1;
var NS="http://www.w3.org/2000/svg";
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e}
// Plan de l'aile déployée : [x (vers l'avant), s (envergure)] ; poignet à s=38
var BORD=[[6,0],[10,15],[7,38],[-7,64],[-34,106]];             // bord d'attaque, épaule -> pointe
var FUITE=[[-34,106],[-37,97],[-31,82],[-25,66],[-21,50],[-20,38],[-19,25],[-15,10],[-10,0]]; // pointe -> racine
var PRIM=[[[-2,52],[-37,97]],[[-5,48],[-31,82]],[[-8,45],[-25,66]],[[-11,42],[-21,50]]]; // tiges des rémiges
var WR=[7,38];
function rot(p,ax,a){var c=Math.cos(a),s=Math.sin(a),x=p[0],y=p[1],z=p[2];
  if(ax==="x")return[x,y*c-z*s,y*s+z*c];if(ax==="y")return[x*c+z*s,y,-x*s+z*c];return[x*c-y*s,x*s+y*c,z]}
function aile(pt,side,th,ph,al,sh){ // pt=[x,s] ; side=+1 proche, -1 loin ; th dièdre épaule ; ph dièdre main ; al repli main ; sh repli bras
  var x=pt[0],s=pt[1],p;
  if(s>WR[1]+.01||pt.main){ // main : repli autour du poignet (axe y), puis dièdre propre (axe x)
    var q=[x-WR[0],0,s-WR[1]];q=rot(q,"y",-al);q=rot(q,"x",-ph);p=[q[0]+WR[0],q[1],q[2]+WR[1]];
  }else p=[x,0,s];
  p=rot(p,"y",-sh*(p[2]/WR[1]));            // le bras se replie vers l'arrière à la remontée
  p=rot(p,"x",-th);                           // battement à l'épaule
  p[2]*=side;return p}
function cr(P,close){ // Catmull-Rom -> Bézier
  var n=P.length,d="M"+P[0][0].toFixed(1)+" "+P[0][1].toFixed(1);
  for(var i=0;i<n-1;i++){var p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    d+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+p2[0].toFixed(1)+" "+p2[1].toFixed(1)}
  return d+(close?"Z":"")}
var CAMP=.32,CAMY=.10; // caméra un peu au-dessus et de trois-quarts
function proj(p){var q=rot(p,"y",CAMY);q=rot(q,"x",CAMP);return[q[0],-q[1],q[2]]}
var uid=0;
function Hirondelle(parent,avant,nuit){
  var id="hd"+(++uid);this.id=id;
  var svg=el("svg",{viewBox:"-130 -130 260 260",class:"hd-svg","aria-hidden":"true",focusable:"false"},parent);this.svg=svg;
  var df=el("defs",{},svg);
  function lg(n,x1,y1,x2,y2,st){var g=el("linearGradient",{id:id+n,x1:x1,y1:y1,x2:x2,y2:y2},df);st.forEach(function(s){el("stop",{offset:s[0],"stop-color":s[1]},g)});return g}
  var dos=nuit?["#0E1626","#24375C","#3B5A8C"]:["#101A2E","#23406E","#4A6FA8"];
  lg("dos","0","0","0","1",[["0",dos[2]],[".45",dos[1]],["1",dos[0]]]);
  lg("ven","0","0","0","1",[["0","#E9DCC2"],["1",nuit?"#B9AE99":"#F6EEDD"]]);
  lg("gor","0","0","1","1",[["0","#B0452A"],["1","#7A2414"]]);
  function ga(n,dessus){var g=lg(n,"0","0","1","0",dessus?[["0",dos[1]],[".5",dos[0]],["1","#0B111E"]]:[["0","#DCD2C0"],[".55","#B9AE9A"],["1","#8A8174"]]);g.setAttribute("gradientUnits","userSpaceOnUse");return g}

  var root=el("g",{},svg);this.root=root;
  var svg2=el("svg",{viewBox:"-130 -130 260 260",class:"hd-svg","aria-hidden":"true",focusable:"false"},avant);this.svg2=svg2;
  this.loin=el("g",{},root);
  var corps=el("g",{},svg2);this.corps=corps;
  var tete=el("g",{},svg2);
  this.pres=el("g",{},svg2);
  var self=this;
  [this.loin,this.pres].forEach(function(g,k){
    g.gh=ga("h"+k,1);g.gb=ga("b"+k,0);
    g.f=el("path",{"stroke-linejoin":"round"},g);
    g.t=el("path",{fill:"none","stroke-width":".8","stroke-linecap":"round"},g);
  });
  // Queue fourchue (deux filets) : groupe à part pour l'ouvrir au freinage
  var q=el("g",{},corps);this.queue=q;
  this.fil1=el("path",{d:"M-28 2 C-46 0 -64 -4 -88 -8 C-70 -2 -50 4 -30 7Z",fill:"url(#"+id+"dos)"},q);
  this.fil2=el("path",{d:"M-28 4 C-46 6 -64 10 -86 16 C-68 13 -50 10 -30 9Z",fill:"url(#"+id+"dos)",opacity:".92"},q);
  el("path",{d:"M-30 1 C-40 0 -46 2 -52 4 C-46 6 -40 8 -30 9Z",fill:dos[0]},q);
  el("circle",{cx:"-44",cy:"4.2",r:"1",fill:"#E8E0D0",opacity:".7"},q);el("circle",{cx:"-48",cy:"5.6",r:".9",fill:"#E8E0D0",opacity:".6"},q);
  // Corps
  el("path",{d:"M-32 1 C-18 -9 6 -12 24 -10 C34 -9 42 -7 47 -3 C43 3 36 9 26 11 C10 14 -12 13 -32 9Z",fill:"url(#"+id+"ven)"},corps);
  el("path",{d:"M-32 1 C-18 -9 6 -12 24 -10 C34 -9 42 -7 47 -3 C40 -4 32 -3 24 -2 C8 -1 -12 1 -32 5Z",fill:"url(#"+id+"dos)"},corps);
  el("path",{d:"M-18 -5 C-4 -9 12 -10 26 -9",fill:"none",stroke:"#7FA0D0","stroke-width":".9",opacity:".45","stroke-linecap":"round"},corps);
  // Tête : calotte bleue, front et gorge roux, bande pectorale bleue
  el("path",{d:"M24 -1 C27 -12 38 -15 46 -11 C51 -8 53 -4 52 -1 C50 4 44 8 36 8 C29 8 24 4 24 -1Z",fill:"url(#"+id+"dos)"},tete);
  el("path",{d:"M44 -1 C48 -2 51 -2 53 -1 C52 4 47 9 39 10 C33 10 31 7 33 4 C37 3 41 1 44 -1Z",fill:"url(#"+id+"gor)"},tete);
  el("path",{d:"M49 -9 C51 -8 52 -6 52.5 -4 L50 -4.5 C49.5 -6 49 -7.5 49 -9Z",fill:"#A4402A"},tete);
  el("path",{d:"M30 7 C34 11 40 12 44 10 C40 13 34 14 28 12Z",fill:dos[1],opacity:".9"},tete);
  // Bec (mandibule inférieure articulée pour saisir la lettre)
  this.becH=el("path",{d:"M52.5 -4.2 L60 -1.8 L52.3 -.4Z",fill:"#1A1410"},tete);
  this.becB=el("path",{d:"M52.3 -.6 L59 -.9 L52 1.2Z",fill:"#2A1E16"},tete);
  el("circle",{cx:"46.6",cy:"-5.6",r:"2.1",fill:"#0A0806"},tete);
  el("circle",{cx:"47.2",cy:"-6.3",r:".7",fill:"#F4ECDC",opacity:".9"},tete);
  this.lettre=null;this.becOuv=0;
  this.pose(0,{});
}
Hirondelle.prototype.pose=function(ph,o){ // ph : phase du battement (0..1) ; o : {plane, repli, ouv}
  var pl=o.plane||0,rp=o.repli||0;
  // Dièdre : descente rapide (55% du cycle), remontée ailes repliées
  var d=ph<.55?ph/.55:1-(ph-.55)/.45, e=.5-.5*Math.cos(Math.PI*d); // 0 en haut -> 1 en bas -> 0
  var th=(1.05-1.75*e)*(1-pl)+(.12)*pl;                 // +60° haut, -40° bas ; plané ~7°
  var vit=ph<.55?1:-1;                                  // sens du mouvement
  var ph2=(-.32*vit*Math.sin(Math.PI*d)+.18*(1-e)-.08)*(1-pl)+(.05)*pl; // la main suit avec retard (souplesse)
  var up=ph>=.55?Math.sin(Math.PI*(ph-.55)/.45):0;      // repli à la remontée
  var al=(.85*up)*(1-pl)+(.55*pl)+rp*.9, sh=(.35*up)*(1-pl)+.18*pl+rp*.3;
  var self=this;
  [[this.loin,-1],[this.pres,1]].forEach(function(w){
    var side=w[1],g=w[0],sp=function(pt,m){var q=pt.slice();q.main=m;return proj(aile(q,side,th,ph2,al,sh))};
    var le=BORD.map(function(p,i){return sp(p,i>=3)}),tr=FUITE.map(function(p,i){return sp(p,i<=4)});
    var all=le.concat(tr.slice(1));
    // épaule fixée au corps (bascule légère selon le côté)
    var off=side>0?[0,1.5]:[-2,-3];
    all=all.map(function(p){return[p[0]+off[0],p[1]+off[1]]});
    var t0=sp(BORD[0]),t1=sp(BORD[2]),t2=sp(FUITE[5]);
    var A=(t1[0]-t0[0])*(t2[1]-t0[1])-(t1[1]-t0[1])*(t2[0]-t0[0]);
    var dessus=(A*side)>0;
    g.f.setAttribute("d",cr(all,true));
    var gr=dessus?g.gh:g.gb;gr.setAttribute("x1",all[0][0]);gr.setAttribute("y1",all[0][1]);gr.setAttribute("x2",all[4][0]);gr.setAttribute("y2",all[4][1]);
    g.f.setAttribute("fill","url(#"+gr.id+")");
    g.f.setAttribute("stroke",dessus?"#0A0F1A":"#7D7468");g.f.setAttribute("stroke-width",".5");
    var t="";PRIM.forEach(function(pq){var a=sp(pq[0],true),b=sp(pq[1],true);t+="M"+(a[0]+off[0]).toFixed(1)+" "+(a[1]+off[1]).toFixed(1)+"L"+(b[0]+off[0]).toFixed(1)+" "+(b[1]+off[1]).toFixed(1)});
    g.t.setAttribute("d",t);g.t.setAttribute("stroke",dessus?"rgba(120,150,200,.35)":"rgba(90,80,68,.45)");
    g.style.opacity=side<0?".93":"1";
  });
  // queue : ouverture au freinage
  var f=o.queue||0;this.fil1.setAttribute("transform","rotate("+(-6*f)+" -30 3)");this.fil2.setAttribute("transform","rotate("+(8*f)+" -30 5)");
  var ou=o.ouv||0;this.becB.setAttribute("transform","rotate("+(10*ou)+" 52.3 -.2)");
};

/* ---------- Scène ---------- */
var D=document,W=window,R="/lettre/";
var RM=W.matchMedia("(prefers-reduced-motion: reduce)"),PC=W.matchMedia("(min-width:1200px)");
function estNuit(){var c=D.documentElement.classList;return!(c.contains("clair")||c.contains("peint-jour"))}
function div(c,p,t){var e=D.createElement(t||"div");if(c)e.className=c;p&&p.appendChild(e);return e}
function cl(x,a,b){return x<a?a:x>b?b:x}
function seg(t,a,b){return cl((t-a)/(b-a),0,1)}
function eio(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function eo(x){return 1-Math.pow(1-x,3)}
function ss(x){return x*x*(3-2*x)}
function bez(p0,p1,p2,p3,u){var v=1-u;return[v*v*v*p0[0]+3*v*v*u*p1[0]+3*v*u*u*p2[0]+u*u*u*p3[0],v*v*v*p0[1]+3*v*v*u*p1[1]+3*v*u*u*p2[1]+u*u*u*p3[1]]}
var pret=0;
function prepare(){if(pret)return;pret=1;["parchemin.webp","cachet.webp",estNuit()?"plume-nuit.webp":"plume-jour.webp"].forEach(function(f){var i=new Image;i.decoding="async";i.src=R+f});try{D.fonts&&D.fonts.load('italic 600 40px "LM Plume"')}catch(e){}}
function monte(L){
  if(L.__lm)return;L.__lm=1;L.classList.add("lm");prepare();
  var nomEl=L.querySelector(".lt-nom"),nom=(nomEl?nomEl.textContent:"").trim()||"Merci",
      mail=!!L.querySelector(".lt-copie"),carte=L.querySelector(".lt-carte"),
      red=RM.matches||document.documentElement.classList.contains("confort")||L.classList.contains("lt-echec"),pc=PC.matches,nuit=estNuit();
  var lim=L.querySelector(".lt-lan");lim&&lim.parentNode.removeChild(lim);
  var x=D.createElement("button");x.type="button";x.className="lm-x";x.setAttribute("aria-label","Fermer");
  x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  x.addEventListener("click",function(){var b=L.querySelector(".lt-x");b&&b.click()});
  carte?L.insertBefore(x,carte):L.appendChild(x);
  if(red){L.classList.add("lm-red");if(carte&&!L.classList.contains("lt-echec")&&!carte.querySelector(".lm-sceau-c")){var s=div("lm-sceau-c");s.setAttribute("aria-hidden","true");carte.insertBefore(s,carte.firstChild)}return}
  var vw=W.innerWidth,vh=W.innerHeight;
  var sw=pc?Math.min(440,vw*.32):Math.min(300,vw*.8),sh=sw*.706;
  var sc=div("lm-sc",null);sc.setAttribute("aria-hidden","true");
  var pose=div("lm-pose",sc),lt=div("lm-l",pose);
  lt.style.width=sw+"px";lt.style.height=sh+"px";
  var omb=div("lm-ombre",lt);
  function pan(c,deux){var p=div("lm-pan "+c,lt),f=div("",p,"i");div("",f,"b");if(deux){var v=div("v",p,"i");div("",v,"b")}return p}
  var pH=pan("lm-h",1),pM=pan("lm-m",0),pB=pan("lm-b",1);
  var face=pM.firstChild,feuille=div("lm-f",lt);
  var nm=div("lm-nom",feuille,"span");nm.textContent=nom;
  var tr=D.createElementNS(NS,"svg");tr.setAttribute("class","lm-trait");feuille.appendChild(tr);var trp=el("path",{},tr);
  var bi=div("lm-bi",lt),bg=div("lm-bg",bi),bd=div("lm-bd",bi);[bg,bd].forEach(function(q){div("lm-sb",q,"i");div("lm-sh",q,"i")});var bdo=div("lm-bo",bd);
  var sceau=div("lm-sceau",lt);
  var plume=pc?div("lm-plume",pose):null;
  var ciel=div("lm-ciel",sc),bx=mail?null:div("hd",ciel),ciel2=div("lm-ciel",sc),bx2=mail?null:div("hd",ciel2),oi=bx?new Hirondelle(bx,bx2,nuit):null;
  sc.insertBefore(ciel,pose);
  var voile=L.querySelector(".lt-voile");voile&&voile.nextSibling?L.insertBefore(sc,voile.nextSibling):L.appendChild(sc);
  // Géométrie
  var cx=vw/2,cy=vh*(pc?.47:.45),x0=cx-sw/2,y0=cy-sh/2;
  var mH=sh*.375,mT=sh*.3167;
  var fs=Math.min(sw*.135,44);nm.style.fontSize=fs+"px";
  var lw=nm.offsetWidth;if(lw>sw*.84){fs*=sw*.84/lw;nm.style.fontSize=fs+"px";lw=nm.offsetWidth}
  var pad=fs*.3,nl=(sw-lw)/2,base=mH*.66;              // ligne de base dans le pan du milieu
  nm.style.left=nl+"px";nm.style.top=(mT+base-fs*.80)+"px";tr.style.top=mT+"px";
  var xL=nl+pad,xR=nl+lw-pad;
  tr.setAttribute("width",sw);tr.setAttribute("height",mH);tr.setAttribute("viewBox","0 0 "+sw+" "+mH);
  var d="M"+(xR-2)+" "+(base+1)+" C"+(xR+fs*.32)+" "+(base+fs*.16)+" "+(xR+fs*.1)+" "+(base+fs*.34)+" "+(xR-fs*.3)+" "+(base+fs*.31)+" C"+(xR-fs*1.6)+" "+(base+fs*.26)+" "+(xL+fs*.8)+" "+(base+fs*.42)+" "+(xL-fs*.05)+" "+(base+fs*.27);
  trp.setAttribute("d",d);var tl=trp.getTotalLength();trp.style.strokeDasharray=tl;trp.style.strokeDashoffset=pc?tl:0;if(!pc)trp.style.opacity=0;
  var qs=sw*.36;if(plume){plume.style.width=plume.style.height=qs+"px"}
  // Calendrier (secondes)
  var n=nom.length,dw=cl(.42+.055*n,.6,1.05),T={};
  if(pc){T.a=[.05,.5];T.pi=[.35,.68];T.e=[.66,.66+dw];T.s=[T.e[1],T.e[1]+.3];T.po=[T.s[1],T.s[1]+.35];T.f=T.s[1]+.08}
  else{T.a=[.02,.4];T.e=[.32,.32+dw*.85];T.f=T.e[1]+.12}
  T.b=[T.f,T.f+.3];T.h=[T.f+.2,T.f+.52];T.v=[T.f+.5,T.f+.8];T.r=[T.f+.6,T.f+.92];T.c=[T.f+.8,T.f+1.08];
  var dv=pc?.62:.5,cv=pc?.92:.75;T.o=T.f+.92;T.g=T.o+dv;T.z=T.g+cv;
  var fin=mail?T.c[1]+.6:T.z+.05;
  L.style.setProperty("--lm-c",(mail?T.c[1]+.05:T.g+.38).toFixed(2)+"s");
  // Lettre pliée : point de prise (haut, centre) et réduction
  var kL=pc?.46:.5,G=[cx,cy-sh*.18],kO=pc?sw/320:sw/280,beak=[57,-.4];
  var gx0=sw*.06,gy0=mT+2*kO/kL;                        // prise : coin haut du billet, pincé entre les mandibules
  var GR=6000,ayf=0,vyp=0;                              // pesanteur de la scène (px/s²)
  var P0=[-170,G[1]-vh*.36],C1=[P0[0]+(G[0]-P0[0])*.45,P0[1]-vh*.05],C2=[G[0]-sw*.55,G[1]+sw*.04];
  var C3=[G[0]+sw*.62,G[1]+sw*.05],C4=[G[0]+(vw-G[0])*.38,G[1]-vh*.34],P3=[vw+190,G[1]-vh*.56];
  var axf=0,bil=0,plie=0,ph=0,plN=0,last=0,phi=0,om=0,pvx=null,pvy=null,vxp=0,t0=0,raf=0,fini=0,nu=0;
  function frame(){
    var now=performance.now();if(!L.isConnected){fini=1;return}
    if(!t0)t0=now;var t=(now-t0)/1000,dt=last?Math.min(.05,(now-last)/1000):.016;last=now;
    // Apparition du parchemin
    var a=eo(seg(t,T.a[0],T.a[1]));pose.style.opacity=a;
    // Écriture : masque d'encre et plume
    var e=seg(t,T.e[0],T.e[1]),pw=nl+pad*.6+(lw-pad*1.2)*(pc?e:ss(e));
    nm.style.setProperty("--p",(e>=1?lw+40:(pw-nl+9))+"px");
    if(pc){
      var sP=seg(t,T.s[0],T.s[1]);trp.style.strokeDashoffset=tl*(1-ss(sP));
      var nx,ny,rq=0,qo=0;
      if(t<T.e[0]){var u=eo(seg(t,T.pi[0],T.pi[1]));nx=x0+xL+(1-u)*qs*.9;ny=y0+mT+base-fs*.2-(1-u)*qs*.7;qo=u}
      else if(t<T.s[0]){var xx=pw;nx=x0+xx;ny=y0+mT+base-fs*(.2+.22*Math.sin(xx/(fs*.4)*6.283))+fs*.05*Math.sin(xx/(fs*.12)*6.283);rq=3*Math.sin(t*9);qo=1}
      else if(t<T.s[1]){var pt=trp.getPointAtLength(tl*ss(sP));nx=x0+pt.x;ny=y0+mT+pt.y;rq=-3;qo=1}
      else{var u2=ss(seg(t,T.po[0],T.po[1]));var pt2=trp.getPointAtLength(tl);nx=x0+pt2.x+u2*qs*.8;ny=y0+mT+pt2.y-u2*qs*.9;qo=1-u2;rq=-3+8*u2}
      plume.style.opacity=qo;plume.style.transform="translate3d("+(nx-qs*.047).toFixed(1)+"px,"+(ny-qs*.967).toFixed(1)+"px,0) rotate("+rq.toFixed(2)+"deg)";
    }
    // Pliage : bas puis haut, ombrage pendant la rotation
    var b=eio(seg(t,T.b[0],T.b[1])),h=eio(seg(t,T.h[0],T.h[1]));
    if(t>=T.b[0]&&!plie){plie=1;nm.style.top=(base-fs*.80)+"px";tr.style.top="0";face.appendChild(nm);face.appendChild(tr);feuille.style.display="none";lt.classList.add("lm-plie")}
    pB.style.transform="translateZ("+(b>0?1:0)+"px) rotateX("+(180*b).toFixed(1)+"deg)";
    pH.style.transform="translateZ("+(h>0?2:0)+"px) rotateX("+(-180*h).toFixed(1)+"deg)";
    pB.firstChild.firstChild.style.opacity=pB.lastChild.firstChild.style.opacity=Math.sin(Math.PI*b)*.9;
    pH.firstChild.firstChild.style.opacity=pH.lastChild.firstChild.style.opacity=Math.sin(Math.PI*h)*.9;
    omb.style.top=(sh*(.08+.25*h)).toFixed(1)+"px";omb.style.bottom=(sh*.31*b).toFixed(1)+"px";
    // Pli en deux : la moitié droite passe derrière (billet)
    var v=eio(seg(t,T.v[0],T.v[1]));
    if(t>=T.v[0]&&!bil){bil=1;lt.classList.add("lm-bil")}
    bd.style.transform="rotateY("+(180*v).toFixed(1)+"deg)";bdo.style.opacity=(Math.sin(Math.PI*Math.min(v,.5))*.85).toFixed(3);
    omb.style.right=(4+48*v).toFixed(1)+"%";
    // Réduction de la lettre pliée, cachet
    var r=eio(seg(t,T.r[0],T.r[1])),k=1+(kL-1)*r;
    var c=seg(t,T.c[0],T.c[1]),cs=c<=0?0:c<.55?1.35-.43*eo(c/.55):.92+.08*ss((c-.55)/.45);
    sceau.style.transform="translateZ(6px) scale("+cs.toFixed(3)+")";sceau.style.opacity=c>0?Math.min(1,c*3):0;
    var lx=x0+(G[0]-(x0+gx0))*r,ly=y0+(G[1]-(y0+gy0))*r,rot=0,ko=1;
    // Hirondelle
    if(oi&&t>=T.o){
      var bp,tan,kb=kO,pl=0,rp=0,qu=0,ouv=0,op=1,f=0;
      if(t<T.g){var tau=seg(t,T.o,T.g),u3=1-Math.pow(1-tau,1.35);bp=bez(P0,C1,C2,G,u3);tan=bez(P0,C1,C2,G,Math.min(1,u3+.01));
        f=tau<.32?5.2:0;pl=ss(seg(tau,.28,.42))*(1-ss(seg(tau,.8,.92)));rp=.35*pl;qu=ss(seg(tau,.78,.98));ouv=ss(seg(tau,.7,.85));
        if(tau>.86)f=7;}
      else{var tau2=seg(t,T.g,T.z),u4=Math.pow(tau2,1.1);bp=bez(G,C3,C4,P3,u4);tan=bez(G,C3,C4,P3,Math.min(1,u4+.01));
        f=7.2;kb=kO*(1-.4*u4);qu=.9*(1-ss(seg(tau2,0,.4)));ouv=.3;op=1-ss(seg(tau2,.84,1));}
      var ang=Math.atan2(tan[1]-bp[1],tan[0]-bp[0])*180/Math.PI;ang=t<T.g?cl(ang,-48,40):cl(ang,-24,30);
      if(t<T.g)ang-=14*ss(seg((t-T.o)/(T.g-T.o),.8,1));
      ph=(ph+f*dt)%1;
      plN+=(pl-plN)*Math.min(1,dt*10);
      oi.pose(ph,{plane:plN,repli:rp,queue:qu,ouv:ouv});
      bx.style.opacity=bx2.style.opacity=op;
      var ar=ang*Math.PI/180,bxp=bp[0],byp=bp[1],ccx=bxp-kb*(beak[0]*Math.cos(ar)-beak[1]*Math.sin(ar)),ccy=byp-kb*(beak[0]*Math.sin(ar)+beak[1]*Math.cos(ar));
      bx.style.transform=bx2.style.transform="translate3d("+(ccx-130).toFixed(1)+"px,"+(ccy-130).toFixed(1)+"px,0) rotate("+ang.toFixed(2)+"deg) scale("+kb.toFixed(3)+")";
      var vx=(bxp-(pvx===null?bxp:pvx))/dt,vy=(byp-(pvy===null?byp:pvy))/dt;pvx=bxp;pvy=byp;var fa=Math.min(1,dt*14);axf+=((vx-vxp)/dt-axf)*fa;ayf+=((vy-vyp)/dt-ayf)*fa;vxp=vx;vyp=vy;
      if(t>=T.g){ // la lettre suit le bec, en pendule amorti
        k=kL*kb/kO;                                          // pendule pesant : le billet pend du coin pincé
        var cxp=(sw/4-gx0)*k,cyp=(mT+mH/2-gy0)*k,Lc=Math.hypot(cxp,cyp),rx=cxp*Math.cos(phi)-cyp*Math.sin(phi),ry=cxp*Math.sin(phi)+cyp*Math.cos(phi);
        om+=((rx*(GR-ayf)+ry*axf)/(Lc*Lc*1.35)-5*om)*dt;phi=cl(phi+om*dt,-.5,1.4);lx=bxp-gx0;ly=byp-gy0;rot=phi*180/Math.PI;ko=op;
      }
    }
    if(mail)ko=1-ss(seg(t,T.c[1]+.05,T.c[1]+.5));
    lt.style.transform="translate3d("+lx.toFixed(1)+"px,"+ly.toFixed(1)+"px,0) rotate("+rot.toFixed(2)+"deg) scale("+k.toFixed(3)+")";
    lt.style.opacity="";pose.style.opacity=a*ko;
    if(t>=fin){sc.parentNode&&sc.parentNode.removeChild(sc);fini=1;return}
    raf=W.requestAnimationFrame(frame);
  }
  lt.style.transformOrigin=gx0+"px "+gy0+"px";
  frame();
}
function veille(){
  var L=D.querySelector(".lt");L&&monte(L);
  new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){n.classList&&n.classList.contains("lt")&&monte(n)})})}).observe(D.body,{childList:true});
}
W.__lmMonte=monte;
prepare();veille();
})();

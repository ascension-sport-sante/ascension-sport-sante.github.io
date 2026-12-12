const { chromium } = require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8802'; const out=process.argv[2];
let pb=0; const ko=(m)=>{pb++;console.log('PROBLÈME',m)}; const ok=(m)=>console.log('ok',m);
const info=(p)=>p.evaluate(()=>{const s=document.querySelector('.bilv-p'),i=document.querySelector('.bilv-z img');return {z:s.style.getPropertyValue('--z'),lab:document.querySelector('.bilv-zv').textContent,sw:s.scrollWidth,cw:s.clientWidth,sh:s.scrollHeight,ch:s.clientHeight,sl:Math.round(s.scrollLeft),st:Math.round(s.scrollTop),src:i.getAttribute('src'),nat:i.naturalWidth,iw:Math.round(i.getBoundingClientRect().width),ih:Math.round(i.getBoundingClientRect().height),dis:[document.querySelector('.bilv-zo').disabled,document.querySelector('.bilv-zi').disabled],pw:document.documentElement.scrollWidth>innerWidth+1}});
const bords=async(p,T,quand)=>{ const r=await p.evaluate(()=>{const s=document.querySelector('.bilv-p'),i=document.querySelector('.bilv-z img');const out={};
  const mes=(sl,st)=>{s.scrollLeft=sl;s.scrollTop=st;const sb=s.getBoundingClientRect(),ib=i.getBoundingClientRect();return {l:ib.left-sb.left,r:ib.right-sb.right,t:ib.top-sb.top,b:ib.bottom-sb.bottom}};
  out.hg=mes(0,0); out.bd=mes(99999,99999); out.lab=document.querySelector('.bilv-zv').textContent; const wI=i.getBoundingClientRect().width, wS=s.clientWidth; out.large=wI>wS; return out;});
  const tol=2; let bon=true;
  // à gauche / en haut : le bord de l'image ne doit jamais dépasser vers l'extérieur
  if(r.hg.l<-tol){bon=false;ko(`${T} ${quand} (${r.lab}) bord GAUCHE coupé de ${Math.round(-r.hg.l)} px`);} if(r.hg.t<-tol){bon=false;ko(`${T} ${quand} (${r.lab}) bord HAUT coupé de ${Math.round(-r.hg.t)} px`);}
  // à droite / en bas : en fin de course, le bord droit de l'image doit être visible
  if(r.bd.r>tol+30){bon=false;ko(`${T} ${quand} (${r.lab}) bord DROIT coupé de ${Math.round(r.bd.r)} px`);} if(r.bd.b>tol+30){bon=false;ko(`${T} ${quand} (${r.lab}) bord BAS coupé de ${Math.round(r.bd.b)} px`);}
  // et ne pas laisser un grand vide après l'image
  if(r.large && r.bd.r<-40){bon=false;ko(`${T} ${quand} (${r.lab}) trop de vide à droite ${Math.round(-r.bd.r)} px`);}
  if(bon) ok(`${T} ${quand} (${r.lab}) les 4 bords de l'image sont visibles en fin de course`); };
(async () => {
  const b = await chromium.launch();
  for (const [nom,vp,mobile] of [['tel',{width:390,height:844},true],['pc',{width:1366,height:850},false]]) {
   for (const [lg,chemin] of [['fr','/'],['en','/en/']]) {
    const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1.5,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile}); await ctx.route(/script\.google\.com/,r=>r.abort());
    await ctx.addInitScript(()=>{try{sessionStorage.setItem('ascension-shoji','1')}catch(e){}});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    const T=`${nom} ${lg}`;
    await p.goto(base+chemin,{waitUntil:'load'}); await p.waitForTimeout(2200);
    const sec=await p.$('#bilan-accueil'); await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    const y0=await p.evaluate(()=>Math.round(scrollY));
    const btn=await p.$('.bh-pan:not([hidden]) .bh-doc-b'); await btn.click(); await p.waitForTimeout(900);
    let r=await info(p);
    if(r.lab!=='100 %'||r.dis[0]!==true) ko(`${T} état de départ ${JSON.stringify(r)}`); else ok(`${T} départ 100 %, − grisé`);
    if(r.sw>r.cw+1) ko(`${T} à 100 % le contenu déborde en largeur ${r.sw}/${r.cw}`);
    // page derrière masquée sur téléphone
    const fige=await p.evaluate(()=>({cls:document.documentElement.classList.contains('bilv-fige'),vis:getComputedStyle(document.querySelector('main')||document.body.firstElementChild).visibility}));
    if(mobile){ if(!fige.cls||fige.vis!=='hidden') ko(`${T} page derrière non masquée ${JSON.stringify(fige)}`); else ok(`${T} page derrière masquée`); }
    else if(fige.vis==='hidden') ko(`${T} PC: page derrière masquée à tort`);
    const lbl=await p.evaluate(()=>[...document.querySelectorAll('.bilv-zb button')].map(x=>x.getAttribute('aria-label')).join('|'));
    console.log(T,'libellés:',lbl);
    // boutons +
    await p.click('.bilv-zi'); await p.waitForTimeout(250); r=await info(p);
    if(r.lab!=='150 %') ko(`${T} + → ${r.lab}`);
    if(r.sh<=r.ch+1) ko(`${T} zoomé 150 % : pas de déplacement vertical possible ${r.sh}/${r.ch}`);
    await bords(p,T,'bouton +');
    await p.waitForTimeout(1500); r=await info(p);
    if(!/-1-hd\.webp$/.test(r.src)||r.nat<1500) ko(`${T} image nette non chargée ${r.src} ${r.nat}`); else ok(`${T} image nette chargée ${r.nat}px`);
    for(let i=0;i<4;i++){ await p.click('.bilv-zi').catch(()=>{}); await p.waitForTimeout(120); await bords(p,T,'palier '+(i+2)); }
    r=await info(p); if(r.sw<=r.cw+1) ko(`${T} 400 % : pas de déplacement horizontal possible ${r.sw}/${r.cw}`); if(r.lab!=='400 %'||r.dis[1]!==true) ko(`${T} max ${JSON.stringify(r)}`); else ok(`${T} max 400 %, + grisé (image ${r.iw}×${r.ih})`);
    // déplacement : bord gauche atteignable, bord droit atteignable
    await p.evaluate(()=>{const s=document.querySelector('.bilv-p');s.scrollLeft=99999;s.scrollTop=99999}); r=await info(p);
    if(r.sl<r.sw-r.cw-2) ko(`${T} bord droit inatteignable ${r.sl} ${r.sw-r.cw}`);
    if(r.st<r.sh-r.ch-2) ko(`${T} bas inatteignable`);
    await p.evaluate(()=>{const s=document.querySelector('.bilv-p');s.scrollLeft=0;s.scrollTop=0}); r=await info(p);
    if(r.sl!==0||r.st!==0) ko(`${T} haut-gauche inatteignable ${r.sl},${r.st}`); else ok(`${T} les 4 bords atteignables (page ${r.sw}×${r.sh} dans ${r.cw}×${r.ch})`);
    if(r.pw) ko(`${T} la page derrière défile en largeur`);
    await p.screenshot({path:`${out}/z400-${nom}-${lg}.png`});
    // remise à 100 %
    await p.click('.bilv-zr'); await p.waitForTimeout(200); r=await info(p); if(r.lab!=='100 %'||r.sl!==0) ko(`${T} remise à 100 % ${JSON.stringify(r)}`); else ok(`${T} bouton 100 %`);
    // clavier
    await p.focus('.bilv-x'); await p.keyboard.press('+'); await p.waitForTimeout(100); r=await info(p); if(r.lab!=='150 %') ko(`${T} touche + ${r.lab}`);
    await p.keyboard.press('-'); await p.waitForTimeout(100); r=await info(p); if(r.lab!=='100 %') ko(`${T} touche − ${r.lab}`);
    await p.keyboard.press('+'); await p.keyboard.press('+'); await p.keyboard.press('0'); await p.waitForTimeout(100); r=await info(p); if(r.lab!=='100 %') ko(`${T} touche 0 ${r.lab}`); else ok(`${T} clavier + − 0`);
    // onglet : remise à zéro
    await p.click('.bilv-zi'); await p.click('.bilv-tabs button:first-child'); await p.waitForTimeout(250); r=await info(p); if(r.lab!=='100 %'||r.sl!==0||r.st!==0) ko(`${T} changement d'onglet ne remet pas à 100 % ${JSON.stringify(r)}`); else ok(`${T} onglet remet à 100 %`);
    if(mobile){
      const cdp=await ctx.newCDPSession(p);
      const box=await (await p.$('.bilv-p')).boundingBox(); const cx=Math.round(box.x+box.width/2), cy=Math.round(box.y+box.height/2);
      const tp=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:i}))});
      // pincer (écarter)
      await tp('touchStart',[[cx-40,cy],[cx+40,cy]]);
      for(let i=1;i<=12;i++){ await tp('touchMove',[[cx-40-i*8,cy],[cx+40+i*8,cy]]); await p.waitForTimeout(16); }
      await tp('touchEnd',[]); await p.waitForTimeout(300); r=await info(p);
      if(!(parseInt(r.lab)>150)) ko(`${T} pincer ne zoome pas: ${r.lab}`); else ok(`${T} pincer → ${r.lab}`); await bords(p,T,'après pincer');
      // pincer (rapprocher)
      await tp('touchStart',[[cx-130,cy],[cx+130,cy]]);
      for(let i=1;i<=12;i++){ await tp('touchMove',[[cx-130+i*10,cy],[cx+130-i*10,cy]]); await p.waitForTimeout(16); }
      await tp('touchEnd',[]); await p.waitForTimeout(300); const r2=await info(p);
      if(!(parseInt(r2.lab)<parseInt(r.lab))) ko(`${T} pincer inverse ne dézoome pas: ${r.lab}→${r2.lab}`); else ok(`${T} pincer inverse → ${r2.lab}`);
      // glisser au doigt (zoomé)
      await p.click('.bilv-zr'); await p.click('.bilv-zi'); await p.click('.bilv-zi'); await p.waitForTimeout(200);
      let a=await info(p);
      const glisse=async(dx,dy)=>{ await tp('touchStart',[[cx,cy]]); for(let i=1;i<=10;i++){ await tp('touchMove',[[cx+dx*i/10,cy+dy*i/10]]); await p.waitForTimeout(16);} await tp('touchEnd',[]); await p.waitForTimeout(450); return info(p); };
      let c=await glisse(0,-200);
      if(c.st<=a.st) ko(`${T} glisser au doigt vers le haut ne descend pas ${a.st}→${c.st}`); else ok(`${T} glisser vertical ${a.st}→${c.st}`);
      let c2=await glisse(-120,0);
      if(c2.sl<=c.sl) ko(`${T} glisser au doigt vers la gauche ne déplace pas ${c.sl}→${c2.sl}`); else ok(`${T} glisser horizontal ${c.sl}→${c2.sl}`);
      let c3=await glisse(220,0);
      if(c3.sl>=c2.sl) ko(`${T} glisser retour horizontal ${c2.sl}→${c3.sl}`); else ok(`${T} glisser retour ${c2.sl}→${c3.sl}`);
      const sansZoom=await info(p); if(sansZoom.lab!==a.lab) ko(`${T} un glissement a changé le zoom ${a.lab}→${sansZoom.lab}`);
      // double toucher
      await p.click('.bilv-zr'); await p.waitForTimeout(150);
      await tp('touchStart',[[cx,cy]]); await tp('touchEnd',[]); await p.waitForTimeout(90);
      await tp('touchStart',[[cx,cy]]); await tp('touchEnd',[]); await p.waitForTimeout(300); r=await info(p);
      if(r.lab!=='250 %') ko(`${T} double toucher → ${r.lab}`); else ok(`${T} double toucher → 250 %`);
      await tp('touchStart',[[cx,cy]]); await tp('touchEnd',[]); await p.waitForTimeout(90);
      await tp('touchStart',[[cx,cy]]); await tp('touchEnd',[]); await p.waitForTimeout(300); r=await info(p);
      if(r.lab!=='100 %') ko(`${T} double toucher retour → ${r.lab}`); else ok(`${T} double toucher retour → 100 %`);
    } else {
      const box=await (await p.$('.bilv-p')).boundingBox(); const cx=Math.round(box.x+box.width/2), cy=Math.round(box.y+box.height/2);
      // clic simple sur l'image : 100 % → 200 %
      await p.mouse.click(cx,cy); await p.waitForTimeout(250); r=await info(p); if(r.lab!=='200 %') ko(`${T} clic image → ${r.lab}`); else ok(`${T} clic image → 200 %`);
      // glisser à la souris
      let a=await info(p); await p.mouse.move(cx,cy); await p.mouse.down(); await p.mouse.move(cx-150,cy-100,{steps:6}); await p.mouse.up(); await p.waitForTimeout(150); let c=await info(p);
      if(c.sl<=a.sl&&c.st<=a.st) ko(`${T} glisser souris ne déplace pas ${a.sl},${a.st}→${c.sl},${c.st}`); else ok(`${T} glisser souris ${a.sl},${a.st}→${c.sl},${c.st}`);
      r=await info(p); if(r.lab!=='200 %') ko(`${T} glisser a changé le zoom ${r.lab}`);
      // clic simple de nouveau : retour 100 %
      await p.mouse.click(cx,cy); await p.waitForTimeout(250); r=await info(p); if(r.lab!=='100 %') ko(`${T} 2e clic image → ${r.lab}`); else ok(`${T} 2e clic → 100 %`);
      // Ctrl + molette
      await p.mouse.move(cx,cy); await p.keyboard.down('Control'); await p.mouse.wheel(0,-200); await p.waitForTimeout(250); await p.keyboard.up('Control'); r=await info(p);
      if(!(parseInt(r.lab)>100)) ko(`${T} Ctrl+molette ne zoome pas ${r.lab}`); else ok(`${T} Ctrl+molette → ${r.lab}`); await bords(p,T,'après Ctrl+molette');
      // vitesse : durée d'un zoom
      const dt=await p.evaluate(async()=>{const t=performance.now();for(let i=0;i<10;i++){document.querySelector('.bilv-zi').click();document.querySelector('.bilv-zo').click();}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return Math.round(performance.now()-t)}); console.log(T,'20 changements de zoom en',dt,'ms');
    }
    // fermeture : page derrière restaurée, même position
    await p.keyboard.press('Escape'); await p.waitForTimeout(600);
    const f=await p.evaluate(()=>({y:Math.round(scrollY),cls:document.documentElement.classList.contains('bilv-fige')||document.documentElement.classList.contains('bilv-on'),vis:getComputedStyle(document.querySelector('main')||document.body.firstElementChild).visibility}));
    if(f.cls||f.vis==='hidden') ko(`${T} page non restaurée ${JSON.stringify(f)}`); if(Math.abs(f.y-y0)>2) ko(`${T} position de la page changée ${y0}→${f.y}`); else ok(`${T} fermeture : page restaurée à la même place`);
    if(errs.length) ko(`${T} erreurs JS ${errs.slice(0,3)}`);
    await ctx.close();
   }
  }
  await b.close(); console.log('problèmes',pb);
})();

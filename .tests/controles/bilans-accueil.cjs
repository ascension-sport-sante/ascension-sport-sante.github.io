const { chromium } = require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8802'; const out=process.argv[2];
let pb=0; const ko=(m)=>{pb++;console.log('PROBLÈME',m)};
(async () => {
  const b = await chromium.launch();
  const mk = async (vp,mobile,clair)=>{ const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1.5,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile}); await ctx.route(/script\.google\.com/,r=>r.abort()); await ctx.addInitScript((c)=>{try{sessionStorage.setItem('ascension-shoji','1'); if(c) localStorage.setItem('asc-theme','clair');}catch(e){}},clair); return ctx; };
  for (const [nom,vp,mobile] of [['tel',{width:390,height:844},true],['pc',{width:1366,height:850},false]]) {
   for (const [lg,chemin,noms] of [['fr','/',['Odette','Thomas','Julien','Lina']],['en','/en/',['Odette','Thomas','Julien','Lina']]]) {
    const ctx=await mk(vp,mobile,false); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await p.goto(base+chemin,{waitUntil:'load'}); await p.waitForTimeout(2500);
    const sec=await p.$('#bilan-accueil'); await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    const tf=await p.evaluate(()=>getComputedStyle(document.querySelector('.bh-doc')).transform); if(tf!=='none') ko(`${nom} ${lg} image encore inclinée ${tf}`);
    const sc=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1); if(sc) ko(`${nom} ${lg} défilement horizontal`);
    // les 4 parcours : bouton sur l'image
    const tabs=await p.$$('#bilan-accueil [role=tab]');
    // téléphone : l'accueil n'affiche qu'un exemple (Odette) et cache les onglets ; seul le premier parcours se teste
    for(let i=0;i<(mobile?1:4);i++){
      if(!mobile){ await tabs[i].click(); await p.waitForTimeout(250); }
      const btn=await p.$('.bh-pan:not([hidden]) .bh-doc-b');
      const lab=await btn.getAttribute('aria-label'); 
      if(!lab||!lab.includes(noms[i])) ko(`${nom} ${lg} libellé bouton ${i}: ${lab}`);
      const box=await btn.boundingBox(); if(!box||box.height<44) ko(`${nom} ${lg} bouton trop petit ${i}`);
      await btn.click(); await p.waitForTimeout(900);
      const r=await p.evaluate(()=>{const m=document.querySelector('.bilv'); if(!m||m.hidden) return null; return {t:document.querySelector('#bilv-t').textContent, onglets:m.querySelectorAll('.bilv-tabs button').length, imgs:m.querySelectorAll('.bilv-p img').length}});
      if(!r) ko(`${nom} ${lg} fenêtre fermée ${noms[i]}`); else { if(!r.t.includes(noms[i])) ko(`${nom} ${lg} titre fenêtre ${r.t}`); if(r.onglets!==3||r.imgs<1) ko(`${nom} ${lg} contenu fenêtre ${JSON.stringify(r)}`); }
      if(i===0 && nom==='tel' && lg==='fr') await p.screenshot({path:`${out}/fen-${nom}-${lg}.png`});
      await p.keyboard.press('Escape'); await p.waitForTimeout(500);
      const ferme=await p.evaluate(()=>{const m=document.querySelector('.bilv'); return !m||m.hidden||!m.classList.contains('on')}); if(!ferme) ko(`${nom} ${lg} Échap ne ferme pas ${noms[i]}`);
      const foc=await p.evaluate(()=>document.activeElement&&document.activeElement.className); if(!/bh-doc-b/.test(foc)) ko(`${nom} ${lg} focus non rendu (${foc}) ${noms[i]}`);
      if(p.url().replace(base,'')!==chemin && !p.url().includes('#')) ko(`${nom} ${lg} URL changée ${p.url()}`);
    }
    // le lien texte « Voir ses 3 bilans » n'existe plus ; seul le bouton sur l'image reste (un par parcours)
    { const nb=await p.evaluate(()=>({voir:document.querySelectorAll('.bh-voir').length,boutons:document.querySelectorAll('#bilan-accueil .bh-doc-b').length,pillulesVisibles:[...document.querySelectorAll('.bh-pan:not([hidden]) .bh-pill')].filter(e=>e.getBoundingClientRect().width>0).length}));
      if(nb.voir!==0) ko(`${nom} ${lg} le lien texte existe encore (${nb.voir})`); if(nb.boutons!==4) ko(`${nom} ${lg} boutons image ${nb.boutons}`); if(nb.pillulesVisibles!==1) ko(`${nom} ${lg} pastille visible ${nb.pillulesVisibles}`); }
    // pas de page changée
    const pageFin=new URL(p.url()).pathname; if(pageFin!==chemin) ko(`${nom} ${lg} on a quitté l'accueil: ${pageFin}`);
    if(errs.length) ko(`${nom} ${lg} erreurs ${errs.slice(0,2)}`);
    await ctx.close();
   }
  }
  // autres pages : le lien « voir un exemple » ouvre la fenêtre sur place
  for (const [chemin,pers] of [['/activite-physique-adaptee-domicile/','Odette'],['/remise-en-forme-domicile/','Thomas'],['/preparation-physique-domicile/','Julien'],['/coach-sportif-enfants/','Lina'],['/tarifs/','Odette'],['/en/adapted-physical-activity-at-home/','Odette']]) {
    const ctx=await mk({width:1366,height:850},false,false); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(base+chemin,{waitUntil:'load'}); await p.waitForTimeout(2200);
    const tous=await p.$$('a.bil-lien'); let l=null; for(const x of tous){ if(await x.isVisible()){ l=x; break; } } if(!l){ ko(`${chemin} aucun lien exemple visible (${tous.length} au total)`); await ctx.close(); continue; }
    const href=await l.getAttribute('href'); if(/exemples-bilans|methode|method\//.test(href)) ko(`${chemin} href périmé ${href}`);
    await l.scrollIntoViewIfNeeded(); await l.click(); await p.waitForTimeout(900);
    const t=await p.evaluate(()=>{const m=document.querySelector('.bilv'); return m&&!m.hidden?document.querySelector('#bilv-t').textContent:null});
    if(!t||!t.includes(pers)) ko(`${chemin} fenêtre: ${t}`);
    if(new URL(p.url()).pathname!==chemin) ko(`${chemin} page quittée ${p.url()}`);
    if(errs.length) ko(`${chemin} erreurs ${errs[0]}`);
    await ctx.close();
  }
  // Méthode : plus de section, tout le reste en place
  for (const [chemin,vp,mobile] of [['/methode/',{width:1366,height:850},false],['/methode/',{width:390,height:844},true],['/en/method/',{width:1366,height:850},false]]) {
    const ctx=await mk(vp,mobile,false); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(base+chemin+'#exemples-bilans',{waitUntil:'load'}); await p.waitForTimeout(2500);
    const r=await p.evaluate(()=>({sec:!!document.getElementById('exemples-bilans'),bil:document.querySelectorAll('.bil-c').length,h2:[...document.querySelectorAll('h2')].map(h=>h.textContent.trim()),txt:document.body.innerText.includes('Des progrès qui se mesurent')||document.body.innerText.includes('Progress you can measure'),sw:document.documentElement.scrollWidth>innerWidth+1}));
    if(r.sec||r.bil||r.txt) ko(`${chemin} section encore là ${JSON.stringify(r)}`); if(r.sw) ko(`${chemin} défilement horizontal`);
    if(r.h2.length<4) ko(`${chemin} titres ${r.h2}`);
    if(errs.length) ko(`${chemin} erreurs ${errs[0]}`);
    console.log(chemin,mobile?'tel':'pc','titres',r.h2.length);
    await ctx.close();
  }
  console.log('problèmes',pb);
  await b.close();
})();

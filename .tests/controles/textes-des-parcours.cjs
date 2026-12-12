const { chromium } = require('playwright');
const B = (process.env.BASE || 'http://127.0.0.1:8802').replace(/\/?$/, '/');
const OUT = process.argv[2] || require('os').tmpdir() + '/controles-ascension/parcours';
require('fs').mkdirSync(OUT, { recursive: true });
const pages=['activite-physique-adaptee-domicile','remise-en-forme-domicile','preparation-physique-domicile','coach-sportif-enfants','en/get-fit-at-home','en/athletic-training-at-home'];
(async()=>{ const br=await chromium.launch(); let pb=0;
 for (const [vw,vh,name,mob] of [[1366,800,'pc',false],[390,844,'tel',true]]) {
  const ctx=await br.newContext({viewport:{width:vw,height:vh},reducedMotion:'reduce',isMobile:mob,hasTouch:mob});
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('ascension-theme','jour');sessionStorage.setItem('ascension-shoji','1')}catch(e){}});
  await ctx.route(/script\.google\.com/,r=>r.abort());
  for (const p of pages){ const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
   await pg.goto(B+p+'/',{waitUntil:'load'}); await pg.waitForTimeout(3200);
   const r=await pg.evaluate(()=>{const t=document.querySelector('.p-hero .txt'); const ps=[...t.querySelectorAll('p')].map(e=>({c:e.className.split(' ')[0],t:e.textContent.trim(),v:e.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true})})); return {ps,ov:document.documentElement.scrollWidth>innerWidth}});
   if(name==='pc') console.log('\n'+p+'\n'+r.ps.map(x=>'  ['+x.c+(x.v?'':' CACHÉ')+'] '+x.t).join('\n'));
   if(r.ov||errs.length||r.ps.some(x=>!x.v)) {pb++; console.log('PB',name,p,r.ov,errs)}
   const el=await pg.$('.p-hero .txt'); if(el&&!p.startsWith('en/')) await el.screenshot({path:`${OUT}/${name}-${p}.png`});
   await pg.close(); }
  await ctx.close(); }
 await br.close(); console.log('\nproblèmes',pb); })();

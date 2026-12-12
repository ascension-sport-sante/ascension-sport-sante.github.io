const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..','..');
function pages(d,acc=[]){for(const f of fs.readdirSync(d,{withFileTypes:true})){if(f.name.startsWith('.')||['sys','commun','polices','fond','sil','seance','.traduction'].includes(f.name))continue;const p=path.join(d,f.name);if(f.isDirectory())pages(p,acc);else if(f.name==='index.html')acc.push(path.relative(R,d))}return acc}
(async()=>{const b=await chromium.launch();const L=pages(R).sort();let pb=0;
for(const [w,h,m] of [[393,734,true],[1440,900,false]]){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,reducedMotion:'reduce'});
 for(const pg of L){const p=await ctx.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',x=>{if(x.type()==='error')err.push(x.text())});
  await p.route(/script\.google\.com/,r=>r.abort());await p.addInitScript(()=>{try{sessionStorage.setItem('ascension-shoji','1')}catch(e){}});
  await p.goto((process.env.BASE||'http://127.0.0.1:8802')+'/'+pg+'/',{waitUntil:'networkidle'});await p.waitForTimeout(900);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  if(err.length||ov){pb++;console.log('PROBLÈME',w,pg,ov?'débordement':'',err.slice(0,2))}
  await p.close()}
 await ctx.close()}
console.log('pages',L.length,'problèmes',pb);await b.close()})();

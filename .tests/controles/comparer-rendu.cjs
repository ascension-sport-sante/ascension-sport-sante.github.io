// Équivalence de rendu : compare les styles calculés de TOUS les éléments entre deux versions du site.
// node styles.cjs "<pages>" [nuit] [bruit]   A = 8803 (référence), B = 8802 (nouvelle) ; « bruit » compare A à A.
const { chromium } = require('playwright');
const PAGES=(process.argv[2]||'/').split(','); const NUIT=process.argv.includes('nuit'); const BRUIT=process.argv.includes('bruit');
const A=process.env.A||'http://127.0.0.1:8803', B=BRUIT?A:(process.env.B||'http://127.0.0.1:8802');
const VUES=[{n:'tel',o:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}},{n:'pc',o:{viewport:{width:1311,height:800},deviceScaleFactor:1}}];
async function releve(browser,base,vue,p){
  const ctx=await browser.newContext({...vue.o,reducedMotion:'reduce'});
  await ctx.addInitScript((nuit)=>{try{localStorage.setItem('ascension-vu','1');sessionStorage.setItem('ascension-shoji','1');if(nuit)sessionStorage.setItem('ascension-theme','nuit')}catch(e){}},NUIT);
  const page=await ctx.newPage();
  await page.goto(base+p,{waitUntil:'load'}); await page.waitForTimeout(2200);
  await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'}); await page.waitForTimeout(250);
  const r=await page.evaluate(()=>{
    const out=[]; const els=document.querySelectorAll('body *, html, body');
    const h=s=>{let x=5381;for(let i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return x};
    els.forEach((e,i)=>{ const cs=getComputedStyle(e); let s=''; for(let k=0;k<cs.length;k++){const p=cs[k]; if(p.startsWith('--'))continue; s+=p+':'+cs.getPropertyValue(p)+';';}
      const rc=e.getBoundingClientRect(); s+='|'+Math.round(rc.x)+','+Math.round(rc.y)+','+Math.round(rc.width)+','+Math.round(rc.height);
      // pseudo-éléments
      ['::before','::after'].forEach(ps=>{const c2=getComputedStyle(e,ps); s+='|'+ps+c2.content+c2.display+c2.width+c2.height+c2.color+c2.backgroundColor+c2.backgroundImage+c2.position+c2.opacity+c2.transform;});
      s=s.replace(/http:\/\/127\.0\.0\.1:\d+/g,'').replace(/(-?\d+\.\d{2})\d+/g,'$1'); out.push([e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''),h(s),s.length]); });
    return out;});
  await ctx.close(); return r;
}
(async()=>{
  const b=await chromium.launch(); let diff=0, pages=0;
  for(const p of PAGES) for(const v of VUES){
    const a=await releve(b,A,v,p), n=await releve(b,B,v,p); pages++;
    const nb=Math.max(a.length,n.length); const bad=[];
    for(let i=0;i<nb;i++){ if(!a[i]||!n[i]||a[i][1]!==n[i][1]||a[i][0]!==n[i][0]) bad.push([i,a[i]&&a[i][0],n[i]&&n[i][0]]); }
    console.log((bad.length?'DIFFÉRENT':'identique')+' '+p+' '+v.n+(NUIT?' nuit':'')+' éléments '+a.length+'/'+n.length+(bad.length?' écarts '+bad.length+' ex: '+JSON.stringify(bad.slice(0,4)):''));
    diff+=bad.length?1:0;
  }
  await b.close(); console.log('pages différentes:',diff,'sur',pages);
})();

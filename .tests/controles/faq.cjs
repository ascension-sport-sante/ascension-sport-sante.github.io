const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let pb=0;
const BASE=process.argv[2]||'http://127.0.0.1:8802/';
for(const [u,re] of [['questions/',/Avec l.avance immédiate.*vous ne réglez que votre moitié/],['en/faq/',/With the immediate advance.*you only pay your half/],['',/Avec l.avance immédiate.*vous ne réglez que votre moitié/],['tarifs/',/Avec l.avance immédiate.*vous ne réglez que votre moitié/],['methode/',/Avec l.avance immédiate.*vous ne réglez que votre moitié/],['en/',/With the immediate advance.*you only pay your half/]]){
 for(const mob of [0,1]){
  const ctx=await b.newContext({viewport:mob?{width:393,height:734}:{width:1440,height:900},isMobile:!!mob,hasTouch:!!mob,reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/script\.google\.com/,r=>r.abort());await p.addInitScript(()=>{try{sessionStorage.setItem('ascension-shoji','1')}catch(e){}});
  await p.goto(BASE+u,{waitUntil:'networkidle'});await p.waitForTimeout(3000);
  const r=await p.evaluate(src=>{document.querySelectorAll('details').forEach(d=>d.open=true);const t=document.body.innerText.replace(/\s+/g,' ');
    return {ok:new RegExp(src).test(t),bientot:/Bientôt, avec|Soon, with the/.test(t)}},re.source);
  if(r.bientot){pb++;console.log('PROBLÈME ancien texte',u,mob)}
  if(!r.ok&&(u==='questions/'||u==='en/faq/')){pb++;console.log('PROBLÈME phrase absente',u,mob)}
  if(errs.length){pb++;console.log('erreurs',u,errs)}
  console.log(u||'accueil',mob?'tél':'pc',r.ok?'phrase visible':'(foire aux questions non dépliée ici)');await ctx.close()}}
await b.close();console.log(pb?pb+' problème(s)':'0 problème')})();

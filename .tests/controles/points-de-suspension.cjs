const { chromium } = require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8802'; const out=process.argv[2]||require('os').tmpdir()+'/controles-ascension/suspension'; require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch(); let pb=0;
 for (const [nom,vp,mobile] of [['pc',{width:1366,height:850},false],['tel',{width:390,height:844},true]]) for (const [lg,chemin] of [['fr','/'],['en','/en/']]) for (const theme of ['jour','nuit']) {
  const ctx=await b.newContext({viewport:vp,deviceScaleFactor:2,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile}); await ctx.route(/script\.google\.com/,r=>r.abort());
  await ctx.addInitScript((t)=>{try{sessionStorage.setItem('ascension-shoji','1');sessionStorage.setItem('ascension-theme',t)}catch(e){}},theme);
  const p=await ctx.newPage(); await p.goto(base+chemin,{waitUntil:'load'}); await p.waitForTimeout(2200);
  const h=await p.$('.pasbon-t'); await h.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const c=await ctx.newCDPSession(p); await c.send('DOM.enable'); await c.send('CSS.enable'); const doc=await c.send('DOM.getDocument',{depth:0}); const n=await c.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.pasbon-t'});
  const f=await c.send('CSS.getPlatformFontsForNode',{nodeId:n.nodeId}); const noms=f.fonts.map(x=>x.familyName+':'+x.glyphCount).join(' | ');
  const okF=f.fonts.some(x=>/Manrope/i.test(x.familyName)&&x.glyphCount>=1);
  console.log(nom,lg,theme,'polices du titre →',noms, okF?'ok':'PROBLÈME (points non pris dans Manrope)'); if(!okF) pb++;
  const box=await h.boundingBox(); await p.screenshot({path:`${out}/${nom}-${lg}-${theme}.png`,clip:{x:Math.max(0,box.x-10),y:Math.max(0,box.y-10),width:Math.min(vp.width-Math.max(0,box.x-10),box.width+30),height:box.height+20}});
  await ctx.close(); }
 await b.close(); console.log('problèmes',pb);})();

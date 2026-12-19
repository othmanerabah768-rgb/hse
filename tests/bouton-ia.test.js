// Bouton « ✨ IA » (v229) : visible partout, ouvre l'assistant, « ← Retour » ramène à l'écran d'avant.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof render==='function'&&document.querySelector('#main .empty')?.textContent!=='Chargement…',null,{timeout:15000});
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
 for(const v of ['dh','mh','sst','dsh','iso','ec']){await p.evaluate(v=>{view=v;render()},v);
  assert(await p.isVisible('#iafab'),'IA button visible on '+v)}
 const r=await p.$eval('#iafab',b=>{const a=b.getBoundingClientRect(),n=document.querySelector('#add').getBoundingClientRect();return a.right<=n.left||a.bottom<=n.top});
 assert(r,'IA button does not overlap +');
 await p.evaluate(()=>{view='sst';render()});await p.click('#iafab');await p.waitForTimeout(200);
 assert(await p.evaluate(()=>view==='ia'),'click opens assistant');
 assert(!(await p.isVisible('#iafab')),'IA button hidden inside assistant');
 const bk=await p.$('.iabk');assert(!!bk,'back button shown');
 await bk.click();assert(await p.evaluate(()=>view==='sst'),'back returns to QHSE');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

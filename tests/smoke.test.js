// Test de fumée : la page s'ouvre sans erreur et chaque onglet du bas s'affiche.
// Lancer : node tests/run.mjs (ou serveur sur le port 8765 puis node tests/smoke.test.js)
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof render==='function'&&document.querySelector('#main .empty')?.textContent!=='Chargement…',null,{timeout:15000});
 await p.waitForTimeout(500);
 assert(await p.$('header #t')!==null,'header is shown');
 const tabs=await p.$$eval('nav button[data-v]',b=>b.map(x=>x.dataset.v));
 assert(tabs.length===5,'5 bottom tabs: '+tabs.join(','));
 for(const v of tabs){await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
  await p.click(`nav button[data-v="${v}"]`);await p.waitForTimeout(400);
  const n=await p.$eval('#main',m=>m.innerText.trim().length);assert(n>20,`tab ${v} shows content (${n} chars)`)}
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

// Chiffres du portfolio : calcul agrégé + publication dans pf_stats (PATCH puis POST), une seule fois si rien ne change.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});const calls=[];
await c.route(/supabase\.co/,async r=>{const q=r.request();calls.push(q.method()+' '+q.url().replace(/^.*rest\/v1\//,'')+' '+(q.postData()||'').slice(0,160));if(q.method()==='PATCH')return r.fulfill({status:200,contentType:'application/json',body:'[]'});if(q.method()==='POST')return r.fulfill({status:201,contentType:'application/json',body:'[{}]'});r.fulfill({status:200,body:'[]'})});
await c.route(/^https?:\/\/(?!localhost)(?!.*supabase)/,r=>r.abort());
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof pfPub==='function'&&db&&db.mat,null,{timeout:20000});
const out=await p.evaluate(async()=>{db.ec=[{id:'E1',date:'2025-09-03',st:'done'},{id:'E2',date:'2025-10-01',st:'open'},{id:'E3',date:'2026-01-05',st:'done'},{id:'E4',date:'2026-02-05',st:'done'}];LS.s('oss-sess',JSON.stringify({at:'x',rt:'y',exp:Date.now()+3600e3,em:'a'}));
const S=pfStats();await pfPub();const k1=LS.g('oss-pfk');await pfPub();return {S,k1,x:LS.g('oss-pfx')}});
const pc=calls.filter(x=>/pf_stats/.test(x));
assert(out.S.nums.map(n=>n.v).join('|')==='3|75 %|'+out.S.nums[2].v&&/^\d+$/.test(out.S.nums[2].v),'chiffres agrégés ('+out.S.nums.map(n=>n.v).join('|')+')');
assert(out.S.per.fr==='Depuis septembre 2025'&&out.S.per.en==='Since September 2025','période depuis le 1er écart');
assert(!/E1|E2|zone|desc/.test(JSON.stringify(out.S)),'aucune donnée détaillée publiée');
assert(pc.length===2&&/^PATCH/.test(pc[0])&&/^POST/.test(pc[1]),'PATCH puis POST si la ligne n’existe pas ('+pc.length+' appels)');
assert(!out.x,'pas marqué en échec');
assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));await br.close()})();

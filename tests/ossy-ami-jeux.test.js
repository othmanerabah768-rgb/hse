// Salle privée (v246) : Ossy ami (bulle, discussion, mémoire chiffrée) + onglet Jeux (astuces, champions LoL / Wild Rift, cache).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const SHOT=process.env.SHOT;const B=[];
const GEM=t=>({candidates:[{content:{parts:[{text:t}]},groundingMetadata:{webSearchQueries:['q'],groundingChunks:[{web:{title:'mobalytics.gg'}}]}}]});
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());
  if(u.host==='ddragon.leagueoflegends.com'){if(/versions/.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:'["15.24.1"]'});
   if(/champion\.json/.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:{Ahri:{id:'Ahri',name:'Ahri',tags:['Mage','Assassin']},Yasuo:{id:'Yasuo',name:'Yasuo',tags:['Fighter','Assassin']},LeeSin:{id:'LeeSin',name:'Lee Sin',tags:['Fighter','Assassin']},Thresh:{id:'Thresh',name:'Thresh',tags:['Support','Tank']}}})});
   return r.fulfill({status:404,body:''})}
  if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());B.push(q);if(q.path==='/models')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'llama-3.3-70b-versatile'}]})});
  if(q.p==='gem'){const t=JSON.stringify(q.body.contents);let out='## Patch\n- Patch 25.24 · Mid\n## Runes\n- **Electrocute** + Sudden Impact\n## Build\n- Luden\'s Companion → Shadowflame → Rabadon\'s';
   if(/Ghost of Tsushima/.test(t))out='## البداية\n- طلع Standing Stance فالأول\n- تبع الطيور الذهبية باش تلقى الأسرار';
   if(/السؤال/.test(t))out='دير Stone Stance ودير parry فالوقت.';return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(GEM(out))})}
  const ms=q.body.messages||[],sys=(ms[0]||{}).content||'',last=(ms[ms.length-1]||{}).content||'';
  let out='مزيان أ صاحبي 😄';if(/عيان/.test(last))out='الله يعاونك أ صاحبي، شنو وقع؟ 💛\n[[عقل: كيخدم بزاف وكيعيا فآخر السيمانة]]';
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({model:q.body.model,choices:[{message:{content:out}}]})})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'llama-3.3-70b-versatile',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof render==='function'&&db&&typeof pvGames==='function',null,{timeout:15000});
 await p.evaluate(async()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();const o=document.createElement('div');o.id='pv';document.body.appendChild(o);await pvCreate('code-123456',true);PV.tab='m';pvMain(o)});
 await p.waitForTimeout(500);
 // 1) Ossy visible + bonjour du jour
 assert(await p.locator('#pv .pvoz').count()===1,'Ossy button in the private room');
 assert(await p.locator('#pv .pvotip').count()===1,'daily hello bubble');
 if(SHOT)await p.screenshot({path:SHOT+'/1-ossy-salle.png'});
 // pas de 2e bonjour le même jour
 await p.evaluate(()=>{document.querySelectorAll('#pv .pvotip').forEach(x=>x.remove());pvMain(document.getElementById('pv'))});
 assert(await p.locator('#pv .pvotip').count()===0,'hello only once a day');
 // 2) discussion ami
 await p.click('#pv .pvoz');await p.waitForTimeout(200);
 assert(await p.locator('#pv .pvoc').count()===1,'chat opens');
 await p.fill('#pv .pvoc textarea','راني عيان بزاف اليوم');await p.click('#pv .pvoc .pvoin .pvb');await p.waitForTimeout(800);
 const ch=await p.evaluate(()=>({h:PV.d.oz.h.map(x=>x.r+':'+x.t),mem:PV.d.oz.mem.map(x=>x.t)}));
 assert(ch.h.length===2&&/الله يعاونك/.test(ch.h[1])&&!/\[\[/.test(ch.h[1]),'friend reply shown, memory tag hidden');
 assert(ch.mem.length===1&&/كيعيا/.test(ch.mem[0]),'Ossy remembers what he learned');
 const fq=B.filter(q=>q.p==='groq'&&q.path==='/chat/completions').pop();const sys=fq.body.messages[0].content;
 assert(/الصاحب المقرب/.test(sys)&&!/HSE|écart/i.test(sys),'friend persona, no work assistant prompt');
 assert(!/Mémoire du site/.test(sys),'no work site memory sent from the room');
 await p.fill('#pv .pvoc textarea','واش نلعب الليلة؟');await p.press('#pv .pvoc textarea','Enter');await p.waitForTimeout(800);
 const fq2=B.filter(q=>q.p==='groq'&&q.path==='/chat/completions').pop();assert(/كيعيا/.test(fq2.body.messages[0].content)&&/عيان بزاف/.test(fq2.body.messages[1].content),'memory + history sent with the next message');
 if(SHOT)await p.screenshot({path:SHOT+'/2-ossy-discussion.png'});
 // stocké chiffré dans la salle, rien dans localStorage
 assert(await p.evaluate(()=>!Object.keys(localStorage).some(k=>/عيان|كيعيا/.test(localStorage.getItem(k)||''))),'chat not in localStorage');
 await p.click('#pv .pvoc .pvoch .pvi >> nth=1');
 // 3) Jeux : onglet + ajout
 await p.click('#pv .pvn button:has-text("Jeux")');await p.waitForTimeout(200);
 assert(await p.locator('#pv .pvch button:has-text("Ghost of Tsushima")').count()===1,'game suggestions');
 if(SHOT)await p.screenshot({path:SHOT+'/3-jeux-vide.png'});
 await p.click('#pv .pvch button:has-text("Ghost of Tsushima")');await p.waitForTimeout(800);
 assert(/Standing Stance/.test(await p.locator('#pv .pvgr').innerText()),'tips for the game');
 assert(/من الأنترنت/.test(await p.locator('#pv .pvgsrc').innerText()),'web-searched answer labelled');
 const gq=B.filter(q=>q.p==='gem').pop();assert(gq.body.tools&&gq.body.tools[0].google_search,'Gemini called with Google Search');
 await p.fill('#pv .pvcard .pvoin textarea','كيفاش نغلب Ryuzo؟');await p.press('#pv .pvcard .pvoin textarea','Enter');await p.waitForTimeout(800);
 assert(/Stone Stance/.test(await p.locator('#pv .pvgqa').innerText()),'question about the game answered');
 if(SHOT)await p.screenshot({path:SHOT+'/4-ghost-tips.png'});
 const n1=B.length;await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('#pv .pvgi:has-text("Ghost")');await p.waitForTimeout(400);
 assert(B.length===n1,'cached: no new AI call when reopening');
 // 4) LoL : champions + build
 await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('#pv .pvch button:has-text("League of Legends")');await p.waitForTimeout(600);
 assert(await p.locator('#pv .pvgc').count()===4,'champion list from Data Dragon');
 if(SHOT)await p.screenshot({path:SHOT+'/5-lol-champions.png'});
 await p.fill('#pv .pvcard input >> nth=0','ahr');await p.waitForTimeout(100);assert(await p.locator('#pv .pvgc').count()===1,'champion search');
 await p.click('#pv .pvgc');await p.waitForTimeout(800);
 assert(/Electrocute/.test(await p.locator('#pv .pvgr').innerText()),'build shown for the champion');
 const lq=B.filter(q=>q.p==='gem').pop();assert(/Ahri/.test(JSON.stringify(lq.body))&&/LoL PC|League of Legends PC/.test(JSON.stringify(lq.body)),'build request is for Ahri on PC');
 await p.click('#pv .pvgtop .pvi >> nth=1');assert(await p.evaluate(()=>PV.d.gm.fav.lol.includes('Ahri')),'favourite champion');
 if(SHOT)await p.screenshot({path:SHOT+'/6-ahri-build.png',fullPage:false});
 // Wild Rift : demande séparée
 await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('#pv .pvch button:has-text("Wild Rift")');await p.waitForTimeout(500);
 await p.click('#pv .pvgc:has-text("Yasuo")');await p.waitForTimeout(800);
 const wq=B.filter(q=>q.p==='gem').pop();assert(/Yasuo/.test(JSON.stringify(wq.body))&&/Wild Rift/.test(JSON.stringify(wq.body)),'Wild Rift build request');
 // 5) sans recherche web : repli sur le modèle normal, marqué « peut être ancien »
 await p.evaluate(()=>{const c=iaCfg();delete c.gems;iaSv(c);PV.gv={k:pvgAdd('Elden Ring').k};PV.rr()});await p.waitForTimeout(800);
 assert(/قديمة/.test(await p.locator('#pv .pvgsrc').innerText()),'fallback answer marked as maybe dated');
 // un nouveau rendu pendant le chargement ne relance pas un 2e appel
 const n2=await p.evaluate(()=>new Promise(ok=>{const n=0;PV.gv={k:pvgAdd('Hades').k};PV.rr();PV.rr();ok(1)}));await p.waitForTimeout(800);
 assert(B.filter(q=>/Hades/.test(JSON.stringify(q.body))).length===1,'one AI call even if the screen re-renders while loading');
 // chiffré
 const r=await p.evaluate(async()=>{await pvSave();const x=await pvGet();return {enc:x.enc,js:!!x.js}});assert(r.enc===1&&!r.js,'room still stored encrypted');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

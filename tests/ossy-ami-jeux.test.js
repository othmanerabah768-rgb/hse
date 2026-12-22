// Salle privée (v246) : Ossy ami (bulle, discussion, mémoire chiffrée) + onglet Jeux (astuces, champions LoL / Wild Rift, cache).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const SHOT=process.env.SHOT;const B=[];const W={n:0,extra:[],q:[]};
const GEM=t=>({candidates:[{content:{parts:[{text:t}]},groundingMetadata:{webSearchQueries:['q'],groundingChunks:[{web:{title:'mobalytics.gg'}}]}}]});
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());
  if(u.host==='ddragon.leagueoflegends.com'){if(/versions/.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:'["15.24.1"]'});
   if(/champion\.json/.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:{Ahri:{id:'Ahri',name:'Ahri',tags:['Mage','Assassin']},Yasuo:{id:'Yasuo',name:'Yasuo',tags:['Fighter','Assassin']},LeeSin:{id:'LeeSin',name:'Lee Sin',tags:['Fighter','Assassin']},Thresh:{id:'Thresh',name:'Thresh',tags:['Support','Tank']},Azir:{id:'Azir',name:'Azir',tags:['Mage']},Akshan:{id:'Akshan',name:'Akshan',tags:['Marksman']}}})});
   return r.fulfill({status:404,body:''})}
  if((u.host==='wiki.leagueoflegends.com'||u.host==='ghostoftsushima.fandom.com')&&u.searchParams.get('prop')==='pageimages'){const T=u.searchParams.get('titles').split('|');W.q.push(u.host+' '+T.join('|'));
   const IMG={'Electrocute':'Electrocute_rune.png',"Luden's Companion":"Luden's_Companion_item.png",'WR:Electrocute':'Electrocute_WR_rune.png','WR:Infinity Edge':'Infinity_Edge_WR_item.png','WR:Stasis Enchant':'Stasis_Enchant_WR_item.png','WR:Flash':'Flash_screenshot.png','Invulnerability':'Invulnerability_example.png','Ryuzo':'Ryuzo.jpeg','Golden Temple':'Golden_Temple_Art.jpg'};
   const red=[];const pages=T.map(t0=>{let t=t0;if(t==='Stasis'){t='Invulnerability';red.push({from:'Stasis',to:t})}return IMG[t]?{title:t,pageimage:IMG[t],thumbnail:{source:'https://img.test/'+encodeURIComponent(t)+'.png'}}:{title:t,missing:true}});
   return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({query:{pages,redirects:red}})})}
  if(u.host==='img.test')return r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#c9a24d"/></svg>'});
  if(u.host==='wiki.leagueoflegends.com'){W.n++;const L=['Ahri','Akshan','Yasuo','Thresh','Norra',...W.extra,...Array.from({length:60},(_,i)=>'Filler'+i)].map(t=>({ns:3000,exists:true,title:'WR:'+t}));L.push({ns:0,title:'Champion'});return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({parse:{title:'Template:Champion roster/WR',links:L,text:''}})})}
  if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());B.push(q);if(q.path==='/models')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'llama-3.3-70b-versatile'}]})});
  if(q.p==='gem'&&/الصاحب المقرب/.test(JSON.stringify(q.body.systemInstruction||''))){const C=q.body.contents,l=C[C.length-1].parts[0].text;let out='مزيان أ صاحبي 😄';
   if(/عيان/.test(l))out='الله يعاونك أ صاحبي، شنو وقع؟ 💛\n[[عقل: كيخدم بزاف وكيعيا فآخر السيمانة]]';if(/^cv$/i.test(l))out='لاباس الحمد لله، ونتا كيف داير؟';
   return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:out}]}}]})})}
  if(q.p==='gem'){const t=JSON.stringify(q.body.contents);let out='## Patch\n- Patch 25.24 · Mid\n## Runes\n- **Electrocute** + Sudden Impact\n## Build\n- Luden\'s Companion → Shadowflame → Rabadon\'s\n[[icons: Electrocute | Luden\'s Companion | Shadowflame]]';
   if(/Wild Rift/.test(t))out='## Build\n- Starting item: Infinity Edge (كيعطي ضرر فالبداية ضد الـ poke).\n- Boots: Plated Steelcaps مع Stasis\n## Runes\n- Electrocute\n[[icons: Infinity Edge | Electrocute | Flash | Stasis | Fake Blade]]';
   if(/Ghost of Tsushima/.test(t))out='## البداية\n- طلع Standing Stance فالأول\n- تبع الطيور الذهبية باش تلقى الأسرار\n[[wiki: ghostoftsushima.fandom.com]]\n[[icons: Ryuzo | Golden Temple | Nothing Here]]';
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
 const FR=()=>B.filter(q=>q.p==='gem'&&/الصاحب المقرب/.test(JSON.stringify(q.body.systemInstruction))).pop();const fq=FR();const sys=fq.body.systemInstruction.parts[0].text;
 assert(/cv\/cava\/sava = ça va/.test(sys)&&/صححك/.test(sys),'Ossy knows Latin-letter darija, chat abbreviations and accepts corrections');
 assert(/الصاحب المقرب/.test(sys)&&!/HSE|écart/i.test(sys),'friend persona, no work assistant prompt');
 assert(!/Mémoire du site/.test(sys),'no work site memory sent from the room');
 await p.fill('#pv .pvoc textarea','واش نلعب الليلة؟');await p.press('#pv .pvoc textarea','Enter');await p.waitForTimeout(800);
 const fq2=FR();const R2=fq2.body.contents.map(x=>x.role).join(',');assert(/كيعيا/.test(fq2.body.systemInstruction.parts[0].text)&&R2==='user,model,user'&&/عيان بزاف/.test(fq2.body.contents[0].parts[0].text),'memory + real turn-by-turn history sent: '+R2);
 await p.fill('#pv .pvoc textarea','cv');await p.press('#pv .pvoc textarea','Enter');await p.waitForTimeout(700);assert(/لاباس/.test(await p.evaluate(()=>PV.d.oz.h.slice(-1)[0].t)),'cv answered as ça va');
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
 assert(await p.locator('#pv .pvgr .pvggal figure').count()===2,'2 pictures from the game wiki (none for an unknown page)');
 assert(!/\[\[/.test(await p.locator('#pv .pvgr').innerText()),'image tags hidden');
 assert(W.q.some(x=>/^ghostoftsushima\.fandom\.com Ryuzo/.test(x)),'pictures asked to the Fandom wiki of the game');
 const gq=B.filter(q=>q.p==='gem').pop();assert(gq.body.tools&&gq.body.tools[0].google_search,'Gemini called with Google Search');
 await p.fill('#pv .pvcard .pvoin textarea','كيفاش نغلب Ryuzo؟');await p.press('#pv .pvcard .pvoin textarea','Enter');await p.waitForTimeout(800);
 assert(/Stone Stance/.test(await p.locator('#pv .pvgqa').innerText()),'question about the game answered');
 if(SHOT)await p.screenshot({path:SHOT+'/4-ghost-tips.png'});
 const n1=B.length;await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('#pv .pvgi:has-text("Ghost")');await p.waitForTimeout(400);
 assert(B.length===n1,'cached: no new AI call when reopening');
 // 4) LoL : champions + build
 await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('#pv .pvch button:has-text("League of Legends")');await p.waitForTimeout(600);
 assert(await p.locator('#pv .pvgc').count()===6,'champion list from Data Dragon');
 assert(await p.locator('#pv .pvgc:has-text("Azir")').count()===1,'Azir in LoL PC');
 assert(await p.evaluate(()=>!!document.querySelector('#pv .pvt .pvoz')),'Ossy sits in the top bar (never over the text)');
 if(SHOT)await p.screenshot({path:SHOT+'/5-lol-champions.png'});
 await p.fill('#pv .pvcard input >> nth=0','ahr');await p.waitForTimeout(100);assert(await p.locator('#pv .pvgc').count()===1,'champion search');
 await p.click('#pv .pvgc');await p.waitForTimeout(800);
 assert(/Electrocute/.test(await p.locator('#pv .pvgr').innerText()),'build shown for the champion');
 assert(await p.locator('#pv .pvgr img.pvoic').count()===2,'rune and item icons inside the build');
 const lq=B.filter(q=>q.p==='gem').pop();assert(/Ahri/.test(JSON.stringify(lq.body))&&/LoL PC|League of Legends PC/.test(JSON.stringify(lq.body)),'build request is for Ahri on PC');
 await p.click('#pv .pvgtop .pvi >> nth=1');assert(await p.evaluate(()=>PV.d.gm.fav.lol.includes('Ahri')),'favourite champion');
 if(SHOT)await p.screenshot({path:SHOT+'/6-ahri-build.png',fullPage:false});
 // Wild Rift : demande séparée
 await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('#pv .pvch button:has-text("Wild Rift")');await p.waitForTimeout(500);
 assert(await p.locator('#pv .pvgc:has-text("Azir")').count()===0,'no Azir in Wild Rift');
 assert(await p.locator('#pv .pvgc:has-text("Norra")').count()===1,'Wild Rift-only champion listed (from the WR roster)');
 assert(await p.locator('#pv .pvgc:has-text("Akshan")').count()===1&&await p.locator('#pv .pvgc').count()===65,'Wild Rift list = WR roster');
 assert(await p.locator('#pv .pvgnw').count()===0,'first load: nothing marked new');
 if(SHOT)await p.screenshot({path:SHOT+'/7-wild-rift.png'});
 W.extra=['Newchamp'];await p.evaluate(()=>{PV.d.gm.wr.d='2000-01-01';PV.d.gm.lol.d='2000-01-01';PV.rr()});await p.waitForTimeout(600);
 assert(await p.locator('#pv .pvgc.nw:has-text("Newchamp")').count()===1,'new Wild Rift champion added by itself and marked 🆕');
 await p.click('#pv .pvch button:has-text("🆕")');assert(await p.locator('#pv .pvgc').count()===1,'🆕 filter');await p.click('#pv .pvch button:has-text("الكل")');
 await p.click('#pv .pvgc:has-text("Yasuo")');await p.waitForTimeout(800);
 await p.waitForTimeout(300);
 assert(W.q.some(x=>/WR:Infinity Edge/.test(x))&&await p.locator('#pv .pvgr img.pvoic').count()===3,'Wild Rift icons come from the WR pages (+ Stasis Enchant)');
 const bad=await p.locator('#pv .pvgr .pvgbad').innerText();assert(/Fake Blade/.test(bad)&&!/Flash|Stasis|Infinity/.test(bad),'unknown Wild Rift name flagged (and only it): '+bad);
 assert(await p.evaluate(()=>[...document.querySelectorAll('#pv .pvgr img.pvoic')].every(i=>!/Invulnerability/.test(i.src))),'no wrong icon from a redirect (Stasis → Invulnerability)');
 const bl=await p.evaluate(()=>{const l=[...document.querySelectorAll('#pv .pvgr .pvol')].find(x=>/Starting item/.test(x.textContent));return {dir:l.dir,bdi:[...l.querySelectorAll('bdi')].map(b=>b.textContent),ic:!!l.querySelector('bdi img.pvoic')}});
 assert(bl.dir==='rtl'&&bl.bdi.includes('Starting item: Infinity Edge')&&bl.bdi.includes('poke')&&bl.ic,'Arabic + Latin line: rtl with isolated Latin runs (icon inside): '+JSON.stringify(bl));
 if(SHOT)await p.screenshot({path:SHOT+'/8-wr-icons.png'});
 const wq=B.filter(q=>q.p==='gem').pop();assert(/Yasuo/.test(JSON.stringify(wq.body))&&/Wild Rift/.test(JSON.stringify(wq.body)),'Wild Rift build request');
 // 5) sans recherche web : repli sur le modèle normal, marqué « peut être ancien »
 await p.evaluate(()=>{const c=iaCfg();delete c.gems;iaSv(c);PV.gv={k:pvgAdd('Elden Ring').k};PV.rr()});await p.waitForTimeout(800);
 assert(/قديمة/.test(await p.locator('#pv .pvgsrc').innerText()),'fallback answer marked as maybe dated');
 // un nouveau rendu pendant le chargement ne relance pas un 2e appel
 const n2=await p.evaluate(()=>new Promise(ok=>{const n=0;PV.gv={k:pvgAdd('Hades').k};PV.rr();PV.rr();ok(1)}));await p.waitForTimeout(800);
 assert(B.filter(q=>/Hades/.test(JSON.stringify(q.body))).length===1,'one AI call even if the screen re-renders while loading');
 // 6) statut : en cours / terminé / sans fin
 await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.waitForTimeout(200);
 const grp=await p.evaluate(()=>[...document.querySelectorAll('#pv .pvc label.pvl')].map(x=>x.textContent).join(' | '));
 assert(/كنلعب دابا/.test(grp)&&/ألعاب ديما/.test(grp)&&!/اللي ختمت/.test(grp),'games grouped: playing / endless: '+grp);
 assert(await p.evaluate(()=>pvgSt(PV.d.gm.L.find(g=>g.kind==='lol'))==='inf'),'LoL is endless by default');
 await p.click('#pv .pvgi:has-text("Ghost")');await p.waitForTimeout(300);
 await p.click('#pv .pvgst button:has-text("ختمتها")');await p.waitForTimeout(200);
 await p.click('#pv .pvs .pvgst button >> nth=4');await p.click('#pv .pvs .pvb:has-text("Enregistrer")');await p.waitForTimeout(300);
 const gh=await p.evaluate(()=>{const g=PV.d.gm.L.find(x=>/ghost/.test(x.k));return {st:g.st,rate:g.rate,fin:g.fin===today()}});
 assert(gh.st==='done'&&gh.rate===5&&gh.fin,'Ghost of Tsushima marked finished with date and ⭐5');
 assert(/ختمتيها نهار/.test(await p.locator('#pv .pvgdone').innerText()),'finished card on the game page');
 await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.waitForTimeout(200);
 assert(/⭐⭐⭐⭐⭐/.test(await p.locator('#pv .pvgi.dn').innerText()),'finished list shows date and stars');
 if(SHOT)await p.screenshot({path:SHOT+'/11-jeux-termines.png'});
 assert(/ألعاب ختمها: Ghost of Tsushima/.test(await p.evaluate(()=>pvoSys())),'friend Ossy knows the finished games');
 // chiffré
 const r=await p.evaluate(async()=>{await pvSave();const x=await pvGet();return {enc:x.enc,js:!!x.js}});assert(r.enc===1&&!r.js,'room still stored encrypted');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

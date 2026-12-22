// v255 : Ossy remplit un permis par questions, sans IA (aucun appel), brouillon gardé, longs messages → IA.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
(async()=>{const br=await chromium.launch();const errs=[];
 const open=async key=>{const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}}),calls=[],st={fail:0};
  await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
   const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
   calls.push(q);return st.fail?r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:{message:'non'}})}):r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'réponse IA'}}]})})});
  if(key)await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,groqm:'openai/gpt-oss-120b',conf:0,anon:1}))},TOK);
  const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/permis guidé/.test(m.text()))errs.push(m.text())});
  const boot=async()=>{await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof pgWant==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1500);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()})};
  await boot();return {p,calls,st,boot}};
 const ia=p=>p.evaluate(()=>{S.ia={};view='ia';render()});
 const {p,calls,st,boot}=await open(1);
 const send=async t=>{await p.fill('.iatx',t);await p.click('.iasd');await p.waitForTimeout(120)};
 const tap=async t=>{await p.locator('.pgw .pgq button',{hasText:t}).first().click();await p.waitForTimeout(60)};
 const ok=async()=>{await p.locator('.pgok').click();await p.waitForTimeout(60)};
 const cur=()=>p.evaluate(()=>pgCur(pgGet()));

 // 1) quelles phrases lancent les questions
 const W=await p.evaluate(()=>({
  y:['permis hauteur','حل ليا واحد permi de travail en hauteur عطيني المعلومات لي غادي تحتاج تعمر','بغيت permis de feu','permis','دير ليا الـpermis ديال nettoyage','زيد ليا permis hauteur'].filter(t=>!pgWant(t)),
  n:['شنو هوما الـ permis de travail المفتوحين وشنو الخطر فيهم؟','permis feu ouverts','سد permis hauteur','زيد Youssef للـ permis','حلل ليا permis hauteur ديال هاد الشهر','واش permis de feu ضروري؟','quels permis sont en retard','حل ليا écart جديد',
   'حل ليا permis hauteur\nالفريق Jawad و Mohamed\nZone Domestique\nمع 8:30'].filter(t=>pgWant(t))}));
 assert(!W.y.length,'phrases that start the guide '+W.y);assert(!W.n.length,'questions, edits and long messages do not start it '+W.n);

 assert(await p.evaluate(()=>{pgStart('حل ليا permis travail en hauteur ل Euromel، tirage du câble');const a=pgGet().a;pgPut(null);return a.desc==='tirage du câble'&&a.svc==='Euromel'}),'nature of the work read after the comma');
 // 2) parcours complet « permis hauteur » (exemple d'Othman)
 await p.evaluate(()=>{db.tw=[];localStorage.removeItem('oss-ia-h')});await ia(p);
 await send('حل ليا permis hauteur');
 assert(await cur()==='desc','type understood, first question = travaux');
 await send('entretien du palan');assert(await cur()==='z','then zone');
 await tap('Domestique');assert(await cur()==='svc','then company');
 assert(await p.locator('.pgsk').count()===0,'company cannot be skipped');
 await send('Maghreb steel');await send('Jawad و Mohamed');
 assert(await p.evaluate(()=>pgGet().a.eq.join('|'))==='Jawad|Mohamed','two names split');
 await send('baslam');assert(await cur()==='fn','unknown requester → function asked');
 await tap('Agent de maintenance');
 await send('99:99');assert(await cur()==='h1','bad time refused');
 await send('بداو مع 8:30');assert(await p.evaluate(()=>pgGet().a.h1)==='08:30','time read in a sentence');
 await p.click('.pgsk');
 assert(await cur()==='g:hau:mat','then the groups of the real form');
 await send('la nacelle');assert(await cur()==='g:hau:ri','typed option matched');
 await p.waitForTimeout(300);assert(await p.evaluate(()=>{const l=document.querySelector('.iach').getBoundingClientRect(),q=document.querySelector('.pgw>.iamsg').getBoundingClientRect(),b=document.querySelector('.pgok').getBoundingClientRect();return q.top>=l.top-1&&b.bottom<=l.bottom+1}),'long list: question and « صافي » both visible');
 await tap('Chute de hauteur');await tap('Chute d’objet');
 // brouillon : fermer / rouvrir l'application
 await p.waitForTimeout(600);await boot();await ia(p);
 assert(await cur()==='g:hau:ri'&&await p.locator('.pgq button.on').count()===2,'draft and ticks survive a restart');
 await ok();await tap('Balisage');await send('Extincteur à côté');
 assert(await p.evaluate(()=>{const v=pgGet().a['g:hau:mp'];return v.s.length===1&&v.t==='Extincteur à côté'}),'other prevention kept as free text next to ticks');
 await tap('Harnais');await tap('Casque');await ok();
 assert(await cur()==='fin','recap');assert(await p.evaluate(()=>twAll().length)===0,'nothing saved before « سجل »');
 // corriger une ligne puis retour au récap
 await p.click('.pgc .iagr[data-k="z"]');await tap('Magasin C');assert(await cur()==='fin','edit a line goes back to recap');
 await tap('N° permis');await send('PH-12');
 await ok();await p.waitForTimeout(300);
 const o=await p.evaluate(()=>{const x=twAll()[0],m=x.pm[0];return {n:twAll().length,x,m,c:twCond(m),s:twStep(m)}});
 assert(o.n===1&&o.x.desc==='entretien du palan'&&o.x.z==='Magasin C'&&o.x.svc==='Maghreb steel'&&o.x.dem==='baslam'&&o.x.fn==='Agent de maintenance','work saved with all fields');
 assert(o.m.k==='hau'&&o.m.h1==='08:30'&&o.m.h2===''&&o.m.num==='PH-12'&&o.m.eq.join()==='Jawad,Mohamed'&&o.m.svc2==='Maghreb steel'&&o.m.g.mat.join()==='Nacelle'&&o.m.g.ri.length===2&&o.m.go.mp==='Extincteur à côté','permit saved with all fields');
 assert(o.c.n===4&&o.c.ok===0&&!o.m.auth&&o.s===1,'conditions chosen but none marked as checked');
 assert(calls.length===0,'no AI call at all');
 assert(await p.locator('.iagc.ok').count()===1&&await p.evaluate(()=>!pgGet()),'done card in the chat, draft cleared');
 await p.locator('.iagc.ok .btn',{hasText:'Voir'}).click();await p.waitForTimeout(300);
 assert(await p.evaluate(()=>view==='twd'&&S.twId===twAll()[0].id),'👁 Voir opens the permit');

 // 3) deuxième fois : habitudes proposées, préremplissage, deux permis
 await ia(p);await send('حل ليا permis hauteur لMaghreb steel فـ Domestique');
 assert(await p.evaluate(()=>{const a=pgGet().a;return a.z==='Domestique'&&a.svc==='Maghreb steel'}),'zone and company taken from the sentence');
 await tap('entretien du palan');await tap('Jawad');await ok();await tap('baslam');
 assert(await cur()==='h1','known requester: function not asked again');
 await send('8:30 حتى 12:00');assert(await cur()==='g:hau:mat','both times in one answer');
 await tap('بحال آخر');await ok();
 await p.locator('.pgn .btn',{hasText:'رجع'}).click();assert(await cur()==='g:hau:mat','back');await ok();
 for(let i=0;i<3;i++)await ok();
 await tap('Autre permis');await tap('Permis de feu');await ok();
 assert(await cur()==='g:feu:tx','second permit asks only its own questions');
 for(let i=0;i<9&&await cur()!=='fin';i++){if(await p.locator('.pgok').count())await ok();else await p.click('.pgsk')}
 assert(/Conditions Permis de feu/.test(await p.textContent('.pgm')),'recap says what is still empty');
 await ok();await p.waitForTimeout(200);
 assert(await p.evaluate(()=>{const x=twAll()[0];return x.pm.map(m=>m.k).join()==='hau,feu'&&x.fn==='Agent de maintenance'&&x.pm[1].h2==='12:00'}),'two permits in one work');

 // 4) consignation et chimie : leurs champs propres
 const F=await p.evaluate(()=>Object.keys(TWT).map(k=>{const s=pgSteps({k:[k],a:{}});return TWT[k].X.every(x=>s.includes('x:'+k+':'+x[0]))&&TWT[k].G.every(g=>g.k==='fn'||s.includes('g:'+k+':'+g.k))&&s.every(q=>pgDef({k:[k],a:{}},q).q)}).every(Boolean));
 assert(F,'every permit type asks its own form fields');
 // n° de bon en double
 await p.evaluate(()=>{twAll()[0].bon='77';pgPut({k:['aut'],a:{svc:'X',bon:'77'}})});
 assert(await p.evaluate(()=>!!pgSave(pgGet()).err&&twAll().length===2),'duplicate bon number refused');
 await p.evaluate(()=>pgPut(null));

 // 5) l'IA garde les longs messages et les questions au milieu
 await ia(p);await send('permis feu');await send('entretien\nالفريق Jawad\nمع 8:30');
 assert(calls.length===0&&await p.locator('.pgq button').count()===2,'long answer: choice AI / keep as answer');
 await tap('AI');await p.waitForTimeout(900);
 assert(calls.length===1&&/Permis de feu/.test(JSON.stringify(calls[0].body.messages))&&/8:30/.test(JSON.stringify(calls[0].body.messages))&&await p.evaluate(()=>!pgGet()),'AI gets the type and the long text');
 await send('permis hauteur');await send('شنو هو الفرق بين longe و absorbeur؟');await p.waitForTimeout(900);
 assert(calls.length===2&&await cur()==='desc'&&await p.locator('.pgw').count()===1,'a question goes to the AI, the permit waits');
 await p.evaluate(()=>pgPut(null));st.fail=1;await ia(p);
 await send('حل ليا permis hauteur\nالفريق Jawad و Mohamed\nZone Domestique');await p.waitForTimeout(1500);
 await p.locator('.pgai button').click();
 assert(await p.evaluate(()=>pgGet().a.z)==='Domestique','AI down → continue without AI, zone kept');

 // 6) sans clé IA du tout
 const B=await open(0),q=B.p;await q.evaluate(()=>{db.tw=[];goto_('tw')});await q.waitForTimeout(300);await q.click('.pgtw');await q.waitForTimeout(300);
 await q.locator('.pgq button',{hasText:'Permis de nettoyage'}).click();
 assert(await q.evaluate(()=>pgCur(pgGet()))==='desc','works without any AI key, from the Travaux page');
 await q.evaluate(()=>{pgPut({k:['net'],a:{svc:'Euromel',desc:'x',z:'',eq:null,dem:null,h1:null,h2:null,'x:net:mz':null,'x:net:en':null,'x:net:mpu':null,'g:net:ri':null,'g:net:mp':null,'g:net:ep':null}});render()});
 await q.click('.pgok');await q.waitForTimeout(300);
 assert(await q.evaluate(()=>twAll().length===1)&&await q.locator('.iagc.ok').count()===1&&B.calls.length===0,'saved without key, result visible');
 assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});

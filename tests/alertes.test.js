// v228 : brief du matin (plan pour le service worker), écart à la voix et photo analysée, rapport mensuel automatique dans Drive.
// Lancer via node tests/run.mjs alertes
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
// petite image JPEG 8x8 (blanche)
const JPG=Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAAIAAgBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=','base64');
const S={gem:[],gs:[],reply:null};
(async()=>{const br=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 const c=await br.newContext({serviceWorkers:'block',permissions:['notifications','microphone']});
 await c.route('https://gxemyngyizlpebfhfeil.supabase.co/**',route=>{const r=route.request(),u=new URL(r.url());
  if(u.pathname!=='/functions/v1/ia')return route.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.postData());S.gem.push(q);
  route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{role:'model',parts:[{text:JSON.stringify(S.reply)}]}}]})})});
 await c.route('https://script.google.com/**',route=>{const q=JSON.parse(route.request().postData());S.gs.push(q);
  route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(q.action==='pdf'?{ok:true,url:'https://drive.google.com/file/d/abc/view'}:{ok:true})})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));if(!localStorage.getItem('oss-ia'))localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'llama-3.3-70b-versatile',gemm:'gemini-flash-latest',conf:0,anon:1}))},TOK);
 const p=await c.newPage();p.on('pageerror',e=>console.log('ERR pageerror',e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof ntPlan==='function'&&typeof db==='object'&&db&&db.ec);await p.waitForTimeout(800);

 // 1) brief du matin
 const r1=await p.evaluate(async()=>{const t=today();db.ec.unshift({id:'ECA-951',date:t,z:ZONES[0],desc:'Test retard',st:'open',g:'1 · Urgente',ech:addD(t,-3)});db.am.unshift({id:'AME-951',date:t,desc:'Bientôt',st:'open',ech:addD(t,4)});
  Object.defineProperty(Notification,'permission',{get:()=>'granted'});rmSet({...rmGet(),on:true,time:'00:00'});const sent=[];notify=async(a,b,g)=>{sent.push([a,b,g]);return true};
  const L0=ntDay(t),L4=ntDay(addD(t,4)),L5=ntDay(addD(t,5));await ntPut('shown','');ntLast='';await ntSync();const plan=await ntGet('plan');await ntCheck();await ntCheck();
  const shown=await ntGet('shown'),rl=remList().map(r=>r[0]);return {L0,L4,L5,plan,sent,shown,t,rl,perm:Notification.permission}});
 assert(r1.L0.some(x=>/P1/.test(x))&&r1.L0.some(x=>/en retard/.test(x)),'today lists P1 and late actions: '+r1.L0.join(' | '));
 assert(r1.L4.some(x=>/à échéance/.test(x))&&!r1.L0.some(x=>/à échéance sous 2/.test(x)&&/^📅 1 /.test(x)&&false),'due-soon shows up on the right future day');
 assert(r1.L5.some(x=>/action\(s\) en retard/.test(x)&&/^⏰ 2 /.test(x)),'on day +5 the amélioration is late too: '+r1.L5.join(' | '));
 assert(r1.plan&&r1.plan.on===true&&Object.keys(r1.plan.days).length>=1&&Object.keys(r1.plan.days).length<=7,'plan for the service worker saved in IndexedDB ('+Object.keys(r1.plan.days||{}).length+' days)');
 // aujourd'hui peut être un jour de repos (dimanche, équipe R) : alors aucun brief n'est attendu
 if(r1.plan.days[r1.t])assert(r1.sent.length===1&&r1.sent[0][2]==='oss-brief'&&r1.shown===r1.t,'brief shown once today (not twice): '+JSON.stringify(r1.sent.map(s=>s[0])));
 else assert(r1.sent.length===0,'rest day today: no brief sent');
 assert(!r1.rl.some(k=>['tour','pr','ck','ret','soon'].includes(k)),'separate reminders replaced by the brief');
 await p.evaluate(()=>{backupDlg('rem')});await p.waitForTimeout(500);
 assert(/Brief du matin/i.test(await p.evaluate(()=>$('#dlg').innerText)),'brief switch shown in Rappels settings');
 await p.evaluate(()=>$('#dlg').close());

 // 2) photo → fiche remplie, photo jointe
 const Z0=await p.evaluate(()=>ZONES[0]);
 S.reply={transcription:'',description:'Extincteur au sol, accès bloqué par une palette',zone:Z0,emplacement:'près du quai 2',priorite:'1',cause:'Méthode',action:'Dégager l’accès et raccrocher l’extincteur',responsable:'',echeance:'',domaine:'SST'};
 await p.evaluate(()=>trForm('ec'));await p.waitForTimeout(300);
 assert(await p.locator('#dlg .vxb').count()===1,'AI bar shown in Nouvel écart');
 await p.locator('#dlg .vxb input[type=file]').setInputFiles({name:'a.jpg',mimeType:'image/jpeg',buffer:JPG});await p.waitForTimeout(1500);
 const g1=S.gem.at(-1);
 assert(g1&&g1.p==='gem'&&g1.body.contents[0].parts.some(x=>x.inline_data&&x.inline_data.mime_type==='image/jpeg')&&g1.body.generationConfig.responseMimeType==='application/json','photo sent to Gemini as JSON request');
 let f=await p.evaluate(()=>{const d=$('#dlg');return {desc:d.querySelector('.fb textarea').value,img:!!d.querySelector('.phv img'),txt:d.innerText,sel:[...d.querySelectorAll('select')].map(s=>s.value)}});
 assert(/Extincteur au sol/.test(f.desc),'description filled from photo');
 assert(f.img,'photo attached as « Avant »');
 assert(f.sel.includes(Z0)&&f.sel.includes('Méthode'),'zone and cause filled');
 assert(/case\(s\) remplie\(s\)/.test(f.txt),'status tells to check then save');
 await p.click('#dlg .btn.pri');await p.waitForTimeout(300);
 const e1=await p.evaluate(()=>db.ec[0]);
 assert(e1.desc.startsWith('Extincteur au sol')&&e1.g==='1 · Urgente'&&e1.loc==='près du quai 2'&&e1.p1,'écart saved with AI fields + photo');

 // 3) voix → WAV → Gemini → fiche remplie
 S.reply={transcription:'كاين واحد الكابل مقشر حدا البريس، خاص يتبدل غدا',description:'Câble électrique dénudé près de la presse',zone:'',emplacement:'à côté de la presse',priorite:'1',cause:'Machine',action:'Remplacer le câble',responsable:'Karim',echeance:'2027-01-02',domaine:'SST'};
 await p.evaluate(()=>trForm('ec'));await p.waitForTimeout(300);
 await p.click('#dlg .vxm');await p.waitForTimeout(1800);
 assert(/Terminer/.test(await p.locator('#dlg .vxm').innerText()),'recording in progress');
 await p.click('#dlg .vxm');await p.waitForTimeout(2500);
 const g2=S.gem.at(-1),au=g2&&g2.body.contents[0].parts.find(x=>x.inline_data);
 assert(au&&au.inline_data.mime_type==='audio/wav'&&Buffer.from(au.inline_data.data,'base64').slice(0,4).toString()==='RIFF','audio sent to Gemini as WAV');
 f=await p.evaluate(()=>{const d=$('#dlg');return {desc:d.querySelector('.fb textarea').value,txt:d.innerText,inputs:[...d.querySelectorAll('input')].map(i=>i.value)}});
 assert(/Câble électrique dénudé/.test(f.desc)&&f.inputs.includes('Karim')&&f.inputs.includes('2027-01-02'),'voice filled description, responsable, échéance');
 assert(/الكابل مقشر/.test(f.txt),'transcription shown to check');
 await p.evaluate(()=>$('#dlg').close());

 // 4) rapport mensuel → Drive via le Sheet lié, une fois par mois
 const r4=await p.evaluate(async()=>{gsSave({url:'https://script.google.com/macros/s/x/exec',tok:'k'});LS.d('oss-rpa');await rpaAuto();const a=rpaCfg();await rpaAuto();return {a,prev:rpaPrev()}});
 const pdf=S.gs.filter(q=>q.action==='pdf');
 assert(pdf.length===1&&pdf[0].token==='k'&&/^Rapport-SST-.*\.pdf$/.test(pdf[0].name)&&Buffer.from(pdf[0].b64.slice(0,8),'base64').toString().startsWith('%PDF'),'previous month PDF sent once to the Sheet script: '+(pdf[0]&&pdf[0].name));
 assert(r4.a.m===r4.prev&&/drive\.google/.test(r4.a.url),'month marked as sent with Drive link');
 await p.evaluate(()=>{S.rp={k:'M'};view='rp';render()});await p.waitForTimeout(600);
 assert(/Rapport mensuel automatique/.test(await p.evaluate(()=>document.querySelector('.rpa')?.innerText||'')),'auto-report card in Rapports (mois)');
 const gsv=await p.evaluate(()=>GS_SCRIPT.includes("d.action==='pdf'")&&GS_SCRIPT.includes('DriveApp'));
 assert(gsv,'Sheet script knows how to save the PDF in Drive');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

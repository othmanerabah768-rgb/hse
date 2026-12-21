// Assistant IA agent (v223) : outils de lecture, cartes d'action avec confirmation, historique gardé, Gemini + photo.
// Lancer via node tests/run.mjs agent
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const S={bodies:[],script:[]};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route('https://gxemyngyizlpebfhfeil.supabase.co/**',route=>{const r=route.request(),u=new URL(r.url());
  if(u.pathname!=='/functions/v1/ia')return route.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.postData());
  if(q.path==='/models')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'llama-3.3-70b-versatile'},{id:'openai/gpt-oss-120b'}]})});
  if(q.path==='/models?pageSize=200')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({models:[{name:'models/gemini-flash-latest',supportedGenerationMethods:['generateContent']}]})});
  S.bodies.push(q);const next=S.script.shift();
  {const o=next?next(q):{choices:[{message:{content:'fin'}}]};route.fulfill({status:o.__status||200,contentType:'application/json',body:JSON.stringify(o.__status?{error:{message:'overloaded'}}:o)})}});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));if(!localStorage.getItem('oss-ia'))localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'llama-3.3-70b-versatile',gemm:'gemini-flash-latest',conf:0,anon:1}))},TOK);
 const p=await c.newPage();p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof iagFind==='function'&&typeof db==='object'&&db&&db.ec);await p.waitForTimeout(800);
 await p.evaluate(()=>{db.ec.unshift({id:'ECA-901',date:today(),z:ZONES[0],desc:'Extincteur manquant près du quai',st:'open',g:'1 · Urgente',resp:'Karim Alaoui',ech:addD(today(),-10)});db.ec.unshift({id:'ECA-902',date:today(),z:ZONES[0],desc:'Sol glissant atelier',st:'done',dd:today()});db.s.ec=Math.max(db.s.ec,902)});
 // 1) lecture : le modèle appelle « chercher », puis répond
 S.script.push(q=>({choices:[{message:{content:'',tool_calls:[{id:'t1',type:'function',function:{name:'chercher',arguments:JSON.stringify({type:'ecarts',statut:'ouvert',texte:'extincteur'})}}]}}]}));
 S.script.push(q=>({choices:[{message:{content:'Vous avez 1 écart ouvert : ECA-901, responsable Personne 1.'}}]}));
 await p.evaluate(()=>{S.ia={};view='ia';render()});await p.waitForTimeout(300);
 await p.fill('.iatx','شحال من écart مفتوح فيه extincteur؟');await p.click('.iasd');await p.waitForTimeout(1200);
 const b1=S.bodies[0].body,tr=S.bodies[1].body.messages.find(m=>m.role==='tool');
 assert(b1.model==='openai/gpt-oss-120b'&&Array.isArray(b1.tools)&&b1.tools.some(t=>t.function.name==='creer_ecart'),'groq call has tools and agent model');
 assert(tr&&/ECA-901/.test(tr.content)&&!/ECA-902/.test(tr.content),'tool result returns only the open matching écart');
 assert(tr&&!/Karim/.test(tr.content),'names are masked in what is sent: '+(tr&&tr.content.slice(0,160)));
 let txt=await p.evaluate(()=>document.querySelector('.iach').innerText);
 assert(/ECA-901/.test(txt)&&/Karim Alaoui/.test(txt),'answer shown with real name restored');
 // 2) action : proposer un écart, rien n'est créé avant Confirmer
 S.bodies=[];
 S.script.push(q=>({choices:[{message:{content:'',tool_calls:[{id:'t2',type:'function',function:{name:'creer_ecart',arguments:JSON.stringify({description:'Câble dénudé près de la presse',zone:ZONES0,priorite:'1',cause:'Machine',action:'Remplacer le câble',responsable:'Personne 1'})}},{id:'t3',type:'function',function:{name:'creer_tache',arguments:JSON.stringify({texte:'Vérifier RIA zone A',heure:'09:00',sans_infos:true})}}]}}]}));
 S.script.push(q=>({choices:[{message:{content:'Confirmez les deux cartes.'}}]}));
 const ZONES0=await p.evaluate(()=>ZONES[0]);
 const n0=await p.evaluate(()=>db.ec.length),k0=await p.evaluate(()=>(db.tk||[]).length);
 await p.fill('.iatx','زيد écart: câble dénudé فـ presse، و ذكرني نتفقد RIA');await p.click('.iasd');await p.waitForTimeout(1200);
 assert(await p.locator('.iagc').count()===2,'two action cards shown');
 assert(await p.evaluate(()=>db.ec.length)===n0,'nothing created before confirmation');
 await p.locator('.iagc').nth(0).getByRole('button',{name:/Créer l’écart/}).click();await p.waitForTimeout(300);
 const e=await p.evaluate(()=>db.ec[0]);
 assert(e.desc==='Câble dénudé près de la presse'&&e.g==='1 · Urgente'&&e.cause==='Machine'&&e.resp==='Karim Alaoui'&&e.st==='open','écart created with fields, name de-anonymised: '+JSON.stringify({g:e.g,resp:e.resp}));
 await p.locator('.iagc').nth(1).getByRole('button',{name:'Annuler'}).click();await p.waitForTimeout(200);
 assert(await p.evaluate(()=>(db.tk||[]).length)===k0,'cancelled task not created');
 // 3) clôturer
 S.script.push(q=>({choices:[{message:{content:'',tool_calls:[{id:'t4',type:'function',function:{name:'cloturer',arguments:'{"id":"ECA-901"}'}}]}}]}));
 S.script.push(q=>({choices:[{message:{content:'OK'}}]}));
 await p.fill('.iatx','سد ECA-901');await p.click('.iasd');await p.waitForTimeout(1000);
 await p.locator('.iagc').last().getByRole('button',{name:/Marquer réalisé/}).click();await p.waitForTimeout(300);
 assert(await p.evaluate(()=>db.ec.find(x=>x.id==='ECA-901').st)==='done','ECA-901 closed after confirmation');
 // 4) historique gardé après réouverture
 await p.evaluate(()=>{S.ia={};view='dh';render();view='ia';render()});await p.waitForTimeout(300);
 txt=await p.evaluate(()=>document.querySelector('.iach').innerText);
 assert(/سد ECA-901/.test(txt)&&/ECA-901 réalisé/.test(txt),'discussion and card states kept after reopening');
 S.bodies=[];S.script.push(q=>({choices:[{message:{content:'suite'}}]}));
 await p.fill('.iatx','merci');await p.click('.iasd');await p.waitForTimeout(800);
 assert(S.bodies[0].body.messages.filter(m=>m.role==='user').length>=4,'history sent as real messages');
 // 5) photo sans Groq -> Gemini avec outils, l'écart reçoit la photo
 S.bodies=[];await p.evaluate(()=>{const c=iaCfg();c.groqs=0;iaSv(c)});
 S.script.push(q=>({candidates:[{content:{role:'model',parts:[{functionCall:{name:'creer_ecart',args:{description:'Palette instable',priorite:'2',cause:'Méthode',sans_infos:true}}}]}}]}));
 S.script.push(q=>({candidates:[{content:{role:'model',parts:[{text:'Danger : palette instable.'}]}}]}));
 await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=cv.height=8;S.ia.img=cv.toDataURL('image/jpeg');render()});
 await p.fill('.iatx','شوف هاد الصورة');await p.click('.iasd');await p.waitForTimeout(1200);
 const g=S.bodies[0];
 assert(g&&g.p==='gem'&&g.body.tools[0].functionDeclarations.length>=5&&g.body.contents.at(-1).parts.some(x=>x.inline_data),'photo goes to Gemini with tools and image');
 assert(S.bodies[1]&&S.bodies[1].body.contents.at(-1).parts[0].functionResponse,'function response sent back to Gemini');
 await p.locator('.iagc').last().getByRole('button',{name:/Créer l’écart/}).click();await p.waitForTimeout(300);
 const e2=await p.evaluate(()=>({d:db.ec[0].desc,ph:!!db.ec[0].p1}));
 assert(e2.d==='Palette instable'&&e2.ph,'photo écart created with photo attached');
 // 6) photo avec Groq (v234) : Gemini décrit seulement la photo, puis l'agent Groq agit
 await p.evaluate(()=>{const c=iaCfg();c.groqs=1;iaSv(c)});S.bodies=[];
 S.script.push(q=>({candidates:[{content:{role:'model',parts:[{text:'Une armoire électrique avec un système d’extinction CO2 installé.'}]}}]}));
 S.script.push(q=>({choices:[{message:{content:'',tool_calls:[{id:'v1',type:'function',function:{name:'creer_amelioration',arguments:JSON.stringify({description:'Système CO2 installé dans l’armoire',deja_fait:true,sans_infos:true})}}]}}]}));
 S.script.push(q=>({choices:[{message:{content:'Confirme la carte.'}}]}));
 await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=cv.height=8;S.ia.img=cv.toDataURL('image/jpeg');render()});
 await p.fill('.iatx','درنا amélioration ركبنا CO2');await p.click('.iasd');await p.waitForTimeout(1500);
 const v0=S.bodies[0],v1=S.bodies[1];
 assert(v0&&v0.p==='gem'&&!v0.body.tools&&v0.body.contents[0].parts.some(x=>x.inline_data),'photo first described by Gemini (small request, no tools)');
 assert(v1&&v1.p==='groq'&&v1.body.tools&&/description : Une armoire/.test(v1.body.messages.at(-1).content),'then Groq agent gets the order + photo description');
 await p.locator('.iagc').last().locator('.btn.pri').click();await p.waitForTimeout(300);
 assert(await p.evaluate(()=>db.am[0].st==='done'&&!!db.am[0].p2),'amélioration created with the photo');
 // 7) vision en panne : Groq continue quand même
 S.bodies=[];S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503}));S.script.push(q=>({__status:503})); // v241 : 1 autre modèle Gemini de plus + Groq vision (1 + 1 réessai)
 S.script.push(q=>({choices:[{message:{content:'Je n’ai pas pu voir la photo, mais je note l’amélioration.'}}]}));
 await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=cv.height=8;S.ia.img=cv.toDataURL('image/jpeg');render()});
 await p.fill('.iatx','زيد هادي');await p.click('.iasd');await p.waitForTimeout(14000);
 const gq=S.bodies.find(b=>b.p==='groq'&&!/scout/.test(b.body.model)); // l'agent (pas la vision Groq)
 assert(gq&&/pas été analysée/.test(gq.body.messages.at(-1).content)&&/pas pu voir/.test(await p.textContent('.iach')),'Gemini down → Groq still answers');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

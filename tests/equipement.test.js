// v237 : « آخر extincteur دخلت » = le dernier AJOUTÉ (pas la date de fabrication) ; Ossy peut le corriger (carte + Confirmer).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const B=[];let REF='';
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 let n=0;await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
  B.push(q);n++;const o=n===1?{choices:[{message:{content:'',tool_calls:[{id:'t1',type:'function',function:{name:'chercher',arguments:JSON.stringify({type:'equipements',texte:'CO2',limite:1})}}]}}]}
   :n===2?{choices:[{message:{content:'',tool_calls:[{id:'t2',type:'function',function:{name:'modifier_equipement',arguments:JSON.stringify({ref:REF,numero:'58',emplacement:'Quai 3'})}}]}}]}
   :{choices:[{message:{content:'شوف الكارط وأكدها 👇'}}]};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof iagEq==='function'&&db&&db.mat,null,{timeout:15000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();
  db.mat.unshift({c:'Extincteur',t:'CO2 5 kg',n:'12',d:'mars-2015',z:ZONES[0],e:'Ancien'});db.mat.unshift({c:'Extincteur',t:'CO2 5 kg',n:'57',d:'janv.-2010',z:ZONES[0],e:'Quai 2',u:'zzlast1'})});
 const r=await p.evaluate(()=>iagFind({type:'equipements',texte:'CO2',limite:1}));
 assert(r.resultats[0].numero==='57'&&r.resultats[0].rang_ajout===1&&/^EQ-/.test(r.resultats[0].ref),'last added comes first, not newest fabrication');
 REF=r.resultats[0].ref;
 assert(await p.evaluate(()=>iagEq('dernier')===db.mat[0]),'ref « dernier » = last added');
 // matForm : la date d'ajout est enregistrée
 await p.evaluate(()=>matForm());await p.waitForTimeout(300);
 await p.evaluate(()=>{const d=document.querySelector('#dlg'),L=[...d.querySelectorAll('*')].find(e=>e.children.length===0&&/^Numéro/.test(e.textContent.trim()));
  const all=[...d.querySelectorAll('input')],n=all.find(i=>L.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_FOLLOWING);n.value='99';n.dispatchEvent(new Event('input'))});
 await p.click('#dlg .row .btn.pri');await p.waitForTimeout(300);
 assert(await p.evaluate(()=>db.mat[0].n==='99'&&db.mat[0].ad===today()),'new equipment gets its added date');
 await p.evaluate(()=>{if(db.mat[0].n==='99')db.mat.shift();for(const d of document.querySelectorAll('dialog[open]'))d.close();localStorage.removeItem('oss-ia-h');S.ia={};view='ia';render()});await p.waitForTimeout(400);
 await p.fill('.iatx','عطيني اخر extincteur co2 5kg دخلت للقائمة، بدل الرقم ل 58 و emplacement Quai 3');await p.click('.iasd');await p.waitForTimeout(2000);
 assert(/modifier_equipement/.test(JSON.stringify(B[0].body.tools||'')),'tool modifier_equipement offered');
 assert(await p.locator('.iagc').count()===1&&/57 → 58/.test(await p.textContent('.iagc'))&&/Quai 2 → Quai 3/.test(await p.textContent('.iagc')),'card shows old → new');
 await p.click('.iagc .btn.pri');await p.waitForTimeout(400);
 assert(await p.evaluate(()=>db.mat[0].n==='58'&&db.mat[0].e==='Quai 3'),'equipment corrected after Confirmer');
 const vb=p.locator('.iagc button',{hasText:'Voir'});
 assert(await vb.count()===1,'« 👁 Voir » on the card');
 await vb.click();await p.waitForTimeout(500);
 assert(await p.evaluate(()=>view==='mat'&&!!document.querySelector('#dlg[open]')&&/Supprimer/.test(document.querySelector('#dlg').textContent)),'Voir opens the equipment form (edit / delete)');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

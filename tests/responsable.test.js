// v236 : « عطيني غاع les écarts لي انا هو responsable عليهن » → chercher avec responsable:"moi"
// ne renvoie que les écarts du profil ; le prompt dit qui est l'utilisateur.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const B=[];
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 let n=0;await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
  B.push(q);n++;const o=n===1?{choices:[{message:{content:'',tool_calls:[{id:'t',type:'function',function:{name:'chercher',arguments:JSON.stringify({type:'ecarts',statut:'ouvert',responsable:'moi'})}}]}}]}:{choices:[{message:{content:'Vous avez 2 écarts.'}}]};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof iagRespMatch==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();const me=PROF.name;
  db.ec.unshift({id:'ECA-991',date:today(),z:ZONES[0],desc:'Moi seul',st:'open',g:'2 · Importante',resp:me},
   {id:'ECA-992',date:today(),z:ZONES[0],desc:'Partagé',st:'open',g:'2 · Importante',resp:me.toLowerCase()+' · Karim Exemple'},
   {id:'ECA-993',date:today(),z:ZONES[0],desc:'Autre',st:'open',g:'2 · Importante',resp:'Clean Fire'},
   {id:'ECA-994',date:today(),z:ZONES[0],desc:'Clos',st:'done',g:'2 · Importante',resp:me})});
 const r=await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',responsable:'moi',limite:40}));
 const ids=r.resultats.map(x=>x.id);
 assert(ids.includes('ECA-991')&&ids.includes('ECA-992'),'my open écarts (alone and shared)');
 assert(!ids.includes('ECA-993')&&!ids.includes('ECA-994'),'others and closed excluded');
 assert(r.resultats.every(x=>/othmane/i.test(x.responsable||'')),'every result is mine');
 assert(await p.evaluate(()=>iagFind({type:'ecarts',responsable:'Clean Fire'}).resultats.every(x=>x.responsable==='Clean Fire')),'filter by another name');
 assert(await p.evaluate(()=>{const t=IAG_TOOLS.find(x=>x[0]==='chercher');return !!t[2].responsable}),'chercher tool has responsable');
 assert(await p.evaluate(()=>iagFind({type:'ecarts'}).total>=4),'no filter = unchanged');
 // v243 : variantes de nom + éléments sans responsable signalés
 await p.evaluate(()=>{const t=today(),Z=ZONES[0];db.ec.unshift(
  {id:'ECA-981',date:t,z:Z,desc:'a',st:'open',g:'2 · Importante',resp:'Othman'},
  {id:'ECA-982',date:t,z:Z,desc:'b',st:'open',g:'2 · Importante',resp:'RABAH Othmane'},
  {id:'ECA-983',date:t,z:Z,desc:'c',st:'open',g:'2 · Importante',resp:'O. Rabah'},
  {id:'ECA-984',date:t,z:Z,desc:'d',st:'open',g:'2 · Importante',resp:'Mr Othmane (HSE)'},
  {id:'ECA-985',date:t,z:Z,desc:'e',st:'open',g:'2 · Importante',resp:'Othmane Benali'},
  {id:'ECA-986',date:t,z:Z,desc:'f',st:'open',g:'2 · Importante',resp:''})});
 const v=await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',responsable:'moi',limite:40}));
 const vi=v.resultats.map(x=>x.id);
 assert(['ECA-981','ECA-982','ECA-983','ECA-984'].every(i=>vi.includes(i)),'name variants found (Othman, RABAH Othmane, O. Rabah, Mr Othmane): '+vi.join(','));
 assert(!vi.includes('ECA-985'),'another Othmane (different last name) excluded');
 assert(v.sans_responsable>=1&&/aucun responsable/.test(v.note_sans_responsable),'unassigned items counted: '+v.sans_responsable);
 assert(await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',responsable:'Othman'}).resultats.some(x=>x.id==='ECA-982')),'name typed by the user (Othman) also matches');
 await p.evaluate(()=>{localStorage.removeItem('oss-ia-h');S.ia={};view='ia';render()});await p.waitForTimeout(400);
 await p.fill('.iatx','عطيني غاع les écarts لي انا هو responsable عليهن');await p.click('.iasd');await p.waitForTimeout(1500);
 const sys=JSON.stringify(B[0].body.messages[0]);
 assert(/s’appelle Personne \d+/.test(sys)&&/responsable:\\"moi\\"/.test(sys),'prompt tells who the user is (anonymised) and the « moi » rule');
 const tm=B[1]&&B[1].body.messages.find(m=>m.role==='tool');
 assert(tm&&/ECA-991/.test(tm.content)&&!/ECA-993/.test(tm.content),'model only receives my écarts');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

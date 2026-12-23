// Clés sauvegardées dans le cloud : chiffrées avec un code, retrouvées sur un nouveau téléphone, synchro des changements (Supabase simulé).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const S={rows:{},obj:{},noBucket:false,reqs:[]};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
async function mock(route){const req=route.request(),u=new URL(req.url()),m=req.method();S.reqs.push(m+' '+u.pathname+' '+(req.postData()||'').length);
 if(u.pathname.startsWith('/storage/v1/object/')){
  const key=u.pathname.replace('/storage/v1/object/authenticated/','').replace('/storage/v1/object/','');
  if(S.noBucket)return route.fulfill({status:400,body:'{"statusCode":"404","error":"Bucket not found"}'});
  if(m==='POST'&&key==='list/photos'){const b=JSON.parse(req.postData()),pre='photos/'+b.prefix+'/';const L=Object.keys(S.obj).filter(k=>k.startsWith(pre)).sort().slice(b.offset,b.offset+b.limit).map(k=>({name:k.slice(pre.length),id:'id-'+k,created_at:new Date(S.obj[k].t).toISOString()}));return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(L)})}
  if(m==='DELETE'&&key!=='photos'){delete S.obj[key];return route.fulfill({status:200,body:'{}'})}
  if(m==='DELETE'&&key==='photos'){const b=JSON.parse(req.postData()),L=[];b.prefixes.forEach(k=>{if(S.obj['photos/'+k]){delete S.obj['photos/'+k];L.push({name:k})}});return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(L)})}
  if(m==='POST'){if(S.obj[key])return route.fulfill({status:400,body:'{"statusCode":"409","error":"Duplicate"}'});S.obj[key]={b:req.postDataBuffer(),ct:req.headers()['content-type'],t:Date.now()};return route.fulfill({status:200,body:'{}'})}
  const o=S.obj[key];if(!o)return route.fulfill({status:400,body:'{"statusCode":"404","error":"not_found"}'});return route.fulfill({status:200,body:o.b,headers:{'content-type':o.ct}})}
 if(u.pathname==='/auth/v1/token'){S.refresh=(S.refresh||0)+1;if(S.authStatus&&S.authStatus!==200)return route.fulfill({status:S.authStatus,body:'{}'});return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({access_token:TOK,refresh_token:'r2',expires_in:3600})})}
 const tb=u.pathname.split('/').pop(),q=u.searchParams,ws=tb==='state'?'main':(q.get('ws')||'').replace('eq.','');
 const mk=r=>{const o={};(q.get('select')||'').split(',').forEach(k=>o[k]=r[k]);return o};
 if(tb==='ws_state'&&S.noWsTable)return route.fulfill({status:404,body:'{"code":"PGRST205","message":"Could not find the table public.ws_state"}'});
 if(m==='GET'){const L=Object.values(S.rows).filter(r=>r.tb===tb&&(tb==='state'||!q.get('ws')||r.ws===ws));return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(L.map(mk))})}
 const body=req.postData()?JSON.parse(req.postData()):null;
 if(m==='POST'){const w=tb==='state'?'main':body.ws;const r=Object.assign({tb,ws:w},body);S.rows[tb+'/'+w]=r;return route.fulfill({status:201,contentType:'application/json',body:JSON.stringify([mk(r)])})}
 if(m==='PATCH'){const r=S.rows[tb+'/'+ws];if(!r||r.updated_at!==q.get('updated_at').replace('eq.',''))return route.fulfill({status:200,contentType:'application/json',body:'[]'});Object.assign(r,body);return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify([mk(r)])})}
 if(m==='DELETE'){delete S.rows[tb+'/'+ws];return route.fulfill({status:200,contentType:'application/json',body:'[]'})}
 route.fulfill({status:500})}
async function phone(br){const c=await br.newContext({serviceWorkers:'block'});await c.route('https://gxemyngyizlpebfhfeil.supabase.co/**',mock);
 await c.addInitScript(t=>{if(!localStorage.getItem('oss-sess'))localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}))},TOK);
 const p=await c.newPage();p.on('pageerror',e=>console.log('pageerror',e.message));await open(p);return p}
async function open(p){await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof db!=='undefined'&&db&&typeof syncNow==='function');await p.waitForTimeout(1500)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const CODE='mes-cles-2026';
// remplit le dialogue #cf (champ code) et clique le 1er bouton
const answer=(p,v)=>p.evaluate(async v=>{for(let k=0;k<50&&!document.getElementById('cf').open;k++)await new Promise(r=>setTimeout(r,100));const d=document.getElementById('cf');if(!d.open)return false;const i=d.querySelector('input');if(i){if(i.type!=='password')return 'notpw';i.value=v}d.querySelector('.row button').click();return true},v);
(async()=>{const br=await chromium.launch();
 const A=await phone(br);
 await A.evaluate(()=>{localStorage.setItem('oss-ia',JSON.stringify({p:'groq',groqk:'gsk_SECRET_A',gemk:'AIza_SECRET_A'}));localStorage.setItem('oss-gs',JSON.stringify({url:'https://script.google.com/x',tok:'tok-A'}));localStorage.setItem('oss-gcid','cid-A.apps.googleusercontent.com');localStorage.setItem('oss-th','dark')});
 assert(await A.evaluate(()=>Object.keys(kvBundle()).sort().join())==='oss-gcid,oss-gs,oss-ia','bundle holds only the keys (not other settings)');
 // la carte apparaît dans Paramètres → Cloud
 const card=await A.evaluate(async()=>{const w=cloudBox();document.body.appendChild(w);await new Promise(r=>setTimeout(r,600));const t=w.textContent;w.remove();return t});
 assert(/Sauvegarder mes clés/.test(card),'cloud settings show "Sauvegarder mes clés"');
 // 1re sauvegarde avec code
 await A.evaluate(()=>kvNewCode());assert(await answer(A,'123')===true,'code field is masked');await wait(200);
 assert(await A.evaluate(()=>/court/.test(document.getElementById('cf').textContent)),'short code refused');await A.evaluate(()=>document.getElementById('cf').close());
 await A.evaluate(()=>kvNewCode());await answer(A,CODE);await wait(200);await answer(A,CODE);await wait(2500);
 const row=S.rows['ws_state/__keys'];assert(row&&row.data&&row.data.ct&&row.meta===null,'encrypted row saved in ws_state __keys');
 assert(row&&!/SECRET|tok-A|cid-A/.test(JSON.stringify(row.data)),'no key in clear in the cloud');
 // 2) nouveau téléphone : aucune clé, après connexion on propose de récupérer
 const B=await phone(br);await wait(3500);
 assert(await B.evaluate(()=>document.getElementById('cf').open&&/Récupérer|code des clés/i.test(document.getElementById('cf').textContent)),'new phone is offered to restore keys');
 await answer(B,'mauvais-code');await wait(1200);
 assert(await B.evaluate(()=>/incorrect/i.test(document.getElementById('cf').textContent)),'wrong code refused');
 await B.evaluate(()=>document.getElementById('cf').close());await wait(200);
 assert(await B.evaluate(()=>!JSON.parse(localStorage.getItem('oss-ia')||'{}').groqk),'nothing written with wrong code');
 await B.evaluate(()=>{if(document.getElementById('cf').open)document.getElementById('cf').close();kvRestoreDlg()});await answer(B,CODE);await wait(1500);
 const gb=await B.evaluate(()=>({ia:JSON.parse(localStorage.getItem('oss-ia')||'{}'),gs:JSON.parse(localStorage.getItem('oss-gs')||'{}'),cid:localStorage.getItem('oss-gcid'),th:localStorage.getItem('oss-th')}));
 assert(gb.ia.groqk==='gsk_SECRET_A'&&gb.ia.gemk==='AIza_SECRET_A','Groq + Gemini keys restored');
 assert(gb.gs.tok==='tok-A'&&gb.cid==='cid-A.apps.googleusercontent.com','Google Sheets + Drive restored');
 assert(gb.th!=='dark','other settings not copied');
 // 3) changement sur A -> envoyé tout seul -> reçu par B
 await A.evaluate(async()=>{const c=iaCfg();c.groqk='gsk_NEW';iaSv(c);await kvSync()});
 await B.evaluate(()=>kvSync());
 assert(await B.evaluate(()=>JSON.parse(localStorage.getItem('oss-ia')).groqk)==='gsk_NEW','a changed key reaches the other phone');
 // 4) B a une clé en plus -> ajoutée sans écraser
 await B.evaluate(async()=>{localStorage.setItem('oss-gcid','cid-B');await kvSync()});await A.evaluate(()=>kvSync());
 assert(await A.evaluate(()=>localStorage.getItem('oss-gcid'))==='cid-B','change from second phone comes back');
 assert(await A.evaluate(()=>JSON.parse(localStorage.getItem('oss-ia')).groqk)==='gsk_NEW','and does not undo the first change');
 // 5) changement de code sur A -> B redemande
 await A.evaluate(()=>kvNewCode());await answer(A,'nouveau-code-9');await wait(200);await answer(A,'nouveau-code-9');await wait(2500);
 await B.evaluate(()=>kvSync());assert(await B.evaluate(async()=>!(await kvGet())),'other phone forgets old code after code change');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});

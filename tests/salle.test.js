// Salle privée : brouillon du journal, verrouillage pendant le sélecteur de fichiers, chiffrement obligatoire, essais ratés mémorisés, synchro chiffrée (Supabase simulé).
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

const CODE='code-123456';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const push=p=>p.evaluate(async()=>{clearTimeout(PV.pt);await pvPush();return pvSyGet()});
const unlock=(p,c)=>p.evaluate(async c=>{const d=document.getElementById('dlg');if(d.open)d.close();searchDlg();const i=d.querySelector('input');i.value=c;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));for(let k=0;k<40&&!document.getElementById('pv');k++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,1000));const ok=!!document.getElementById('pv');if(d.open)d.close();return ok},c);
(async()=>{const br=await chromium.launch();
 const A=await phone(br);
 // 1) création : toujours chiffrée, plus de case « non chiffré »
 await A.evaluate(()=>pvOpen());await wait(600);
 assert(!(await A.$('#pv .pvck')),'setup has no unencrypted option');
 assert(await A.evaluate(()=>document.getElementById('pv').classList.contains('pvplain')&&!!document.querySelector('#pv img.pvlg')),'setup screen uses the normal app look');
 await A.evaluate(async c=>{await pvCreate(c,true);pvMain(document.getElementById('pv'))},CODE);
 let r=await A.evaluate(()=>pvGet());assert(r.enc===1&&!r.js,'room stored encrypted');
 // 2) journal : le texte tapé est gardé sans toucher « Enregistrer »
 await A.evaluate(()=>{PV.tab='j';PV.rr()});await A.fill('#pv textarea','Pensée secrète du jour');await wait(700);
 await A.evaluate(()=>pvLockNow());await wait(500);
 assert(await unlock(A,CODE),'reopen with code');
 let jr=await A.evaluate(()=>PV.d.jr);assert(jr.length===1&&jr[0].t==='Pensée secrète du jour','journal draft kept after lock');
 // idle timer is reset by typing
 assert(await A.evaluate(()=>{const t=PV.idle;document.getElementById('pv').dispatchEvent(new KeyboardEvent('keydown'));return PV.idle!==t}),'typing resets the idle lock');
 // 3) masquer la page : verrouille, sauf pendant un sélecteur/partage
 const hide=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))},h);
 await A.evaluate(()=>pvAway());await hide(A,true);await wait(200);assert(await A.$('#pv'),'room stays open while file picker is shown');
 await hide(A,false);await wait(200);assert(await A.$('#pv'),'room still open after coming back');
 await hide(A,true);await wait(300);assert(!(await A.$('#pv')),'room locks when page is hidden normally');
 await hide(A,false);
 // 4) synchro chiffrée
 assert(await unlock(A,CODE),'reopen');
 await A.evaluate(()=>{PV.d.tx=PV.d.tx||[];PV.d.tx.push({id:'t1',t:'out',a:42,c:'🛒 Alimentation',n:'MotTresSecret',d:today()});pvSv()});await wait(400);
 let sy=await push(A);const row=S.rows['ws_state/__pv'];
 assert(row&&row.meta===null&&row.data.ct,'encrypted row in ws_state __pv');
 assert(!JSON.stringify(row.data).includes('MotTresSecret')&&!JSON.stringify(row.data).includes('Pensée'),'cloud has no readable content');
 assert(sy.pv===sy.lv&&sy.up===row.updated_at,'sync state up to date');
 // document du coffre
 await A.evaluate(async()=>{const k=await pvDocKey(),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode('PDFDATA'));await pvPut({iv,ct,type:'application/pdf'},'doc:d1');PV.d.docs=[{id:'d1',n:'Carte',type:'application/pdf',size:7,d:today()}];await pvSave()});
 await push(A);assert(S.obj['photos/u1/pv/d1'],'coffre document uploaded under pv/');
 // wsPull ignore la ligne de la salle
 const wsn=await A.evaluate(async()=>{await wsPull();return WSR.list.length});
 // 5) nouveau téléphone : l'appui long ne montre rien (une salle existe dans le cloud), le code dans la recherche ouvre la copie du cloud
 const B=await phone(br);
 await B.evaluate(()=>pvOpen());await wait(1200);
 assert(!(await B.$('#pv')),'long press shows nothing when a room exists in the cloud');
 assert(!(await unlock(B,'mauvais-code')),'wrong code refused on new phone');
 assert(await unlock(B,CODE),'right code opens cloud copy on new phone');
 const bd=await B.evaluate(()=>JSON.stringify(PV.d));assert(bd.includes('MotTresSecret')&&bd.includes('Pensée secrète'),'new phone has the data');
 const doc=await B.evaluate(async()=>{const x=await pvDocDown(PV.d.docs[0]);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},await pvDocKey(),x.ct);return new TextDecoder().decode(pt)});
 assert(doc==='PDFDATA','document downloaded and readable on new phone');
 assert(await B.evaluate(()=>WSR.list.every(w=>w.id!=='__pv')),'room row never shows as a workspace');
 // 6) modifications des deux côtés -> fusion
 await B.evaluate(()=>{PV.d.tx.push({id:'tB',t:'in',a:10,c:'🎁 Prime',n:'B',d:today()});pvSv()});await wait(400);await push(B);
 await A.evaluate(()=>{PV.d.tx.push({id:'tA',t:'in',a:5,c:'🎁 Prime',n:'A',d:today()});pvSv()});await wait(400);await push(A);await wait(300);await push(A);
 await B.evaluate(()=>pvPull(null));await wait(300);
 const ids=p=>p.evaluate(()=>PV.d.tx.map(x=>x.id).sort().join(','));
 assert(await ids(A)==='t1,tA,tB'&&await ids(B)==='t1,tA,tB','both phones merged: '+await ids(A)+' / '+await ids(B));
 // 7) code changé sur A -> B s'ouvre avec le nouveau code
 await A.evaluate(async()=>{PV.salt=crypto.getRandomValues(new Uint8Array(16));PV.key=await pvKeyOf('nouveau-777',PV.salt);await pvSave()});await push(A);
 await B.evaluate(()=>pvLockNow());await wait(300);
 assert(await unlock(B,'nouveau-777'),'B opens with the new code from the cloud');
 // 8) entrée discrète : appui long et 7 touches n'ouvrent rien, mauvais code = recherche normale
 await B.evaluate(()=>pvLockNow());await wait(300);
 await B.evaluate(()=>pvOpen());await wait(800);assert(!(await B.$('#pv')),'long press does nothing once a room exists');
 assert(await B.evaluate(()=>{const x=pvTap(document.createElement('small'));for(let k=0;k<8;k++)x.click();return !document.getElementById('pv')}),'7 taps open nothing');
 assert(!(await unlock(B,'mauvais-code-1')),'wrong code in search does not open the room');
 assert(await B.evaluate(()=>{const d=document.getElementById('dlg');searchDlg();const i=d.querySelector('input');i.value='Extincteur';i.dispatchEvent(new Event('input'));const ok=d.open;d.close();return ok}),'search still works normally');
 assert(await B.evaluate(async()=>{const d=document.getElementById('dlg');searchDlg();const i=d.querySelector('input');for(const ch of 'nouveau-777'){i.value+=ch;i.dispatchEvent(new Event('input'))}for(let k=0;k<50&&!document.getElementById('pv');k++)await new Promise(r=>setTimeout(r,100));return !!document.getElementById('pv')&&!d.open}),'code opens the room without Enter (pause after typing)');
 await B.evaluate(()=>pvLockNow());await wait(1000);
 // 9) une fenêtre de l'application attend la fermeture de la salle
 assert(await unlock(B,'nouveau-777'),'open again');
 await B.evaluate(()=>{const d=document.getElementById('dlg');d.innerHTML='<p>Résumé du jour</p>';d.showModal()});await wait(200);
 assert(!(await B.evaluate(()=>document.getElementById('dlg').open)),'app dialog not shown over the room');
 await B.evaluate(()=>pvLockNow());await wait(1000);
 assert(await B.evaluate(()=>document.getElementById('dlg').open),'app dialog shown after the room closes');
 await B.evaluate(()=>document.getElementById('dlg').close());
 // 10) ancienne salle non chiffrée -> chiffrée à l'ouverture
 const C=await (async()=>{const c=await br.newContext({serviceWorkers:'block'});const p=await c.newPage();await open(p);return p})();
 await C.evaluate(async()=>{await pvCreate('simple-123',false);pvLockNow()});await wait(400);
 assert((await C.evaluate(()=>pvGet())).enc===0,'legacy plain room');
 assert(await unlock(C,'simple-123'),'legacy room opens');await wait(300);
 const rc=await C.evaluate(()=>pvGet());assert(rc.enc===1&&!rc.js&&!rc.hash,'legacy room converted to encrypted');
 await C.evaluate(()=>pvLockNow());await wait(300);assert(await unlock(C,'simple-123'),'same code still works after conversion');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});

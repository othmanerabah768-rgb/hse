// Test de la synchro cloud (Supabase simulé). Lancer : python3 -m http.server 8765 (à la racine du dépôt) puis node tests/sync.test.js (Playwright requis).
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
const sync=p=>p.evaluate(async()=>{await syncNow();while(SY.run)await new Promise(r=>setTimeout(r,50));return {st:SY.st,msg:SY.msg}});
const mkPh=(p,col)=>p.evaluate(c=>{const v=document.createElement('canvas');v.width=60;v.height=40;const x=v.getContext('2d');x.fillStyle=c;x.fillRect(0,0,60,40);x.fillStyle='#fff';x.fillText(c,5,20);return v.toDataURL('image/jpeg',.9)},col);
(async()=>{const br=await chromium.launch();
 const T=await br.newPage();await T.goto('http://localhost:8765/manifest.webmanifest');
 const p1=await mkPh(T,'red'),p2=await mkPh(T,'blue'),p3=await mkPh(T,'green');
 // 1) legacy cloud row with photos inline (made by the old app)
 S.rows['state/main']={tb:'state',ws:'main',data:{mat:[],ec:[],am:[],s:{ec:0,am:0},zz:{old:[p3]}},updated_at:new Date(Date.now()-5000).toISOString()};
 const A=await phone(br);
 await A.evaluate(([a,b])=>{db.zz=Object.assign(db.zz||{},{ph:[a,{u:'k1',img:b}]});save()},[p1,p2]);
 let r=await sync(A);assert(r.st==='ok','A sync ok '+JSON.stringify(r));
 let cd=JSON.stringify(S.rows['state/main'].data);
 assert(!cd.includes('data:image'),'cloud row has no inline photos');
 assert((cd.match(/sbimg:[0-9a-f]{32}/g)||[]).length===3,'cloud row has 3 refs');
 assert(Object.keys(S.obj).length===3&&Object.keys(S.obj).every(k=>k.startsWith('photos/u1/')),'3 objects in storage under user folder');
 const la=await A.evaluate(()=>JSON.stringify(db.zz));assert(la.includes(p1)&&la.includes(p2)&&la.includes(p3)&&!la.includes('sbimg:'),'phone A keeps full photos incl. legacy one');
 // 2) second phone gets photos back
 const B=await phone(br);r=await sync(B);assert(r.st==='ok','B sync ok');
 const lb=await B.evaluate(()=>JSON.stringify(db.zz));assert(lb===la,'phone B has identical photos');
 // 3) no re-upload of known photos
 const nUp=S.reqs.filter(x=>x.startsWith('POST /storage')).length;
 await A.evaluate(()=>{db.zz.note='hi';save()});r=await sync(A);
 assert(S.reqs.filter(x=>x.startsWith('POST /storage')).length===nUp,'edit without new photo uploads nothing');
 const lastPatch=S.reqs.filter(x=>x.startsWith('PATCH')).pop();assert(+lastPatch.split(' ').pop()<3000,'sync payload small: '+lastPatch);
 // 4) concurrent edits both phones with a new photo each -> merged
 const p4=await mkPh(B,'purple'),p5=await mkPh(A,'orange');
 await B.evaluate(a=>{db.zz.ph.push(a);save()},p4);await A.evaluate(a=>{db.zz.ph.push(a);save()},p5);
 await sync(B);await sync(A);await sync(B);
 const fa=await A.evaluate(()=>JSON.stringify(db.zz)),fb=await B.evaluate(()=>JSON.stringify(db.zz));
 assert(fa===fb&&fa.includes(p4)&&fa.includes(p5),'both new photos merged on both phones');
 // 5) cloudCheck counts
 const ck=await A.evaluate(async()=>{const o={};await cloudCheck(o);return o.textContent});assert(ck.includes('exactement'),'cloud check matches: '+ck.split('\n')[0]);
 // 6) storage not ready -> photos stay inline, sync still ok
 S.noBucket=true;const p6=await mkPh(A,'black');await A.evaluate(a=>{db.zz.ph.push(a);save()},p6);r=await sync(A);
 assert(r.st==='ok'&&r.msg.includes('Photos pas encore'),'no bucket: sync ok with warning');
 assert(JSON.stringify(S.rows['state/main'].data).includes(p6),'no bucket: new photo kept inline in cloud');
 S.noBucket=false;
 // 7) workspaces
 await A.evaluate(()=>{const r=JSON.parse(localStorage.getItem('oss-ws')||'{"cur":"main","list":[]}');if(!r.list.find(w=>w.id==='main'))r.list.unshift({id:'main',name:'Imacab',main:1,col:'#17715A'});r.list.push({id:'wx1',name:'Alpha',col:'#2383E3',logo:'',anim:['K','Animateur SST'],resp:['',''],zones:['Z1'],ria:[]});r.cur='wx1';localStorage.setItem('oss-ws',JSON.stringify(r))});
 await open(A);assert(await A.evaluate(()=>WSID)==='wx1','A switched to workspace');
 await A.evaluate(a=>{db.zz={ph:[a],t:'alpha'};save()},p1);r=await sync(A);assert(r.st==='ok','workspace sync ok '+r.msg);
 const wr=S.rows['ws_state/wx1'];assert(wr&&wr.meta.name==='Alpha'&&JSON.stringify(wr.data).includes('sbimg:')&&wr.data.zz.t==='alpha','ws_state row created with refs');
 assert(S.rows['state/main'].data.zz.t===undefined,'main row untouched by workspace');
 r=await sync(B);const wl=await B.evaluate(()=>JSON.parse(localStorage.getItem('oss-ws')).list.map(w=>w.id));assert(wl.includes('wx1'),'B received workspace in list');
 await B.evaluate(()=>{const r=JSON.parse(localStorage.getItem('oss-ws'));r.cur='wx1';localStorage.setItem('oss-ws',JSON.stringify(r))});await open(B);r=await sync(B);
 const bz=await B.evaluate(()=>db.zz);assert(bz&&bz.t==='alpha'&&bz.ph[0]===p1,'B workspace data + photo synced');
 // 8) delete workspace on A (from main) -> row removed, not re-added
 await A.evaluate(()=>{const r=JSON.parse(localStorage.getItem('oss-ws'));r.cur='main';localStorage.setItem('oss-ws',JSON.stringify(r))});await open(A);
 await A.evaluate(()=>{wsDelCloud('wx1');WSR.list=WSR.list.filter(w=>w.id!=='wx1');wsSave()});await A.waitForTimeout(300);r=await sync(A);
 assert(!S.rows['ws_state/wx1']&&!(await A.evaluate(()=>WSR.list.some(w=>w.id==='wx1'))),'deleted workspace stays deleted');
 // 9) missing ws_state table: main still syncs
 S.noWsTable=true;await A.evaluate(()=>{db.zz.n2=1;save()});r=await sync(A);assert(r.st==='ok','main sync ok without ws_state table');
 // 10) storage cleanup: only old photos that nothing uses are removed
 const H32='f'.repeat(32),old=Date.now()-40*864e5;S.obj['photos/u1/'+H32]={b:Buffer.from('x'),ct:'image/jpeg',t:old};
 Object.keys(S.obj).forEach(k=>{S.obj[k].t=old});S.obj['photos/u1/'+'e'.repeat(32)]={b:Buffer.from('x'),ct:'image/jpeg',t:Date.now()};const before=Object.keys(S.obj).length;
 const nDel=await A.evaluate(()=>phClean(true));
 assert(nDel===1&&!S.obj['photos/u1/'+H32]&&Object.keys(S.obj).length===before-1,'cleanup removes only the old unused photo ('+nDel+')');
 // 11) a photo that comes back (restore) is sent again even if this phone thinks it was already sent
 const h2=await A.evaluate(a=>phHash(a),p2);
 await A.evaluate(()=>{db.zz.ph=db.zz.ph.filter(x=>typeof x==='string');save()});r=await sync(A);
 delete S.obj['photos/u1/'+h2];
 await A.evaluate(([a])=>{db.zz.ph.push({u:'k1',img:a});save()},[p2]);r=await sync(A);
 assert(r.st==='ok'&&!!S.obj['photos/u1/'+h2],'restored photo uploaded again');
 // 12) temporary auth server error does not log out; a real refusal does
 await A.evaluate(()=>{const s=JSON.parse(localStorage.getItem('oss-sess'));s.exp=0;localStorage.setItem('oss-sess',JSON.stringify(s))});
 S.authStatus=503;await A.evaluate(()=>{db.zz.n3=1;save()});r=await sync(A);
 assert(r.st==='net'&&await A.evaluate(()=>!!sess()),'503 on token refresh keeps the session ('+r.st+')');
 S.authStatus=0;r=await sync(A);assert(r.st==='ok'&&S.rows['state/main'].data.zz.n3===1,'sync resumes after server is back');
 await A.evaluate(()=>{const s=JSON.parse(localStorage.getItem('oss-sess'));s.exp=0;localStorage.setItem('oss-sess',JSON.stringify(s))});
 S.authStatus=400;r=await sync(A);assert(r.st==='auth'&&await A.evaluate(()=>!sess()),'invalid session (400) asks to log in again');
 S.authStatus=0;
 // 13) a failed save is retried automatically
 const sv=await A.evaluate(async()=>{_idb=Promise.reject(new Error('test'));db.zz.n4=4;await save();const shown=!$('#mem').hidden;await new Promise(r=>setTimeout(r,3000));
  const d=await idb(),v=await new Promise(ok=>{const q=d.transaction('k').objectStore('k').get('state');q.onsuccess=()=>ok(q.result)});return {shown,hidden:$('#mem').hidden,mem,saved:v.zz.n4}});
 assert(sv.shown&&sv.hidden&&!sv.mem&&sv.saved===4,'failed save warns, retries and saves '+JSON.stringify(sv));
 // 14) daily copies keep each photo once
 const sp=await A.evaluate(async()=>{await snapPut('auto-t1',db,'auto');await snapPut('auto-t2',db,'auto');const L=await snapAll(),x=L.find(y=>y.k==='auto-t2');
  const d=await snapIdb(),np=await new Promise(ok=>{const q=d.transaction('p').objectStore('p').count();q.onsuccess=()=>ok(q.result)});const back=await snapData(x);
  return {inline:x.js.includes('data:image'),np,photos:phList(db,isPh).size,same:JSON.stringify(back)===JSON.stringify(db)}});
 assert(!sp.inline&&sp.np===sp.photos&&sp.same,'snapshots store photos once and restore them '+JSON.stringify(sp));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

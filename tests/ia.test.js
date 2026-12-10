// Test de l'assistant IA via la fonction Supabase « ia » (simulée). Lancer : python3 -m http.server 8765 (racine du dépôt) puis node tests/ia.test.js
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const S={calls:[],direct:0,nokeyGem:true,auth:true};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route('https://gxemyngyizlpebfhfeil.supabase.co/**',route=>{const r=route.request(),u=new URL(r.url());
  if(u.pathname!=='/functions/v1/ia')return route.fulfill({status:200,contentType:'application/json',body:'[]'});
  if(!S.auth||r.headers()['authorization']!=='Bearer '+TOK)return route.fulfill({status:401,contentType:'application/json',body:'{"oss":"auth"}'});
  const q=JSON.parse(r.postData());S.calls.push(q.p+' '+q.path);
  if(q.p==='gem'&&S.nokeyGem)return route.fulfill({status:503,contentType:'application/json',body:'{"oss":"nokey"}'});
  if(q.path==='/models')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'llama-3.3-70b-versatile'}]})});
  if(q.path==='/chat/completions')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'Réponse serveur '+q.body.model}}]})});
  route.fulfill({status:400,contentType:'application/json',body:'{"oss":"path"}'})});
 await c.route(/api\.groq\.com|generativelanguage/,route=>{S.direct++;route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'llama-3.3-70b-versatile'}],choices:[{message:{content:'direct'}}]})})});
 await c.addInitScript(t=>{if(!localStorage.getItem('oss-sess'))localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));if(!localStorage.getItem('oss-ia'))localStorage.setItem('oss-ia',JSON.stringify({p:'groq',groqk:'gsk_PHONEKEY',conf:0}))},TOK);
 const p=await c.newPage();p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof viewIa==='function'&&typeof iaRun==='function');await p.waitForTimeout(800);
 // ancienne clé du téléphone : marche toujours en direct
 let out=await p.evaluate(()=>new Promise(ok=>{iaRun('s','bonjour',{skip:1},ok);setTimeout(()=>ok('timeout'),5000)}));
 assert(out==='direct'&&S.direct>0,'phone key still works directly (old mode)');
 // écran ⚙️ : activer le serveur
 await p.evaluate(()=>{S.ia={msgs:[],cfg:1};view='ia';render()});await p.waitForTimeout(300);
 await p.getByRole('button',{name:'Activer et tester'}).click();
 await p.waitForTimeout(800);
 const dlg=await p.evaluate(()=>document.body.innerText);assert(/Supprimer les clés enregistrées sur ce téléphone/.test(dlg),'offers to delete phone keys');
 await p.getByRole('button',{name:'Supprimer',exact:true}).last().click();await p.waitForTimeout(300);
 const cfg=await p.evaluate(()=>JSON.parse(localStorage.getItem('oss-ia')));
 assert(cfg.srv===1&&cfg.groqs===1&&!cfg.gems&&!cfg.groqk,'server on, groq ok, gemini missing, phone key deleted: '+JSON.stringify(cfg));
 const txt=await p.evaluate(()=>document.body.innerText);assert(txt.includes('clé sur le serveur')&&!txt.includes('Collez votre clé'),'settings show server key, no paste box');
 S.direct=0;S.calls=[];
 out=await p.evaluate(()=>new Promise(ok=>{iaRun('s','bonjour',{skip:1},ok);setTimeout(()=>ok('timeout'),5000)}));
 assert(out==='Réponse serveur llama-3.3-70b-versatile'&&S.direct===0,'chat goes through the server only: '+out);
 assert(!(await p.evaluate(()=>localStorage.getItem('oss-ia'))).includes('gsk_'),'no key left in localStorage');
 // fonction Gemini sans clé : message clair
 const msg=await p.evaluate(()=>iaErr({status:'oss',oss:'nokey'}));assert(msg.includes('secret'),'nokey message');
 // session expirée
 S.auth=false;
 await p.evaluate(()=>new Promise(ok=>{iaRun('s','x',{skip:1},ok);setTimeout(ok,1500)}));
 const inf=await p.evaluate(()=>document.body.innerText);assert(inf.includes('reconnectez-vous'),'auth error message');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

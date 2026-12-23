// IA plus solide (v232) : Gemini/Groq 503 ou 429 → réessai puis autre modèle ; message clair si tout échoue.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const S={calls:[],down:new Set(['gemini-3.8-flash'])};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());S.calls.push(q.path+'|'+(q.body&&q.body.model||''));
  if(q.p==='gem'){const m=(q.path.match(/models\/([^:]+):/)||[])[1];if(S.down.has(m)||S.down.has('*'))return r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:{code:503,message:'The model is overloaded.'}})});
   return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:'Photo analysée par '+m}]}}]})})}
  if(q.body&&q.body.model==='modele-retire')return r.fulfill({status:404,contentType:'application/json',body:JSON.stringify({error:{message:'The model does not exist',code:'model_not_found'}})});
  if(q.body&&q.body.model==='openai/gpt-oss-120b')return r.fulfill({status:429,contentType:'application/json',body:JSON.stringify({error:{message:'rate limit'}})});
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'Réponse de '+q.body.model}}]})})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'llama-3.3-70b-versatile',gemm:'gemini-flash-latest',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof iaAlts==='function'&&db&&db.ec);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();localStorage.removeItem('oss-ia-h');S.ia={};view='ia';render()});await p.waitForTimeout(200);
 // photo → Gemini 503 → autre modèle (sans Groq : Gemini fait tout)
 await p.evaluate(()=>{const c=iaCfg();c.groqs=0;iaSv(c)});
 await p.evaluate(()=>{S.ia.img='data:image/jpeg;base64,'+btoa('x'.repeat(30))});
 await p.fill('.iatx','درنا واحد amélioration فـ armoire');await p.click('.iasd');await p.waitForTimeout(4500);
 const t=await p.textContent('.iach');
 assert(/Photo analysée par gemini-3\.6-flash/.test(t),'photo answered by another Gemini model after 503: '+t.slice(-80));
 assert(S.calls.filter(x=>/gemini-3\.8-flash/.test(x)).length===2,'retried the busy model once');
 // Groq 429 sur le modèle agent → autre modèle
 await p.evaluate(()=>{const c=iaCfg();c.groqs=1;iaSv(c)});
 S.calls=[];await p.fill('.iatx','شحال من écart؟');await p.click('.iasd');await p.waitForTimeout(1500);
 assert(/Réponse de openai\/gpt-oss-20b/.test(await p.textContent('.iach')),'Groq 429 → other model');
 // modèle retiré par Groq (404) → modèle suivant, sans erreur
 assert(await p.evaluate(async()=>{const r=await iaUp('groq','/chat/completions',{method:'POST',body:JSON.stringify({model:'modele-retire',messages:[]})},'@srv');return r.ok}),'retired model → next model');
 assert(await p.evaluate(()=>{const c=iaCfg();return c.groqm==='openai/gpt-oss-120b'&&c.gemm==='gemini-3.8-flash'}),'saved retired models replaced');
 // tout est surchargé → message clair
 await p.evaluate(()=>{const c=iaCfg();c.groqs=0;iaSv(c)});S.down.add('*');await p.evaluate(()=>{S.ia.img='data:image/jpeg;base64,'+btoa('y'.repeat(30))});
 await p.fill('.iatx','photo');await p.click('.iasd');await p.waitForTimeout(5000);
 assert(/surchargé/.test(await p.textContent('.iach')),'clear message when everything is busy');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

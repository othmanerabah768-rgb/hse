// v241 : quota Groq du jour épuisé → modèle mémorisé et sauté, autres modèles, puis Gemini ; attente courte
// si limite à la minute ; « اليوم » = aujourd'hui (pas de question sur la date).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const S={calls:[],dayOut:new Set(),minOnce:new Set(),gem429:false};
const day=m=>({status:429,contentType:'application/json',body:JSON.stringify({error:{message:'Rate limit reached for model `'+m+'` on tokens per day (TPD): Limit 200000, Used 199000, Requested 9000. Please try again in 1h12m3.5s.',code:'rate_limit_exceeded'}})});
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
  const m=q.p==='gem'?(q.path.match(/models\/([^:]+):/)||[])[1]:q.body.model;S.calls.push(q.p+':'+m);if(q.p==='groq')S.lastBody=q.body;
  if(q.p==='groq'&&m==='meta-llama/llama-4-scout-17b-16e-instruct'&&/image_url/.test(JSON.stringify(q.body.messages)))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'Bon de travaux N° 4521 — Euromel — soudure charpente'}}]})});
  if(q.p==='gem'){if(S.gem429)return r.fulfill(day(m));return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:'Gemini répond'}]}}]})})}
  if(S.dayOut.has(m)||S.dayOut.has('*'))return r.fulfill(day(m));
  if(S.minOnce.has(m)){S.minOnce.delete(m);return r.fulfill({status:429,contentType:'application/json',body:JSON.stringify({error:{message:'Rate limit reached on tokens per minute (TPM): Limit 8000. Please try again in 1.2s.'}})})}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'Réponse de '+m}}]})})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',gemm:'gemini-2.5-flash',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof iaEx==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1200);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();localStorage.removeItem('oss-ia-h');localStorage.removeItem('oss-ia-ex');S.ia={};view='ia';render()});await p.waitForTimeout(300);
 const ask=async t=>{S.calls=[];await p.fill('.iatx',t);await p.click('.iasd');await p.waitForTimeout(3500);return (await p.locator('.iamsg.a').last().textContent())||''};
 // 1) limite à la minute → attente puis même modèle
 S.minOnce.add('openai/gpt-oss-120b');
 let t=await ask('Slm');
 assert(/Réponse de openai\/gpt-oss-120b/.test(t)&&S.calls.filter(x=>x==='groq:openai/gpt-oss-120b').length===2,'per-minute limit: waits and retries the same model');
 // 2) quota du jour épuisé → autre modèle + mémorisé
 S.dayOut.add('openai/gpt-oss-120b');
 t=await ask('شحال من écart؟');
 assert(/Réponse de llama-3\.3-70b-versatile/.test(t),'daily quota: another Groq model answers ('+t.slice(0,60)+')');
 assert(await p.evaluate(()=>!!iaEx()['openai/gpt-oss-120b']),'exhausted model remembered');
 t=await ask('و améliorations؟');
 assert(!S.calls.includes('groq:openai/gpt-oss-120b')&&/llama/.test(t),'next question skips the exhausted model directly: '+S.calls.join(','));
 // 3) tout Groq épuisé → Gemini
 S.dayOut.add('*');
 t=await ask('عطيني الـ P1');
 assert(/Gemini répond/.test(t),'all Groq exhausted → Gemini answers ('+t.slice(0,60)+')');
 // 4) tout épuisé → message clair
 S.gem429=true;await p.evaluate(()=>localStorage.removeItem('oss-ia-ex'));
 t=await ask('test');
 assert(/Groq ET Gemini/.test(t),'both exhausted → clear message: '+t.slice(0,90));
 // 6) photo : Gemini épuisé → Groq vision lit le bon ; la lecture reste pour le message suivant
 S.dayOut.clear();S.gem429=true;await p.evaluate(()=>{localStorage.removeItem('oss-ia-ex');localStorage.removeItem('oss-ia-vis')});
 S.vision=1;await p.evaluate(()=>{S.ia.img='data:image/jpeg;base64,'+btoa('z'.repeat(40))});
 t=await ask('صاوب ليا permis de feu، هاهو lbon de travaux');
 assert(S.calls.includes('groq:meta-llama/llama-4-scout-17b-16e-instruct'),'Gemini out → Groq vision reads the photo');
 S.calls=[];S.lastBody=null;t=await ask('magasin C، اليوم');
 assert(S.lastBody&&/N° 4521/.test(JSON.stringify(S.lastBody.messages)),'next message still carries what was read on the photo');
 // 5) date par défaut
 assert(await p.evaluate(()=>/ne demande JAMAIS la date/.test(iagSys())&&iagSys().includes(today())),'prompt: no date = today, never ask');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

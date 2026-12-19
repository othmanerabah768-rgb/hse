// v235 : discussion Ossy plein écran (en-tête compact ← + ⋯, liste qui défile, saisie en bas),
// pas de débordement horizontal à 360 px, écho « Carte affichée » retiré,
// pression RIA : dernières mesures modifiables (✏️) + bandeau « Corriger » après enregistrement.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});
 let n=0;await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
  n++;const o=n===1?{choices:[{message:{content:'',tool_calls:[{id:'t',type:'function',function:{name:'creer_tache',arguments:JSON.stringify({texte:'Formation gardiennage',date:'2026-12-21'})}}]}}]}:{choices:[{message:{content:'Carte affichée : en attente de confirmation par l’utilisateur.'}}]};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof iaGo==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1500);
 const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
 await close();
 const ovf=[];for(const v of ['dh','mh','sst','ec','pr','pl','dsh','am','inc']){await p.evaluate(v=>{view=v;render()},v);await p.waitForTimeout(450);
  if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1))ovf.push(v)}
 assert(!ovf.length,'no horizontal overflow at 360 px '+ovf.join(','));
 assert(await p.evaluate(()=>{const c=document.querySelector('#cs');return !c||c.getBoundingClientRect().height<24}),'top bar status on one line');
 await p.evaluate(()=>{localStorage.removeItem('oss-ia-h');S.ia={};view='ec';render();iaGo()});await p.waitForTimeout(500);
 assert(await p.evaluate(()=>document.documentElement.classList.contains('iafull')&&!!document.querySelector('.iaw.iachat')),'chat in full-screen mode');
 assert(await p.evaluate(()=>{const h=document.querySelector('.iahd').getBoundingClientRect();return h.right<=360&&h.height<80}),'compact header fits the screen');
 assert(await p.evaluate(()=>{const b=document.querySelector('.iahd .iabk');return b&&b.getAttribute('aria-label')==='Retour'&&b.getBoundingClientRect().width>=30}),'back button fully visible');
 assert(await p.evaluate(()=>{const b=document.querySelector('.iabar').getBoundingClientRect(),n=document.querySelector('nav');return !n||b.bottom<=n.getBoundingClientRect().top+1}),'input bar above the nav');
 await p.click('.iamn');await p.waitForTimeout(200);
 assert(await p.isVisible('.iapop'),'⋯ opens the menu');
 await p.click('.iamn');
 await p.fill('.iatx','Zid tâche formation gardiennage');await p.click('.iasd');await p.waitForTimeout(1500);
 const t=await p.textContent('.iach');
 assert(!/Carte affich/.test(t),'echo « Carte affichée » removed');
 assert(await p.locator('.iagc').count()>0,'action card shown');
 await p.evaluate(()=>{view='dh';render()});await p.waitForTimeout(300);
 assert(await p.evaluate(()=>!document.documentElement.classList.contains('iafull')),'full-screen mode removed when leaving');
 // pression
 await p.evaluate(()=>{db.pr=(db.pr||[]).filter(x=>x.s!==0);const t=today();db.pr.push({s:0,d:t,p:'matin',v:3.2},{s:0,d:t,p:'après-midi',v:2.1});view='pr';render()});await p.waitForTimeout(400);
 assert(await p.locator('.prl').first().locator('.prr').count()===2,'last measures listed with ✏️');
 await p.locator('.prl').first().locator('.prr').first().click();await p.waitForTimeout(300);
 const inp=p.locator('#dlg input[type=number],#dlg input[inputmode=decimal]').first();await inp.fill('2.8');
 await p.click('#dlg .row .btn.pri');await p.waitForTimeout(400);
 assert(await p.evaluate(()=>db.pr.some(x=>x.s===0&&x.v===2.8)&&!db.pr.some(x=>x.s===0&&x.v===2.1)),'measure corrected');
 await close();await p.evaluate(()=>{view='pr';render()});await p.waitForTimeout(300);
 await p.locator('.prl').first().locator('.prr').first().click();await p.waitForTimeout(300);
 await p.locator('#dlg button',{hasText:'Supprimer'}).click();await p.waitForTimeout(300);
 await p.click('#cf .btn.pri');
 await p.waitForTimeout(300);
 assert(await p.evaluate(()=>db.pr.filter(x=>x.s===0).length===1),'measure deleted');
 await close();await p.evaluate(()=>{prForm(0)});await p.waitForTimeout(300);
 await inp.fill('3');await p.click('#dlg .row .btn.pri');await p.waitForTimeout(400);
 assert(await p.evaluate(()=>{const b=document.querySelector('#prub');return b&&b.classList.contains('on')&&/Corriger/.test(b.textContent)}),'banner « Corriger » after saving');
 await p.click('#prub .btn');await p.waitForTimeout(300);
 assert(await p.evaluate(()=>document.querySelector('#dlg[open]')&&/Supprimer/.test(document.querySelector('#dlg').textContent)),'Corriger reopens the measure (edit / delete)');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

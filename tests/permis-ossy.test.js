// v240 : Ossy remplit le permis (équipe, heures, matériel…), complète des travaux existants,
// demande les infos manquantes au lieu de deviner, ✨ صحح donne toujours un retour.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const B=[];const S={script:[]};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
  B.push(q);const f=S.script.shift();const o=f?f(q):{choices:[{message:{content:'ok'}}]};r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof iagPmFill==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();localStorage.removeItem('oss-ia-h');S.ia={};view='ia';render()});await p.waitForTimeout(400);
 const call=(n,a)=>()=>({choices:[{message:{content:'',tool_calls:[{id:'t'+Math.random(),type:'function',function:{name:n,arguments:JSON.stringify(a)}}]}}]});
 const say=t=>()=>({choices:[{message:{content:t}}]});
 const send=async t=>{await p.fill('.iatx',t);await p.click('.iasd');await p.waitForTimeout(1500)};
 // (v255 : une demande courte passe par les questions sans IA, voir permis-guide ; plusieurs lignes = IA)
 // 1) infos manquantes → question, pas de carte
 S.script.push(call('creer_travaux',{service:'Euromel',description:'Tirage de câble',permis:['hau']}),q=>{const tm=q.body.messages.filter(m=>m.role==='tool').pop();S.lastTool=tm&&tm.content;return say('فين غادي تكون الخدمة، شكون فالفرقة، شنو المعدات و فوقاش غادي تبدا؟')()});
 await send('حل ليا permis travail en hauteur\nل Euromel\ntirage du câble');
 const t1=await p.evaluate(()=>0);
 assert(/question_requise/.test(JSON.stringify(B[B.length-1].body.messages)),'tool asks for missing info (question_requise)');
 assert(await p.locator('.iagc').count()===0,'no card while info is missing');
 // 2) l'utilisateur répond → carte complète → permis rempli
 S.script.push(call('creer_travaux',{service:'Euromel',description:'Tirage de câble',permis:['hau'],zone:'Magasin C',equipe:['Abdelhadi','Marwan','Ayoub'],heure_debut:'8h',heure_fin:'12:30',materiel:['Nacelle'],details:'Abdelhadi dans la nacelle, Marwan et Ayoub au sol'}),say('شوف الكارط 👇'));
 await send('Magasin C، Abdelhadi فـ la nacelle و Marwan و Ayoub لتحت، من 8 حتى 12:30');
 const card=await p.textContent('.iagc');
 assert(/Abdelhadi, Marwan, Ayoub/.test(card)&&/08:00 → 12:30/.test(card)&&/Nacelle/.test(card)&&/Magasin C/.test(card),'card shows team, hours, material, zone');
 await p.click('.iagc .btn.pri');await p.waitForTimeout(400);
 const w=await p.evaluate(()=>{const o=twAll()[0],pm=o.pm[0];return {desc:o.desc,z:o.z,eq:pm.eq,h1:pm.h1,h2:pm.h2,mat:(pm.g.mat||[]),go:pm.go}});
 assert(w.desc==='Tirage de câble'&&w.z==='Magasin C','short description + zone');
 assert(w.eq.join()==='Abdelhadi,Marwan,Ayoub'&&w.h1==='08:00'&&w.h2==='12:30','permit team and hours filled');
 assert(w.mat.includes('Nacelle')&&/nacelle/i.test(JSON.stringify(w.go)),'material checked + who does what');
 // 3) compléter des travaux existants
 S.script.push(call('modifier_travaux',{id:'dernier',equipe:['Youssef'],charge_operation:'Karim',numero_permis:'PH-12'}),say('شوف الكارط 👇'));
 await send('زيد Youssef فالفرقة و Karim chargé d’opération، numéro PH-12');
 await p.locator('.iagc').last().locator('.btn.pri').click();await p.waitForTimeout(400);
 assert(await p.evaluate(()=>{const pm=twAll()[0].pm[0];return pm.eq.includes('Youssef')&&pm.eq.length===4&&pm.chg==='Karim'&&pm.num==='PH-12'}),'modifier_travaux completes the permit');
 // 4) sans_infos : continue quand l'utilisateur ne sait pas
 assert(await p.evaluate(async()=>{const ctx={props:[]};const r=await iagExec('creer_ecart',{description:'x',sans_infos:true},iaCfg(),ctx,()=>{});return !r.question_requise&&ctx.props.length===1}),'sans_infos lets the card through');
 const sys=JSON.stringify(B[0].body.messages[0]);
 assert(/QUESTIONS/.test(sys)&&/TRAVAUX \/ PERMIS/.test(sys),'prompt: ask when info is missing + permit rule');
 // 5) ✨ صحح : texte déjà correct → message
 await p.evaluate(()=>{const t=document.createElement('textarea');t.id='zzt';t.value='Tirage du câble';document.body.appendChild(t);ozFix(t)});
 S.script.push(say('Tirage du câble'));
 await p.evaluate(()=>document.querySelector('#zzt + .ozfx .ozbt').click());await p.waitForTimeout(800);
 assert(await p.evaluate(()=>/صحيح/.test((document.querySelector('#toast')||document.body).textContent)),'✨ صحح says the text is already correct');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

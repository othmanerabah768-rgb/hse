// Ossy comprend les ordres (v233) : nouvelles actions (incident, formation, pression, travaux, ouvrir),
// amélioration déjà faite avec photo et date, modifier/clôturer un incident, prompt avec lexique darija + calendrier.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const S={b:[],script:[]};const call=(n,a,id)=>({id:id||n,type:'function',function:{name:n,arguments:JSON.stringify(/^creer_/.test(n)?Object.assign({sans_infos:true},a):a)}}); // v240 : l'utilisateur a tout dit, sinon Ossy demande
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}],models:[{name:'models/gemini-flash-latest',supportedGenerationMethods:['generateContent']}]})});
  S.b.push(q);const f=S.script.shift();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(f?f(q):{choices:[{message:{content:'ok'}}]})})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',gemm:'gemini-flash-latest',conf:0,anon:0}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));if(process.env.DBG)p.on('console',m=>console.log('console',m.text()));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof iagCal==='function'&&db&&db.ec);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();localStorage.removeItem('oss-ia-h');S.ia={};view='ia';render()});await p.waitForTimeout(200);
 const say=async(t,img)=>{if(img)await p.evaluate(()=>{S.ia.img='data:image/jpeg;base64,'+btoa('photo-armoire')});await p.fill('.iatx',t);await p.click('.iasd');await p.waitForTimeout(900)};
 const confirm=async i=>{await p.locator('.iagc:not(.ok):not(.no)').first().locator('.btn.pri').click();await p.waitForTimeout(200)};
 const Z=await p.evaluate(()=>ZONES[0]),jeudi=await p.evaluate(()=>iagCal().match(/jeudi dernier = (\S+)/)[1]);
 // 1) l'exemple d'Othman : amélioration déjà faite + photo (Gemini)
 S.script.push(()=>({candidates:[{content:{parts:[{text:'Armoire électrique avec buses et bouteille CO2 d’extinction automatique.'}]}}]}));
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('creer_amelioration',{description:'Installation d’un système d’extinction automatique au CO2 dans les armoires électriques de la machine CU3',zone:Z,emplacement:'Armoires électriques machine CU3',action:'Système CO2 installé',responsable:'Clean Fire',date:jeudi,deja_fait:true})]}}]}));
 S.script.push(()=>({choices:[{message:{content:'Confirme la carte 👍'}}]}));
 await say('درنا واحد amélioration فـ les armoires électriques ديال machine CU3 فـ métallurgie ركبنا système ديال إطفاء الأوتوماتيكي بـ CO2 درناها نهار الخميس لي فات ولي كان مسؤول عليها هم clean fire',1);
 await p.waitForTimeout(1500);if(process.env.DBG)console.log('chat',await p.textContent('.iach'),S.b.length);const gq=S.b.find(b=>b.p==='groq'),sys=gq.body.messages[0].content;assert(/description : Armoire/.test(gq.body.messages.at(-1).content),'photo described then sent to the Groq agent');
 assert(/LEXIQUE DARIJA/.test(sys)&&/jeudi dernier = \d{4}/.test(sys)&&/deja_fait=true/.test(sys),'prompt has darija lexicon, calendar and the example');
 assert(await p.locator('.iagc img').count()===1,'photo shown on the amélioration card');
 assert(/Déjà réalisé/.test(await p.textContent('.iagc')),'card says already done');
 await confirm();
 const am=await p.evaluate(()=>db.am[0]);
 assert(am.st==='done'&&am.date===jeudi&&am.dd===jeudi&&/CU3/.test(am.loc)&&am.resp==='Clean Fire'&&/^data:image/.test(am.p2||''),'amélioration saved as done, dated last Thursday, with photo "après"');
 // « 👁 Voir » ouvre l'amélioration, et elle est en tête des réalisées (même s'il y a des P3 plus anciennes)
 await p.evaluate(()=>{db.am.push({id:'AME-777',date:'2025-10-17',dd:'2025-10-17',st:'done',g:'3 · Faible',desc:'Ancienne amélioration P3'})});
 await p.locator('.iagc.ok').last().getByRole('button',{name:/Voir/}).click();await p.waitForTimeout(500);
 assert(await p.evaluate(()=>view==='am'&&document.querySelector('#dlg[open]')&&[...document.querySelectorAll('#dlg textarea')].some(t=>/CU3/.test(t.value))),'« Voir » opens the saved amélioration');
 await p.evaluate(()=>$('#dlg').close());
 assert(/CU3/.test(await p.locator('.list .item').first().textContent()),'newest done amélioration listed first');
 await p.evaluate(()=>{S.ia=S.ia||{};view='ia';render()});await p.waitForTimeout(200);
 // 2) incident
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('creer_incident',{type:'Quasi-accident',description:'Un chariot a failli heurter un piéton à l’entrée du magasin',zone:Z,heure:'10:30'})]}}]}));S.script.push(()=>({choices:[{message:{content:'Confirme.'}}]}));
 await say('اليوم 10:30 كان واحد الشاريو غادي يضرب واحد الخدام فالباب ديال المكازة');await confirm();
 const inc=await p.evaluate(()=>incAll()[0]);assert(inc.typ==='Quasi-accident'&&inc.heure==='10:30'&&/^INC-/.test(inc.id),'incident declared');
 // 3) modifier + clôturer l'incident
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('modifier',{id:inc.id,responsable:'Karim',action:'Marquage au sol + miroir'}),call('cloturer',{id:inc.id},'c2')]}}]}));S.script.push(()=>({choices:[{message:{content:'Deux cartes.'}}]}));
 await say('حط Karim مسؤول على '+inc.id+' والإجراء marquage + miroir، ومن بعد سدو');await confirm();await confirm();
 const inc2=await p.evaluate(id=>incAll().find(x=>x.id===id),inc.id);assert(inc2.resp==='Karim'&&/miroir/.test(inc2.act)&&inc2.st==='done','incident modified and closed');
 // 4) formation
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('creer_formation',{type:'Évacuation',date:jeudi,duree:2,participants:'Ahmed, Said, Youssef',service:'Métallurgie'})]}}]}));S.script.push(()=>({choices:[{message:{content:'ok'}}]}));
 await say('درنا تكوين على évacuation نهار الخميس 2 سوايع مع Ahmed و Said و Youssef ديال métallurgie');await confirm();
 const fm=await p.evaluate(()=>fmAll()[0]);assert(fm.typ==='Évacuation'&&fm.date===jeudi&&fm.part.length===3,'formation with 3 participants');
 // 5) pression
 const R0=await p.evaluate(()=>REF[1].n);
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('ajouter_pression',{zone:R0.toLowerCase(),valeur:2.1,moment:'matin'})]}}]}));S.script.push(()=>({choices:[{message:{content:'ok'}}]}));
 const np=await p.evaluate(()=>(db.pr||[]).length);await say('الضغط ف '+R0+' هاد الصباح 2,1 bar');
 assert(/sous 2,5/.test(await p.locator('.iagc').last().textContent()),'low pressure warned on card');await confirm();
 assert(await p.evaluate(n=>db.pr.length===n+1&&db.pr[db.pr.length-1].v===2.1,np),'pressure saved');
 // 6) travaux + permis
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('creer_travaux',{service:'Clean Fire',description:'Soudure support en hauteur',zone:Z,permis:['hau','feu','xxx']})]}}]}));S.script.push(()=>({choices:[{message:{content:'ok'}}]}));
 await say('زيد خدمة ديال clean fire غادي يصوديو support فالعلو');await confirm();
 const tw=await p.evaluate(()=>twAll()[0]);assert(tw.svc==='Clean Fire'&&tw.pm.map(x=>x.k).join()==='hau,feu','travaux with 2 permits (unknown ignored)');
 // 7) ouvrir
 S.script.push(()=>({choices:[{message:{content:'',tool_calls:[call('ouvrir',{ecran:'inc'})]}}]}));S.script.push(()=>({choices:[{message:{content:'ok'}}]}));
 await say('حل ليا les incidents');await confirm();await p.waitForTimeout(600);
 assert(await p.evaluate(()=>view==='inc'),'opens the screen');
 // outils envoyés au modèle
 const tools=S.b[S.b.length-1].body.tools.map(t=>t.function.name);
 assert(['creer_incident','creer_formation','ajouter_pression','creer_travaux','ouvrir','retenir'].every(n=>tools.includes(n)),'all tools sent to the model');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

// v239 : résultats en clair, tri / comptage / échéance, modifier_pression, méthode + exemples dans le prompt.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const B=[];
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 let n=0;await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(/^\/models(\?|$)/.test(q.path))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'}]})});
  B.push(q);n++;const o=n===1?{choices:[{message:{content:'',tool_calls:[{id:'t1',type:'function',function:{name:'modifier_pression',arguments:JSON.stringify({zone:'Zone extérieure',valeur:3.1})}}]}}]}:{choices:[{message:{content:'شوف الكارط 👇'}}]};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'openai/gpt-oss-120b',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof iagSort==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();const t=today(),Z=ZONES;db.ec=[];
  db.ec.push({id:'ECA-801',date:addD(t,-20),z:Z[0],desc:'A',st:'open',g:'2 · Importante',resp:'Karim',ech:addD(t,-9)},
   {id:'ECA-802',date:addD(t,-2),z:Z[0],desc:'B',st:'open',g:'1 · Urgente',resp:'Karim',ech:addD(t,3)},
   {id:'ECA-803',date:addD(t,-5),z:Z[1],desc:'C',st:'open',g:'3 · Faible',resp:'Sara',ech:addD(t,20)},
   {id:'ECA-804',date:addD(t,-1),z:Z[1],desc:'D',st:'done',g:'2 · Importante',resp:'Sara',ech:addD(t,-1),dd:t});
  db.pr=(db.pr||[]).filter(x=>x.s!==0);db.pr.push({s:0,d:addD(t,-1),p:MA,v:3.0},{s:0,d:t,p:MA,v:1.3})});
 const r=await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert'}));const x=r.resultats.find(e=>e.id==='ECA-801');
 assert(x&&x.zone&&x.priorite&&x.statut==='ouvert'&&x.echeance&&x.responsable==='Karim'&&!('z' in x)&&!('g' in x),'readable fields');
 assert(x.en_retard===true&&x.jours_retard>=8,'late flag and days late');
 assert(r.resultats.find(e=>e.id==='ECA-802').en_retard===false,'not late flagged false');
 const g=await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',grouper:'zone'}));
 assert(g.total===3&&Object.values(g.par_zone).sort().join()==='1,2','count by zone '+JSON.stringify(g));
 const s=await p.evaluate(()=>iagFind({type:'ecarts',grouper:'statut'}));
 assert(s.par_statut['en retard']===1&&s.par_statut['réalisé']===1,'count by status (late separate) '+JSON.stringify(s));
 assert((await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',tri:'priorite'}))).resultats[0].id==='ECA-802','sort by priority');
 assert((await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',tri:'echeance'}))).resultats.map(e=>e.id).join()==='ECA-801,ECA-802,ECA-803','sort by due date');
 assert((await p.evaluate(()=>iagFind({type:'ecarts',tri:'ancien',limite:1}))).resultats[0].id==='ECA-801','sort oldest');
 const ea=await p.evaluate(()=>iagFind({type:'ecarts',statut:'ouvert',echeance_avant:addD(today(),7),tri:'echeance'}));
 assert(ea.total===2&&ea.resultats[0].id==='ECA-801','due before a date');
 assert(await p.evaluate(()=>iagGet('ECA-801').jours_retard>=8&&!!iagGet('ECA-801').zone),'details readable');
 await p.evaluate(()=>{localStorage.removeItem('oss-ia-h');S.ia={};view='ia';render()});await p.waitForTimeout(400);
 await p.fill('.iatx','غلطت فالضغط ديال zone extérieure راه 3,1 ماشي 1,3');await p.click('.iasd');await p.waitForTimeout(1800);
 const sys=JSON.stringify(B[0].body.messages[0]);
 assert(/MÉTHODE/.test(sys)&&/grouper/.test(sys)&&/modifier_pression/.test(sys),'prompt has method and darija examples');
 assert(/1,3 → 3,1 bar/.test(await p.textContent('.iagc')),'pressure card shows old → new');
 await p.click('.iagc .btn.pri');await p.waitForTimeout(400);
 assert(await p.evaluate(()=>db.pr.some(x=>x.s===0&&x.d===today()&&x.v===3.1)&&!db.pr.some(x=>x.s===0&&x.v===1.3)),'pressure corrected');
 assert(await p.evaluate(()=>{IAG_ACT.modifier_pression.run({zone:'Zone extérieure',supprimer:true});return !db.pr.some(x=>x.s===0&&x.d===today())}),'pressure delete');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

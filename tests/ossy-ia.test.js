// IA dans les écrans (v231) : ✨ صحح / 💡 suggestion dans écart et permis, analyse de la semaine,
// conclusion IA du rapport mensuel, mémoire du site (notes + outil « retenir »).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const B=[];const J=o=>({choices:[{message:{content:JSON.stringify(o)}}]});
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.pathname!=='/functions/v1/ia')return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  const q=JSON.parse(r.request().postData());if(q.path==='/models')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'openai/gpt-oss-120b'},{id:'llama-3.3-70b-versatile'}]})});
  B.push(q);const ms=q.body.messages||[],sys=(ms[0]||{}).content||'',last=(ms[ms.length-1]||{});let out;
  if(/Tu corriges/.test(sys))out={choices:[{message:{content:'Extincteur manquant près du quai de chargement.'}}]};
  else if(/propose le traitement/.test(sys))out=J({action:'Installer un extincteur CO2 5 kg conforme',cause:'Matière',priorite:'1',hierarchie:'3 · Protection collective',type:'Corrective',delai_jours:2,pourquoi:'Extincteur retiré sans remplacement'});
  else if(/permis de travail/.test(sys))out=J({choix:{ri:['Chute de hauteur','Valeur inventée'],ep:['Harnais','Casque de protection']},autres:{mat:'Nacelle ciseaux 8 m'}});
  else if(/analyse de la semaine/.test(sys))out={choices:[{message:{content:'🔁 Extincteurs manquants ×3 فـ Zone A.\n✅ - دير tournée'}}]};
  else if(/Conclusion et recommandations/.test(sys))out=J({conclusion:'Le mois montre une baisse des écarts.',recommandations:['Renforcer les tournées','Former les équipes']});
  else if(last.role==='user'&&/عقل/.test(last.content))out={choices:[{message:{content:'',tool_calls:[{id:'m1',type:'function',function:{name:'retenir',arguments:JSON.stringify({fait:'Zone B = atelier soudure'})}}]}}]};
  else out={choices:[{message:{content:'Bien noté.'}}]};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(out)})});
 await c.addInitScript(t=>{localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1,gems:1,groqm:'llama-3.3-70b-versatile',conf:0,anon:1}))},TOK);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof render==='function'&&db&&db.ec&&typeof ozAI==='function',null,{timeout:15000});
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();localStorage.removeItem('oss-ozw');localStorage.removeItem('oss-ia-h');S.ia={};db.mem=[];
  const pm=addM(today().slice(0,7)+'-01',-1).slice(0,7);db.ec.unshift({id:'ECA-950',date:pm+'-05',z:ZONES[0],desc:'Extincteur manquant',st:'open',g:'1 · Urgente',resp:'Karim Alaoui',cause:'Matière'});delete (db.rpc||{})['M|'+pm]});
 // 1) écart
 await p.evaluate(()=>trForm('ec'));await p.waitForTimeout(200);
 assert(await p.locator('#dlg .ozfx').count()>=2,'✨ صحح under text areas');
 await p.fill('#dlg .fb textarea >> nth=0','طفاية ماكايناش حدا le quai');
 await p.locator('#dlg .ozfx').first().getByRole('button',{name:/صحح/}).click();await p.waitForTimeout(500);
 assert(await p.inputValue('#dlg .fb textarea >> nth=0')==='Extincteur manquant près du quai de chargement.','text corrected in French');
 assert(await p.locator('#dlg .ozun').count()===1,'undo offered');
 const n0=await p.evaluate(()=>db.ec.length);
 await p.click('#dlg .ozsg');await p.waitForTimeout(600);
 const st=await p.evaluate(()=>{const d=document.querySelector('#dlg'),L=[...d.querySelectorAll('textarea')];return {act:L.map(t=>t.value).find(v=>/CO2/.test(v)),g:[...d.querySelectorAll('.pb button.on')].map(b=>b.dataset.v)[0],ok:(d.querySelector('.ozok')||{}).textContent||'',sel:[...d.querySelectorAll('select')].map(s=>s.value)}});
 assert(!!st.act,'action suggested');assert(st.g==='1 · Urgente','priority set to P1');
 assert(st.sel.includes('Matière')&&st.sel.includes('3 · Protection collective')&&st.sel.includes('Corrective'),'cause, hierarchy, type set: '+st.sel.join('|'));
 assert(/échéance/.test(st.ok),'deadline filled: '+st.ok);
 assert(await p.evaluate(()=>db.ec.length)===n0,'nothing saved before Enregistrer');
 const sysEc=B.find(q=>/propose le traitement/.test(q.body.messages[0].content));assert(sysEc&&/Mémoire du site/.test(sysEc.body.messages[0].content),'site memory sent with the request');
 await p.evaluate(()=>$('#dlg').close());
 // 2) permis
 await p.evaluate(()=>{const x={id:'twx',st:'open',svc:'Maintenance',z:ZONES[0],desc:'Changement de lampes au plafond',pm:[],ph:[],date:today()};x.pm.push(twNewPm('hau',x));twAll().unshift(x);twPmForm(x,x.pm[0])});await p.waitForTimeout(200);
 await p.click('#dlg .ozpm .ozsg');await p.waitForTimeout(600);
 const on=await p.evaluate(()=>[...document.querySelectorAll('#dlg .chips button.on')].map(b=>b.textContent));
 assert(on.includes('Chute de hauteur')&&on.includes('Harnais')&&on.includes('Casque de protection'),'permit chips ticked: '+on.join('|'));
 assert(!on.includes('Valeur inventée'),'invented values ignored');
 assert(await p.evaluate(()=>[...document.querySelectorAll('#dlg textarea')].some(t=>t.value==='Nacelle ciseaux 8 m')),'other field filled');
 await p.evaluate(()=>$('#dlg').close());
 // 3) semaine
 await p.evaluate(()=>{view='dsh';render()});await p.waitForTimeout(200);
 assert(await p.isVisible('.ozwc'),'weekly card on Dashboard');
 await p.click('.ozwc');await p.waitForTimeout(600);
 assert(/Extincteurs manquants/.test(await p.textContent('.ozwk')),'weekly analysis shown');
 const nW=B.filter(q=>/analyse de la semaine/.test(q.body.messages[0].content)).length;
 await p.evaluate(()=>{$('#dlg').close();ozWeekDlg()});await p.waitForTimeout(300);
 assert(B.filter(q=>/analyse de la semaine/.test(q.body.messages[0].content)).length===nW,'cached for the week (no 2nd call)');
 await p.evaluate(()=>$('#dlg').close());
 // 4) rapport du mois dernier
 const pm=await p.evaluate(()=>addM(today().slice(0,7)+'-01',-1).slice(0,7));
 const n1=await p.evaluate(async pm=>{db.rpc=db.rpc||{};db.rpc['M|'+pm]={t:''};const a=(await drawRapportP('M',pm)).length;delete db.rpc['M|'+pm];const b=await drawRapportP('M',pm);return [a,b.length]},pm);
 assert(await p.evaluate(pm=>/baisse/.test((db.rpc['M|'+pm]||{}).t)&&/• Renforcer/.test(db.rpc['M|'+pm].t),pm),'conclusion written automatically for a finished month');
 assert(n1[1]>=n1[0],'conclusion section drawn in the PDF ('+n1.join(' → ')+' pages)');
 await p.evaluate(()=>{S.rp={k:'M',r:{M:addM(today().slice(0,7)+'-01',-1).slice(0,7)}};view='rp';render()});await p.waitForTimeout(400);
 assert(/baisse/.test(await p.inputValue('.ozrt')),'conclusion editable in Rapports');
 // 5) mémoire
 await p.evaluate(()=>{S.ia={};view='ia';render()});await p.waitForTimeout(200);
 await p.fill('.iatx','عقل: Zone B هي atelier soudure');await p.click('.iasd');await p.waitForTimeout(900);
 assert(await p.locator('.iagc').count()===1,'retenir card shown');
 await p.locator('.iagc').getByRole('button',{name:/Retenir/}).click();await p.waitForTimeout(200);
 assert(await p.evaluate(()=>db.mem.length===1&&/soudure/.test(db.mem[0].t)),'fact saved in site memory');
 const lastSys=B[B.length-1].body.messages[0].content;assert(/Mémoire du site/.test(lastSys)&&/retenir/.test(lastSys),'agent prompt has memory + retenir rule');
 await p.click('.iahd .iadot');await p.click('.iapop button:has-text("Mémoire")');await p.waitForTimeout(200);
 assert(/soudure/.test(await p.textContent('#dlg .ozml')),'memory dialog lists the fact');
 await p.fill('#dlg .ozma input','Karim = chef maintenance');await p.click('#dlg .ozma button');
 assert(await p.evaluate(()=>db.mem.length===2),'fact added by hand');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

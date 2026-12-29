// v264 : « Remplir avec l'IA » dans les travaux et les permis (voix, photo). Données fictives, IA simulée.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const eq=(a,b,m)=>assert(JSON.stringify(a)===JSON.stringify(b),m+' '+JSON.stringify(a));
const JPG=Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAAIAAgBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=','base64');
const DICT={transcription:'غدا غادي يخدمو Ali و Samir فـ la nacelle، من 8:30 حتى 12:00، خاصهم harnais',papier:false,nature:'Remplacement de luminaires',service:'euromel',zone:'metallurgie',machine:'',demandeur:'Karim Exemple',fonction:'',bon:'',types:['hau','con','zzz'],date:'2027-01-05',heure_debut:'8h30',heure_fin:'12:00',equipe:['Ali Un','Samir Deux','Ali Un'],charge:'Ali Un',representant:'',numero:'',
 permis:{hau:{coches:{mat:['Nacelle'],ri:['Chute de hauteur'],mp:['Balisage de la zone de travail','Deux agents au sol'],ep:['Harnais']},autres:{},champs:{}},con:{coches:{vs:['Visa du service SST obtenu'],ty:['Consignation électrique']},autres:{},champs:{mc:'Tableau TGBT',dcc:'Quelqu’un'}}}};
(async()=>{const br=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}),c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:process.env.SHOT?2:1,permissions:['microphone']}),calls=[],st={ans:DICT,wait:0,code:200};
 await c.route(/^https?:\/\/(?!localhost)/,async r=>{if(!/generativelanguage/.test(r.request().url()))return r.abort();calls.push(JSON.parse(r.request().postData()));if(st.wait)await new Promise(z=>setTimeout(z,st.wait));
  if(st.code!==200)return r.fulfill({status:st.code,contentType:'application/json',body:'{"error":{"message":"non"}}'}).catch(()=>{});
  return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(st.ans)}]}}]})}).catch(()=>{})});
 await c.addInitScript(()=>localStorage.setItem('oss-ia',JSON.stringify({p:'gem',gemk:'g',gemm:'gemini-flash-latest',conf:0})));
 const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/permis IA|travaux IA/.test(m.text()))errs.push(m.text())});
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof vtRead==='function'&&db&&db.ec);await p.waitForTimeout(1300);
 const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()}),shot=async n=>{if(process.env.SHOT){await p.waitForTimeout(400);await p.screenshot({path:process.env.SHOT+'/'+n+'.png'})}};await close();
 const talk=async()=>{await p.click('#dlg .vxm');await p.waitForTimeout(1500);await p.click('#dlg .vxm')},done=()=>p.waitForSelector('#dlg .vxs:has-text("Vérifiez")'),val=l=>p.evaluate(l=>ozFld($('#dlg .fb'),l).value,l),photo=()=>p.locator('#dlg .vxb input[type=file]').setInputFiles({name:'a.jpg',mimeType:'image/jpeg',buffer:JPG});
 /* nouveau travail : dictée ; ce qui est tapé à la main reste */
 await p.evaluate(()=>{goto_('tw');twForm()});assert(await p.locator('#dlg .fb>.vxb').count()===1,'encadré IA dans « Nouveau travail »');
 await p.evaluate(()=>{ozFld($('#dlg .fb'),'Demandeur (nom)').value='Écrit à la main'});const n0=await p.evaluate(()=>twAll().length);
 await shot('1-nouveau');await talk();await done();
 const au=calls[0].contents[0].parts.find(x=>x.inline_data);assert(au.inline_data.mime_type==='audio/wav','voix envoyée en WAV');assert(/Harnais/.test(calls[0].systemInstruction.parts[0].text)&&!/Visa du service/.test(calls[0].systemInstruction.parts[0].text),'listes du formulaire envoyées, sans le visa SST');
 eq([await val('Service / sous-traitant'),await val('Zone d’intervention'),await val('Nature des travaux'),await val('Demandeur (nom)')],['Euromel','Métallurgie','Remplacement de luminaires','Écrit à la main'],'cases remplies, texte tapé gardé');
 assert(await p.evaluate(n=>twAll().length===n,n0),'rien d’enregistré avant « Créer »');assert(/Ali Un, Samir Deux/.test(await p.textContent('#dlg .vxs')),'infos du permis annoncées');
 await p.evaluate(()=>{$('#dlg .fb').scrollTop=0});await shot('2-travail');
 await p.click('#dlg .btn.pri:has-text("Créer")');await p.waitForSelector('#dlg h2:has-text("Travail en hauteur")');
 /* le permis s'ouvre pré-rempli, pas encore enregistré */
 assert(await p.evaluate(()=>$('#dlg').open&&$('#dlg').className==='sheet'),'formulaire du permis ouvert avec son style');
 const v=await p.evaluate(()=>{const p=twAll()[0].pm[0];return [twAll()[0].pm.map(q=>q.k),p.g,p.eq,p.ok]});eq(v,[['hau','con'],{},[],[]],'permis encore vide dans le registre');
 assert(await p.locator('#dlg .vxb .ozpm').count()===1,'« 💡 » rangé dans l’encadré');await shot('3-permis');
 if(process.env.SHOT){await p.evaluate(()=>[...document.querySelectorAll('#dlg .fs')].find(e=>/Moyens/.test(e.textContent)).scrollIntoView());await shot('4-conditions')}
 await p.click('#dlg .btn.pri:has-text("Enregistrer")');await p.waitForTimeout(300);
 const w=await p.evaluate(()=>{const x=twAll()[0],q=x.pm[0],c=twCond(q);return [q.d,q.h1,q.h2,q.eq,q.chg,q.g,q.go.mp,q.ok,c.ok,c.n,x.pm[1].eq]});
 eq(w,['2027-01-05','08:30','12:00',['Ali Un','Samir Deux'],'Ali Un',{mat:['Nacelle'],ri:['Chute de hauteur'],mp:['Balisage de la zone de travail'],ep:['Harnais']},'Deux agents au sol',[],0,3,[]],'permis enregistré, conditions choisies mais 0 vérifiée');
 /* deuxième permis : prêt, visa SST et fin de travaux laissés à la main */
 await p.evaluate(()=>twPmForm(twAll()[0],twAll()[0].pm[1]));eq(await p.evaluate(()=>[ozFld($('#dlg .fb'),'Matériel(s) ou équipement(s) à consigner').value,ozFld($('#dlg .fb'),'Déconsignation réalisée le (date et heure)').value,ozFld($('#dlg .fb'),'Chargé de déconsignation (nom)').value,[...$('#dlg .fb').querySelectorAll('.chips .on')].map(b=>b.textContent)]),['Tableau TGBT','','',['Consignation électrique']],'2e permis pré-rempli, visa SST non coché');
 await p.click('#dlg .btn.pri:has-text("Enregistrer")');await p.waitForTimeout(200);
 await p.evaluate(()=>{const x=twAll()[0];x.pm[0].chg='';twPmForm(x,x.pm[0])});assert(await val('Chargé d’opération')===''&&!(await p.textContent('#dlg .vxs')),'une case vidée après l’enregistrement ne revient pas');
 /* photo du chantier : ni moyens ni EPI, conditions déjà vérifiées intactes */
 await p.evaluate(()=>{const x=twAll()[0],q=x.pm[0];q.ok=['ep|Harnais'];twPmForm(x,q)});st.ans={nature:'x',types:[],permis:{hau:{coches:{ri:['Machine en marche'],ep:['Casque de protection'],mp:['Consignation électrique']},autres:{ep:'Gilet'}}}};await photo();await done();
 await p.click('#dlg .btn.pri:has-text("Enregistrer")');await p.waitForTimeout(300);
 eq(await p.evaluate(()=>{const x=twAll()[0],q=x.pm[0];return [q.g.ri,q.g.ep,q.g.mp,q.ok,x.ph.length]}),[['Chute de hauteur','Machine en marche'],['Harnais'],['Balisage de la zone de travail'],['ep|Harnais'],1],'photo : risque ajouté, aucune condition, photo jointe');
 /* annuler : rien ne change */
 await p.evaluate(()=>twPmForm(twAll()[0],twAll()[0].pm[0]));await photo();await done().catch(()=>{});await p.click('#dlg .row .btn:has-text("Annuler")');assert(await p.evaluate(()=>twAll()[0].ph.length===1),'annuler ne joint pas la photo');
 /* photo d'un papier → copie conforme */
 await p.evaluate(()=>twPmForm(twAll()[0],twAll()[0].pm[0]));st.ans={papier:true,permis:{}};await photo();await p.click('#dlg .vxd');await p.waitForSelector('#dlg h2:has-text("Copie d’un document")');await p.waitForSelector('#dlg .scnp img');assert(true,'papier : passe à la copie conforme');await close();
 /* formulaire fermé pendant l'analyse, erreur, réponse bizarre */
 st.ans=DICT;st.wait=900;await p.evaluate(()=>twForm());await photo();await p.waitForTimeout(300);await close();await p.waitForTimeout(1200);assert(await p.evaluate(()=>!$('#dlg').open),'fermé pendant l’analyse : ne se rouvre pas');st.wait=0;
 await p.evaluate(()=>trForm('ec'));await p.click('#dlg .vxm');await p.waitForTimeout(900);const k=calls.length;await close();await p.waitForTimeout(900);assert(calls.length===k&&await p.evaluate(()=>!$('#dlg').open),'écart fermé pendant l’écoute : rien n’est envoyé');
 st.ans=[1];await p.evaluate(()=>twForm());await photo();await p.waitForSelector('#dlg .vxs:has-text("Rien de nouveau")');assert(true,'réponse bizarre : rien de rempli');
 st.code=400;await photo();await p.waitForTimeout(1200);assert(await p.evaluate(()=>!$('#dlg .vxm').disabled&&$('#dlg').querySelector('h2').textContent.includes('Nouveau travail')),'erreur IA : formulaire gardé');
 await close();await p.evaluate(()=>twForm(twAll()[0]));assert(await p.locator('#dlg .vxb').count()===0,'pas d’encadré en modification du dossier');
 assert(!errs.length,'aucune erreur JS '+errs.join(' | '));await br.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});

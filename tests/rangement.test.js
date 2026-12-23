// Rangement (v227) : Paramètres groupés + recherche, pages Sécurité / Ossy et IA / Outils / Aide, accueil sans doublons, hubs QHSE/MLCI groupés.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof render==='function'&&document.querySelector('#main .empty')?.textContent!=='Chargement…',null,{timeout:15000});
 await p.waitForTimeout(500);
 const txt=()=>p.$eval('#dlg',d=>d.innerText);
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();backupDlg()});
 let t=await txt();
 for(const g of ['COMPTE ET DONNÉES','PERSONNALISER','OUTILS','AIDE'])assert(t.toUpperCase().includes(g),'settings group '+g);
 assert(await p.evaluate(()=>document.activeElement?.matches?.('.st-sr input'))===false,'search field not auto-focused (no keyboard)');
 await p.fill('.st-sr input','pin');t=await txt();assert(/Verrouillage par PIN/.test(t)&&!/Espaces de travail/.test(t),'search finds PIN only');
 await p.fill('.st-sr input','couleur');t=await txt();assert(/Couleur de l’application/.test(t),'search finds couleur');
 await p.fill('.st-sr input','zzzz');t=await txt();assert(/Aucun réglage trouvé/.test(t),'search empty message');
 await p.fill('.st-sr input','');t=await txt();assert(/Sécurité/.test(t),'clearing search shows groups again');
 for(const [s,w] of [['sec','Verrouillage par PIN'],['ia','Ossy sur l’accueil'],['data','Corbeille'],['aide','Glossaire'],['aff','COULEUR DE L’APPLICATION'],['cloud','Sauvegarde en fichier'],['ws','Nouvel espace'],['prof','Enregistrer le profil'],['rem','Rappels automatiques']]){
  await p.evaluate(s=>backupDlg(s),s);t=await txt();assert(t.toUpperCase().includes(w.toUpperCase()),'page '+s+' shows '+w)}
 await p.evaluate(()=>backupDlg('aff'));t=await txt();assert(!/Résumé du matin/.test(t),'Ossy toggles moved out of Affichage');
 await p.evaluate(()=>{backupDlg('aff');document.querySelectorAll('#dlg .st-acs button')[1].click()});assert(await p.evaluate(()=>localStorage.getItem('oss-ac'))==='Vert','accent colour set from Affichage');
 await p.evaluate(()=>{localStorage.removeItem('oss-ac');thApply();$('#dlg').close()});
 await p.evaluate(()=>{backupDlg('ia');[...document.querySelectorAll('#dlg .st-act')].find(b=>/Réglages de l’assistant/.test(b.textContent)).click()});await p.waitForTimeout(300);
 assert(await p.evaluate(()=>view==='ia'&&!$('#dlg').open&&!!S.ia.cfg),'IA settings open from Paramètres');
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();view='dh';render()});await p.waitForTimeout(300);
 const h=await p.$eval('#main',m=>m.innerText);
 assert(!/Indicateurs : écarts, plan d’action/.test(h),'home: duplicate Dashboard tile removed');
 assert(h.indexOf('MES TÂCHES')<h.indexOf('RAPPELS AUTOMATIQUES')||!/RAPPELS AUTOMATIQUES/.test(h),'home: my tasks before automatic reminders');
 for(const [v,G] of [['sst',['Écarts et actions','Travaux','Prévention','Pilotage']],['mh',['Matériel','Contrôles']]]){
  await p.evaluate(v=>{view=v;render()},v);await p.waitForTimeout(300);
  const g=await p.$$eval('#main .hub .hgt',a=>a.map(x=>x.textContent));assert(JSON.stringify(g)===JSON.stringify(G),v+' groups: '+g.join(', '));
  const n=await p.$$eval('#main .hub>.tile',a=>a.length);assert(n>=(v==='sst'?12:7),v+' keeps all tiles ('+n+')')}
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

// Google Sheet lié : ce qu'on modifie dans le Sheet (texte, date, statut) revient dans l'app. Script Apps Script simulé.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const ser2iso=n=>new Date(Date.UTC(1899,11,30)+n*864e5).toISOString().slice(0,10);
const G={sheets:{},old:false,push:0,read:0};
const readAll=()=>{const o={};Object.entries(G.sheets).forEach(([n,s])=>{if(s.h.includes('_oss'))o[n]={h:s.h.slice(),rows:s.rows.map(r=>r.slice())}});return o};
async function mock(route){const d=JSON.parse(route.request().postData()||'{}');const j=x=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(x)});
 if(d.token!=='k')return j({ok:false,err:'token'});
 if(d.action==='read'){G.read++;return G.old?j({ok:false,err:"TypeError: Cannot read properties of undefined (reading 'forEach')"}):j({ok:true,v:2,data:readAll()})}
 G.push++;d.sheets.forEach(s=>{const h=s.cols.map(c=>c.h);const rows=s.rows.map(r=>r.map(c=>c&&c.d!=null?ser2iso(c.d):c==null?'':c));
  if(s.refs&&!G.old){h.push('_oss');rows.forEach((r,i)=>r.push(s.refs[i]||''))}G.sheets[s.name]={h,rows}});
 return G.old?j({ok:true}):j({ok:true,v:2,data:readAll()})}
const cell=(sh,ref,h,v)=>{const s=G.sheets[sh],ri=s.h.indexOf('_oss'),ci=s.h.indexOf(h),r=s.rows.find(r=>r[ri]===ref);r[ci]=v};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>console.log('pageerror',e.message));
 await c.route('https://script.google.com/**',mock);
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof gsPull==='function'&&typeof render==='function',null,{timeout:20000});await p.waitForTimeout(5500);
 const ok=await p.evaluate(()=>{try{new Function(GS_SCRIPT);return true}catch(e){return e.message}});assert(ok===true,'le script Apps Script est du JavaScript valide ('+ok+')');
 await p.evaluate(()=>{db.ec=[{id:'E-901',date:'2026-12-01',z:'Atelier',desc:'Fuite huile',g:'2 · Moyenne',resp:'Ali',ech:'2026-12-20',st:'open'}];db.pr=[{s:0,d:'2026-12-02',p:'matin',v:3.1,o:''}];
  db.cd={'2026-12|0':{U1:{s:'C',d:'2026-12-23'}}};db.cf=[{id:'R1',date:'2026-12-01',site:'Atelier',res:{x1:'C'},n:''}];
  const tw={id:'TW1',bon:'B-1',date:'2026-12-10',svc:'Soudure SARL',st:'open',pm:[]};tw.pm.push(twNewPm(Object.keys(TWT)[0],tw));db.tw=[tw];
  localStorage.removeItem('oss-gsb');localStorage.setItem('oss-gs',JSON.stringify({url:'https://script.google.com/macros/s/X/exec',tok:'k'}))});
 const s1=await p.evaluate(()=>gsSync(true));
 assert(s1===true&&G.push===1,'premier envoi vers le Sheet');
 assert(G.sheets['Écarts'].h.includes('_oss')&&G.sheets['Écarts'].rows[0].includes('E-901'),'chaque ligne porte sa référence cachée');
 assert(['Permis','Contrôles équip.','Conformité DGPC'].every(n=>G.sheets[n].h.includes('_oss')),'les feuilles calculées ont aussi leurs références (plus de lecture seule)');
 const prRef=await p.evaluate(()=>db.pr[0]._r||'');assert(!!prRef,'ligne sans identifiant (pression) reçoit une référence stable');
 assert(await p.evaluate(()=>gsCfg().v2===true&&!!gsBase()),'base enregistrée, mode Sheet → app actif');
 // modifications faites dans Google Sheets
 cell('Écarts','E-901','Description','Fuite huile réparée');cell('Écarts','E-901','Échéance','2026-12-31');cell('Écarts','E-901','Statut','Clôturé');
 cell('Pression RIA',prRef,'Remarque','Manomètre changé');cell('Pression RIA',prRef,'Pression (bar)',4.2);
 const n=await p.evaluate(()=>gsPull(true));await p.waitForTimeout(400);
 const e=await p.evaluate(()=>({ec:db.ec[0],pr:db.pr[0],t:today()}));
 assert(n===5,'5 modifications reportées ('+n+')');
 assert(e.ec.desc==='Fuite huile réparée','texte modifié dans le Sheet → app');
 assert(e.ec.ech==='2026-12-31','date modifiée dans le Sheet → app');
 assert(e.ec.st==='done'&&e.ec.dd===e.t,'statut « Clôturé » → écart clôturé avec date de clôture');
 assert(e.pr.o==='Manomètre changé'&&e.pr.v===4.2,'autre feuille (Pression RIA) : texte et nombre');
 assert(G.push===2,'après report, le Sheet est renvoyé (colonnes recalculées)');
 const dc=G.sheets['Écarts'].h.indexOf('Date de clôture');assert(G.sheets['Écarts'].rows[0][dc]===e.t,'la date de clôture apparaît dans le Sheet');
 // rien de nouveau : pas de double report, et une modif faite dans l'app n'est pas écrasée
 await p.evaluate(()=>{db.ec[0].resp='Omar'});
 const n2=await p.evaluate(()=>gsPull(true));
 assert(n2===0&&await p.evaluate(()=>db.ec[0].resp==='Omar'),'sans modif dans le Sheet : rien ne change dans l’app');
 // date tapée en texte jj/mm/aaaa
 cell('Écarts','E-901','Date','05/12/2026');await p.evaluate(()=>gsPull(true));
 assert(await p.evaluate(()=>db.ec[0].date==='2026-12-05'),'date tapée « 05/12/2026 » convertie');
 // Contrôles équip. : le poids tapé sur PC revient dans le contrôle (cas d'Othman)
 cell('Contrôles équip.','cd:2026-12|0#U1','Poids relevé (kg)',5);cell('Contrôles équip.','cd:2026-12|0#U1','Remarque','Plombage OK');
 cell('Contrôles équip.','cd:2026-12|0#U1','Points conformes','99 / 99');/* colonne calculée : ignorée */
 cell('Permis','pm:TW1#0','N° permis','P-77');cell('Permis','pm:TW1#0','Statut','Clôturé');
 cell('Conformité DGPC','cf:R1#x1','Résultat','Non conforme');cell('Conformité DGPC','cf:R1#x1','Remarque','Exercice en retard');
 const n4=await p.evaluate(()=>gsPull(true));await p.waitForTimeout(300);
 const q=await p.evaluate(()=>({r:db.cd['2026-12|0'].U1,pm:db.tw[0].pm[0],cf:db.cf[0]}));
 assert(q.r.w==='5'&&q.r.o==='Plombage OK','Contrôles équip. : poids et remarque reviennent dans le contrôle');
 assert(q.pm.num==='P-77'&&q.pm.st==='done','Permis : n° et statut');
 assert(q.cf.res.x1==='NC'&&q.cf.n==='Exercice en retard','Conformité DGPC : résultat et remarque');
 assert(n4===6,'6 modifications, la colonne calculée est ignorée ('+n4+')');
 // ligne ajoutée à la main dans le Sheet → nouvel écart (après 1 lecture sans changement), sans doublon
 {const s=G.sheets['Écarts'],r=s.h.map(h=>h==='Description'?'Extincteur manquant':h==='Zone'?'Magasin B':h==='Statut'?'Ouvert':'');s.rows.push(r)}
 {const s=G.sheets['Pression RIA'],r=s.h.map(h=>h==='Zone'?'ADV':h==='Pression (bar)'?2.1:h==='Date'?'2026-12-23':'');s.rows.push(r)}
 const c0=await p.evaluate(()=>db.ec.length);await p.evaluate(()=>gsPull(true));
 assert(await p.evaluate(()=>db.ec.length)===c0,'ligne tout juste tapée : on attend la lecture suivante');
 const n5=await p.evaluate(()=>gsPull(true));await p.waitForTimeout(300);
 const ne=await p.evaluate(()=>({e:db.ec.find(x=>x.desc==='Extincteur manquant'),n:db.ec.length,pr:db.pr.find(x=>x.v===2.1),t:today()}));
 assert(n5===2&&ne.n===c0+1&&ne.e&&/^ECA-/.test(ne.e.id)&&ne.e.z==='Magasin B'&&ne.e.st==='open'&&ne.e.date===ne.t,'nouvelle ligne Écarts → nouvel écart ('+(ne.e&&ne.e.id)+')');
 assert(ne.pr&&ne.pr.s===1&&ne.pr.d==='2026-12-23','nouvelle ligne Pression RIA → nouvelle mesure (zone ADV)');
 assert(G.sheets['Écarts'].rows.every(r=>r[G.sheets['Écarts'].h.indexOf('_oss')]),'après renvoi, la nouvelle ligne a sa référence');
 await p.evaluate(()=>gsPull(true));await p.evaluate(()=>gsPull(true));
 assert(await p.evaluate(()=>db.ec.length)===c0+1,'pas de doublon aux lectures suivantes');
 // ancien script : pas de plantage, l'app demande la mise à jour
 G.old=true;const n3=await p.evaluate(()=>gsPull(true));
 assert(n3===0&&await p.evaluate(()=>gsCfg().v2===false),'ancien script détecté (mise à jour demandée)');
 await p.evaluate(()=>gsDlg());assert(await p.evaluate(()=>/mettez à jour le script/.test($('#dlg').textContent)),'la fenêtre Google Sheets lié le signale');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});

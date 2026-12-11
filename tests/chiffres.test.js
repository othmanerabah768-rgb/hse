// Chiffres des rapports et du dashboard : vérifiés sur des données de test connues (bornes de période, écarts ouverts / clôturés,
// retards, checklists, dernière mesure de pression, parc d'extincteurs).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof drawRapportP==='function'&&typeof render==='function'&&typeof db!=='undefined'&&db&&db.mat,null,{timeout:20000});await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{
  const keep={};['ec','am','pr','cd','ck','mat','hol','inc','fm','sim','tw'].forEach(k=>keep[k]=db[k]);const _save=save;save=()=>{};
  const out={};
  try{
  // ---- période fixe : octobre 2026 ----
  db.hol=[];db.ck={};db.cd={};
  db.ec=[
   {id:'E1',date:'2026-10-01',st:'open',g:'1 · Urgente'},                    // créé le 1er jour, encore ouvert
   {id:'E2',date:'2026-10-31',st:'done',dd:'2026-11-02',g:'2 · Importante'}, // créé le dernier jour, clôturé en novembre -> ouvert fin octobre
   {id:'E3',date:'2026-09-30',st:'done',dd:'2026-10-31',g:'3 · Faible'},     // créé en septembre, clôturé le dernier jour d'octobre
   {id:'E4',date:'2026-11-01',st:'open'},                                     // créé en novembre : hors période
   {id:'E5',date:'2026-09-10',st:'open',ech:'2026-10-05'},                    // ouvert, échéance dépassée -> en retard fin octobre
   {id:'E6',date:'2026-09-10',st:'done',dd:'2026-09-20'},                     // clôturé avant la période
   {id:'E7',st:'open'}];                                                      // ancien écart importé sans date : ouvert
  db.am=[{id:'A1',date:'2026-10-15',st:'open',ech:'2026-10-31'}];            // échéance le dernier jour : pas en retard ce jour-là
  const T=rpData('2026-10-01','2026-10-31'),O=rpOpen('2026-10-31');
  out.ecC=T.ecC.map(e=>e.id).sort().join(',');out.ecD=T.ecD.map(e=>e.id).join(',');
  out.ecO=O.ecO.map(e=>e.id).sort().join(',');out.lt=O.lt.map(e=>e.id).join(',');out.amO=O.amO.length;
  out.old=O.ecO.filter(e=>String(e.date||'').slice(0,10)<'2026-10-01').map(e=>e.id).sort().join(',');
  out.lateAt=[lateAt({ech:'2026-10-05'},'2026-10-31'),lateAt({ech:'2026-10-31'},'2026-10-31'),lateAt({},'2026-10-31')].join(',');
  // ---- pression : le matin avant l'après-midi le même jour ----
  const t=today(),y=addD(t,-1);
  db.pr=[{s:0,d:y,p:AP,v:3.1},{s:0,d:y,p:MA,v:2.0}];
  const L=nextPr(0).L;out.lastPr=L&&L.v;out.nextP=nextPr(0).p;
  // ---- checklists du mois : 8 zones affichées, jamais plus de 100 % ----
  const cm=t.slice(0,7);db.cd[cm+'|0']={zzz_supprime:{s:'C',nc:[]},yyy_supprime:{s:'C',nc:[]}};
  // ---- parc : un extincteur dont l'échéance est dans moins de 6 mois reste en règle ----
  const ym=new Date();ym.setMonth(ym.getMonth()-(240-3));const dfab=String(ym.getMonth()+1).padStart(2,'0')+'/'+ym.getFullYear();
  db.mat=[{u:'x1',c:'Extincteur',t:'ABC 6 kg',n:'1',d:'01/'+new Date().getFullYear(),z:'Métallurgie'},{u:'x2',c:'Extincteur',t:'ABC 6 kg',n:'2',d:dfab,z:'Métallurgie'},{u:'x3',c:'Extincteur',t:'ABC 6 kg',n:'3',d:'01/1990',z:'Métallurgie'}];
  out.st=db.mat.map(x=>st(x).k).join(',');
  const m=document.createElement('div');viewDh(m);
  out.zbars=m.querySelectorAll('.zbar').length;out.zmax=Math.max(...[...m.querySelectorAll('.zbar span:last-child')].map(s=>parseInt(s.textContent)));
  out.parc=([...m.querySelectorAll('.meta')].find(d=>/Extincteurs en règle/.test(d.textContent))||{}).textContent||'';
  out.kpi=[...m.querySelectorAll('.kpi .n')].map(d=>d.textContent).join('|');
  // ---- incidents, formations, travaux ----
  db.inc=[{id:'I1',typ:'Accident sans arrêt',date:addD(t,-10),st:'done',jr:0},{id:'I2',typ:'Accident avec arrêt',date:addD(t,-40),st:'open',jr:3},{id:'I3',typ:'Quasi-accident',date:t,st:'open'}];
  const I=incStats();out.inc=[I.n,I.op,I.acc,I.sans,I.jr,I.cm>=1].join(',');
  out.dAgo=[dAgo(addD(t,-10)),dAgo('2026-03-20')===Math.round((PD(today())-PD('2026-03-20'))/864e5)].join(',');
  const yr=t.slice(0,4);db.fm=[{date:yr+'-01-10',typ:'Incendie',part:[{n:'Ali'},{n:'Sara'}]},{date:yr+'-01-11',typ:'Incendie',part:[{n:'Ali'},{}]},{date:yr+'-01-12',typ:'SST',np:5},{date:(+yr-1)+'-12-01',typ:'SST',np:9}];
  const F=fmStats();out.fm=[F.n,F.pp].join(',');
  db.tw=[{id:'W1',date:addD(t,-5),st:'open',pm:[{k:'feu',st:'open',d:addD(t,-5)},{k:'feu',st:'open',d:t,ph:'x'}]},{id:'W2',date:addD(t,-9),st:'done',dd:t,pm:[{k:'feu',st:'open',d:addD(t,-9)}]}];
  const W=twStats();out.tw=[W.op,W.pop,W.late,W.nc,W.dm].join(',');
  }finally{Object.assign(db,keep);save=_save}
  return out});
 assert(r.ecC==='E1,E2','écarts créés en octobre : 1er et dernier jour inclus, novembre exclu ('+r.ecC+')');
 assert(r.ecD==='E3','écarts clôturés en octobre ('+r.ecD+')');
 assert(r.ecO==='E1,E2,E5,E7','écarts ouverts au 31 octobre : clôturé en novembre compté, sans date compté ('+r.ecO+')');
 assert(r.old==='E5,E7','écarts encore ouverts créés avant la période, y compris sans date ('+r.old+')');
 assert(r.lt==='E5'&&r.amO===1,'actions en retard au 31 octobre : échéance du jour pas en retard ('+r.lt+')');
 assert(r.lateAt==='true,false,false','lateAt : même règle que late()');
 assert(r.lastPr===3.1&&r.nextP==='matin','dernière mesure de pression = celle de l’après-midi ('+r.lastPr+', prochaine : '+r.nextP+')');
 assert(r.zbars===8,'dashboard : les 8 checklists ont leur barre ('+r.zbars+')');
 assert(r.zmax<=100,'dashboard : aucune barre de checklist au-dessus de 100 % ('+r.zmax+')');
 assert(r.st==='ok,soon,rempl','états des extincteurs ('+r.st+')');
 assert(/en règle : 2 \/ 3/.test(r.parc)&&/dont 1 à échéance/.test(r.parc),'parc : échéance < 6 mois compté en règle ('+r.parc+')');
 assert(r.kpi.split('|')[0]==='4','dashboard : écarts ouverts aujourd’hui ('+r.kpi+')');
 assert(r.inc==='3,2,2,10,3,true','incidents : total, ouverts, accidents, jours sans accident, jours d’arrêt ('+r.inc+')');
 assert(r.dAgo==='10,true','jours écoulés : arrondis (changement d’heure) ('+r.dAgo+')');
 assert(r.fm==='3,7','formations de l’année et personnes formées uniques + effectifs sans liste ('+r.fm+')');
 assert(r.tw==='1,2,1,1,1','travaux : en cours, permis ouverts, en retard, sans copie, terminés ce mois ('+r.tw+')');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

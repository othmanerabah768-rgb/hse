// v242 : permis sans heure de fin → à la clôture, « Fin » = heure de clôture (Sheet / Excel / fiche).
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof twFinFill==='function'&&db&&db.ec,null,{timeout:15000});await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  const hm=iso=>twFinHM(iso);
  const x={id:'TW-T',date:today(),svc:'Euromel',desc:'Test',st:'open',pm:[twNewPm('hau',{svc:'Euromel'}),twNewPm('chd',{svc:'Euromel'}),twNewPm('aut',{svc:'Euromel'})]};
  x.pm[0].h1='08:00';x.pm[1].h1='08:00';x.pm[1].h2='11:15';x.pm[2].h1='09:00';
  twAll().push(x);
  // 1) clôture d'un permis sans heure fin (comme le bouton « ✔ Clôturer le permis »)
  const a=x.pm[0];a.st='done';a.fin='2026-12-21T14:37:00';save();
  const o={auto:a.h2};
  // 2) heure fin déjà saisie → gardée
  const b=x.pm[1];b.st='done';b.fin='2026-12-21T16:00:00';save();o.kept=b.h2;
  // 3) rouvrir → l'heure automatique part
  a.st='open';delete a.fin;save();o.reopen=a.h2;
  // 4) heure auto corrigée à la main puis rouvert → gardée
  a.st='done';a.fin='2026-12-21T15:05:00';save();o.auto2=a.h2;a.h2='15:30';save();a.st='open';delete a.fin;save();o.manual=a.h2;
  // 5) ancien permis déjà clôturé sans heure fin → complété
  const c3=x.pm[2];c3.st='done';c3.fin='2026-12-20T17:45:00';o.legacy=twFinFill()>0&&c3.h2;
  db.tw=twAll().filter(q=>q!==x);save();
  return o});
 assert(r.auto==='14:37','permit closed without end time → Fin = closing time');
 assert(r.kept==='11:15','end time typed by hand is kept');
 assert(r.reopen==='','reopening removes the automatic end time');
 assert(r.auto2==='15:05'&&r.manual==='15:30','automatic end time edited by hand is kept after reopening');
 assert(r.legacy==='17:45','old closed permits get their end time from the closing time');
 assert(!errs.length,'no page errors '+errs.join(' | '));
 await br.close()})();

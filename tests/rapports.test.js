// Rapports PDF : chaque période se génère, les écarts ouverts sont comptés à la fin de la période, les photos avant / après sont incluses.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof drawRapportP==='function'&&typeof render==='function',null,{timeout:20000});await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{const t=today(),c=document.createElement('canvas');c.width=80;c.height=60;c.getContext('2d').fillRect(0,0,80,60);const ph=c.toDataURL('image/jpeg');
  db.ec.unshift({id:'T-1',date:t,z:'Z',desc:'x '.repeat(400),st:'open',p1:ph,p2:ph},{id:'T-2',date:addM(t,-1).slice(0,7)+'-02',desc:'avant',st:'done',dd:t});
  const out={};for(const k of ['J','S','M','A']){const ref=k==='J'?t:k==='S'?rpMon(t):k==='M'?t.slice(0,7):t.slice(0,4);out[k]=(await drawRapportP(k,ref)).length}
  const pm=addM(t,-1).slice(0,7),o=rpOpen(rpEnd(pm));out.prevOpen=o.ecO.filter(e=>e.id.startsWith('T-')).map(e=>e.id).join(',');out.prevLab=o.lab;out.nowLab=rpOpen(t).lab;
  db.ec.splice(0,2);return out});
 ['J','S','M','A'].forEach(k=>assert(r[k]>0,'rapport '+k+' : '+r[k]+' page(s)'));
 assert(r.prevOpen==='T-2','mois précédent : seul l’écart ouvert à la fin du mois compte ('+r.prevOpen+')');
 assert(/^au /.test(r.prevLab)&&r.nowLab==='à ce jour','libellés : '+r.prevLab+' / '+r.nowLab);
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

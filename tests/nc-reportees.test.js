// NC reportées : une NC non corrigée d'une checklist reste NC le mois suivant, jusqu'à sa correction.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof ncCarry==='function'&&typeof render==='function'&&typeof db!=='undefined'&&db&&db.mat,null,{timeout:20000});await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const out={},t=today(),cm=t.slice(0,7),pm=addM(t,-1).slice(0,7),i=0;
  let x=eqOf(i).find(z=>famOf(z)==='ria');if(!x){x={u:'tRIA',t:'RIA 33/30',n:'99',z:CKZ[0][0],c:'RIA'};db.mat.push(x)}
  const pk=pm+'|'+i,key=cm+'|'+i;delete (db.cd[key]||{})[x.u];
  // mois précédent : NC sur un critère -> écart créé
  ckWrite(pk,i,x,{s:'NC',nc:['x1'],w:'',o:''});const e=db.ec.find(z=>z.ckk===pk+'|'+x.u);out.ec=!!e&&e.st==='open';
  ncCarry(cm);const r1=(db.cd[key]||{})[x.u];out.carried=!!r1&&r1.s==='NC'&&r1.ca===1&&r1.cr===pm;
  out.noDup=db.ec.filter(z=>(z.ckk||'').endsWith('|'+x.u)&&z.st!=='done').length;
  // re-contrôle NC ce mois : réutilise l'écart d'origine, pas de doublon
  ckWrite(key,i,x,{s:'NC',nc:['x1'],w:'',o:''});out.noDup2=db.ec.filter(z=>(z.ckk||'').endsWith('|'+x.u)&&z.st!=='done').length;
  // corrigée : conforme ce mois -> écart d'origine clôturé
  ckWrite(key,i,x,{s:'C',nc:[],w:'',o:''});out.closed=e.st==='done';ncCarry(cm);out.stayC=db.cd[key][x.u].s==='C';
  // clôture depuis le plan d'action : la NC reportée disparaît
  delete db.cd[key][x.u];e.st='open';delete e.dd;ncCarry(cm);out.back=!!db.cd[key][x.u]&&db.cd[key][x.u].ca===1;
  e.st='done';ncCarry(cm);out.gone=!db.cd[key][x.u];
  view='cz';S.cz={i,key,q:String(x.n)};e.st='open';render();out.ui=!!document.querySelector('.ncr')&&/Corrigée/.test(document.body.textContent);
  db.ec=db.ec.filter(z=>z!==e);delete db.cd[pk][x.u];delete db.cd[key][x.u];return out});
 assert(r.ec,'NC du mois précédent : écart ouvert');
 assert(r.carried,'NC reportée dans la checklist du mois en cours');
 assert(r.noDup===1&&r.noDup2===1,'pas d’écart en double ('+r.noDup+','+r.noDup2+')');
 assert(r.closed&&r.stayC,'conforme ce mois : écart d’origine clôturé');
 assert(r.back&&r.gone,'écart clôturé dans le plan d’action : la NC n’est plus reportée');
 assert(r.ui,'affichage « Non corrigée depuis » + bouton Corrigée');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

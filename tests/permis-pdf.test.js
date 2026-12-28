// v263 : permis en PDF avec la mise en page des formulaires. Données fictives.
const {chromium}=require('playwright');const fs=require('fs');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const br=await chromium.launch(),c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844},acceptDownloads:true});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage(),errs=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof pfShow==='function'&&db&&db.ec);await p.waitForTimeout(1300);
 /* tout texte dessiné est noté pour vérifier ce qui sort sur la feuille */
 const R=await p.evaluate(async()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();const P=CanvasRenderingContext2D.prototype,ft=P.fillText,wide=[];let T=[];P.fillText=function(t,x,y){T.push(String(t));if(x+this.measureText(t).width>1185||x<60)wide.push(t);return ft.apply(this,arguments)};
  db.ctc={resp:'',urg:['Infirmier : 3333']};const o={};
  for(const k of Object.keys(PFD)){const x={svc:'Société Test',dem:'Karim Exemple',date:'2026-12-28',heure:'08:15',z:'Zone A',desc:'Travail court'},m=twNewPm(k,x);m.d='2026-12-28';m.h1='08:30';m.h2='11:45';m.eq=['N1','N2','N3','N4','N5','N6','N7','N8'];TWT[k].G.forEach(g=>{m.g[g.k]=(g.o||[]).slice();if(g.t)m.go[g.k]='LIBRE-'+g.k});
   T=[];const n=(await pfPages(x,m)).length;o[k]={n,t:T.join('\n')};
   x.desc='mot '.repeat(500)+'FINDUTEXTE '+'W'.repeat(400);T=[];o[k].n2=(await pfPages(x,m)).length;o[k].fin=T.join(' ').includes('FINDUTEXTE');
   T=[];o[k].vide=(await pfPages({},{k})).length}
  T=[];const x={svc:'S'},m=twNewPm('con',x);m.x={dd:'28/12/2026 11h30'};await pfPages(x,m);o.dd=T.slice();T=[];m.x={dd:'après la pause'};await pfPages(x,m);o.dl=T.includes('après la pause');
  const pts={};for(let i=0;i<18;i++)pts['p'+i]='Oui';T=[];o.har=(await pfPagesHar({},{},{u:'N1',ctl:'N2',pts,cc:{h:'Conforme'}})).length;P.fillText=ft;o.wide=wide;return o});
 for(const k of ['hau','feu','chi','net','con']){const r=R[k];assert(r&&r.t.includes('Karim Exemple')===(k!=='con')&&/N8/.test(r.t),k+' : rempli, équipe entière');assert(['ri','mp','ep'].every(g=>!r.t.includes('undefined')&&(!new RegExp('LIBRE').test(r.t)?false:true)),k+' : « autre » recopié');assert(r.n2>1&&r.fin,k+' : texte trop long continué sur la page Suite');assert(r.vide===1,k+' : permis vide sur une page')}
 assert(/Infirmier : 3333/.test(R.feu.t)&&!/3333/.test(R.chi.t),'urgences : contacts de l’app, seulement sur les formulaires qui les portent');
 assert(['28','12','2026','11','30'].every(a=>R.dd.includes(a))&&R.dl,'date de déconsignation lue, sinon recopiée');assert(R.har===1,'fiche harnais');assert(!R.wide.length,'rien ne sort de la feuille '+JSON.stringify(R.wide.slice(0,4)));
 /* boutons */
 await p.evaluate(()=>{const x={id:'t1',svc:'Société Test',date:today(),z:'Zone A',st:'open',pm:[]},m=twNewPm('hau',x);m.fn=[{id:'f1',u:'Ali Un',pts:{},cc:{}}];x.pm.push(m);const d=document.createElement('div');d.id='tz';d.appendChild(twPmCard(x,m));document.getElementById('main').prepend(d)});
 assert(await p.locator('#tz button:has-text("PDF")').count()===2,'boutons permis + fiche harnais');await p.click('#tz button:has-text("Permis en PDF")');await p.waitForSelector('dialog[open] .scnv');if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/apercu.png'});
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('dialog[open] .btn.pri:has-text("PDF")')]),f=fs.readFileSync(await dl.path());assert(f.slice(0,5)=='%PDF-'&&f.length>50000,'PDF téléchargé');
 assert(!errs.length,'aucune erreur JS '+errs.join('|'));await br.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});

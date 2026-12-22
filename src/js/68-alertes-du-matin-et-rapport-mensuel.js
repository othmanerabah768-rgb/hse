/* ===== v228 : alertes du matin et rapport mensuel auto ===== */
/* 1) Brief du matin : l'app prépare les messages des 7 prochains jours dans IndexedDB « oss-nt » (clé « plan »).
      sw.js les affiche avec periodicsync (Chrome Android, app installée) même si l'app est fermée ; sinon à l'ouverture.
      « shown » = dernier jour affiché, commun à l'app et au service worker : jamais deux fois le même jour.
   2) Rapport mensuel : à partir du 1er, le PDF du mois précédent part tout seul dans Google Drive
      (script du Sheet lié si installé, sinon Google Drive connecté ; si Google demande une confirmation, un seul bouton). */
function ntIdb(){return new Promise((ok,ko)=>{const r=indexedDB.open('oss-nt',1);r.onupgradeneeded=()=>{try{r.result.createObjectStore('k')}catch(_){}};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
async function ntGet(k){const d=await ntIdb();try{return await new Promise((ok,ko)=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)})}finally{d.close()}}
async function ntPut(k,v){const d=await ntIdb();try{await new Promise((ok,ko)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=ok;t.onerror=()=>ko(t.error)})}finally{d.close()}}
const ntOn=()=>{const c=rmGet();return !!(c.on&&c.mb!==false)};
/* ce qu'il y a à faire le jour D (D = aujourd'hui ou un des 6 jours suivants) */
function ntDay(D){const t=today(),L=[],add=(ic,tx)=>L.push(ic+' '+tx),T=f=>{try{f()}catch(_){}};
const A=[...db.ec,...db.am].filter(x=>x.st!=='done');
T(()=>{const p1=db.ec.filter(x=>x.st!=='done'&&gr(x)===1).length;if(p1)add('🔴',p1+' écart(s) P1 ouvert(s)')});
T(()=>{const n=A.filter(x=>x.ech&&String(x.ech).slice(0,10)<D).length;if(n)add('⏰',n+' action(s) en retard')});
T(()=>{const n=A.filter(x=>{const e=String(x.ech||'').slice(0,10);return e&&e>=D&&e<=addD(D,2)}).length;if(n)add('📅',n+' action(s) à échéance sous 2 jours')});
T(()=>{const n=twAll().filter(x=>x.st!=='done').reduce((s,x)=>s+x.pm.filter(p=>p.st!=='done'&&twDays(p,x)+dDiff(t,D)>=3).length,0);if(n)add('🛠',n+' permis ouvert(s) depuis 3 jours ou plus')});
T(()=>{const R=rcList(),o=R.filter(x=>x.due<D).length,s=R.filter(x=>x.due>=D&&x.due<=addD(D,7)).length;if(o)add('🎓',o+' recyclage(s) en retard');if(s)add('🎓',s+' recyclage(s) cette semaine')});
T(()=>{const z=REF.filter((_,i)=>nextPr(i).d<=D).map(r=>r.n);if(z.length)add('💧','Pression RIA : '+z.join(', '))});
T(()=>{if(simAll().some(x=>x.st==='plan'&&x.date&&x.date<=D))add('🔥','Simulation prévue')});
T(()=>{const m=D.slice(0,7),dd=+D.slice(8);if(m===t.slice(0,7)){const r=CKN.filter((_,i)=>!(db.ck||{})[m+'|'+i]).length;if(r&&dd>=20)add('✅',r+' checklist(s) à finir avant la fin du mois');if(c8Due(m)&&!(db.ck||{})[m+'|7']&&dd>=15)add('🧯','Contrôle trimestriel des chariots à mousse')}});
T(()=>{if(D===t){const n=db.ec.filter(efDue).length;if(n)add('🔍',n+' contrôle(s) d’efficacité à faire')}});
T(()=>{const n=(db.tk||[]).filter(x=>!x.f&&x.d&&x.d<=D).length;if(n)add('📝',n+' tâche(s)')});
return L}
const dDiff=(a,b)=>Math.round((PD(b)-PD(a))/864e5);
function ntPlan(){const c=rmGet(),t=today(),days={};for(let i=0;i<7;i++){const D=addD(t,i);let work=true;try{work=rjWork(D)}catch(_){}if(!work)continue;const L=ntDay(D);
days[D]={t:L.length?'☀️ Bonjour — '+L.length+' point'+(L.length>1?'s':'')+' à voir aujourd’hui':'☀️ Bonjour — rien d’urgent aujourd’hui ✅',b:L.length?L.slice(0,6).join('\n')+(L.length>6?'\n… et '+(L.length-6)+' autre(s)':''):'Bonne journée !'}}
return {on:ntOn()&&!!window.Notification&&Notification.permission==='granted',time:c.time||'08:00',days}}
let ntLast='';
async function ntSync(){if(!db)return;try{const p=ntPlan(),s=JSON.stringify(p);if(s!==ntLast){await ntPut('plan',p);ntLast=s}}catch(_){}}
async function ntReg(){try{if(!('serviceWorker' in navigator))return 'no';const r=await navigator.serviceWorker.ready;if(!r||!('periodicSync' in r))return 'no';
try{const s=await navigator.permissions.query({name:'periodic-background-sync'});if(s.state!=='granted')return 'perm'}catch(_){}
await r.periodicSync.register('oss-brief',{minInterval:4*3600e3});return 'ok'}catch(_){return 'no'}}
/* app ouverte : même brief, une seule fois par jour (partagé avec sw.js) */
async function ntCheck(){if(!db||!ntOn()||!window.Notification||Notification.permission!=='granted')return;try{const t=today(),c=rmGet(),now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
if(hm<(c.time||'08:00'))return;if(await ntGet('shown')===t)return;const p=ntPlan(),x=p.days[t];if(!x)return;await ntPut('shown',t);notify(x.t,x.b,'oss-brief')}catch(_){}}
/* le brief remplace les rappels séparés (tournée, pression, checklists, retards) : les tâches à heure fixe restent */
remList=(function(old){return function(all){const L=old(all);if(all||!ntOn())return L;return L.filter(r=>!['tour','pr','ck','ret','soon'].includes(r[0]))}})(remList);
remBox=(function(old){return function(){const w=old(),c=rmGet();if(!c.on||!window.Notification)return w;
const g=stGrp('☀️ Brief du matin',w);g.appendChild(stRow('☀️','Un seul message chaque matin','Retards, permis, recyclages, pression RIA, checklists, tâches',stSw(()=>c.mb!==false,v=>{c.mb=v;rmSet(c);ntSync();backupDlg('rem')}),STC.rem));
if(c.mb!==false){const n=stNote('Vérification…');w.appendChild(n);ntReg().then(s=>{n.textContent=s==='ok'?'✅ Arrive même si l’application est fermée (Android choisit le moment exact, peu après l’heure du rappel).':s==='perm'?'ℹ️ Pour le recevoir application fermée : installez OSS sur l’écran d’accueil (Chrome → ⋮ → Installer l’application). En attendant, il arrive à l’ouverture.':'ℹ️ Ce navigateur ne permet pas les messages application fermée : le brief arrive à l’ouverture de l’application.'});
g.appendChild(stAct('👀','Voir le brief d’aujourd’hui','Envoyer maintenant',()=>{const x=ntPlan().days[today()]||{t:'☀️ Bonjour',b:'Jour de repos 😴'};notify(x.t,x.b,'oss-brief')},STC.rem))}
return w}})(remBox);
setInterval(()=>{ntSync();ntCheck()},60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){ntSync();ntCheck()}});
setTimeout(()=>{ntSync();ntCheck();if(ntOn())ntReg()},5000);

/* ---------- 2) rapport mensuel automatique dans Google Drive ---------- */
const rpaCfg=()=>{try{return Object.assign({on:true},JSON.parse(LS.g('oss-rpa')||'{}'))}catch(_){return {on:true}}};
const rpaSv=o=>LS.s('oss-rpa',JSON.stringify(o));
const rpaPrev=()=>addM(today().slice(0,7)+'-01',-1).slice(0,7);
const rpaWhere=()=>{const g=gsCfg();return g.url&&g.tok?'sheet':ggCid()?'drive':''};
function rpaB64(bl){return new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>ko(r.error);r.readAsDataURL(bl)})}
/* gesture = l'utilisateur vient de toucher un bouton (Google peut ouvrir sa fenêtre) */
async function rpaSend(m,gesture){const R=rpRange('M',m),nm='Rapport-SST-'+R.file+'.pdf',bl=mkPdf(await drawRapportP('M',m));
const g=gsCfg();if(g.url&&g.tok){try{const r=await fetch(g.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:g.tok,action:'pdf',folder:'OSS Rapports',name:nm,b64:await rpaB64(await bl)}),redirect:'follow'});const j=await r.json();if(j&&j.ok&&j.url)return {via:'sheet',url:j.url,lab:R.lab}}catch(_){}}
if(ggCid()&&(gesture||(GG.tok&&Date.now()<GG.exp-60000))){const root=await ggFolder('OSS'),fd=await ggFolder('Rapports',root),j=await ggUp(nm,await bl,'application/pdf',fd,ggGet('rp-'+m)||'');ggSet('rp-'+m,j.id);return {via:'drive',url:j.webViewLink||'',lab:R.lab}}
return null}
function rpaDone(m,res){const c=rpaCfg();c.m=m;c.url=res.url;c.via=res.via;c.at=Date.now();rpaSv(c);toast('📄 Rapport de '+res.lab+' enregistré dans Google Drive ✅','cheer')}
async function rpaAuto(){try{if(!db)return;const c=rpaCfg(),m=rpaPrev(),t=today();if(!c.on||c.m===m||c.try===t||!rpaWhere())return;
c.try=t;rpaSv(c);const res=await rpaSend(m,false);if(res){rpaDone(m,res);return}
if(!ggCid())return;const d=$('#dlg');if(d.open)return;const lab=rpRange('M',m).lab;
ask('📄 Le rapport mensuel de '+lab+' est prêt.\n\nL’enregistrer dans Google Drive (dossier OSS → Rapports) ?',async()=>{try{toast('⏳ Envoi du rapport…');const r=await rpaSend(m,true);if(r)rpaDone(m,r);else info('Envoi impossible.')}catch(e){info((e&&e.message)||'Envoi impossible.')}},'Enregistrer')}catch(_){}}
setTimeout(rpaAuto,15000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(rpaAuto,4000)});
viewRp=(function(old){return function(m){old(m);try{if((S.rp||{}).k!=='M')return;const c=rpaCfg(),wh=rpaWhere(),bx=el('div','rpa');
const top=el('div','rpah');top.append(el('b',null,'🤖 Rapport mensuel automatique'));const sw=el('button','iasw'+(c.on?' on':''));sw.type='button';sw.append(el('i'));sw.onclick=()=>{const o=rpaCfg();o.on=!o.on;rpaSv(o);render()};top.appendChild(sw);bx.appendChild(top);
bx.appendChild(el('div','meta',!c.on?'Désactivé.':!wh?'Connectez Google Drive ou le Sheet lié (Paramètres → Outils) : le 1er de chaque mois, le PDF du mois précédent y sera enregistré tout seul.':'Le 1er de chaque mois, le PDF du mois précédent est enregistré dans Google Drive ('+(wh==='sheet'?'dossier « OSS Rapports », via le Sheet lié':'dossier OSS → Rapports')+').'));
if(c.m){const l=el('div','meta','Dernier envoyé : '+rpRange('M',c.m).lab+' · '+ggWhen(String(c.at||0)));if(c.url){const a=el('a',null,' Ouvrir ↗');a.href=c.url;a.target='_blank';a.rel='noopener';l.appendChild(a)}bx.appendChild(l)}
if(wh){const ref=S.rp.r.M,b=el('button','btn sm','☁️ Envoyer ce mois-ci au Drive maintenant');b.onclick=async()=>{b.disabled=true;b.textContent='⏳ Envoi…';try{const r=await rpaSend(ref,true);if(r){if(ref===rpaPrev())rpaDone(ref,r);else toast('📄 Rapport de '+r.lab+' enregistré dans Google Drive ✅','cheer')}else info('Envoi impossible : vérifiez la connexion Google.')}catch(e){info((e&&e.message)||'Envoi impossible.')}b.disabled=false;b.textContent='☁️ Envoyer ce mois-ci au Drive maintenant'};bx.appendChild(b)}
const sub=m.querySelector('.sub');if(sub)sub.after(bx);else m.appendChild(bx)}catch(_){}}})(viewRp);

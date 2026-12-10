/* ===== v104 : Détection incendie (inventaire, visites LFS, registre) — APSAD R7 éd. 1999 ===== */
const DET_T=[['DM','Déclencheur manuel','🔴'],['TH','Détecteur thermique','🌡️'],['OP','Détecteur optique','👁️'],['FU','Détecteur de fumée','💨'],['LI','Détecteur linéaire','📏'],['CT','Caméra thermique','🎥'],['SI','Sirène','📢'],['CE','Centrale','🖥️']];
const DET_EV=[['alarme','🔥','Alarme feu'],['intempestive','🔔','Alarme intempestive'],['derangement','⚠️','Dérangement'],['arret','⛔','Arrêt (installation ou zone)'],['remise','✅','Remise en service'],['maint','🔧','Maintenance / intervention'],['mesure','👷','Mesure compensatoire (gardiennage…)'],['essai','🧪','Essai hebdomadaire de l’alarme']];
const detDB=()=>{const d=db.det||(db.det={});d.eq=d.eq||[];d.vis=d.vis||[];d.ev=d.ev||[];d.cfg=Object.assign({m:6,by:'LFS Maroc',ms:'',rv:''},d.cfg||{});return d};
const detT=k=>DET_T.find(t=>t[0]===k)||[k,k||'Équipement','🔔'];
const detEvT=k=>DET_EV.find(t=>t[0]===k)||[k,'•',k];
const detHrs=e=>(Date.now()-new Date(e.d+'T'+(e.h||'00:00')).getTime())/36e5;
function detStats(){const D=detDB(),A=D.vis.slice().sort((a,b)=>b.date.localeCompare(a.date)),l=A[0],nx=l?addM(l.date,D.cfg.m):'',t=today(),ok=D.eq.filter(x=>x.lt&&x.lt>=addM(t,-12)).length;
return {n:A.length,last:l,next:nx,late:!!nx&&nx<t,soon:!!nx&&nx>=t&&nx<=addD(t,30),ok,tot:D.eq.length,hs:D.eq.filter(x=>x.hs).length,m:D.cfg.m}}
function detOpenArrets(){const o={};detDB().ev.slice().sort((a,b)=>(a.d+(a.h||'')).localeCompare(b.d+(b.h||''))).forEach(e=>{const k=e.z||'—';if(e.ty==='arret')o[k]=e;else if(e.ty==='remise')delete o[k]});return Object.entries(o).map(([z,e])=>({z,e,h:detHrs(e)}))}
function detZones(){const o={},lim=addD(today(),-90);detDB().ev.forEach(e=>{if(e.d<lim)return;const z=e.z||'—',r=o[z]||(o[z]={z,a:0,i:0,dr:0});if(e.ty==='alarme')r.a++;else if(e.ty==='intempestive')r.i++;else if(e.ty==='derangement')r.dr++});return Object.values(o).sort((a,b)=>(b.i+b.dr+b.a)-(a.i+a.dr+a.a))}
function detRevueDue(){const D=detDB();return D.eq.length>0&&(!D.cfg.rv||D.cfg.rv<addD(today(),-30))}
function detHub(it){const D=detDB();if(!D.eq.length&&!D.vis.length&&!D.ev.length)return;const S_=detStats();
if(D.eq.some(x=>x.k==='SI'||x.k==='CE')&&!D.ev.some(e=>e.ty==='essai'&&e.d>=addD(today(),-7)))it.push('Détection : essai hebdomadaire de l’alarme (IT 248)');
detOpenArrets().filter(a=>a.h>12).forEach(a=>it.push('Détection : arrêt de '+Math.floor(a.h)+' h ('+a.z+') — informer les pompiers, surveillance renforcée'));
if(S_.late)it.push('Visite détection en retard ('+frs(S_.next)+')');else if(S_.soon)it.push('Visite détection bientôt ('+frs(S_.next)+')');
if(detRevueDue())it.push('Détection : revue de l’historique de la centrale');
if(D.eq.length&&rjDX()>=20&&!(D.cx||{})[today().slice(0,7)])it.push('Détection : contrôle mensuel de l’exploitant')}
function detPlan(){const D=detDB();const L=D.eq.filter(x=>['TH','OP','FU','LI','CT'].includes(x.k)).slice().sort((a,b)=>(a.lt||'').localeCompare(b.lt||'')||String(a.z||'').localeCompare(String(b.z||''),'fr',{numeric:true})||(parseInt(a.n)||0)-(parseInt(b.n)||0));return {all:L.length,pick:L.slice(0,Math.ceil(L.length/2))}}
function detPlanTxt(){const P=detPlan(),Z={};P.pick.forEach(x=>{(Z[x.z||'—']=Z[x.z||'—']||[]).push(detT(x.k)[1].replace('Détecteur ','')+' '+x.n)});const L=['🔔 *Plan de la prochaine visite détection*',P.pick.length+' détecteur(s) sur '+P.all+' (les plus anciens d’abord — R7 §6.3.3 : la moitié par visite)'];Object.entries(Z).forEach(([z,a])=>L.push('• '+z+' : '+a.join(', ')));return L.join('\n')}
function detVisTxt(c){const D=detDB(),R=Object.entries(c.res||{}),nc=R.filter(([u,r])=>r.s!=='C'),L=['*Visite détection incendie '+c.id+'*','Date : '+dq(c.date)];if(c.by)L.push('Société : '+c.by+(c.acc?' · accompagné par '+c.acc:''));L.push('Résultat : '+R.length+' équipement(s) contrôlé(s), '+nc.length+' non conforme(s)');
nc.forEach(([u,r])=>{const x=D.eq.find(a=>a.u===u);if(x)L.push('• '+detT(x.k)[1]+' n° '+x.n+(x.z?' ('+x.z+')':'')+' : '+(r.s==='HS'?'hors service':'NC')+(r.n?' — '+r.n:''))});return L.join('\n')}
function detCfgDlg(){const D=detDB(),d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';d.appendChild(el('h2',null,'⚙ Paramètres détection'));const bd=el('div','fb');d.appendChild(bd);
const mk=(l,v,t)=>{bd.appendChild(el('label',null,l));const i=el('input');i.type=t||'text';i.value=v||'';bd.appendChild(i);return i};
const by=mk('Société de vérification',D.cfg.by),mm=mk('Fréquence des visites (mois) — R7 : au moins tous les 6 mois',D.cfg.m,'number'),ms=mk('Date de mise en service (remise en conformité à 10 ans)',D.cfg.ms,'date');
const row=el('div','row'),ok=el('button','btn pri','Enregistrer'),no=el('button','btn','Annuler');
ok.onclick=()=>{D.cfg.by=by.value.trim()||'LFS Maroc';D.cfg.m=Math.max(1,Math.min(12,parseInt(mm.value)||6));D.cfg.ms=ms.value;save();d.close();render()};no.onclick=()=>d.close();row.append(ok,no);d.appendChild(row);if(!d.open)d.showModal()}
function detEqDlg(x){const D=detDB(),d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';const v=Object.assign({k:'OP',n:'',z:'',l:'',hs:false,note:''},x||{});
d.appendChild(el('h2',null,x?detT(v.k)[2]+' '+detT(v.k)[1]+' n° '+v.n:'🔔 Nouvel équipement'));const bd=el('div','fb');d.appendChild(bd);
bd.appendChild(el('label',null,'Type'));const se=el('select');DET_T.forEach(t=>{const o=el('option',null,t[2]+' '+t[1]);o.value=t[0];se.appendChild(o)});se.value=v.k;bd.appendChild(se);
const mk=(l,val,t)=>{bd.appendChild(el('label',null,l));const i=el('input');i.type=t||'text';i.value=val||'';bd.appendChild(i);return i};
const ni=mk('Numéro',v.n),zi=mk('Zone (numéro sur la centrale, ex. Z12)',v.z),li=mk('Emplacement',v.l);
const dl=el('datalist');dl.id='dtz';[...new Set(D.eq.map(a=>a.z).filter(Boolean))].forEach(z=>{const o=el('option');o.value=z;dl.appendChild(o)});bd.appendChild(dl);zi.setAttribute('list','dtz');
let qi=null;if(!x){qi=mk('Quantité (crée plusieurs d’un coup : numéros qui se suivent)','1','number');bd.appendChild(el('div','meta','Ex. 10 détecteurs, premier numéro 1 → crée 1 à 10 dans la même zone.'))}
const ci=mk('Dernier test (date)',v.lt||'','date'),hw=el('label');hw.style.cssText='display:flex;gap:8px;align-items:center;margin-top:10px';const hc=el('input');hc.type='checkbox';hc.style.cssText='width:auto;flex:none;margin:0';hc.checked=!!v.hs;hw.append(hc,document.createTextNode('Hors service'));bd.appendChild(hw);
const nt=mk('Remarque',v.note);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer'),no=el('button','btn','Annuler');
ok.onclick=()=>{const base={k:se.value,z:zi.value.trim(),l:li.value.trim(),lt:ci.value,hs:hc.checked,note:nt.value.trim()};
if(x){Object.assign(x,base,{n:ni.value.trim()})}else{const q=Math.max(1,Math.min(200,parseInt(qi.value)||1)),n0=parseInt(ni.value),pre=ni.value.trim().replace(/\d+$/,'');for(let i=0;i<q;i++){const nn=q===1?ni.value.trim():(isNaN(n0)?ni.value.trim()+(i+1):pre+(n0+i));D.eq.push(Object.assign({u:uid()},base,{n:nn}))}}
save();d.close();render()};no.onclick=()=>d.close();row.append(ok,no);
if(x){const del=el('button','btn del','Supprimer');del.onclick=()=>ask('Supprimer cet équipement ?',()=>{D.eq=D.eq.filter(a=>a!==x);d.close();save();render()});row.appendChild(del)}
d.appendChild(row);if(!d.open)d.showModal()}
function detVisDlg(x){const D=detDB(),d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';
const v=Object.assign({date:today(),by:D.cfg.by,acc:'',cr:false,res:{}},x||{}),res=JSON.parse(JSON.stringify(v.res||{}));
d.appendChild(el('h2',null,x?'Visite '+x.id:'🔔 Nouvelle visite détection'));const bd=el('div','fb');d.appendChild(bd);
const mk=(l,val,t)=>{bd.appendChild(el('label',null,l));const i=el('input');i.type=t||'text';i.value=val||'';bd.appendChild(i);return i};
const di=mk('Date',v.date,'date'),bi=mk('Réalisée par (société)',v.by),ai=mk('Accompagné par (toi / collègue)',v.acc);
const cw=el('label');cw.style.cssText='display:flex;gap:8px;align-items:center;margin-top:10px';const cc=el('input');cc.type='checkbox';cc.style.cssText='width:auto;flex:none;margin:0';cc.checked=!!v.cr;cw.append(cc,document.createTextNode('Compte rendu de vérification reçu'));bd.appendChild(cw);
const E=D.eq.slice().sort((a,b)=>String(a.z||'').localeCompare(String(b.z||''),'fr',{numeric:true})||String(a.k).localeCompare(String(b.k))||(parseInt(a.n)||0)-(parseInt(b.n)||0));
bd.appendChild(el('div','fs','🔔 Équipements ('+E.length+')'));
if(!E.length)bd.appendChild(el('div','meta','Ajoute d’abord les équipements dans l’onglet Inventaire.'));
const cnt=el('div','meta'),q=el('input');q.type='search';q.placeholder='🔎 Numéro, type ou zone…';bd.append(q,cnt);const box=el('div');bd.appendChild(box);
const upd=()=>{const R=Object.values(res);cnt.textContent=R.length+' / '+E.length+' contrôlés · '+R.filter(r=>r.s!=='C').length+' non conformes'};
const flt=()=>{const w=nrm(q.value.trim());return E.filter(a=>!w||nrm([detT(a.k)[1],a.n,a.z,a.l].join(' ')).includes(w))};
const draw=()=>{box.innerHTML='';let zc='';flt().forEach(a=>{
if((a.z||'—')!==zc){zc=a.z||'—';const h=el('div','meta','📍 '+zc);h.style.cssText='font-weight:700;margin-top:10px';box.appendChild(h)}
const r=res[a.u],c=el('div','note');c.style.cssText='margin-top:6px;border-left:4px solid '+(r?(r.s==='C'?'#2a9d8f':'#e03b3b'):'transparent');
const top=el('div');top.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px';const tt=el('div');tt.append(el('b',null,detT(a.k)[2]+' '+detT(a.k)[1].replace('Détecteur ','Dét. ')+' · n° '+a.n),el('div','meta',(a.l||'')+(a.lt?' · testé '+frs(a.lt):' · jamais testé')));
const bs=el('div');bs.style.cssText='display:flex;gap:6px';[['C','✔'],['NC','✖'],['HS','⛔']].forEach(([s,l])=>{const b=el('button','btn sm'+(r&&r.s===s?' pri':''),l);b.type='button';b.onclick=()=>{if(res[a.u]&&res[a.u].s===s)delete res[a.u];else res[a.u]=Object.assign({},res[a.u]||{},{s});upd();draw()};bs.appendChild(b)});
top.append(tt,bs);c.appendChild(top);
if(r&&r.s!=='C'){const ni=el('input');ni.placeholder='Remarque…';ni.value=r.n||'';ni.oninput=()=>{r.n=ni.value};c.appendChild(ni)}
box.appendChild(c)})};
q.oninput=draw;draw();upd();
const row=el('div','row'),ok=el('button','btn pri','Enregistrer'),all=el('button','btn','✔ Le reste conforme'),no=el('button','btn','Annuler');
all.onclick=()=>{flt().forEach(a=>{if(!res[a.u])res[a.u]={s:'C'}});upd();draw()};
ok.onclick=()=>{const c=x||{};c.date=di.value||today();c.by=bi.value.trim();c.acc=ai.value.trim();c.cr=cc.checked;c.res=res;
if(!x){db.s.det=(db.s.det||0)+1;c.id='DET-'+String(db.s.det).padStart(3,'0');D.vis.unshift(c);logAdd('Visite détection · '+c.date)}
if(c.by)D.cfg.by=c.by;
Object.entries(res).forEach(([u,r])=>{const a=D.eq.find(z=>z.u===u);if(!a)return;if(!a.lt||a.lt<c.date)a.lt=c.date;if(r.s==='HS')a.hs=true;else if(r.s==='C')a.hs=false});
save();d.close();render();ossyPop(Object.values(res).some(r=>r.s!=='C')?'think':'cheer','🔔 Visite مسجلة')};
no.onclick=()=>d.close();row.append(ok,all,no);
if(x){const del=el('button','btn del','Supprimer');del.onclick=()=>ask('Supprimer cette visite ?',()=>{D.vis=D.vis.filter(i=>i!==x);d.close();save();render()});row.appendChild(del)}
d.appendChild(row);if(!d.open)d.showModal()}
function detEvDlg(x){const D=detDB(),d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';const v=Object.assign({d:today(),h:'',z:'',ty:'intempestive',c:''},x||{});
d.appendChild(el('h2',null,x?'Événement':'🔔 Nouvel événement'));const bd=el('div','fb');d.appendChild(bd);
const mk=(l,val,t)=>{bd.appendChild(el('label',null,l));const i=el('input');i.type=t||'text';i.value=val||'';bd.appendChild(i);return i};
const di=mk('Date',v.d,'date'),hi=mk('Heure',v.h,'time');
bd.appendChild(el('label',null,'Type'));const se=el('select');DET_EV.forEach(t=>{const o=el('option',null,t[1]+' '+t[2]);o.value=t[0];se.appendChild(o)});se.value=v.ty;bd.appendChild(se);
const zi=mk('Zone (numéro sur la centrale, ex. Z12) — vide = toute l’installation',v.z);const dl=el('datalist');dl.id='dtz2';[...new Set(D.eq.map(a=>a.z).filter(Boolean))].forEach(z=>{const o=el('option');o.value=z;dl.appendChild(o)});bd.appendChild(dl);zi.setAttribute('list','dtz2');
const ci=mk('Cause / remarque',v.c);
const row=el('div','row'),ok=el('button','btn pri','Enregistrer'),no=el('button','btn','Annuler');
ok.onclick=()=>{const o=x||{};o.d=di.value||today();o.h=hi.value;o.z=zi.value.trim();o.ty=se.value;o.c=ci.value.trim();if(!x){o.id=uid();D.ev.unshift(o)}save();d.close();render();if(o.ty==='arret')ossyPop('think','⛔ Arrêt مسجل : سجل الرجوع للخدمة ملي يتعاود')};
no.onclick=()=>d.close();row.append(ok,no);
if(x){const del=el('button','btn del','Supprimer');del.onclick=()=>ask('Supprimer cet événement ?',()=>{D.ev=D.ev.filter(i=>i!==x);d.close();save();render()});row.appendChild(del)}
d.appendChild(row);if(!d.open)d.showModal()}
function detAdd(){const t=(S.det||{}).tab||'inv';t==='vis'?detVisDlg():t==='ev'?detEvDlg():detEqDlg()}
function viewDet(m){S.det=S.det||{tab:'inv',t:'',q:''};const s=S.det,D=detDB();
const tabs=el('div','tabs');tabs.style.flexWrap='wrap';[['inv','Inventaire',D.eq.length],['vis','Visites',D.vis.length],['ev','Registre',D.ev.length],['ck','Contrôle',Object.keys(D.cx||{}).length]].forEach(([k,l,n])=>{const b=el('button','chip'+(s.tab===k?' on':''),l+' ('+n+')');b.onclick=()=>{s.tab=k;render()};tabs.appendChild(b)});
const cg=el('button','chip','⚙');cg.onclick=detCfgDlg;tabs.appendChild(cg);m.appendChild(tabs);const box=el('div','list');m.appendChild(box);
if(s.tab==='inv'){const S_=detStats();
box.appendChild(Object.assign(el('div','note'),{innerHTML:'<b>'+D.eq.length+'</b> équipements · <b>'+S_.ok+'</b> testés sur les 12 derniers mois'+(S_.hs?' · <b style="color:#e03b3b">'+S_.hs+' hors service</b>':'')}));
if(D.cfg.ms){const e=addM(D.cfg.ms,120),late=e<today();const c=el('div','note'+(late?' warn':''),'Mise en service : '+frs(D.cfg.ms)+' · remise en conformité complète avant le '+frs(e)+' (R7 §1.6.3 : 10 ans)'+(late?' — dépassée':''));box.appendChild(c)}
const tc=el('div','chips');tc.style.margin='8px 0';[['','Tous']].concat(DET_T.map(t=>[t[0],t[2]+' '+t[1]])).forEach(([k,l])=>{const b=el('button',s.t===k?'on':'',l);b.type='button';b.onclick=()=>{s.t=k;render()};tc.appendChild(b)});box.appendChild(tc);
const q=el('input');q.type='search';q.placeholder='🔎 Numéro, zone ou emplacement…';q.value=s.q||'';q.oninput=()=>{s.q=q.value;lst()};box.appendChild(q);const lb=el('div');box.appendChild(lb);
const lst=()=>{lb.innerHTML='';const w=nrm((s.q||'').trim()),L=D.eq.filter(a=>(!s.t||a.k===s.t)&&(!w||nrm([detT(a.k)[1],a.n,a.z,a.l].join(' ')).includes(w))).sort((a,b)=>String(a.z||'').localeCompare(String(b.z||''),'fr',{numeric:true})||String(a.k).localeCompare(String(b.k))||(parseInt(a.n)||0)-(parseInt(b.n)||0));
if(!L.length){lb.appendChild(emptyBox(D.eq.length?'Aucun résultat.':'Aucun équipement. Appuie sur + pour ajouter (tu peux en créer plusieurs d’un coup).'));return}
let zc='';L.forEach(a=>{if((a.z||'—')!==zc){zc=a.z||'—';const h=el('div','meta','📍 Zone '+zc);h.style.cssText='font-weight:700;margin-top:12px';lb.appendChild(h)}
const c=el('div','item');c.style.borderLeft='4px solid '+(a.hs?'#e03b3b':a.lt&&a.lt>=addM(today(),-12)?'#2a9d8f':'#e08a1e');c.appendChild(el('b',null,detT(a.k)[2]+' '+detT(a.k)[1]+' · n° '+a.n));if(a.l)c.appendChild(el('div','meta',a.l));
c.appendChild(el('div','meta',(a.hs?'⛔ Hors service · ':'')+(a.lt?'testé '+frs(a.lt):'jamais testé')+(a.note?' · '+a.note:'')));c.onclick=()=>detEqDlg(a);lb.appendChild(c)})};lst();return}
if(s.tab==='vis'){const S_=detStats();
box.appendChild(Object.assign(el('div','note'),{innerHTML:S_.last?'Dernière visite : <b>'+frs(S_.last.date)+'</b> · prochaine : <b>'+frs(S_.next)+'</b>'+(S_.late?' <span style="color:#e03b3b">(en retard)</span>':'')+'<br><span class="meta">Fréquence : '+S_.m+' mois (R7 : au moins tous les 6 mois)</span>':'Aucune visite enregistrée. Fréquence prévue : '+S_.m+' mois.'}));
const P=detPlan();if(P.all){const c=el('div','note');c.appendChild(el('b',null,'📋 Plan de la prochaine visite'));c.appendChild(el('div','meta','R7 §6.3.3 : on peut vérifier seulement la moitié des détecteurs à chaque visite. Voici les '+P.pick.length+' à tester en priorité (sur '+P.all+') : les plus anciens ou jamais testés.'));const b=shBtn(()=>shareIt(detPlanTxt()));c.appendChild(b);box.appendChild(c)}
if(!D.vis.length){box.appendChild(emptyBox('Aucune visite. Appuie sur + pour en enregistrer une.'));return}
D.vis.slice().sort((a,b)=>b.date.localeCompare(a.date)).forEach(x=>{const R=Object.entries(x.res||{}),nc=R.filter(([u,r])=>r.s!=='C'),it=el('div','item');it.appendChild(el('b',null,x.id+' · '+frs(x.date)));it.appendChild(el('div','meta',(x.by||'')+(x.acc?' · accompagné par '+x.acc:'')));
it.appendChild(el('div','meta',R.length+' contrôlés · '+nc.length+' non conformes · compte rendu '+(x.cr?'reçu ✔':'à récupérer')));
const rw=el('div','mini');rw.style.marginTop='8px';
if(nc.length){if(x.ec)rw.appendChild(el('span','badge sok','✔ Écart '+x.ec));else{const b=el('button','btn sm','➡ Plan d’action');b.onclick=ev=>{ev.stopPropagation();trForm('ec',null,{desc:'Détection incendie '+x.id+' : '+nc.length+' équipement(s) non conforme(s) — '+nc.slice(0,4).map(([u,r])=>{const a=D.eq.find(z=>z.u===u);return a?detT(a.k)[1]+' n°'+a.n+(a.z?' ('+a.z+')':''):''}).join(', '),src:'Visite détection '+x.id,_after:v=>{x.ec=v.id}})};rw.appendChild(b)}}
rw.appendChild(shBtn(()=>shareIt(detVisTxt(x))));it.appendChild(rw);it.onclick=()=>detVisDlg(x);box.appendChild(it)});return}
if(s.tab==='ck'){const cm=today().slice(0,7),CX=D.cx=D.cx||{},cur=CX[cm],IT=['Dégagement des détecteurs (0,5 m ; 1 m pour la chaleur ; champ de vision des flammes libre)','Petits locaux et espaces de servitude propres','Voyants et signalisation de la centrale normaux (aucun dérangement)','Modifications des bâtiments signalées à l’installateur','Plan des bâtiments, livret des consignes et registre près de la centrale'];
const c=el('div','note');c.appendChild(el('b',null,'✅ Contrôle de l’exploitant — '+PD(cm+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'})));c.appendChild(el('div','meta','R7 §7.3 et §7.5 : à faire périodiquement (ici : une fois par mois).'));
const st=IT.map((_,i)=>cur?!!(cur.it||[])[i]:false);
IT.forEach((tx,i)=>{const lb=el('label');lb.style.cssText='display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-size:14px';const cb=el('input');cb.type='checkbox';cb.style.cssText='width:auto;flex:none;margin:3px 0 0';cb.checked=st[i];cb.onchange=()=>{st[i]=cb.checked};lb.append(cb,document.createTextNode(tx));c.appendChild(lb)});
const ni=el('input');ni.placeholder='Remarque (vide = RAS)';ni.value=cur?cur.n||'':'';ni.style.marginTop='10px';c.appendChild(ni);
const sv=el('button','btn pri',cur?'Mettre à jour':'✔ Enregistrer');sv.style.marginTop='10px';sv.onclick=()=>{CX[cm]={d:today(),it:st.slice(),n:ni.value.trim()};save();render()};c.appendChild(sv);
if(cur&&st.some(x=>!x)){const eb=el('button','btn sm','➡ Écart pour les points non conformes');eb.style.cssText='margin:10px 0 0 8px';eb.onclick=()=>trForm('ec',null,{desc:'Détection incendie — contrôle exploitant '+cm+' : '+IT.filter((_,i)=>!st[i]).map(x=>x.split(' (')[0]).join(' ; '),src:'Contrôle détection'});c.appendChild(eb)}
box.appendChild(c);
Object.keys(CX).sort().reverse().filter(k=>k!==cm).slice(0,6).forEach(k=>{const r=CX[k],n=(r.it||[]).filter(Boolean).length,x=el('div','item');x.appendChild(el('b',null,PD(k+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'})));x.appendChild(el('div','meta','Fait le '+frs(r.d)+' · '+n+' / '+IT.length+' points OK'+(r.n?' · '+r.n:'')));box.appendChild(x)});return}
/* registre */
detOpenArrets().forEach(a=>{const c=el('div','note warn');c.appendChild(el('b',null,'⛔ Arrêt en cours — '+a.z+' · depuis '+Math.floor(a.h)+' h'));c.appendChild(el('div','meta',a.h>12?'Plus de 12 h : informer le centre de secours et assurer une surveillance renforcée (R7 §7.3). Pense à noter la remise en service.':'Surveillance adaptée et renforcée jusqu’à la remise en service (R7 §7.3).'));box.appendChild(c)});
const ZS=detZones();if(ZS.length){const c=el('div','note');c.appendChild(el('b',null,'📊 90 derniers jours par zone'));ZS.slice(0,8).forEach(z=>{const r=el('div','meta',z.z+' : '+z.i+' intempestive(s) · '+z.a+' alarme(s) feu · '+z.dr+' dérangement(s)');r.style.marginTop='4px';c.appendChild(r);if(z.i>=3){const b=el('button','btn sm','➡ Écart : contrôle de la zone '+z.z);b.style.marginTop='4px';b.onclick=()=>trForm('ec',null,{desc:'Zone '+z.z+' : '+z.i+' alarmes intempestives en 90 jours — demander à '+D.cfg.by+' un contrôle ou le remplacement du détecteur',src:'Registre détection'});c.appendChild(b)}});box.appendChild(c)}
{const c=el('div','note'+(detRevueDue()?' warn':''));c.appendChild(el('b',null,'📅 Revue de l’historique de la centrale'));c.appendChild(el('div','meta',(D.cfg.rv?'Dernière revue : '+frs(D.cfg.rv):'Jamais faite')+' · une fois par mois : ouvre l’historique de la centrale et saisis ici les événements manquants.'));const b=el('button','btn sm','✔ Revue faite aujourd’hui');b.style.marginTop='6px';b.onclick=()=>{D.cfg.rv=today();save();render()};c.appendChild(b);box.appendChild(c)}
if(!D.ev.length){box.appendChild(emptyBox('Aucun événement. Appuie sur + pour en ajouter.'));return}
D.ev.slice().sort((a,b)=>(b.d+(b.h||'')).localeCompare(a.d+(a.h||''))).slice(0,100).forEach(e=>{const t=detEvT(e.ty),c=el('div','item');c.appendChild(el('b',null,t[1]+' '+t[2]));c.appendChild(el('div','meta',frs(e.d)+(e.h?' · '+e.h:'')+(e.z?' · zone '+e.z:'')+(e.c?' · '+e.c:'')));c.onclick=()=>detEvDlg(e);box.appendChild(c)})}
function viewMh(m){
const t=today(),cm=t.slice(0,7),cv=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length,pdL=REF.filter((_,i)=>nextPr(i).d<=t),pd_=pdL.length,cd=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length;
const g=el('div','hub'),it=[];try{detHub(it)}catch(_){}try{dgHub(it)}catch(_){}if(pd_)it.push(pd_+' mesure(s) de pression à faire');if(cv)it.push(cv+' équipement(s) : remplacement / réépreuve');{const I=insStats();if(I.late)it.push('Inspection des extincteurs en retard ('+frs(I.next)+')');else if(I.soon)it.push('Inspection des extincteurs bientôt ('+frs(I.next)+')')}if(+t.slice(8)>=20&&cd<CKN.length)it.push((CKN.length-cd)+' checklist(s) à finir ce mois');if(c8Due(t.slice(0,7))&&(db.c8||mkC8()).mou.some(a=>!(db.cd[t.slice(0,7)+'|7']||{})[a.u]))it.push('Chariots à mousse : contrôle trimestriel ce mois');
g.appendChild(hero('🧯','À faire en priorité',it,'Commencer',pd_?'pr':cv?'cv':'ck'));
const cnt={ok:0,warn:0,bad:0};db.mat.forEach(x=>{const k=st(x).k;k==='rempl'||k==='reep'?cnt.bad++:k==='soon'||k==='unk'?cnt.warn++:cnt.ok++});const tot=Math.max(1,db.mat.length),bar=el('div','sb');
[['ok','#2a9d8f'],['warn','#e08a1e'],['bad','#e03b3b']].forEach(([k,c])=>{const d=el('div');d.style.cssText='width:'+(cnt[k]/tot*100)+'%;background:'+c;bar.appendChild(d)});
g.appendChild(tile2('mat','Liste du matériel',(db.mat.length+c8n())+' équipements','mat',0,{mid:bar}));
{const I=insStats();g.appendChild(tile2('🔎','Inspections',I.last?'dernière '+frs(I.last.date)+(I.late?' · en retard':I.next?' · prochaine '+frs(I.next):''):'à enregistrer ('+insCfg().m+' mois)','ins',I.late))}
{const D=detDB(),A=detStats(),ar=detOpenArrets().some(a=>a.h>12);g.appendChild(tile2('🔔','Détection incendie',D.eq.length?D.eq.length+' équipements'+(A.last?' · prochaine visite '+frs(A.next):''):'à configurer','det',ar||A.late))}
{const H=dgCf(),l=H.slice().sort((a,b)=>b.date.localeCompare(a.date))[0],t_=tile2('✅','Conformité incendie (DGPC)',l?'dernière ronde '+frs(l.date)+' · '+Object.values(l.res).filter(v=>v==='NC').length+' NC':'checklist à faire','mh',l&&Object.values(l.res).includes('NC'));t_.onclick=dgCkDlg;g.appendChild(t_)}
g.appendChild(tile2(gGlass,'Cycle de vie',cv+' à traiter','cv',cv>0,{badge:cv}));if(!cv)g.lastChild.querySelector('.bdg')?.remove();
const lp=prLatest();g.appendChild(tile2(gTank(lp?lp.v:null),'Pression RIA',pd_+' mesure(s) à faire'+(lp?' · dernière '+String(lp.v).replace('.',',')+' bar':''),'pr',pd_>0));
g.appendChild(tile2(gRing(cd,CKN.length),'Checklists',cd+' / '+CKN.length+' faites ce mois','ck',0));
m.append(el('div','sub','MLCI : matériel de lutte contre l’incendie.'),g)}

/* ===== v110 : Rapport journalier SST + équipes (Normal / matin / après-midi / nuit) ===== */
const RJ_EQ=[['N','Normal','🏢'],['M','Équipe matin','🌅'],['A','Équipe après-midi','🌇'],['U','Équipe nuit','🌙'],['R','Repos','😴']];
const RJ_TN=['Matériel / équipement / outil de travail non opérationnel ou endommagé','Manque matériel / équipement / outil de travail','Matériel / équipement / outil de travail non adapté','Manque consignes SST ou standards de travail','Non-respect des consignes SST ou standards de travail','Manque formation','5S','Non port des EPI','EPI non adapté','Manque EPI'];
const RJ_TNS=['Matériel non opérationnel','Manque matériel','Matériel non adapté','Manque consignes','Non-respect consignes','Manque formation','5S','Non port EPI','EPI non adapté','Manque EPI'];
const rjDB=()=>{const r=db.rj||(db.rj={});r.cfg=Object.assign({eq:'N',nm:''},r.cfg||{});r.d=r.d||{};return r};
const rjEqOf=d=>{const R=rjDB(),o=R.d[d];if(o&&o.eq)return o.eq;const hh=(R.hist||[]).filter(a=>a.from<=d).sort((a,b)=>b.from.localeCompare(a.from))[0];if(hh)return hh.mode==='N'?'N':(hh.rest||[]).includes(PD(d).getDay())?'R':hh.mode;const p=(R.per||[]).find(a=>d>=a.from&&d<=a.to);if(p)return (p.rep||[]).includes(d)?'R':p.eq;return 'N'};
const rjWork=d=>{const e=rjEqOf(d);return e!=='R'&&!(e==='N'&&PD(d).getDay()===0)};
function rjBilanDay(){const t=today();if(!rjWork(t))return false;if(rjEqOf(t)==='N')return new Date().getDay()===5;const w=(PD(t).getDay()+6)%7;for(let i=1;i<7-w;i++)if(rjWork(addD(t,i)))return false;return true}
function rjSched(d,eq){const w=PD(d).getDay();if(eq==='R')return null;if(eq==='M')return ['06:00','14:00'];if(eq==='A')return ['14:00','22:00'];if(eq==='U')return ['22:00','06:00'];if(w===0)return null;return w===6?['08:00','12:30']:['08:00','16:30']}
const rjLbl=(d,eq)=>{const s=rjSched(d,eq),n=(RJ_EQ.find(a=>a[0]===eq)||RJ_EQ[0]);return n[2]+' '+n[1]+' · '+(s?s[0]+'–'+s[1]:(eq==='R'?'Repos':'Repos (dimanche)'))};
const rjMin=h=>{const [a,b]=h.split(':').map(Number);return a*60+b};
function rjShiftDate(){const t=today(),y=addD(t,-1);return new Date().getHours()<9&&rjEqOf(y)==='U'&&!(rjDB().d[y]||{}).sent?y:t}
function rjHub(it){const n=new Date(),nm=n.getHours()*60+n.getMinutes(),t=today(),d=rjShiftDate(),eq=rjEqOf(d),s=rjSched(d,eq);if(!s||(rjDB().d[d]||{}).sent)return;
const en=rjMin(s[1]);const ok=eq==='U'?(d!==t&&nm>=330):(d===t&&nm>=en-30&&nm<=en+300);
if(ok)it.push('Rapport journalier SST à envoyer ('+fr(d)+')')}
const rjShort=d=>{const e=rjEqOf(d),a=RJ_EQ.find(x=>x[0]===e)||RJ_EQ[0],sc=rjSched(d,e);return a[2]+' '+(e==='R'?'Repos aujourd’hui':a[1].replace('Équipe ','')+(sc?' · '+sc[0]+'–'+sc[1]:' · repos'))};
function rjModeDlg(){const R=rjDB();R.hist=R.hist||[];const t=today(),[dl,bd]=twSheet('🕒 Mon horaire');
const cur=(R.hist.filter(a=>a.from<=t).sort((a,b)=>b.from.localeCompare(a.from))[0])||{mode:'N',rest:[]};
const mode=[cur.mode||'N'],rest=(cur.rest||[]).slice();
bd.appendChild(el('div','meta','Choisissez votre horaire. Toute l’application (rappels, retards, pression, rapport) suit ce choix. Le changement vaut à partir d’aujourd’hui : les jours passés ne changent pas.'));
const MS=[['N','🏢 Normal','Lun–Ven 08:00–16:30 · Sam 08:00–12:30 · Dim repos'],['M','🌅 Équipe matin','06:00–14:00'],['A','🌇 Équipe après-midi','14:00–22:00'],['U','🌙 Équipe nuit','22:00–06:00']];
const wm=el('div');bd.appendChild(wm);const WD=['dim','lun','mar','mer','jeu','ven','sam'];
const wk=el('div');bd.appendChild(wk);const st=el('div');bd.appendChild(st);
const drawM=()=>{wm.innerHTML='';MS.forEach(([k,l,h])=>{const b=el('button','btn'+(mode[0]===k?' pri':''));b.type='button';b.style.cssText='display:block;width:100%;text-align:start;margin:6px 0';{const mt=el('div','meta',h);if(mode[0]===k)mt.style.color='#fff';b.append(el('b',null,l),mt)}b.onclick=()=>{mode[0]=k;drawM();drawW()};wm.appendChild(b)})};
const drawW=()=>{wk.innerHTML='';if(mode[0]==='N')return;wk.appendChild(el('label',null,'Jour(s) de repos de la semaine'));wk.appendChild(twChips([1,2,3,4,5,6,0],rest,1,null,k=>WD[k]));wk.appendChild(el('div','meta','En équipe, le samedi et le dimanche sont des jours de travail, sauf si vous les cochez ici.'))};
const drawS=()=>{st.innerHTML='';st.appendChild(el('div','fs','Cette semaine : touchez un jour pour le mettre en repos (ou le remettre au travail)'));const r=el('div');r.style.cssText='display:flex;gap:6px;margin:6px 0';
for(let i=0;i<7;i++){const d=addD(t,i),e=rjEqOf(d),a=RJ_EQ.find(x=>x[0]===e)||RJ_EQ[0],b=el('button','btn sm');b.type='button';b.style.cssText='flex:1;padding:6px 2px;line-height:1.2;min-width:0';b.innerHTML=WD[PD(d).getDay()]+'<br>'+d.slice(8)+'<br>'+(e==='N'&&PD(d).getDay()===0?'😴':a[2]);
b.onclick=()=>{const o=R.d[d]=R.d[d]||{};if(rjWork(d))o.eq='R';else{delete o.eq;if(!rjWork(d))o.eq=mode[0]}save();drawS();upd()};r.appendChild(b)}st.appendChild(r)};
const hl=el('div','note');const upd=()=>{hl.textContent='Aujourd’hui : '+rjShort(t)};
drawM();drawW();drawS();bd.appendChild(hl);upd();
twBtns(dl,'Enregistrer',()=>{R.hist=R.hist.filter(a=>a.from!==t);R.hist.push({from:t,mode:mode[0],rest:mode[0]==='N'?[]:rest.slice()});
Object.keys(R.d).forEach(d=>{if(d>=t&&R.d[d]&&R.d[d].eq&&!R.d[d].sent&&R.d[d].eq!=='R'&&!(R.d[d].sens||R.d[d].der||R.d[d].zs||R.d[d].rem))delete R.d[d]});
save();dl.close();render()})}
function rjPerDlg(d0){const R=rjDB();R.per=R.per||[];const [dl,bd]=twSheet('📆 Période en équipe');
bd.appendChild(el('div','meta','Normal reste l’horaire par défaut. Ici, tu déclares une période où tu travailles en équipe, avec tes jours de repos (le samedi et le dimanche sont des jours de travail comme les autres).'));
const eqs=['M'];bd.appendChild(el('label',null,'Équipe'));bd.appendChild(twChips(['M','A','U'],eqs,0,null,k=>{const a=RJ_EQ.find(x=>x[0]===k);return a[2]+' '+a[1]}));
const f=twField(bd,'Du','date',d0||today()),t=twField(bd,'Au','date',addD(d0||today(),6));
bd.appendChild(el('label',null,'Jour de repos (touche pour remplir automatiquement)'));
const WD=['dim','lun','mar','mer','jeu','ven','sam'],wd=[],rp=[];let box=el('div');
const days=()=>{const a=[];let x=f.value;if(!x||!t.value||t.value<x)return a;while(x<=t.value&&a.length<45){a.push(x);x=addD(x,1)}return a};
const draw=()=>{const n=el('div');n.appendChild(twChips(days(),rp,1,null,x=>WD[PD(x).getDay()]+' '+x.slice(8)));box.replaceWith(n);box=n};
const fill=()=>{rp.length=0;days().forEach(x=>{if(wd.includes(PD(x).getDay()))rp.push(x)});draw()};
bd.appendChild(twChips([1,2,3,4,5,6,0],wd,1,fill,k=>WD[k]));
bd.appendChild(el('div','meta','Les jours cochés ci-dessous sont des jours de repos. Tu peux les ajuster un par un (repos variable).'));bd.appendChild(box);
f.onchange=t.onchange=()=>{rp.length=0;draw()};draw();
if(R.per.length){bd.appendChild(el('div','fs','Périodes enregistrées'));R.per.slice().sort((a,b)=>b.from.localeCompare(a.from)).forEach(p=>{const r=el('div','note');r.textContent=(RJ_EQ.find(x=>x[0]===p.eq)||[])[2]+' '+p.from+' → '+p.to+' · repos : '+((p.rep||[]).map(x=>WD[PD(x).getDay()]+' '+x.slice(8)).join(', ')||'—');const b=el('button','btn sm bad2','🗑');b.type='button';b.style.marginInlineStart='8px';b.onclick=()=>ask('Supprimer cette période ?',()=>{R.per=R.per.filter(a=>a!==p);save();dl.close();rjPerDlg(d0)},'Supprimer');r.appendChild(b);bd.appendChild(r)})}
twBtns(dl,'Enregistrer la période',()=>{if(!eqs[0]){info('Choisissez l’équipe.');return}if(!f.value||!t.value||t.value<f.value){info('Vérifiez les dates.');return}
R.per=R.per.filter(a=>a.to<f.value||a.from>t.value);R.per.push({eq:eqs[0],from:f.value,to:t.value,rep:rp.slice().sort()});save();dl.close();render();rjDlg(f.value)})}
function rjDX(){const t=today(),day=+t.slice(8);try{const R=rjDB();if(!(R.per||[]).length)return day;const y=+t.slice(0,4),m=+t.slice(5,7),dim=new Date(y,m,0).getDate();let wn=0,wa=0;for(let i=day;i<=dim;i++){const d=t.slice(0,8)+String(i).padStart(2,'0');if(PD(d).getDay()!==0)wn++;if(rjWork(d))wa++}return day+Math.max(0,wn-wa)}catch(_){return day}}
function rjData(d){
const cr=a=>a.filter(x=>x.date===d),dn=a=>a.filter(x=>x.st==='done'&&x.dd===d);
const I=incAll().filter(x=>x.date===d),ec=cr(db.ec),am=cr(db.am),ed=dn(db.ec).concat(dn(db.am));
const at=I.filter(x=>x.typ==='Accident avec arrêt'||x.typ==='Accident sans arrêt'),qa=I.filter(x=>x.typ==='Quasi-accident'),sb=I.filter(x=>x.typ==='Soin bénin');
const tn={};ec.forEach(x=>{const k=x.tn||'—';tn[k]=(tn[k]||0)+1});
const pm={};twAll().forEach(x=>x.pm.forEach(p=>{if((p.d||x.date)===d)pm[p.k]=(pm[p.k]||0)+1}));
const fm=fmAll().filter(x=>x.date===d),sm=simAll().filter(x=>x.date===d&&x.st!=='plan');
const maj=[...ec,...am,...ed].filter((x,i,a)=>a.indexOf(x)===i).sort((a,b)=>(gr(a)||9)-(gr(b)||9)).slice(0,8);
return {I,ec,am,ed,at,qa,sb,tn,pm,fm,sm,maj,maj1:ec.filter(x=>gr(x)===1).length}}
function rjTxt(d){const D=rjData(d),R=rjDB().d[d]||{},eq=rjEqOf(d),L=[];
const nm=rjDB().cfg.nm||LS.g('oss-ctl')||FIC.emit,f=(a,b)=>a+' : '+b;
L.push('*Rapport journalier SST*','Date : '+fr(d),'Animateur SST : '+nm,'Horaire : '+rjLbl(d,eq),'');
L.push('🚨 *Événements indésirables*',f('AT (avec / sans arrêt)',D.at.length),f('Quasi-accidents',D.qa.length),f('Soins internes',D.sb.length));
D.I.forEach(x=>L.push('- '+x.id+' · '+x.typ+(x.z?' · '+x.z:'')+' · '+(x.desc||'').slice(0,70)));
const mj=D.maj1,tt=D.ec.length;L.push('','⚠️ *NC SST du jour*','Total : '+tt+' · Majeures (P1) : '+mj+' · Mineures : '+(tt-mj));
const tl=RJ_TN.map((t,i)=>D.tn[t]?RJ_TNS[i]+' : '+D.tn[t]:'').filter(Boolean);if(D.tn['—'])tl.push('Non classées : '+D.tn['—']);if(tl.length)L.push('Typologie : '+tl.join(' · '));
const PT={feu:'Permis de feu',hau:'Travail en hauteur',chi:'Produits chimiques',net:'Nettoyage',con:'Consignation',aut:'Autre permis'},pl=Object.keys(D.pm).map(k=>(PT[k]||k)+' : '+D.pm[k]);
L.push('','🛠 *Permis · Formation · Sensibilisation*',pl.length?pl.join(' · '):'Aucun permis aujourd’hui');
const rec=D.fm.filter(x=>/recrue|nouveau|accueil/i.test((x.typ||'')+(x.typ2||''))).length,sens=D.fm.filter(x=>/sensib/i.test((x.typ||'')+(x.typ2||''))).length+(+R.sens||0);
L.push('Formations : '+D.fm.length+(rec?' (dont nouveaux recrus : '+rec+')':'')+' · Sensibilisations : '+sens+(+R.der?' · Dérogations : '+R.der:''));
if(D.sm.length)L.push('Simulations : '+D.sm.map(x=>x.typ).join(', '));
L.push('','📈 *Actions*','Planifiées (créées aujourd’hui) : '+(D.ec.length+D.am.length)+' · Réalisées : '+D.ed.length);
if(D.maj.length){L.push('','*Actions majeures :*');D.maj.forEach(x=>L.push('- '+x.id+' · '+(x.z||'—')+' · '+(x.desc||'').slice(0,60)+(x.act?' → '+x.act.slice(0,50):'')+' · '+(x.resp||'sans resp.')+(x.ech?' · éch. '+x.ech:'')+' · '+(x.st==='done'?'✔ fait':'en cours')))}
if(R.zs)L.push('','🗺 *Zones / machines · check-lists*',R.zs);
if(R.rem)L.push('','Remarque : '+R.rem);
return L.join('\n')}
function rjDlg(d0){const R_=rjDB();let d=d0||rjShiftDate();const [dl,bd]=twSheet('📋 Rapport journalier SST');
const dt=twField(bd,'Date','date',d);bd.appendChild(el('label',null,'Horaire de ce jour (Normal par défaut)'));const sel=[rjEqOf(d)];
const ch=twChips(RJ_EQ.map(a=>a[0]),sel,0,()=>{(R_.d[d]=R_.d[d]||{}).eq=sel[0]||'';save();upd()},k=>{const a=RJ_EQ.find(x=>x[0]===k);return a[2]+' '+a[1]});bd.appendChild(ch);
const hl=el('div','meta');bd.appendChild(hl);
const nm=twField(bd,'Animateur SST (nom dans le rapport)','text',R_.cfg.nm||LS.g('oss-ctl')||FIC.emit);
const sens=twField(bd,'Sensibilisations / causeries faites aujourd’hui (nombre) — en plus des formations','number',(R_.d[d]||{}).sens||'');
const der=twField(bd,'Dérogations accordées (nombre)','number',(R_.d[d]||{}).der||'');
const zs=twField(bd,'Zones / machines et scores des check-lists (une ligne par zone)','area',(R_.d[d]||{}).zs||'');
const rem=twField(bd,'Remarque','area',(R_.d[d]||{}).rem||'');
bd.appendChild(el('div','fs','Aperçu du rapport'));const pv=el('div','note');pv.style.whiteSpace='pre-wrap';bd.appendChild(pv);
const keep=()=>{const o=R_.d[d]=R_.d[d]||{};o.sens=sens.value;o.der=der.value;o.zs=zs.value.trim();o.rem=rem.value.trim();R_.cfg.nm=nm.value.trim()};
function upd(){keep();hl.textContent='🕒 '+rjLbl(d,sel[0]||rjEqOf(d));pv.textContent=rjTxt(d)}
[sens,der,zs,rem,nm].forEach(i=>i.oninput=upd);
dt.onchange=()=>{keep();d=dt.value||today();sel.length=0;sel.push(rjEqOf(d));const o=R_.d[d]||{};sens.value=o.sens||'';der.value=o.der||'';zs.value=o.zs||'';rem.value=o.rem||'';upd();dl.close();rjDlg(d)};
upd();
twBtns(dl,'📤 Envoyer au responsable',()=>{keep();(R_.d[d]=R_.d[d]||{}).sent=1;save();shareIt(rjTxt(d));dl.close();render()});
}

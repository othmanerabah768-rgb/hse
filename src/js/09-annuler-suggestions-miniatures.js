/* ===== annuler, suggestions, miniatures ===== */
let _ut;function undoBar(msg,fn){let e=$('#undo');if(e)e.remove();e=el('div');e.id='undo';e.appendChild(el('span',null,msg));const b=el('button',null,'Annuler');b.appendChild(el('i'));b.onclick=()=>{clearTimeout(_ut);e.remove();fn();save();render();toast('Rétabli ✔')};e.appendChild(b);document.body.appendChild(e);clearTimeout(_ut);_ut=setTimeout(()=>e.remove(),6000)}
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const PK1=['fuite','incendie','feu ','fumee','electr','court-circuit','court circuit','blessure','accident','explos','gaz','bloque','manquant','absent','vide','perime','hors service','coupure','danger','chute','brule','etincelle'],PK3=['peinture','etiquette','proprete','rangement','esthetique','nettoyage','affichage'];
function sugg(val,inp,cur){
const n=nrm(val);if(n.trim().length<4)return null;const box=el('div');
const line=(tx,btn,fn,warn)=>{const d=el('div',warn?'w':null);d.appendChild(el('span',null,tx));if(btn){const b=el('button',null,btn);b.type='button';b.onclick=fn;d.appendChild(b)}box.appendChild(d)};
let g=null,w=null;for(const k of PK1)if(n.includes(k)){g='1 · Urgente';w=k.trim();break}
if(!g)for(const k of PK3)if(n.includes(k)){g='3 · Faible';w=k;break}
if(g&&inp.g&&!inp.g.value)line('💡 Priorité suggérée : P'+parseInt(g)+' (mot « '+w+' »)','Appliquer',()=>{inp.g.value=g;inp.g.dispatchEvent(new Event('sync'));box.remove()});
const z=inp.z&&inp.z.value;
if(z&&z!=='__new'&&inp.resp&&!inp.resp.value){const c={};db.ec.filter(e=>e.z===z&&e.resp).forEach(e=>c[e.resp]=(c[e.resp]||0)+1);const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]>=2)line('👤 Responsable habituel pour '+z+' : '+top[0],'Appliquer',()=>{inp.resp.value=top[0]})}
const W=s=>nrm(s).split(/[^a-z0-9]+/).filter(x=>x.length>3),a=W(val);
if(a.length>=2){const D=[];db.ec.filter(e=>e!==cur&&e.st!=='done').forEach(e=>{const b=W(e.desc),i=a.filter(x=>b.includes(x)).length,m=Math.min(a.length,b.length);if(i>=2&&i/m>=0.5&&(!z||!e.z||e.z===z))D.push([i/m,e])});
D.sort((p,q)=>q[0]-p[0]).slice(0,2).forEach(([s,e])=>line('⚠️ Écart ouvert similaire : '+e.id+(e.z?' · '+e.z:'')+' — « '+(e.desc||'').slice(0,50)+' »','Ouvrir',()=>{$('#dlg').close();trForm('ec',e)},1))}
return box.children.length?box:null}
const TH=new Map();
function thumbOf(src,img,size){size=size||160;const k=size+':'+src.length+':'+src.slice(-50);img.decoding='async';if(TH.has(k)){img.src=TH.get(k);return}const i=new Image();i.onload=()=>{const s=Math.min(1,size/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.72);TH.set(k,u);img.src=u};i.src=src}
/* notes */
const NC={Jaune:'#fff1a8',Rose:'#ffc9d6',Vert:'#c8efc5',Bleu:'#c4e1ff',Orange:'#ffd9b0'},NCK=Object.keys(NC);
function noteForm(x){
composer({title:x?'Modifier la note':'Nouvelle note',kind:'note',edit:!!x,ph:'Écrivez votre idée… (☑ = liste à cocher · #mot = étiquette)',text:x?x.t:'',draft:'oss-dr-note',convert:{l:'✅→',m:'Tâche créée pour aujourd’hui ✔',f:tx=>{(db.tk=db.tk||[]).unshift({t:tx,d:today(),h:'',f:'',pri:false,rep:''});save()}},st:x?{c:x.c||'Jaune',p:!!x.p}:{c:NCK[(db.nt||[]).length%NCK.length],p:false},
paper:s=>NC[s.c]||NC.Jaune,
bottom:(box,c)=>{const st=c.st,dots=el('div','cmdots'),bs=[];
NCK.forEach(k=>{const b=el('button','cmdot');b.type='button';b.style.background=NC[k];b.setAttribute('aria-label',k);b.onclick=()=>{st.c=k;c.paint();dr()};bs.push([b,k]);dots.appendChild(b)});
const pin=el('button','cmpin','📌');pin.type='button';pin.onclick=()=>{st.p=!st.p;dr()};
const dr=()=>{bs.forEach(([b,k])=>b.classList.toggle('on',st.c===k));pin.classList.toggle('on',!!st.p)};dr();box.append(dots,pin)},
save:v=>{const o={t:v.t,c:v.c,p:!!v.p};if(x)Object.assign(x,o);else{o.id=uid();o.d=today();(db.nt=db.nt||[]).unshift(o)}},
del:x?()=>{db.nt=db.nt.filter(i=>i!==x)}:null,share:tx=>shareIt(tx)})}
function noteCard(n){const c=el('div','sn');c.style.background=NC[n.c]||NC.Jaune;const L=String(n.t||'').split('\n');
if(L.some(isCk)){const bx=el('div','snl');let tot=0,dn=0;L.forEach((l,i)=>{if(isCk(l)){tot++;if(l[0]==='☑')dn++;const r=el('div','snc'+(l[0]==='☑'?' on':'')),b=el('button',null,l[0]==='☑'?'☑':'☐');b.type='button';b.onclick=e=>{e.stopPropagation();L[i]=(l[0]==='☑'?'☐':'☑')+l.slice(1);n.t=L.join('\n');save();render()};r.append(b,el('span',null,l.slice(2)));bx.appendChild(r)}else if(l.trim())bx.appendChild(el('div','snt',l))});c.appendChild(bx);c.appendChild(el('div','snp','☑ '+dn+'/'+tot))}
else c.append(el('span',null,n.t));
if(n.p)c.appendChild(el('span','pin','📌'));c.appendChild(el('small',null,fr(n.d||today())));
{const ac=el('div','sna');[['✅ Tâche',()=>{(db.tk=db.tk||[]).unshift({t:n.t,d:today(),h:'',f:'',pri:false,rep:''});save();cheer('تحولات لـ tâche ✔');render()}],['⚠️ Écart',()=>trForm('ec',null,{desc:n.t,src:'Note'})]].forEach(([l,f])=>{const b=el('button',null,l);b.type='button';b.onclick=e=>{e.stopPropagation();f()};ac.appendChild(b)});c.appendChild(ac)}
c.onclick=()=>noteForm(n);return c}
const notesSorted=()=>(db.nt||[]).slice().sort((a,b)=>(b.p?1:0)-(a.p?1:0));
function wallNotes(m,all){
const w=el('div','nwall'+(all?' grid':'')),L=notesSorted();
const ad=el('div','sn add','＋ Nouvelle idée');ad.onclick=()=>noteForm();
if(all){w.appendChild(ad);L.forEach(n=>w.appendChild(noteCard(n)))}else{L.slice(0,12).forEach(n=>w.appendChild(noteCard(n)));w.appendChild(ad)}
m.appendChild(w)}
function quickNote(m){
const q=el('div','nq'),i=el('input'),b=el('button','btn sm pri','Ajouter');i.placeholder='💡 Une idée ? Écrivez et touchez Ajouter…';
const go=()=>{const v=i.value.trim();if(!v)return;(db.nt=db.nt||[]).unshift({id:uid(),t:v,c:NCK[db.nt.length%NCK.length],p:false,d:today()});save();render()};
b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};q.append(i,b);m.appendChild(q)}
function viewNt(m){
const tb=el('div','tabs'),bb=el('button','chip','← Accueil');bb.onclick=()=>goto_('dh');tb.appendChild(bb);m.appendChild(tb);
m.appendChild(el('div','sub','Vos idées et notes. Touchez une note pour la modifier, cochez directement les listes.'));quickNote(m);
const f=S.nf=S.nf||{q:'',c:'',g:''},sr=el('input','nsearch');sr.placeholder='🔎 Chercher dans les notes…';sr.value=f.q;
const ch=el('div','chips nflt'),holder=el('div');
const draw=()=>{[...ch.children].forEach((b,i)=>b.classList.toggle('on',(i===0&&!f.c)||b.dataset.k===f.c));holder.innerHTML='';
const q=nrm(f.q.trim()),L=notesSorted().filter(n=>(!f.c||n.c===f.c)&&(!q||nrm(n.t).includes(q))&&(!f.g||nrm(n.t).includes(f.g)));
[...tg.children].forEach(b=>b.classList.toggle('on',b.dataset.k===f.g));const w=el('div','nwall grid'),ad=el('div','sn add','＋ Nouvelle idée');ad.onclick=()=>noteForm();w.appendChild(ad);L.forEach(n=>w.appendChild(noteCard(n)));
if(!L.length&&(q||f.c))holder.appendChild(el('div','meta','Aucune note trouvée.'));holder.appendChild(w)};
const mkc=(l,k,col)=>{const b=el('button',null,l);b.type='button';b.dataset.k=k;if(col){b.style.background=col;b.style.color='#2b2a26'}b.onclick=()=>{f.c=k;draw()};ch.appendChild(b)};
mkc('Toutes','');NCK.forEach(k=>mkc(k,k,NC[k]));
const tg=el('div','chips nflt');[...new Set((db.nt||[]).flatMap(n=>(String(n.t).match(/#[\p{L}\d_]+/gu)||[]).map(s=>s.toLowerCase())))].slice(0,14).forEach(g=>{const b=el('button',null,g);b.type='button';b.dataset.k=nrm(g);b.onclick=()=>{f.g=f.g===nrm(g)?'':nrm(g);draw()};tg.appendChild(b)});
sr.oninput=()=>{f.q=sr.value;draw()};m.append(sr,ch);if(tg.children.length)m.appendChild(tg);m.appendChild(holder);draw()}
/* fiches d'enquête */
function viewFl(m){
const L=db.ec.filter(x=>x.fi),R=db.ec.filter(x=>!x.fi&&x.st!=='done');
const tb=el('div','tabs'),bb=el('button','chip','← QHSE');bb.onclick=()=>goto_('sst');tb.appendChild(bb);m.appendChild(tb);
m.appendChild(el('div','sub',L.length+' fiche(s) d’enquête enregistrée(s)'));
const box=el('div','list');
const open=x=>{S.fi={id:x.id};view='fi';render();scrollTo(0,0)};
L.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).forEach(x=>{const c=el('div','item');c.appendChild(el('b',null,(x.evt||'NC SST')+' · '+x.id));c.appendChild(el('div','note',[fr(x.date||''),x.z,x.m||x.mo].filter(Boolean).join(' · ')));if(x.desc)c.appendChild(el('div','note',x.desc.slice(0,110)));c.onclick=()=>open(x);box.appendChild(c)});
if(!L.length)box.appendChild(el('div','note','Aucune fiche pour le moment. Créez-en une depuis un écart ci-dessous.'));
m.appendChild(box);
if(R.length){m.appendChild(el('div','sub','Écarts ouverts sans fiche'));const b2=el('div','list');R.slice(0,15).forEach(x=>{const c=el('div','item');c.appendChild(el('b',null,x.id+' · '+[x.z,x.m||x.mo].filter(Boolean).join(' · ')));if(x.desc)c.appendChild(el('div','note',x.desc.slice(0,90)));const bt=el('button','btn sm','📄 Créer la fiche');bt.style.marginTop='6px';bt.onclick=ev=>{ev.stopPropagation();open(x)};c.appendChild(bt);b2.appendChild(c)});m.appendChild(b2)}}
/* rappel de sauvegarde */
function warnBox(m){
const lb=+LS.g('oss-lb')||0,ls=lsGet(),cloud=!!sess()&&SY.st!=='err',last=Math.max(lb,cloud?ls:0),days=last?Math.floor((Date.now()-last)/864e5):null;
let msg=null;
if(sess()&&SY.st==='err')msg='☁ La synchronisation a échoué. Vos données ne sont peut‑être pas sauvegardées.';
else if(!cloud&&(days===null||days>=3))msg=days===null?'Aucune sauvegarde faite. Si le téléphone ou l’application a un problème, tout peut être perdu.':'Dernière sauvegarde il y a '+days+' jours.';
else if(cloud&&lmGet()>ls&&Date.now()-lmGet()>6e5)msg='Des modifications ne sont pas encore envoyées au cloud.';
if(!msg)return;const w=el('div','wb');w.appendChild(el('span',null,'⚠️ '+msg));const b=el('button','btn sm pri','Sauvegarder');b.onclick=()=>backupDlg('cloud');w.appendChild(b);m.appendChild(w)}
/* partage (WhatsApp, etc.) */
const shClean=s=>{s=String(s==null?'':s);try{s=s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu,'')}catch(e){}return s.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,'').replace(/ {2,}/g,' ').replace(/\n{3,}/g,'\n\n').replace(/\*\s*\*/g,'').trim()};
const dq=s=>{try{return PD(s).toLocaleDateString('fr-FR')}catch(e){return s||''}};
async function shareIt(text,imgs){
text=shClean(text);const files=[];
for(const [d,n] of (imgs||[])){if(!d)continue;try{const b=await (await fetch(d)).blob();files.push(new File([b],n+'.jpg',{type:b.type||'image/jpeg'}))}catch(e){}}
try{
if(files.length&&navigator.canShare&&navigator.canShare({files})){await navigator.share({text,files});return}
if(navigator.share){await navigator.share({text});return}
}catch(e){if(e&&e.name==='AbortError')return}
try{await navigator.clipboard.writeText(text)}catch(e){}
info('Le texte est copié. WhatsApp va s’ouvrir : collez-le dans la conversation si besoin.');
setTimeout(()=>{try{window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank')}catch(e){}},900)}
const shBtn=(f,l)=>{const b=el('button','btn sm',l||'📤 Partager');b.onclick=e=>{e.stopPropagation();f()};return b};
const dsh=s=>{try{return frs(s)}catch(e){return s||''}};
const ncPts=x=>{if(!x.ckk)return[];const p=x.ckk.split('|');if(p.length<3||p.length>3)return[];const rec=((db.cd||{})[p[0]+'|'+p[1]]||{})[p[2]];if(!rec||!rec.nc||!rec.nc.length)return[];const mt=db.mat.find(a=>a.u===p[2]),f=mt?famOf(mt):'abc';return rec.nc.map(k=>({k,l:clbl(f,k),d:(x.fx||{})[k]||''}))};
function ptsBox(x){const P=ncPts(x);if(!P.length)return null;const w=el('div','pts'),dn=P.filter(p=>p.d).length,h=el('div','ptsh');
h.append(el('b',null,dn===P.length?'✔ Tous les points sont corrigés':'🔧 '+dn+' / '+P.length+' point'+(P.length>1?'s':'')+' corrigé'+(dn>1?'s':'')),el('span',null,x.st==='done'||dn===P.length?'':'Touchez un point dès qu’il est corrigé'));w.appendChild(h);
const bar=el('div','ptsb'),bi=el('i');bi.style.width=Math.round(100*dn/P.length)+'%';bar.appendChild(bi);w.appendChild(bar);const cs=el('div','ptsc');
P.forEach(p=>{const b=el('button','pt'+(p.d?' on':''));b.type='button';b.append(el('span','ptk',p.d?'✔':'○'),el('span',null,p.l));if(p.d)b.appendChild(el('small',null,frs(p.d)));
b.onclick=e=>{e.stopPropagation();x.fx=x.fx||{};const was=x.fx[p.k];if(was)delete x.fx[p.k];else x.fx[p.k]=today();logAdd((was?'Point rouvert':'Point corrigé')+' · '+x.id+' — '+p.l);save();
const nd=ncPts(x).filter(q=>q.d).length;render();
if(!was&&nd===P.length&&x.st!=='done')ask('Tous les points de '+x.id+' sont corrigés. Clôturer l’écart ?',()=>{x.st='done';x.dd=today();save();render();cheer()},'Clôturer l’écart');
else if(!was)toast('Point corrigé ✔ · '+nd+' / '+P.length);
else if(was&&x.st==='done')ask('Un point est rouvert. Remettre l’écart « en cours » ?',()=>{x.st='open';x.dd='';save();render()},'Remettre en cours')};cs.appendChild(b)});
w.appendChild(cs);return w}
function txtWhere(x){const mm=[x.m,x.mo&&'Autre : '+x.mo].filter(Boolean).join(' ');return [x.z,mm,x.loc].filter(Boolean).join(' — ')}
function txtItem(k,x){
const ec=k==='ec',L=['*'+(ec?'Écart ':'Amélioration ')+x.id+'*'+(gr(x)?' — priorité '+gr(x):'')];
if(x.date)L.push('Date : '+dq(x.date));const wh=txtWhere(x);if(wh)L.push('Lieu : '+wh);
L.push('Description : '+(x.desc||''));
{const P=ncPts(x),d=P.filter(p=>p.d);if(d.length)L.push('Corrigé : '+d.map(p=>p.l).join(', ')+' · Reste : '+(P.filter(p=>!p.d).map(p=>p.l).join(', ')||'—'))}
if(x.act)L.push('Action : '+x.act);if(x.resp)L.push('Responsable : '+x.resp);if(x.ech)L.push('Échéance : '+dq(x.ech));
return L.join('\n')}
function txtDone(k,x,same){
const ec=k==='ec',L=['*'+(ec?'Écart ':'Amélioration ')+x.id+'* — '+(same?'constaté et corrigé':ec?'résolu':'réalisée')];
if(same)L.push('Date : '+dq(x.dd||x.date));else{if(x.date)L.push('Constaté le : '+dq(x.date));if(x.dd)L.push('Réalisé le : '+dq(x.dd))}
const wh=txtWhere(x);if(wh)L.push('Lieu : '+wh);
L.push('Description : '+(x.desc||''));if(x.act)L.push('Action réalisée : '+x.act);
return L.join('\n')}
function shareEc(k,x){
if(x.st==='done'){const same=!!(x.date&&x.dd&&x.date===x.dd);shareIt(txtDone(k,x,same),same?[[x.p1,'avant'],[x.p2,'apres']]:[[x.p2||x.p1,'apres']])}
else shareIt(txtItem(k,x),[[x.p1||x.p2,'photo']])}
function txtMat(x){
const s=st(x),L=['*Extincteur '+x.t+' n° '+x.n+'*'],wh=[x.z,x.e].filter(Boolean).join(' — ');if(wh)L.push('Lieu : '+wh);
if(x.d)L.push('Fabrication : '+x.d);if(x.li)L.push('Dernière inspection : '+dq(x.li));if(x.vp)L.push('Dernière vérification annuelle : '+dq(x.vp));if(s.t)L.push('Statut : '+s.t);if(obs(x))L.push('Observation : '+obs(x));
const E=eqEcs(x).filter(a=>a.st!=='done');if(E.length)L.push('Écarts ouverts : '+E.map(a=>a.id).join(', '));return L.join('\n')}
function txtPrOne(i,x){return ['*Pression RIA — '+REF[i].n+'*','Date : '+dq(x.d)+' ('+x.p+(x.t0?' · '+x.t0:'')+')','Valeur : *'+String(x.v).replace('.',',')+' bar*'+(x.v<2.5?' (inférieure à 2,5 bar)':''),x.o?'Observation : '+x.o:''].filter(Boolean).join('\n')}
function txtPr(i){
const n=nextPr(i),L0=n.L;if(L0)return txtPrOne(i,L0);
return '*Pression RIA — '+REF[i].n+'*\nAucune mesure enregistrée.'}
function txtCk(i,key){
const T=reqOf(i,key).length,cd=db.cd[key]||{},V=Object.keys(cd).length,nc=Object.entries(cd).filter(([u,r])=>r.s==='NC'),ck=(db.ck||{})[key];
const L=['✅ *Checklist · '+CKN[i]+' · '+mlab(key.slice(0,7))+'*',ck?'Faite le '+dsh(ck.d)+(db.who[key]?' par '+db.who[key]:''):'Non terminée'];
if(i<8)L.push('Vérifiés : '+V+' / '+T+' · Non conformes : '+nc.length);
if(i===7){const s=c8Sum(key.slice(0,7));L.push('Armoires NC : '+s.arm+' · Chariots mousse NC : '+s.mou+' · Haute pression : '+s.hp)}
const E=db.ec.filter(e=>e.src===CKN[i]&&(e.date||'').slice(0,7)===key.slice(0,7));
if(E.length){L.push('Écarts :');E.forEach(e=>L.push('- '+e.id+' · '+(e.m||'')+' · '+(e.desc||'')+' — '+(e.st==='done'?'réalisé':'en cours')))}return L.join('\n')}
function txtBilan(){
const t=today(),cm=t.slice(0,7),oe=db.ec.filter(x=>x.st!=='done'),oa=db.am.filter(x=>x.st!=='done'),lt=[...oe,...oa].filter(late);
const L=['📊 *Bilan SST · '+fr(t)+'*','','⚠️ Écarts ouverts : '+oe.length+(oe.filter(x=>gr(x)===1).length?' (dont '+oe.filter(x=>gr(x)===1).length+' en priorité 1)':''),'💡 Améliorations ouvertes : '+oa.length,'⏰ Actions en retard : '+lt.length];
const top=[...oe.filter(x=>gr(x)===1),...lt].filter((x,i,a)=>a.indexOf(x)===i).slice(0,10);
if(top.length){L.push('','*À traiter en priorité :*');top.forEach(x=>L.push('- '+x.id+' · '+(x.z||'')+' · '+(x.desc||'').slice(0,70)+(x.ech?' (éch. '+x.ech+')':'')))}
const td=CKN.filter((_,i)=>!(db.ck||{})[cm+'|'+i]);L.push('','✅ Checklists du mois : '+(CKN.length-td.length)+' / '+CKN.length+' faites'+(td.length?'\nÀ faire : '+td.join(' | '):''));
const pr=REF.filter((_,i)=>nextPr(i).d<=t).map(r=>r.n);if(pr.length)L.push('💧 Pression RIA à mesurer : '+pr.join(', '));
const cv=db.mat.filter(x=>st(x).k==='rempl').length,rp=db.mat.filter(x=>st(x).k==='reep').length;if(cv||rp)L.push('🧯 Extincteurs : '+cv+' à remplacer · '+rp+' en réépreuve');
return L.join('\n')}
/* historique pression par mois / semaine */
const MD=s=>PD(s).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
const monD=s=>{const d=PD(s),w=(d.getDay()+6)%7;return addD(s,-w)};
function prMonth(i,mo){return (db.pr||[]).filter(x=>x.s===i&&(x.d||'').slice(0,7)===mo).sort((a,b)=>(a.d+(a.p===MA?'0':'1')).localeCompare(b.d+(b.p===MA?'0':'1')))}
function prMissing(i,mo){
const t=today(),L=[],ms=prMonth(i,mo);let d=mo+'-01';
while(d.slice(0,7)===mo&&d<t){[MA,AP].forEach(p=>{if(okDay(d,p)&&!ms.some(x=>x.d===d&&x.p===p))L.push(MD(d)+' '+(p===MA?'matin':'ap.-midi'))});d=addD(d,1)}return L}
function txtPrMonth(i,mo){
const ms=prMonth(i,mo),L=['💧 *Pression RIA · '+REF[i].n+' · '+mlab(mo)+'*'];
if(!ms.length)L.push('Aucune mesure ce mois.');
else{const v=ms.map(x=>x.v);L.push(ms.length+' mesures · moyenne '+(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2)+' bar · min '+Math.min(...v)+' · max '+Math.max(...v));
const lo=ms.filter(x=>x.v<2.5);if(lo.length)L.push('⚠️ Sous 2,5 bar : '+lo.map(x=>MD(x.d)+' '+x.v).join(', '));
L.push('');ms.forEach(x=>L.push('• '+MD(x.d)+' '+(x.p===MA?'matin':'ap.-midi')+' : '+x.v+' bar'+(x.v<2.5?' ⚠️':'')+(x.o?' — '+x.o:'')))}
const mi=prMissing(i,mo);if(mi.length)L.push('','Mesures manquantes : '+mi.join(', '));return L.join('\n')}
function viewPh(m){
const s=S.ph||(S.ph={i:0,m:today().slice(0,7)}),i=s.i,mo=s.m;
const top=el('div','tabs'),bk=el('button','chip','← Pression RIA');bk.onclick=()=>goto_('pr');top.appendChild(bk);
REF.forEach((r,k)=>{const b=el('button','chip'+(k===i?' on':''),r.n);b.onclick=()=>{s.i=k;render()};top.appendChild(b)});top.style.flexWrap='wrap';
const nav=el('div','tabs'),pv=el('button','chip','◀'),nx=el('button','chip','▶'),lb=el('span',null,mlab(mo));lb.style.cssText='flex:1;text-align:center;align-self:center;font-weight:600';
const sh=n=>{const [y,mm]=mo.split('-').map(Number),d=new Date(y,mm-1+n,1);s.m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');render()};
pv.onclick=()=>sh(-1);nx.onclick=()=>sh(1);nav.append(pv,lb,nx);
m.append(top,nav);
const ms=prMonth(i,mo),vals=ms.map(x=>x.v),low=ms.filter(x=>x.v<2.5);
const h=el('div','sub');h.append(el('b',null,REF[i].n+' · '+ms.length+' mesure(s)'));
if(ms.length)h.appendChild(el('div',null,'Moyenne '+(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(2)+' bar · min '+Math.min(...vals)+' · max '+Math.max(...vals)+(low.length?' · ⚠️ '+low.length+' sous 2,5 bar':'')));
m.appendChild(h);
if(ms.length>1){const W=340,H=110,L=26,B=16,T=8,mx=Math.max(5,...vals),y=v=>T+(H-T-B)*(1-v/mx),x=k=>L+(W-L-6)*(k/(ms.length-1)),g=sv('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',role:'img','aria-label':'Évolution de la pression'});
[0,2.5,mx].forEach(v=>{g.appendChild(sv('line',{x1:L,x2:W,y1:y(v),y2:y(v),stroke:v===2.5?'var(--warn)':'var(--line)','stroke-dasharray':v===2.5?'4 3':'0'}));g.appendChild(sv('text',{x:L-4,y:y(v)+3,'text-anchor':'end',fill:'var(--mute)','font-size':9},v))});
g.appendChild(sv('polyline',{points:ms.map((r,k)=>x(k)+','+y(r.v)).join(' '),fill:'none',stroke:'var(--acc)','stroke-width':2}));
ms.forEach((r,k)=>g.appendChild(sv('circle',{cx:x(k),cy:y(r.v),r:3,fill:r.v<2.5?'var(--warn)':'var(--acc)'})));
const w=el('div','sub');w.appendChild(g);m.appendChild(w)}
const mi=prMissing(i,mo);
if(mi.length){const d=el('div','note warn','Mesures manquantes ('+mi.length+') : '+mi.slice(0,14).join(', ')+(mi.length>14?'…':''));d.style.margin='6px 16px';m.appendChild(d)}
const box=el('div','list');m.appendChild(box);
if(!ms.length)box.appendChild(emptyBox('Aucune mesure ce mois-ci.'));
const wk={};ms.forEach(x=>{(wk[monD(x.d)]=wk[monD(x.d)]||[]).push(x)});
let n=0;Object.keys(wk).sort().forEach(k=>{n++;const R=wk[k],a=R.map(x=>x.v),end=addD(k,6),f=k.slice(0,7)<mo?mo+'-01':k,e=end.slice(0,7)>mo?mo+'-'+String(new Date(+mo.slice(0,4),+mo.slice(5),0).getDate()).padStart(2,'0'):end;
const hd=el('div','sec');hd.append(el('span',null,'Semaine '+n+' · '+MD(f)+' → '+MD(e)),el('span',null,'moy. '+(a.reduce((p,q)=>p+q,0)/a.length).toFixed(2)+' bar'));box.appendChild(hd);
R.forEach(x=>{const c=el('div','item'),r=el('div','row');r.style.alignItems='center';
const tx=el('div');tx.style.flex='1';tx.append(el('b',null,x.v+' bar'+(x.v<2.5?' ⚠️':'')),el('div','meta',frs(x.d)+' · '+x.p));if(x.o)tx.appendChild(el('div','note',x.o));r.appendChild(tx);
if(x.ph){const im=el('img');im.src=x.ph;im.style.cssText='width:64px;height:64px;object-fit:cover;border-radius:8px';im.onclick=ev=>{ev.stopPropagation();zoom(x.ph)};r.appendChild(im)}
c.appendChild(r);{const rw=el('div','mini');rw.style.marginTop='6px';rw.appendChild(shBtn(()=>shareIt(txtPrOne(i,x),x.ph?[[x.ph,'manometre']]:[])));c.appendChild(rw)}c.onclick=()=>prForm(i,x);box.appendChild(c)})});
const ad=el('button','btn pri','+ Saisir une mesure');ad.style.cssText='margin:10px 16px 0';ad.onclick=()=>prForm(i,null,nextPr(i).p);
const shr=el('button','btn','📤 Partager le mois');shr.style.cssText='margin:8px 16px 0';shr.onclick=()=>shareIt(txtPrMonth(i,mo));
m.append(ad,shr)}

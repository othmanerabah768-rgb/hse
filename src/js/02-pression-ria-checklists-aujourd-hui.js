/* ===== phase 3 : pression RIA, checklists, aujourd’hui ===== */
const CKN=['Métallurgie','Domestique','Énergie BT','Zone extérieure + Administration','Magasin B','ADV','Magasin C','Armoires incendie, chariots à mousse, chariots élévateurs'];
const REF=[{n:'Zone extérieure',t:'RIA 33/30',k:'2'},{n:'ADV',t:'RIA 33/30',k:'19'},{n:'Magasin C',t:'RIA 33/30',k:'30'},{n:'Magasin B',t:'RIA 33/30',k:'37'}];
const refR=()=>REF.forEach(r=>{const x=db.mat.find(y=>y.t===r.t&&y.n===r.k&&y.z===r.n);r.r=x?x.t+' n°'+x.n+(x.e?' · '+x.e:''):r.t+' n°'+r.k});
const MA='matin',AP='après-midi';
/* ordre chronologique des mesures : le matin avant l’après-midi le même jour (« après-midi » < « matin » en ordre alphabétique) */
const prK=x=>(x.d||'')+(x.p===MA?'0':'1');
const PD=s=>{const[a,b,c]=s.split('-');return new Date(+a,+b-1,+c)};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addD=(s,n)=>{const d=PD(s);d.setDate(d.getDate()+n);return iso(d)};
const fr=s=>PD(s).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const frs=s=>PD(s).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
const okDay=(s,p)=>{const w=PD(s).getDay();let wk=w!==0;try{wk=rjWork(s)}catch(_){}return wk&&!(db.hol||[]).includes(s)&&!(w===6&&p===AP&&(()=>{try{return rjEqOf(s)==='N'}catch(_){return true}})())};
function nextPr(i){
const L=(db.pr||[]).filter(x=>x.s===i).sort((a,b)=>prK(a).localeCompare(prK(b))).pop();
const p=L?(L.p===MA?AP:MA):MA;let d=L?addD(L.d,2):today();
while(!okDay(d,p))d=addD(d,1);return {d,p,L}}
function prForm(i,x,p){
openForm({title:'Pression · '+REF[i].n,req:'v',v:x||{d:today(),p:p||MA,v:''},
fields:[{k:'d',l:'Date',t:'date'},{k:'p',l:'Moment',t:'select',o:[MA,AP]},{k:'v',l:'Pression (bar)',t:'num'},{k:'ph',l:'Photo du manomètre (facultatif)',t:'photo'},{k:'o',l:'Remarque',t:'area'}],
save:v=>{const n=parseFloat(String(v.v).replace(',','.'));if(isNaN(n)){info('Valeur invalide');throw 0}
v.v=n;v.s=i;if(x)Object.assign(x,v);else{v.t0=new Date().toTimeString().slice(0,5);(db.pr=db.pr||[]).push(v);
if(n<2.5)ask('Pression sous 2,5 bar. Créer un écart ?',()=>{db.s.ec++;db.ec.unshift({id:'ECA-'+String(db.s.ec).padStart(3,'0'),date:v.d,z:REF[i].n,m:REF[i].r,desc:'Pression RIA de '+n+' bar, inférieure à 2,5 bar',act:'',typ:'Corrective',src:'Pression RIA',resp:'',ech:'',g:'1 · Urgente',p1:v.ph||'',p2:'',st:'open'});save();render()},'Créer l’écart')}},
del:x?()=>{db.pr=db.pr.filter(z=>z!==x)}:null})}
function hist(i){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Historique · '+REF[i].n));
const L=(db.pr||[]).filter(x=>x.s===i).sort((a,b)=>prK(b).localeCompare(prK(a))).slice(0,20);
if(!L.length)d.appendChild(el('p','meta','Aucune mesure.'));
L.forEach(x=>{const b=el('button','btn',frs(x.d)+' · '+x.p+' · '+x.v+' bar'+(x.v<2.5?' ⚠':''));b.style.cssText='display:block;width:100%;text-align:left;margin-top:6px';b.onclick=()=>prForm(i,x);d.appendChild(b)});
const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r.appendChild(no);d.appendChild(r);if(!d.open)d.showModal()}
function holForm(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Jours fériés'));
const box=el('div'),inp=el('input');inp.type='date';
const draw=()=>{box.innerHTML='';(db.hol=db.hol||[]).sort().forEach(s=>{const r=el('div','row');r.style.alignItems='center';r.append(el('span',null,fr(s)));const b=el('button','btn sm del','Retirer');b.onclick=()=>{db.hol=db.hol.filter(z=>z!==s);save();draw()};r.appendChild(b);box.appendChild(r)});if(!db.hol.length)box.appendChild(el('p','meta','Aucun jour férié enregistré.'))};
const add=el('button','btn pri','Ajouter');add.onclick=()=>{if(inp.value&&!db.hol.includes(inp.value)){db.hol.push(inp.value);inp.value='';save();draw()}};
const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>{d.close();render()};r.appendChild(no);
d.append(box,el('label',null,'Ajouter une date'),inp,add,r);draw();if(!d.open)d.showModal()}
function viewPr(m){
const bx=el('div','list');m.appendChild(bx);const t=today();
REF.forEach((r,i)=>{
const n=nextPr(i),L=n.L,ms=(db.pr||[]).filter(x=>x.s===i),c=el('div','item');
c.appendChild(el('b',null,r.n));c.appendChild(el('div','meta',r.r));
c.appendChild(el('div','note'+(L&&L.v<2.5?' warn':''),L?'Dernière : '+L.v+' bar · '+frs(L.d)+' ('+L.p+')'+(L.v<2.5?' · SOUS 2,5 bar':''):'Aucune mesure enregistrée.'));
c.appendChild(el('div','note'+(n.d<=t?' warn':''),(n.d<=t?'À faire : ':'Prochaine : ')+frs(n.d)+' ('+n.p+')'+(n.d<t?' · en retard':'')));
const av=p=>{const a=ms.filter(x=>x.p===p);return a.length?(a.reduce((s,x)=>s+x.v,0)/a.length).toFixed(2):'—'};
c.appendChild(el('div','meta','Moyenne matin : '+av(MA)+' · après-midi : '+av(AP)+' bar ('+ms.length+' mesures)'));
{const sp=prSpark(ms);if(sp)c.appendChild(sp)}
const row=el('div','mini'),b=el('button','btn sm pri','+ Saisir une mesure');b.onclick=()=>prForm(i,null,n.p);
const h=el('button','btn sm','📅 Historique');h.onclick=()=>{S.ph={i,m:today().slice(0,7)};view='ph';render();scrollTo(0,0)};row.append(b,h,shBtn(()=>{const L=nextPr(i).L;shareIt(txtPr(i),L&&L.ph?[[L.ph,'manometre']]:[])}));c.appendChild(row);bx.appendChild(c)});
const hb=el('button','btn','Jours fériés ('+(db.hol||[]).length+')');hb.onclick=holForm;bx.appendChild(hb)}
function viewCk(m){
const s=S.ck;if(!s.m)s.m=today().slice(0,7);
const nav=el('div','tabs'),pv=el('button','chip','◀'),nx=el('button','chip','▶'),lb=el('span',null,PD(s.m+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}));
lb.style.cssText='flex:1;text-align:center;align-self:center;font-weight:600';
const sh=n=>{const d=PD(s.m+'-01');d.setMonth(d.getMonth()+n);s.m=iso(d).slice(0,7);render()};pv.onclick=()=>sh(-1);nx.onclick=()=>sh(1);nav.append(pv,lb,nx);
const ck=db.ck=db.ck||{},cur=today().slice(0,7),end=s.m<cur||(s.m===cur&&rjDX()>=25),box=el('div','list');let done=0,ne=0;
CKN.forEach((nm,i)=>{const key=s.m+'|'+i,r=ck[key],n=db.ec.filter(x=>x.src===nm&&(x.date||'').slice(0,7)===s.m).length;done+=r?1:0;ne+=n;
const c=el('div','item');c.appendChild(el('b',null,nm));
c.appendChild(el('div','note'+(!r&&end?' warn':''),r?'✔ Fait le '+frs(r.d)+(r.o?' · '+r.o:''):(end?'Pas encore fait':'À faire ce mois')));
c.appendChild(el('div','meta','Écarts de ce mois : '+n));
{const nr=ncCount(key);if(nr)c.appendChild(el('div','note warn','⟳ '+nr+' NC non corrigée(s) des mois précédents'))}
const row=el('div','mini'),b=el('button','btn sm'+(r?'':' pri'),r?'Modifier':'✔ Fait');
b.onclick=()=>openForm({title:nm,req:'d',v:r||{d:today()},fields:[{k:'d',l:'Date de la checklist',t:'date'},{k:'o',l:'Remarque (vide = RAS)',t:'area'}],save:v=>{ck[key]={d:v.d,o:(v.o||'').trim()||'RAS'}},del:r?()=>{delete ck[key]}:null});
if(i<8){const T=reqOf(i,key),V=T.filter(u=>(db.cd[key]||{})[u]).length;c.appendChild(el('div','meta','Équipements vérifiés : '+V+' / '+T.length));const o=el('button','btn sm pri','Ouvrir la checklist');o.onclick=()=>{S.cz={i,key};view='cz';render();scrollTo(0,0)};row.appendChild(o);b.classList.remove('pri');b.textContent=r?'Modifier':'Fait (manuel)'}
const hb=el('button','btn sm','Historique');hb.onclick=()=>{S.hz={i};view='hz';render();scrollTo(0,0)};row.append(b,hb);c.appendChild(row);box.appendChild(c)});
const rn=rqItems().filter(x=>!x.s).length,rb=el('button','btn'+(rn?' pri':''),'📝 Remarques à trier ('+rn+')');rb.style.cssText='width:100%;margin:6px 0';rb.onclick=()=>goto_('rq');
const pg=el('div','prog ckprog'),pi=el('i');pi.style.width=Math.round(100*done/CKN.length)+'%';pg.appendChild(pi);
m.append(nav,el('div','sub','Faites : '+done+' / '+CKN.length+' · Écarts : '+ne),pg,rb,box)}
function composer(o){
let ov=$('#cmp');if(ov)ov._cl&&ov._cl();
ov=el('div');ov.id='cmp';const st=Object.assign({},o.st),vv=window.visualViewport;
const top=el('div','cmt'),cx=el('button','cmx','✕'),ti=el('b',null,o.title),sv=el('button','cms','Enregistrer');cx.type=sv.type='button';top.append(cx,ti,sv);
const paper=el('div','cmpp'),ta=el('textarea');ta.placeholder=o.ph||'Écrivez ici…';ta.value=o.text||'';paper.appendChild(ta);
if(!o.text&&o.draft){try{const dv=localStorage.getItem(o.draft);if(dv){ta.value=dv;setTimeout(()=>toast('Brouillon restauré'),300)}}catch(_){}}
ta.addEventListener('input',e=>{
if(o.draft&&!o.edit){try{ta.value.trim()?localStorage.setItem(o.draft,ta.value):localStorage.removeItem(o.draft)}catch(_){}}
const p=ta.selectionStart,v=ta.value;if(p>0&&v[p-1]==='\n'&&(e.inputType==='insertLineBreak'||e.inputType==='insertText'||!e.inputType)){const ls=v.lastIndexOf('\n',p-2)+1,prev=v.slice(ls,p-1);
if(/^[☐☑] ./.test(prev)){ta.value=v.slice(0,p)+'☐ '+v.slice(p);ta.setSelectionRange(p+2,p+2)}
else if(/^[☐☑] $/.test(prev)){ta.value=v.slice(0,ls)+v.slice(p);ta.setSelectionRange(ls,ls)}}});
const mid=el('div','cmm'),bot=el('div','cmb');
const paint=()=>{ov.style.setProperty('--pp',o.paper?o.paper(st):'var(--card)')};
const ctx={st,paint,ta};if(o.top)o.top(mid,ctx);if(o.bottom)o.bottom(bot,ctx);
if(!mid.childNodes.length)mid.hidden=true;
const ck=el('button','cmd','☑');ck.type='button';ck.title='Liste à cocher';ck.onclick=()=>{const p=ta.selectionStart,v=ta.value,ls=v.lastIndexOf('\n',p-1)+1,le=v.indexOf('\n',p),ln=v.slice(ls,le<0?v.length:le);let nl,d;if(/^[☐☑] /.test(ln)){nl=ln.slice(2);d=-2}else{nl='☐ '+ln;d=2}ta.value=v.slice(0,ls)+nl+v.slice(ls+ln.length);ta.setSelectionRange(Math.max(ls,p+d),Math.max(ls,p+d));ta.dispatchEvent(new Event('input'));ta.focus()};bot.appendChild(ck);
if(o.convert){const cv=el('button','cmd cmcv',o.convert.l);cv.type='button';cv.onclick=()=>{const tx=ta.value.trim();if(!tx){ta.focus();return}o.convert.f(tx,st);toast(o.convert.m||'Fait')};bot.appendChild(cv)}
const mb=micBox(ta);if(mb){mb.classList.add('cmmic');bot.appendChild(mb)}
ov.append(top,mid,paper,bot);document.body.appendChild(ov);document.body.classList.add('cmo');paint();
const fit=()=>{ov.style.height=(vv?vv.height:innerHeight)+'px';ov.style.top=(vv?vv.offsetTop:0)+'px'};fit();
if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
const close=()=>{if(vv){vv.removeEventListener('resize',fit);vv.removeEventListener('scroll',fit)}ov.remove();document.body.classList.remove('cmo')};ov._cl=close;
const dirty=()=>ta.value!==(o.text||'')||JSON.stringify(st)!==JSON.stringify(o.st);let armed=0;
cx.onclick=()=>{if(dirty()&&ta.value.trim()&&!armed){armed=1;cx.textContent='Abandonner ?';cx.classList.add('arm');setTimeout(()=>{armed=0;cx.textContent='✕';cx.classList.remove('arm')},2500);return}close()};
sv.onclick=()=>{const tx=ta.value.trim();if(!tx){ta.focus();return}st.t=tx;o.save(st);if(o.draft){try{localStorage.removeItem(o.draft)}catch(_){}}logAdd((o.edit?'Modifié':'Créé')+' · '+o.kind+' — '+tx.slice(0,40));close();save();render();cheer()};
if(o.del){const b=el('button','cmd','🗑');b.type='button';b.onclick=()=>ask('Supprimer ? L’élément ira dans la corbeille (30 jours).',()=>{const sn=trashSnap();o.del();const rem=[];TRK.forEach(k=>(sn[k]||[]).forEach(z=>{if(!(db[k]||[]).includes(z))rem.push([k,z])}));trashDiff(sn);if(rem.length)setTimeout(()=>undoBar('Élément supprimé',()=>{rem.forEach(([k,z])=>{(db[k]=db[k]||[]).unshift(z);db.trash=(db.trash||[]).filter(r=>r.x!==z)})}),150);logAdd('Supprimé · '+o.kind);close();save();render()},'Supprimer');bot.appendChild(b)}
if(o.share){const b=el('button','cmd','📤');b.type='button';b.onclick=()=>{const tx=ta.value.trim();if(tx)o.share(tx,st)};bot.appendChild(b)}
setTimeout(()=>{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)},60)}
const isCk=l=>/^[☐☑] /.test(l);
const nextRep=(x,t)=>{let d=x.d||t,g=0;do{const p=PD(d);if(x.rep==='m')p.setMonth(p.getMonth()+1);else p.setDate(p.getDate()+(x.rep==='w'?7:1));d=iso(p);g++}while(d<=t&&g<400);return d};
const tkInfo=x=>{const L=String(x.t||'').split('\n'),ti=L[0].replace(/^[☐☑] /,'');const cl=L.filter(isCk),dn=cl.filter(l=>l[0]==='☑').length,oth=L.slice(1).filter(l=>l.trim()&&!isCk(l)).length;return {ti,cl:cl.length,dn,oth}};
const REPL={'':'Pas de répétition',d:'Chaque jour',w:'Chaque semaine',m:'Chaque mois'};
function taskForm(x){
const t0=today();
composer({title:x?'Modifier la tâche':'Nouvelle tâche',kind:'tâche',edit:!!x,ph:'Que faut-il faire ? (1 ligne = titre, ☑ pour une liste)',text:x?x.t:'',draft:'oss-dr-task',st:{d:x?x.d:t0,h:x?x.h||'':'',pri:x?!!x.pri:false,rep:x?x.rep||'':''},
top:(box,c)=>{const st=c.st,row=el('div','cmch'),di=el('input'),hi=el('input');di.type='date';hi.type='time';di.value=st.d;hi.value=st.h;
const nx=()=>{const d=new Date();d.setDate(d.getDate()+((8-d.getDay())%7||7));return iso(d)};
const O=[['Aujourd’hui',t0],['Demain',addD(t0,1)],['Après-demain',addD(t0,2)],['Lundi',nx()]],bs=[];
const draw=()=>{bs.forEach(([b,v])=>b.classList.toggle('on',st.d===v));di.classList.toggle('on',!O.some(o=>o[1]===st.d))};
O.forEach(([l,v])=>{const b=el('button',null,l);b.type='button';b.onclick=()=>{st.d=v;di.value=v;draw()};bs.push([b,v]);row.appendChild(b)});
di.onchange=()=>{if(di.value){st.d=di.value;draw()}};hi.onchange=()=>{st.h=hi.value};
const hl=el('label','cmh','⏰'),dl=el('label','cmh','📅');dl.appendChild(di);hl.appendChild(hi);row.append(dl,hl);box.appendChild(row);draw();
const r2=el('div','cmch');r2.style.marginTop='8px';const pb=el('button',null,'⭐ Importante'),rb=el('button',null,'🔁 '+REPL[st.rep]);pb.type=rb.type='button';
const d2=()=>{pb.classList.toggle('on',st.pri);rb.classList.toggle('on',!!st.rep);rb.textContent='🔁 '+REPL[st.rep]};
pb.onclick=()=>{st.pri=!st.pri;d2()};rb.onclick=()=>{const K=['','d','w','m'];st.rep=K[(K.indexOf(st.rep)+1)%4];d2()};d2();r2.append(pb,rb);box.appendChild(r2)},
save:v=>{const o={t:v.t,d:v.d||t0,h:v.h||'',pri:!!v.pri,rep:v.rep||''};if(x)Object.assign(x,o);else{o.f='';(db.tk=db.tk||[]).unshift(o)}},
del:x?()=>{db.tk=db.tk.filter(i=>i!==x)}:null,share:(tx,s)=>shareIt('*Tâche* : '+tx+(s.d?'\nDate : '+dq(s.d)+(s.h?' à '+s.h:''):''))})}
function tkRow(o){
const w=el('div','tkw'),bg=el('span','tkbg','✔ Terminé'),bg2=o.del?el('span','tkbg2','🗑 Supprimer'):null,r=el('div','tkr'+(o.done?' dn':'')+(o.late?' lt':'')+(o.au?' au':'')+(o.urg?' ur':'')),cb=el('button','tkc'+(o.done?' on':''));cb.type='button';
cb.innerHTML=o.done?'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':(o.ic||'');
const bd=el('div','tkb');bd.appendChild(el('b',null,(o.pri?'⭐ ':'')+o.title));if(o.meta)bd.appendChild(el('span','tkm'+(o.late||o.urg?' w':''),o.meta));r.append(cb,bd);
if(o.au)cb.disabled=true;else cb.onclick=e=>{e.stopPropagation();cb.classList.add('pop');setTimeout(()=>o.toggle(),160)};
if(o.post){const pb=el('button','tkpost','⏭');pb.type='button';pb.title='Reporter à demain';pb.setAttribute('aria-label','Reporter à demain');pb.onclick=e=>{e.stopPropagation();o.post()};r.appendChild(pb)}
if(o.share)r.appendChild(o.share);
r.onclick=()=>{if(r._sw)return;o.open&&o.open()};
if((o.toggle||o.del)&&!o.au){let sx=0,sy=0,dx=0,mv=false;
r.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;mv=false},{passive:true});
r.addEventListener('touchmove',e=>{const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;if(!mv&&Math.abs(y)>Math.abs(x))return;if(Math.abs(x)>12)mv=true;if(mv&&(x>0||(o.del&&x<0))){dx=x;r.style.transition='none';r.style.transform='translateX('+Math.max(-150,Math.min(x,150))+'px)';w.style.background=x<0?'var(--t5)':''}},{passive:true});
r.addEventListener('touchend',()=>{r.style.transition='';w.style.background='';if(dx>90){vib(14);o.toggle()}else if(dx<-90&&o.del){vib([14,30,14]);o.del()}else r.style.transform='';if(mv){r._sw=1;setTimeout(()=>r._sw=0,80)}dx=0})}
bg2?w.append(bg,bg2,r):w.append(bg,r);return w}
function viewTd(m){
const t=today(),wd=okDay(t,MA),tr=db.tr=db.tr||{},box=el('div','list tkl');
const rows=(db.tk||[]).filter(x=>(!x.f&&x.d<=t)||x.f===t).sort((a,b)=>(!!a.f-!!b.f)||(a.d+(a.h||'')).localeCompare(b.d+(b.h||'')));
const tot=rows.length+(wd?1:0),dn=rows.filter(x=>x.f).length+(wd&&tr[t]?1:0),p=tot?Math.round(100*dn/tot):0;
const hd=el('div','tkh'),rg=el('div','tkring');rg.style.setProperty('--p',p);rg.appendChild(el('b',null,p+'%'));
const tx=el('div','tkht');tx.append(el('b',null,fr(t).replace(/^./,c=>c.toUpperCase())),el('span',null,(wd?'':'Jour non travaillé · ')+(tot?dn+' / '+tot+' faites'+(dn===tot?' · bravo ! 🎉':''):'Rien de prévu')));
{const sk=tourStreak();if(sk>=2){const ch=el('span','tkstk','🔥 '+sk+' j');ch.onclick=()=>badgeDlg();tx.appendChild(ch)}}const bar=el('div','tkbar'),bi=el('i');bi.style.width=p+'%';bar.appendChild(bi);tx.appendChild(bar);hd.append(rg,tx);m.appendChild(hd);m.appendChild(box);
if(wd)box.appendChild(tkRow({ic:'🛡️',title:'Tournée SST',meta:tr[t]?'Faite aujourd’hui':'Parcours quotidien · glissez → pour terminer',done:!!tr[t],toggle:()=>{if(tr[t])delete tr[t];else{tr[t]=true;cheer('برافو! الـ Tournée تسالات ✔')}save();render()},open:()=>trForm('ec',null,{src:'Tournée SST'}),share:null}));
const auto=[];
{const dp=REF.map((r,i)=>[r,nextPr(i)]).filter(([,n])=>n.d<=t);if(dp.length){const lt=dp.some(([,n])=>n.d<t);auto.push(['💧',dp.length+' mesure(s) de pression RIA à faire',dp.map(([r])=>r.n).join(' · ')+(lt?' · en retard':''),'pr',lt])}}
const nd=CKN.filter((_,i)=>!(db.ck||{})[t.slice(0,7)+'|'+i]).length;if(nd)auto.push(['✅',nd+' checklist(s) du mois à faire','Touchez pour ouvrir','ck',rjDX()>=25]);
{const M=simMonth();if(M.todo.length)auto.push(['🔁',M.todo.length+' simulation(s) prévue(s) ce mois',M.todo.map(r=>r.n).join(' · '),'sim',+t.slice(8)>=20])}
if(c8Due(t.slice(0,7))){const nm=c8Left(t.slice(0,7)),cdm=db.cd[t.slice(0,7)+'|7']||{},mm=(db.c8||mkC8()).mou.filter(a=>!cdm[a.u]).length;if(mm)auto.push(['🧯',mm+' chariot(s) à mousse : contrôle trimestriel','Mars, juin, septembre, décembre','ck',+t.slice(8)>=20])}
const na=[...db.ec,...db.am].filter(x=>x.st!=='done'&&x.ech&&x.ech<=t).length;if(na)auto.push(['📋',na+' action(s) à échéance','aujourd’hui ou en retard','pl',1]);
if(auto.length){box.appendChild(el('div','tkg','🔔 Rappels automatiques'));auto.forEach(([ic,ti,me,v,u])=>box.appendChild(tkRow({ic,title:ti,meta:me,au:1,urg:u,open:()=>{view=v;render()}})))}
const srt=L=>L.slice().sort((a,b)=>(!!b.pri-!!a.pri)||(a.d+(a.h||'')).localeCompare(b.d+(b.h||'')));
const late=srt(rows.filter(x=>!x.f&&x.d<t)),now=srt(rows.filter(x=>!x.f&&x.d>=t)),done=rows.filter(x=>x.f),soon=(db.tk||[]).filter(x=>!x.f&&x.d>t).sort((a,b)=>(a.d+(a.h||'')).localeCompare(b.d+(b.h||'')));
const add=(L,lt,fut)=>L.forEach(x=>{const I=tkInfo(x),mt=[lt?'Reportée du '+frs(x.d):'',fut?'📅 '+frs(x.d):'',x.h&&'⏰ '+x.h,x.rep&&'🔁 '+REPL[x.rep].replace('Chaque ','').replace('jour','jour').toLowerCase(),I.cl&&'☑ '+I.dn+'/'+I.cl,I.oth&&'📝'].filter(Boolean).join(' · ');
box.appendChild(tkRow({title:I.ti,pri:x.pri,meta:mt,done:!!x.f,late:lt,toggle:()=>{const was=x.f;x.f=x.f?'':t;let nw=null;if(!was&&x.rep){nw=Object.assign({},x,{f:'',d:nextRep(x,t),t:String(x.t).replace(/^☑ /gm,'☐ ')});db.tk.unshift(nw)}save();render();if(!was)ossyTk();if(!was)undoBar(nw?'Terminée · prochaine le '+frs(nw.d):'Tâche terminée',()=>{x.f='';if(nw)db.tk=db.tk.filter(i=>i!==nw)})},open:()=>taskForm(x),post:x.f?null:()=>{const od=x.d;x.d=addD(today(),1);save();render();undoBar('Reportée à demain',()=>{x.d=od})},del:()=>{const i=db.tk.indexOf(x);db.tk=db.tk.filter(q=>q!==x);save();render();undoBar('Tâche supprimée',()=>{db.tk.splice(Math.min(i,db.tk.length),0,x)})}}))});
const qa=el('div','nq tkq'),qi=el('input'),qb=el('button','btn sm pri','＋');qi.placeholder='➕ Nouvelle tâche pour aujourd’hui… (Entrée)';
const go=()=>{const v=qi.value.trim();if(!v)return;(db.tk=db.tk||[]).unshift({t:v,d:t,h:'',f:'',pri:false,rep:''});save();render()};qb.onclick=go;qi.onkeydown=e=>{if(e.key==='Enter')go()};qa.append(qi,qb);
box.appendChild(el('div','tkg','📌 Mes tâches'));box.appendChild(qa);
if(late.length){box.appendChild(el('div','tks w','En retard · '+late.length));add(late,true)}
if(now.length)add(now,false);
if(!late.length&&!now.length){const e=el('div','meta','Rien de prévu : écrivez une tâche ci-dessus ou touchez « + Tâche ».');e.style.padding='6px 4px';box.appendChild(e)}
if(done.length){box.appendChild(el('div','tks','Terminées · '+done.length));add(done,false)}
if(soon.length){box.appendChild(el('div','tkg','📅 À venir · '+soon.length));add(soon.slice(0,10),false,true)}}
function viewMo(m){
const t=today(),box=el('div','list');m.appendChild(box);
const cv=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length,pd_=REF.filter((_,i)=>nextPr(i).d<=t).length,cm=t.slice(0,7);
[['pl','Plan d’action',[...db.ec,...db.am].filter(x=>x.st!=='done').length+' en cours · '+[...db.ec,...db.am].filter(late).length+' en retard'],['am','Améliorations',db.am.filter(x=>x.st!=='done').length+' en cours'],['cv','Cycle de vie',cv+' à traiter'],['pr','Pression RIA',pd_+' mesure(s) à faire'],['ck','Checklists',CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length+' / '+CKN.length+' faites ce mois']].forEach(([v,n,s])=>{
const c=el('div','item');c.appendChild(el('b',null,n));c.appendChild(el('div','meta',s));c.onclick=()=>{view=v;render()};box.appendChild(c)})}

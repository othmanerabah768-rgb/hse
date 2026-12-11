/* ===== icônes, toast, recherche, ajout rapide, Ossy ===== */
const BUILD=220,BUILD_DATE='11/12/2026';
try{const sv=document.getElementById('spv');if(sv)sv.textContent='v'+BUILD+' · '+BUILD_DATE}catch(_){}
const IC={dh:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',mh:'<path d="M9 3h6v3H9zM10 6v2.500M14 6v2.500M8 8.500h8V20a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1zM8 13h8"/>',sst:'<path d="M12 3l8 3v6c0 4.500-3.300 7.800-8 9-4.700-1.200-8-4.500-8-9V6z"/><path d="M12 8.500v7M8.500 12h7"/>',
ec:'<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>',am:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500V15h8v-1.500A6 6 0 0 0 12 3z"/>',pl:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
fl:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"/>',rp:'<path d="M5 21V10M12 21V4M19 21v-8M3 21h18"/>',mat:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
cv:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',pr:'<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',ck:'<circle cx="12" cy="12" r="9"/><path d="M8 12.500l3 3 5-6"/>',nt:'<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4"/>',
ph:'<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',ai:'',cz:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 12l2 2 4-4"/>',hz:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',iso:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6M9 11h6"/>',inc:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M12 10.500v5M9.500 13h5"/>',tw:'<path d="M3 19h18M5 19v-2a7 7 0 0 1 14 0v2M12 6v6M9 9V7.500M15 9V7.500M3 19v2h18v-2"/>',dsh:'<rect x="3" y="3" width="8" height="8" rx="1.500"/><rect x="13" y="3" width="8" height="5" rx="1.500"/><rect x="13" y="11" width="8" height="10" rx="1.500"/><rect x="3" y="14" width="8" height="7" rx="1.500"/>'};IC.twd=IC.tw;
const EMO={pdp:'📑',dh:'🏠',mh:'🧯',sst:'🦺',ec:'⚠️',am:'💡',pl:'📋',fl:'📄',rp:'📊',mat:'📦',cv:'⏳',pr:'💧',ph:'💧',ck:'✅',nt:'📝',cz:'🗂️',hz:'🕐',iso:'📚',inc:'🚑',tw:'🛠️',twd:'🛠️',dsh:'📈'};
const AMAP={'⚠️':'shake','🚨':'flash','🧯':'shake','💧':'bob','🔁':'spin','🎯':'pulse','🎓':'tilt','🛠️':'tilt','🛠':'tilt','📈':'grow','📊':'grow','💡':'flash','📋':'bob','📄':'bob','✅':'pop','🏠':'bob','🦺':'pulse','📚':'tilt','🌿':'sway','📦':'bob','⏳':'spin','🚑':'drive','🕐':'spin','📝':'tilt','🗂️':'bob','📑':'bob','🧮':'pop','🏅':'pop'};
const AFB=['bob','tilt','pulse','sway','pop','grow','shake','spin'];
const emA=e=>{if(AMAP[e])return AMAP[e];let h=0;for(const c of String(e))h=(h*31+c.codePointAt(0))>>>0;return AFB[h%AFB.length]};
const icoSvg=k=>EMO[k]?'<span class="em" data-a="'+emA(EMO[k])+'" aria-hidden="true">'+EMO[k]+'</span>':IC[k]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>':'';
const icoDiv=k=>{const d=el('div','e');if(IC[k])d.innerHTML=icoSvg(k);else{const s=el('span','em',k);s.dataset.a=emA(k);d.appendChild(s)}return d};
let _tt;function toast(m,mood){let e=$('#toast');if(!e){e=el('div');e.id='toast';document.body.appendChild(e)}e.innerHTML='';if(mood){const b=el('span');b.innerHTML=ossySvg(mood,'t'+Date.now()%1000,false);b.style.display='flex';e.appendChild(b)}e.appendChild(el('span',null,m));e.classList.add('on');clearTimeout(_tt);_tt=setTimeout(()=>e.classList.remove('on'),1800)}
/* recherche globale */
function searchDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Rechercher'));
const i=el('input');i.type='search';i.placeholder='Matériel, écart, note, tâche…';i.autocomplete='off';const out=el('div','sr');
const sec=(t,n)=>{const s=el('div','sec');s.appendChild(el('span',null,t+' ('+n+')'));out.appendChild(s)};
const run=()=>{out.innerHTML='';const q=i.value.toLowerCase().trim();if(q.length<2)return;const ws=q.split(/\s+/),hit=s=>ws.every(w=>String(s).toLowerCase().includes(w));
const row=(tx,sb,f)=>{const c=el('div','item');c.appendChild(el('b',null,tx));if(sb)c.appendChild(el('div','meta',sb));c.onclick=()=>{d.close();f()};out.appendChild(c)};
const nz=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),SH=Object.keys(USKW).filter(v=>ws.every(w=>nz(NAMES[v]+' '+USKW[v]).includes(nz(w))));
if(SH.length){sec('Sections',SH.length);SH.slice(0,6).forEach(v=>row((ICON[v]||'📄')+' '+NAMES[v],'Ouvrir la section',()=>goto_(v)))}
const M=db.mat.filter(x=>hit([x.t,x.n,x.z,x.e,x.o].join(' '))),E=db.ec.filter(x=>hit([x.id,x.z,x.m,x.mo,x.desc,x.act,x.resp].join(' '))),A=db.am.filter(x=>hit([x.id,x.z,x.desc,x.act,x.resp].join(' '))),N=(db.nt||[]).filter(x=>hit(x.t)),T=(db.tk||[]).filter(x=>hit(x.t));
if(M.length){sec('Matériel',M.length);M.slice(0,6).forEach(x=>row(x.t+' · n° '+x.n,[x.z,x.e].filter(Boolean).join(' · '),()=>matForm(x)))}
if(E.length){sec('Écarts',E.length);E.slice(0,6).forEach(x=>row(x.id+' · '+(x.desc||'').slice(0,60),[x.z,x.st==='done'?'Réalisé':'En cours'].filter(Boolean).join(' · '),()=>trForm('ec',x)))}
if(A.length){sec('Améliorations',A.length);A.slice(0,6).forEach(x=>row(x.id+' · '+(x.desc||'').slice(0,60),x.z||'',()=>trForm('am',x)))}
if(N.length){sec('Notes',N.length);N.slice(0,6).forEach(x=>row(x.t.slice(0,70),'',()=>noteForm(x)))}
if(T.length){sec('Tâches',T.length);T.slice(0,6).forEach(x=>row(x.t,x.d||'',()=>taskForm(x)))}
if(M.length>6)out.appendChild(el('div','meta','Plus de résultats : affinez la recherche ou ouvrez Liste du matériel.'));
if(!(SH.length+M.length+E.length+A.length+N.length+T.length))out.appendChild(el('div','meta','Aucun résultat.'))};
let pvT=0;const pvTry=()=>{if(typeof pvSearchKey==='function')pvSearchKey(i,d)};i.oninput=()=>{run();clearTimeout(pvT);if(i.value.length>=6)pvT=setTimeout(pvTry,700)};i.onkeydown=e=>{if(e.key==='Enter'||e.keyCode===13){clearTimeout(pvT);pvTry()}};i.addEventListener('search',pvTry);const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r.appendChild(no);d.append(i,out,r);if(!d.open)d.showModal();setTimeout(()=>i.focus(),50)}
/* ajout rapide */
function quickAdd(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'Ajouter'));const g=el('div','qa');
const it=(l,f)=>{const m=l.match(/^(\S+)\s+(.*)$/),b=el('button','btn qt');if(m){b.appendChild(el('span','qi',m[1]));b.appendChild(el('span','ql',m[2]))}else b.textContent=l;b.onclick=()=>{d.close();f()};g.appendChild(b)};
it('⚠️ Écart',()=>trForm('ec'));it('💡 Amélioration',()=>trForm('am'));it('📝 Note',()=>noteForm());it('📌 Tâche',()=>taskForm());it('🚨 Incident',()=>incForm());
it('💧 Mesure de pression',()=>{const z=el('div'),dd=$('#dlg');dd.innerHTML='';dd.className='';dd.appendChild(el('h2',null,'Quelle zone ?'));REF.forEach((r,i)=>{const b=el('button','btn',r.n);b.style.cssText='display:block;width:100%;margin-top:6px';b.onclick=()=>{dd.close();prForm(i,null,nextPr(i).p)};dd.appendChild(b)});const x=el('button','btn','Annuler');x.style.marginTop='8px';x.onclick=()=>dd.close();dd.appendChild(x);dd.showModal()});
it('📦 Équipement',()=>matForm());it('🛠 Travaux',()=>twForm());it('🔁 Simulation',()=>simForm());it('🎓 Formation',()=>fmForm());
d.appendChild(g);const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r.appendChild(no);d.appendChild(r);if(!d.open)d.showModal()}
/* Ossy, la mascotte */
const TIPS=['نصيحة: صوّر المانومتر مع كل قياس، غادي تفيدك فالتقرير.','نصيحة: كتب الـ écart فالحين، ما تأجلوش للعشية.','نصيحة: بالزر 📤 تقدر تصيفط أي écart لمجموعة الخدمة فواتساب.','نصيحة: دير نسخة احتياطية من وقت لآخر (💾)، أو خلي ☁ مفعّل.','نصيحة: تأكد بلي ما كاين حتى شي حاجة مسدودة قدام الـ extincteur.','نصيحة: كل écart خاصو مسؤول وأجل، باش ما يبقاش معلق.','نصيحة: الـ Rapport mensuel كيوجد لك PDF فالحين، شوفو فـ SST.','نصيحة: ضغط الـ RIA خاصو يبقى على الأقل 2,5 bar.','نصيحة: استعمل 🔍 باش تلقى أي معدة أو écart بسرعة.','نصيحة: خلي Notes ديالك فالمور، فكرة مزيانة ما كتضيعش.'];
const mcOn=()=>LS.g('oss-mc')!=='off';
function ossyMsgs(){
const t=today(),h=new Date().getHours(),g=h<12?'صباح الخير':h<18?'نهارك مبروك':'مساء الخير',L=[],it=remList(true),day=+t.slice(8);
const n=it.length;L.push([g+(UNM?' '+UNM:'')+'! '+(n?'عندك '+n+(n>1?' حاجات':' حاجة')+' اليوم.':'كلشي مزيان اليوم 👏'),null,null,n?'happy':'cheer']);
{const p1=db.ec.filter(e=>e.st!=='done'&&gr(e)===1).length;if(p1)L.push(['🚨 عندك '+p1+' écart P1 مازال مفتوح. هو الأولوية ديال اليوم.','ec','Écarts','worried'])}
{const cm=t.slice(0,7),k8=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length;if(k8===CKN.length)L.push(['🎉 كملتي كلشي checklists ديال هاد الشهر. برافو عليك!','ck','Checklists','cheer'])}
it.forEach(([k,ti,bo])=>{const v=k==='tour'?'dh':k==='pr'?'pr':k==='ck'?'ck':k==='ret'||k==='soon'?'pl':'dh';
const tx=k==='tour'?'الـ Tournée SST ما درتيهاش بعد.':k==='pr'?'خاص قياس الضغط: '+bo.replace('À mesurer : ',''):k==='ck'?bo:k==='ret'||k==='soon'?bo:'مهمة: '+bo;
L.push([tx,k==='tour'||k.startsWith('tk')?null:v,k==='pr'?'قيس':'شوف',k==='ret'?'worried':'think'])});
const sk=tourStreak();if(sk>=2)L.push(['🔥 '+sk+' أيام متتالية فالـ Tournée SST. زيد على هاد المستوى!',null,null,'cheer']);
{const ds=db.ec.map(e=>e.date||'').sort().pop();if(ds&&(PD(t)-PD(ds))/864e5>=10)L.push(['من '+Math.floor((PD(t)-PD(ds))/864e5)+' أيام ما سجلتي حتى écart. واش كلشي مزيان ولا خاص جولة بعينين جداد؟ 👀','ec','Écarts','think']);}
if(rjBilanDay())L.push(['اليوم آخر نهار خدمة: صيفط الـ Bilan ديال الأسبوع لمجموعة الخدمة.',()=>shareIt(txtBilan()),'📤 Bilan','happy']);
if(rjDX()>=25)L.push(['الشهر قرّب يسالي: كمل الـ checklists وجهّز الـ Rapport.','rp','Rapport','think']);
ossyExtra().forEach(x=>L.push(x));L.push([TIPS[Math.floor(Date.now()/864e5+new Date().getHours())%TIPS.length],null,null,'wink']);return L}
function mascot(m,v){
if(!mcOn())return;v=v||'dh';
const L=v==='dh'?ossyMsgs():ossyFor(v);ossyExtra(v==='mat'?'arm':v==='ck'?'ck':'').forEach(x=>{if(v==='mat'||v==='ck')L.push(x)});if(onU('intro')&&INTRO[v]&&!LS.g('oss-fv-'+v)){LS.s('oss-fv-'+v,'1');L.unshift([INTRO[v],null,null,'think'])}if(v==='dh')L.push(['تقدر تسولني أي حاجة: écarts، الضغط، المعدات... كليكي على الزر.',()=>ossyChat(),'💬 سول Ossy','wink']);if(!L.length)return;
const w=el('div','mc'+(v==='dh'?'':' sm')),b=el('div','bird'),bub=el('div','bub');w.append(b,bub);m.appendChild(w);
S.mcs=S.mcs||{};let i=S.mcs[v]||0,tmr;if(i>=L.length)i=0;
const show=()=>{clearInterval(tmr);const [tx,act,lb,md]=L[i];b.innerHTML=ossySvg(md||'happy','b'+(Date.now()%100000),v==='dh');bub.innerHTML='';const sp=el('span');bub.appendChild(sp);let k=0;b.classList.add('talk');b.classList.toggle('pt',!!act);
tmr=setInterval(()=>{k+=1;sp.textContent=tx.slice(0,k);if(k>=tx.length){clearInterval(tmr);b.classList.remove('talk');if(act){const g=el('button','btn sm pri go','👉 '+(lb||'شوف'));g.onclick=e=>{e.stopPropagation();typeof act==='function'?act():goto_(act)};bub.appendChild(g)}if(L.length>1)bub.appendChild(el('small',null,'لمس باش نكمل · '+(i+1)+'/'+L.length))}},v==='dh'?22:16)};
bub.onclick=()=>{i=(i+1)%L.length;S.mcs[v]=i;show()};
b.onclick=()=>{b.classList.add('bn');setTimeout(()=>b.classList.remove('bn'),520);bub.onclick()};show()}
function aboutDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.appendChild(el('h2',null,'À propos'));
d.appendChild(el('p','meta','OSS · Sécurité, prévention et suivi.\nVersion : '+BUILD+' ('+BUILD_DATE+')'));d.lastChild.style.whiteSpace='pre-wrap';
const l=el('label'),cb=el('input');cb.type='checkbox';cb.checked=mcOn();cb.onchange=()=>{LS.s('oss-mc',cb.checked?'on':'off')};l.style.cssText='display:flex;gap:8px;align-items:center;margin:8px 0';l.append(cb,document.createTextNode('Afficher Ossy, la mascotte, sur l’accueil'));d.appendChild(l);
const al=el('div','meta','Couleur de l’application');const ab2=el('div','acs');Object.keys(ACS).forEach(n=>{const b=el('button',(LS.g('oss-ac')||'Bleu')===n?'on':'');b.style.background=ACS[n][0];b.title=n;b.onclick=()=>{acSet(n);[...ab2.children].forEach(c=>c.classList.toggle('on',c===b))};ab2.appendChild(b)});d.append(al,ab2);
const o=el('div','meta');o.style.margin='8px 0';const up=el('button','btn','Vérifier les mises à jour');
up.onclick=async()=>{o.textContent='Vérification…';try{if(!navigator.onLine)throw 0;const r=await fetch('sw.js',{cache:'no-store'}),s=await r.text(),m=s.match(/hse-cache-v(\d+)/);o.textContent=m&&+m[1]>BUILD?'Nouvelle version disponible. Fermez puis rouvrez l’application deux fois.':'✔ L’application est à jour.'}catch(e){o.textContent='Impossible de vérifier (pas d’internet).'}};
const r=el('div','row'),no=el('button','btn','Fermer');no.onclick=()=>d.close();r.appendChild(no);const gb=el('button','btn','📖 Glossaire'),bb2=el('button','btn','🏅 Badges'),mb=el('button','btn','☀️ Résumé du jour');gb.onclick=glosDlg;bb2.onclick=badgeDlg;mb.onclick=ossyBrief;const rw2=el('div','row');rw2.append(gb,bb2,mb);d.append(up,o,rw2,r);if(!d.open)d.showModal()}

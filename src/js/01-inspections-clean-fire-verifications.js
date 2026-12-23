/* ===== v98 : Inspections (Clean Fire), vérifications périodiques, appareil inutilisable ===== */
const insAll=()=>db.ins||(db.ins=[]),insCfg=()=>db.insc||(db.insc={m:6,by:'Clean Fire'});
const INSP=['Emplacement','Accès / signalisation','Mode d’emploi','Scellé / goupille','État / accessoires','Étiquette'];
const extAll=()=>db.mat.filter(x=>(x.c||'Extincteur')==='Extincteur');
function insStats(){const A=insAll().slice().sort((a,b)=>b.date.localeCompare(a.date)),l=A[0],c=insCfg(),nx=l?addM(l.date,c.m):'',t=today();
const nc=l?Object.values(l.res||{}).filter(r=>r.s!=='C').length:0;
return {n:A.length,last:l,next:nx,late:!!nx&&nx<t,soon:!!nx&&nx>=t&&nx<=addD(t,30),nc,m:c.m}}
function insTxt(c){const R=Object.entries(c.res||{}),nc=R.filter(([u,r])=>r.s!=='C'),L=['*Inspection extincteurs '+c.id+'*','Date : '+dq(c.date)];
if(c.by)L.push('Société : '+c.by+(c.acc?' · accompagné par '+c.acc:''));L.push('Résultat : '+R.length+' extincteur(s) contrôlé(s), '+nc.length+' non conforme(s)'+(c.vp?' · vérification annuelle incluse':''));
nc.forEach(([u,r])=>{const x=db.mat.find(a=>a.u===u);if(x)L.push('• '+x.t+' n° '+x.n+(x.z?' ('+x.z+')':'')+' : '+(r.s==='HS'?'inutilisable en l’état':(r.p||[]).join(', ')||'NC')+(r.n?' — '+r.n:''))});return L.join('\n')}
function insDlg(x){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';if(!d._sh){d._sh=1;d.addEventListener('close',()=>{d.className=''})}
const cfg=insCfg(),v=Object.assign({date:today(),by:cfg.by,acc:'',vp:false,res:{}},x||{}),res=JSON.parse(JSON.stringify(v.res||{}));
d.appendChild(el('h2',null,x?'Inspection '+x.id:'🔎 Nouvelle inspection'));const bd=el('div','fb');d.appendChild(bd);
const mk=(l,val,t)=>{bd.appendChild(el('label',null,l));const i=el('input');i.type=t||'text';i.value=val||'';bd.appendChild(i);return i};
const di=mk('Date',v.date,'date'),bi=mk('Réalisée par (société)',v.by),ai=mk('Accompagné par (toi / collègue)',v.acc);
const vw=el('label');vw.style.cssText='display:flex;gap:8px;align-items:center;margin-top:10px';const vc=el('input');vc.type='checkbox';vc.style.cssText='width:auto;flex:none;margin:0';vc.checked=!!v.vp;vw.append(vc,document.createTextNode('Cette visite inclut la vérification annuelle (Q4)'));bd.appendChild(vw);
const E=extAll().slice().sort((a,b)=>String(a.z||'').localeCompare(String(b.z||''),'fr')||String(a.t).localeCompare(String(b.t),'fr',{numeric:true})||(parseInt(a.n)||0)-(parseInt(b.n)||0));
bd.appendChild(el('div','fs','🧯 Extincteurs ('+E.length+')'));
const cnt=el('div','meta'),q=el('input');q.type='search';q.placeholder='🔎 Numéro, type ou zone…';bd.append(q,cnt);const box=el('div');bd.appendChild(box);
const upd=()=>{const R=Object.values(res);cnt.textContent=R.length+' / '+E.length+' contrôlés · '+R.filter(r=>r.s!=='C').length+' non conformes'};
const draw=()=>{box.innerHTML='';const w=nrm(q.value.trim());let zc='';
E.filter(a=>!w||nrm([a.t,a.n,a.z,a.e].join(' ')).includes(w)).forEach(a=>{
if((a.z||'—')!==zc){zc=a.z||'—';const h=el('div','meta','🏭 '+zc);h.style.cssText='font-weight:700;margin-top:10px';box.appendChild(h)}
const r=res[a.u],c=el('div','note');c.style.cssText='margin-top:6px;border-left:4px solid '+(r?(r.s==='C'?'#2a9d8f':'#e03b3b'):'transparent');
const top=el('div');top.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px';const tt=el('div');tt.append(el('b',null,(a.t||'')+' · n° '+a.n),el('div','meta',a.e||''));
const bs=el('div');bs.style.cssText='display:flex;gap:6px';[['C','✔'],['NC','✖'],['HS','⛔']].forEach(([s,l])=>{const b=el('button','btn sm'+(r&&r.s===s?' pri':''),l);b.type='button';b.onclick=()=>{if(res[a.u]&&res[a.u].s===s)delete res[a.u];else res[a.u]=Object.assign({},res[a.u]||{},{s});upd();draw()};bs.appendChild(b)});
top.append(tt,bs);c.appendChild(top);
if(r&&r.s!=='C'){const ch=el('div','chips');ch.style.marginTop='6px';if(r.s==='NC')INSP.forEach(p=>{const b=el('button',(r.p||[]).includes(p)?'on':'',p);b.type='button';b.onclick=()=>{r.p=r.p||[];const i=r.p.indexOf(p);i<0?r.p.push(p):r.p.splice(i,1);draw()};ch.appendChild(b)});
const ni=el('input');ni.placeholder='Remarque…';ni.value=r.n||'';ni.oninput=()=>{r.n=ni.value};c.append(ch,ni)}
box.appendChild(c)})};
q.oninput=draw;draw();upd();
const row=el('div','row'),ok=el('button','btn pri','Enregistrer'),all=el('button','btn','✔ Le reste conforme'),no=el('button','btn','Annuler');
all.onclick=()=>{const w=nrm(q.value.trim());E.filter(a=>!w||nrm([a.t,a.n,a.z,a.e].join(' ')).includes(w)).forEach(a=>{if(!res[a.u])res[a.u]={s:'C'}});upd();draw()};
ok.onclick=()=>{const c=x||{};c.date=di.value||today();c.by=bi.value.trim();c.acc=ai.value.trim();c.vp=vc.checked;c.res=res;
if(!x){db.s.ins=(db.s.ins||0)+1;c.id='INS-'+String(db.s.ins).padStart(3,'0');insAll().unshift(c);logAdd('Inspection · '+c.date)}
if(c.by)insCfg().by=c.by;
Object.entries(res).forEach(([u,r])=>{const a=db.mat.find(z=>z.u===u);if(!a)return;if(!a.li||a.li<c.date)a.li=c.date;if(c.vp&&(!a.vp||a.vp<c.date))a.vp=c.date;if(r.s==='HS')a.hs='Inutilisable en l’état'});
save();d.close();render();ossyPop(Object.values(res).some(r=>r.s!=='C')?'think':'cheer','🔎 Inspection مسجلة')};
no.onclick=()=>d.close();row.append(ok,all,no);
if(x){const del=el('button','btn del','Supprimer');del.onclick=()=>ask('Supprimer cette inspection ?',()=>{db.ins=insAll().filter(i=>i!==x);d.close();save();render()});row.appendChild(del)}
d.appendChild(row);if(!d.open)d.showModal()}
function viewIns(m){
const I=insStats(),c=insCfg(),A=insAll().slice().sort((a,b)=>b.date.localeCompare(a.date));
m.appendChild(el('div','sub','Inspections : visite de contrôle de tous les extincteurs (par défaut tous les '+c.m+' mois, par '+(c.by||'une société')+'), avec les 6 points de la règle APSAD R4.'));
{const k=el('div','kpis'),K=(n,l,sb,bad)=>{const q=el('div','kpi'+(bad?' bad':''));q.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return q};
k.append(K(I.last?frs(I.last.date):'—','Dernière',I.last?I.last.by||'':'aucune',false),K(I.next?frs(I.next):'—','Prochaine',I.late?'en retard':I.soon?'dans moins de 30 j':'tous les '+c.m+' mois',I.late),K(I.n,'Inspections','enregistrées',false),K(I.nc,'Non conformes','dernière visite',I.nc>0));m.appendChild(k)}
{const cd=card('⚙️ Réglages',null),w=el('div','chips');[3,6,12].forEach(n=>{const b=el('button',c.m===n?'on':'','Tous les '+n+' mois');b.type='button';b.onclick=()=>{c.m=n;save();render()};w.appendChild(b)});cd.appendChild(w);
const sb=el('button','btn sm','🏢 Société : '+(c.by||'—'));sb.style.marginTop='8px';sb.onclick=()=>askText('Nom de la société qui fait l’inspection','Clean Fire',n=>{if(n!==null){c.by=n;save();render()}});cd.appendChild(sb);
cd.appendChild(el('div','meta','Note : la règle APSAD R4 demande une inspection au moins tous les 3 mois par l’exploitant (la vérification annuelle est faite par une société certifiée).'));m.appendChild(cd)}
const nb=el('button','btn pri','＋ Nouvelle inspection');nb.style.cssText='margin:10px 16px 0;display:block;width:calc(100% - 32px)';nb.onclick=()=>insDlg();m.appendChild(nb);
const box=el('div','list');m.appendChild(box);
if(!A.length){box.appendChild(emptyBox('Aucune inspection enregistrée. Après la prochaine visite de '+(c.by||'la société')+', note-la ici : touche ✔ ou ✖ pour chaque extincteur.','＋ Nouvelle inspection',()=>insDlg()));return}
A.forEach(x=>{const R=Object.entries(x.res||{}),nc=R.filter(([u,r])=>r.s!=='C'),it=el('div','item');it.style.borderLeft='5px solid '+(nc.length?'#e03b3b':'#2a9d8f');
const h=el('div');h.append(el('b',null,x.id+' '),el('span','badge',frs(x.date)));if(x.vp){const b=el('span','badge sok','Vérif. annuelle');b.style.marginLeft='6px';h.appendChild(b)}it.appendChild(h);
it.appendChild(cps([x.by&&'🏢 '+x.by,x.acc&&'👤 '+x.acc,'🧯 '+R.length+' contrôlés']));
it.appendChild(el('div','note'+(nc.length?' warn':''),nc.length?nc.length+' non conforme(s) · '+(R.length-nc.length)+' conformes':'✔ Tout conforme'));
nc.slice(0,5).forEach(([u,r])=>{const a=db.mat.find(z=>z.u===u);if(a)it.appendChild(el('div','meta','• '+a.t+' n° '+a.n+' : '+(r.s==='HS'?'inutilisable en l’état':(r.p||[]).join(', ')||'NC')))});
const rw=el('div','mini');rw.style.marginTop='8px';
if(nc.length){if(x.ec)rw.appendChild(el('span','badge sok','✔ Écart '+x.ec));else{const b=el('button','btn sm','➡ Plan d’action');b.onclick=ev=>{ev.stopPropagation();trForm('ec',null,{desc:'Inspection '+x.id+' : '+nc.length+' extincteur(s) non conforme(s) — '+nc.slice(0,4).map(([u,r])=>{const a=db.mat.find(z=>z.u===u);return a?a.t+' n°'+a.n:''}).join(', '),src:'Inspection '+x.id,_after:v=>{x.ec=v.id}})};rw.appendChild(b)}}
rw.appendChild(shBtn(()=>shareIt(insTxt(x))));it.appendChild(rw);it.onclick=()=>insDlg(x);box.appendChild(it)})}
/* Sélecteur personnalisé : remplace la liste native des <select> */
document.addEventListener('close',e=>{if(e.target&&e.target.id==='dlg')e.target.dir=''},true);
(function(){let busy=0;
function openPick(s){if(busy)return;busy=1;setTimeout(()=>{busy=0},350);
const d=document.createElement('dialog');d.className='pk';
const lab=s.getAttribute('aria-label')||(s.closest('label')&&s.closest('label').firstChild&&s.closest('label').firstChild.textContent)||(s.previousElementSibling&&/^(LABEL|DIV)$/.test(s.previousElementSibling.tagName)&&s.previousElementSibling.textContent.length<40?s.previousElementSibling.textContent:'')||'';
d.appendChild(Object.assign(document.createElement('h3'),{textContent:lab.trim()||(acFr()?'Choisir':'اختار')}));
const L=document.createElement('div');L.className='pkl';d.appendChild(L);
[...s.options].forEach(o=>{const b=document.createElement('button');b.type='button';b.className='pko'+(o.value===s.value?' on':'');b.disabled=o.disabled;const k=document.createElement('i');k.textContent='✓';const sp=document.createElement('span');sp.textContent=o.textContent;b.append(k,sp);
b.onclick=()=>{d.close();if(s.value!==o.value){s.value=o.value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}};L.appendChild(b)});
d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();try{s.focus({preventScroll:true})}catch(_){}});
document.body.appendChild(d);d.showModal();const on=L.querySelector('.on');if(on)on.scrollIntoView({block:'center'})}
const isS=e=>{const s=e.target&&e.target.closest&&e.target.closest('select');return s&&!s.multiple&&!s.disabled&&!s.closest('dialog.pk')?s:null};
document.addEventListener('mousedown',e=>{const s=isS(e);if(s){e.preventDefault();openPick(s)}},true);
document.addEventListener('click',e=>{const s=isS(e);if(s){e.preventDefault()}},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.tagName==='SELECT'&&!e.target.multiple){e.preventDefault();openPick(e.target)}},true);
})();
function verDue(x){
if((x.c||'Extincteur')!=='Extincteur')return [];const t=today(),o=[];
[['vp','Vérification annuelle',12],['ma','Maintenance approfondie',60],['rev','Révision en atelier',120]].forEach(([k,l,n])=>{if(!x[k])return;const due=addM(x[k],n);if(t>=addM(due,-2)){const late=t>addM(due,2);const F=s=>s.split('-').reverse().join('/');o.push({l,due,late,txt:l+' : '+(late?'dépassée (échéance '+F(due)+', tolérance ±2 mois dépassée)':'à faire avant le '+F(addM(due,2))+' (échéance '+F(due)+' ±2 mois)')})}});return o}
function dotCalc(r,m6){const S=parseFloat(String(r.s).replace(',','.'))||0;if(S<=0)return {n:0,ag:'',why:''};
if(r.c==='D'||r.c==='F')return {n:0,spec:1};
const I=r.a==='I',lit=I?(m6?6:9):6,ag=r.c==='C'?lit+' kg poudre (BC '+LX('ولا','ou')+' ABC)':lit+' '+(I&&r.c==='B'?LX('l ماء مع additif','l eau avec additif'):LX('l ماء','l eau'));let n,why;
if(r.i&&S<=200){n=S<100?1:2;why=LX('زون معزول ≤ 200 m²','zone isolée ≤ 200 m²')}else{const u=I&&m6?150:200;n=Math.ceil(S/u);why=LX('واحد لكل '+u+' m²','1 par '+u+' m²')}
return {n,ag,why}}
function dotDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';d.dir=acFr()?'ltr':'rtl';if(!d._sh){d._sh=1;d.addEventListener('close',()=>{d.className=''})}
let Z;try{Z=JSON.parse(UI.get('dotz')||'[]')}catch(_){Z=[]}if(!Array.isArray(Z)||!Z.length)Z=[{n:'',s:'',a:'I',c:'A',i:0}];const M=UI.get('dotm')==='6';let m6=M;
d.appendChild(el('h2',null,bdx(LX('🧮 حاسبة الدوطاسيون (APSAD R4)','🧮 Calculateur de dotation (APSAD R4)'))));const bd=el('div','fb');d.appendChild(bd);
bd.appendChild(el('div','meta',bdx(LX('الزون = نفس النشاط، نفس classe de feu، أجزاء متصلة. الحساب كيتدار niveau par niveau. الحمايات التكميلية والتركيبات الخاصة كتزاد (شوف الدروس).','Une zone = même activité, même classe de feu, parties communicantes. Calcule niveau par niveau. Les protections complémentaires et installations particulières sont à ajouter (voir leçons).'))));
{const dt=el('details','dcl');dt.appendChild(el('summary',null,bdx(LX('ℹ️ فهم classes de feu','ℹ️ Comprendre les classes de feu'))));
[['A',LX('مواد صلبة: خشب، ورق، كرطون، ثياب، بلاستيك. كيتحسب بالمساحة (APSAD R4).','Solides : bois, papier, carton, tissus, plastiques. Calcul par la surface (APSAD R4).')],['B',LX('سوائل أو صلبة كتذوب: essence، fioul، solvants، زيوت، صباغة. كيتحسب بالمساحة.','Liquides ou solides liquéfiables : essence, fioul, solvants, huiles, peintures. Calcul par la surface.')],['C',LX('غازات: propane، butane، gaz naturel. كيتحسب بحال B (poudre BC ولا ABC)؛ قطع الغاز قبل ما تطفي.','Gaz : propane, butane, gaz naturel. Calcul comme B (poudre BC ou ABC) ; couper l’arrivée du gaz avant d’éteindre.')],['D',LX('معادن: aluminium، magnésium، sodium، limaille… poudre خاصة بالمعادن، الماء ممنوع.','Métaux : aluminium, magnésium, sodium, limaille… Poudre spéciale métaux, jamais d’eau.')],['F',LX('زيوت ودهون الطبخ (friteuses). extincteur خاص بالمكان.','Huiles et graisses de cuisson (friteuses). Extincteur spécifique au poste.')],['≠',LX('عدة classes فنفس البلاصة: كناخدو classe PRÉDOMINANTE (ديال أكبر charge calorifique). إلا كاينين جوج classes مهمين فأجزاء مختلفة، دير جوج زونات.','Plusieurs classes dans un même lieu : on retient la classe PRÉDOMINANTE (celle de la charge calorifique la plus importante). Si deux classes sont importantes dans des parties distinctes, crée deux zones.')],['+',LX('مخاطر خاصة (armoire électrique، chaufferie…): dotation complémentaire بوحدها، extincteur على أقل من 5 م من الخطر. فنفس الزون ونفس agent: كناخدو الأكبر، ماعدا الأخطار لي بعيدين ب10 م ولا أكثر.','Risques particuliers (armoire électrique, chaufferie…) : dotation complémentaire à part, un extincteur à moins de 5 m du danger. Dans une même zone, même agent : on prend la plus importante, sauf dangers éloignés de 10 m ou plus.')],['⚡',LX('حريق كهربائي: ماشي classe. قطع الكهرباء أولا؛ ما دام كاين التيار، ما تستعملش الماء (CO₂ ولا poudre).','Feu d’origine électrique : ce n’est pas une classe. Couper le courant d’abord ; tant qu’il y a tension, pas de jet d’eau (CO₂ ou poudre).')]].forEach(([k,v])=>{const p=el('div','dclr');p.append(el('b',null,k),el('span',null,bdx(v)));dt.appendChild(p)});
bd.appendChild(dt)}
const mw=el('label');mw.style.cssText='display:flex;gap:8px;align-items:center;margin-top:8px';const mc=el('input');mc.type='checkbox';mc.style.cssText='width:auto;flex:none;margin:0';mc.checked=m6;mc.onchange=()=>{m6=mc.checked;UI.set('dotm',m6?'6':'9');calc()};mw.append(mc,document.createTextNode(bdx(LX('Industriel : extincteurs ديال 6 l لكل 150 m² (عوض 9 l لكل 200 m²)','Industriel : extincteurs 6 l par 150 m² (au lieu de 9 l par 200 m²)'))));bd.appendChild(mw);
const box=el('div');bd.appendChild(box);const out=el('div','note');out.style.marginTop='12px';bd.appendChild(out);
const instOf=n=>n?extAll().filter(x=>nrm(x.z||'')===nrm(n)).length:null;
const calc=()=>{try{UI.set('dotz',JSON.stringify(Z))}catch(_){}out.innerHTML='';let T=0,any=false;
Z.forEach(r=>{const c=dotCalc(r,m6);if(c.spec){if(!(parseFloat(String(r.s).replace(',','.'))>0))return;any=true;const l=el('div',null,bdx((r.n||LX('زون','Zone'))+' — '+r.s+' m² · classe '+r.c+LX(' ← ',' → ')+LX('appareil spécifique خاص يتحط فالمكان (ماكيتحسبش بالمساحة: كيتحدد مع étude de risque / المورد)','appareil spécifique à prévoir au poste (non calculable par la surface : à définir avec l’étude de risque / le fournisseur)')));l.style.marginTop='6px';out.appendChild(l);return}if(!c.n)return;any=true;T+=c.n;const it=instOf(r.n);const l=el('div',null,bdx((r.n||LX('زون','Zone'))+' — '+r.s+' m² · '+(r.a==='I'?'industriel':'tertiaire')+' · classe '+r.c+LX(' ← ',' → ')+c.n+' × '+c.ag+' ('+c.why+')'+(it!=null&&it>0?LX(' · مركبين : ',' · installés : ')+it:'')+(parseFloat(String(r.s).replace(',','.'))<30?LX(' · أقل من 30 m² : danger localisé (§2.2.2.1) — زيد مساحتو على zone de base لي قريبة',' · < 30 m² : danger localisé (§2.2.2.1) → ajoute sa surface à la zone de base voisine'):'')));l.style.marginTop='6px';out.appendChild(l)});
if(!any){out.textContent=LX('دخل على الأقل زون واحد مع المساحة ديالو.','Entre au moins une zone avec sa surface.');return}
const tot=Math.max(2,T);out.appendChild(Object.assign(el('div',null,bdx(LX('المجموع الأدنى : '+tot+' unité(s) de base'+(T<2?' (الحد الأدنى 2 لكل installation)':''),'Total minimum : '+tot+' unité(s) de base'+(T<2?' (minimum de 2 par installation)':'')))),{style:'margin-top:10px;font-weight:800'}))};
const draw=()=>{box.innerHTML='';Z.forEach((r,k)=>{const c=el('div','note');c.style.marginTop='8px';
const mk=(ph,key,t)=>{const i=el('input');i.placeholder=ph;i.value=r[key]||'';if(t)i.inputMode=t;i.oninput=()=>{r[key]=i.value;calc()};return i};
const sl=(key,o)=>{const s=el('select');o.forEach(([v,l])=>{const p=el('option',null,bdx(l));p.value=v;s.appendChild(p)});s.value=r[key];s.onchange=()=>{r[key]=s.value;calc()};return s};
const ck=el('label');ck.style.cssText='display:flex;gap:6px;align-items:center;font-size:13px';const cb=el('input');cb.type='checkbox';cb.style.cssText='width:auto;flex:none;margin:0';cb.checked=!!r.i;cb.onchange=()=>{r.i=cb.checked?1:0;calc()};ck.append(cb,document.createTextNode(bdx(LX('محل معزول / بناية / niveau ≤ 200 m²','Local isolé / bâtiment / niveau ≤ 200 m²'))));
const x=el('button','btn sm del','✕');x.type='button';x.onclick=()=>{Z.splice(k,1);if(!Z.length)Z.push({n:'',s:'',a:'I',c:'A',i:0});draw();calc()};
const pl=el('div','meta',bdx(LX('classe de feu PRÉDOMINANTE = ديال أكبر charge calorifique فالزون. جوج classes مهمين فأجزاء مختلفة؟ دير جوج زونات.','Classe de feu PRÉDOMINANTE = celle de la charge calorifique la plus importante de la zone. Deux classes importantes dans des parties différentes ? Fais deux zones.')));pl.style.margin='8px 0 0';c.append(mk(LX('اسم الزون','Nom de la zone'),'n'),mk(LX('المساحة (m²)','Surface (m²)'),'s','decimal'),sl('a',[['I',LX('نشاط industriel (إنتاج، تخزين، ورشات…)','Activité industrielle')],['T',LX('نشاط tertiaire (مكاتب…)','Activité tertiaire (bureaux…)')]]),pl,sl('c',[['A',LX('Prédominante A — صلبة (خشب، ورق، ثياب)','Prédominante A — solides (bois, papier, tissus)')],['B',LX('Prédominante B — سوائل (essence، solvants، زيوت)','Prédominante B — liquides (essence, solvants, huiles)')],['C',LX('Prédominante C — غاز (propane، butane…)','Prédominante C — gaz (propane, butane…)')],['D',LX('Prédominante D — معادن (étude spécifique)','Prédominante D — métaux (étude spécifique)')],['F',LX('Prédominante F — زيوت الطبخ (poste spécifique)','Prédominante F — huiles de cuisson (poste spécifique)')]]),ck,x);box.appendChild(c)})};
draw();calc();
const row=el('div','row'),ad=el('button','btn',LX('＋ زون','＋ Zone')),im=el('button','btn',LX('📥 الزونات ديالي','📥 Mes zones')),cl=el('button','btn pri',LX('سد','Fermer'));
ad.onclick=()=>{Z.push({n:'',s:'',a:'I',c:'A',i:0});draw()};
im.onclick=()=>{const have=new Set(Z.map(r=>nrm(r.n)));uniq('z').forEach(z=>{if(extAll().some(x=>x.z===z)&&!have.has(nrm(z)))Z.push({n:z,s:'',a:'I',c:'A',i:0})});Z=Z.filter((r,i)=>r.n||r.s||Z.length===1);draw();calc()};
cl.onclick=()=>d.close();row.append(ad,im,cl);d.appendChild(row);if(!d.open)d.showModal()}
function viewCv(m){
const s=S.cv,L={rempl:[],reep:[],soon:[],unk:[],ver:[]};
db.mat.forEach(x=>{const r=st(x);if(L[r.k])L[r.k].push([x,r]);verDue(x).forEach(v=>L.ver.push([x,{k:'ver',t:v.txt,late:v.late}]))});
const tabs=el('div','tabs');tabs.style.flexWrap='wrap';
[['rempl','À remplacer'],['reep','Réépreuve'],['soon','Bientôt'],['unk','Date inconnue'],['ver','Vérifications']].forEach(([k,t])=>{const b=el('button','chip'+(s.tab===k?' on':''),t+' ('+L[k].length+')');b.onclick=()=>{s.tab=k;render()};tabs.appendChild(b)});
const box=el('div','list');m.append(tabs,box);
const rows=L[s.tab];
if(!rows.length){box.appendChild(emptyBox('Rien dans cette liste.'));return}
rows.sort((a,b)=>(b[1].a||0)-(a[1].a||0));
rows.forEach(([x,r])=>{
const c=el('div','item');c.appendChild(el('b',null,x.t+' · n° '+x.n));
c.appendChild(el('div','meta',[x.z,x.e].filter(Boolean).join(' · ')));
c.appendChild(el('div','meta','Fabrication : '+(x.d||'—')+(r.a!=null&&r.k!=='ver'?' · '+Math.floor(r.a/12)+' ans':'')));
if(r.t)c.appendChild(el('div','note warn',r.t));
if(x.ro==='ok')c.appendChild(el('div','note','Réépreuve réussie le '+x.rd));
const row=el('div','row');
if(s.tab==='reep'){
const a=el('button','btn','✔ Réépreuve réussie');a.onclick=e=>{e.stopPropagation();x.ro='ok';x.rd=today();save();render()};
const b=el('button','btn del','✘ Échouée');b.onclick=e=>{e.stopPropagation();x.ro='nok';x.rd=today();save();render()};
row.append(a,b)}
if(s.tab==='rempl'){
const a=el('button','btn','↻ Remplacé');a.onclick=e=>{e.stopPropagation();askText('Date de fabrication du nouvel extincteur (ex. 08/2026)','08/2026',n=>{if(!n)return;n=fabTxt(n);if(pd(n)==null){info('Date non reconnue. Exemple : 08/2026');return}x.o=[x.o,'Remplacé le '+today()+' (ancien : '+x.d+')'].filter(Boolean).join(' | ');x.d=n;x.ro='';x.rd='';save();render()})};
row.appendChild(a)}
row.appendChild(shBtn(()=>shareIt(txtMat(x))));
if(row.children.length){row.style.marginTop='8px';c.appendChild(row)}
c.onclick=()=>matForm(x);box.appendChild(c)})}
function viewPl(m){
const s=S.pl,all=[...db.ec.map(x=>['ec',x]),...db.am.map(x=>['am',x])];
const ok=(f,x)=>f==='done'?x.st==='done':x.st!=='done'&&(f==='open'||late(x));
const tabs=el('div','tabs');
[['open','En cours'],['late','En retard'],['done','Réalisées']].forEach(([k,t])=>{const b=el('button','chip'+(s.f===k?' on':''),t+' ('+all.filter(([a,x])=>ok(k,x)).length+')');b.onclick=()=>{s.f=k;render()};tabs.appendChild(b)});
const bar=el('div','bar'),rs=[...new Set(all.map(([a,x])=>x.resp).filter(Boolean))].sort();
bar.append(sel('Tous les responsables',rs,s.r,v=>{s.r=v;draw()}),sel('Tous les types',['Corrective','Préventive'],s.t,v=>{s.t=v;draw()}),sel('Toutes les priorités',['P1','P2','P3'],s.g||'',v=>{s.g=v;draw()}));
const vt=el('button','chip'+(s.v==='k'?' on':''),s.v==='k'?'☰ Liste':'▦ Colonnes');vt.onclick=()=>{s.v=s.v==='k'?'l':'k';render()};tabs.appendChild(vt);if(s.v==='k')tabs.querySelectorAll('.chip').forEach((b,i)=>{if(i<3)b.hidden=true});
const box=el('div','list');m.append(tabs,bar,box);
const draw=()=>{
if(s.v==='k')return plKanban(box,all,s);
const rows=all.filter(([k,x])=>ok(s.f,x)&&(!s.r||x.resp===s.r)&&(!s.t||x.typ===s.t)&&(!s.g||'P'+gr(x)===s.g)).sort((a,b)=>((gr(a[1])||4)-(gr(b[1])||4))||(a[1].ech||'9999').localeCompare(b[1].ech||'9999'));
box.innerHTML='';
if(!rows.length){box.appendChild(emptyBox('Aucune action dans cette liste.'));return}
rows.forEach(([k,x])=>{
const c=el('div','item'+(x.st==='done'?' done':'')+(gr(x)?' p'+gr(x):'')),h=el('div');
h.append(el('b',null,x.id+' '),el('span','badge',x.typ||'Type à définir'));if(gr(x)){const gb=el('span','badge g'+gr(x),'P'+gr(x));gb.style.marginLeft='6px';h.appendChild(gb)}if(x.dm==='Environnement'){const eb=el('span','badge sok','🌿 Env');eb.style.marginLeft='6px';h.appendChild(eb)}c.appendChild(h);
c.appendChild(el('div','note',x.act||'Action à définir'));
c.appendChild(el('div','meta'+(late(x)?' warn':''),[x.resp?'Resp. : '+x.resp:'Responsable à définir',x.ech?'Échéance : '+x.ech+(late(x)?' (en retard)':''):'Sans échéance'].join(' · ')));
c.appendChild(el('div','meta',(k==='ec'?'Écart : ':'Amélioration : ')+x.desc));
if(k==='ec'){const pb=ptsBox(x);if(pb)c.appendChild(pb)}
{const rw=el('div','mini');rw.style.marginTop='6px';rw.appendChild(shBtn(()=>shareEc(k,x)));c.appendChild(rw)}
c.onclick=()=>trForm(k,x);box.appendChild(c)})};
draw()}

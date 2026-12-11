/* ===== Ossy v67 : réactions, résumé du matin, badges, glossaire, chat ===== */
const onU=k=>UI.get(k)!=='0';
let _op,_opT=0;
function ossyPop(mood,msg,act,lb){
if(!db||!mcOn()||!onU('react'))return;const n=Date.now();if(n-_opT<2500)return;_opT=n;
let e=$('#opop');if(!e){e=el('div');e.id='opop';document.body.appendChild(e)}
e.innerHTML='';const b=el('span','ob');b.innerHTML=ossySvg(mood,'p'+n%100000,false);const bu=el('div','obu');bu.appendChild(el('span',null,msg));
if(act){const g=el('button','btn sm pri',lb||'شوف');g.onclick=ev=>{ev.stopPropagation();e.classList.remove('on');typeof act==='function'?act():goto_(act)};bu.appendChild(g)}
e.append(b,bu);e.onclick=()=>e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(_op);_op=setTimeout(()=>e.classList.remove('on'),act?7000:4500);try{vibOn()&&vib(20)}catch(_){}}
function ossyDone(i){
const cm=today().slice(0,7),n=CKN.filter((_,j)=>(db.ck||{})[cm+'|'+j]).length;
n===CKN.length?(confetti(),ossyPop('cheer','🎉 كملتي 8/8 checklists ديال هاد الشهر! خدمة نقية.')):ossyPop('cheer','✔ Checklist «'+CKN[i]+'» تسالات ('+n+'/'+CKN.length+')')}
function ossyTk(){const n=(db.tk||[]).filter(x=>!x.f&&x.d<=today()).length;if(!n)ossyPop('cheer','🎉 كملتي كاع المهام ديال اليوم!')}
/* écarts d'armoires : manques / mauvais état */
function armShort(){let miss=0,bad=0;db.ec.filter(e=>e.st!=='done'&&e.ckk&&e.ckk.split('|').length===4&&e.ckk.split('|')[1]==='7').forEach(e=>{e.ckk.split('|')[3][0]==='a'?miss++:bad++});return {miss,bad}}
/* arrondi : un jour peut durer 23 h ou 25 h au changement d’heure (Ramadan au Maroc) */
const dAgo=s=>Math.round((PD(today())-PD(s))/864e5);
function ossyExtra(only){
const t=today(),cm=t.slice(0,7),L=[],A=(k,tx,act,lb,md)=>{if(!only||only===k)L.push([tx,act,lb,md||'think'])};
const as=armShort();if(as.miss)A('arm','كاين '+as.miss+' حاجة ناقصة فالـ armoires d’incendie (خاصها تشرى ولا تتحط).','mat','شوف','worried');if(as.bad)A('arm','كاين '+as.bad+' حاجة فالـ armoires فحالة خايبة وخاصها تبدل.','mat','شوف','worried');
if(c8Due(cm)&&!(db.ck||{})[cm+'|7'])A('ck','هاد الشهر فيه المراقبة الفصلية (trimestriel) ديال chariots à mousse، فـ checklist 8.','ck','Checklists','think');
const old=db.ec.filter(x=>x.st!=='done'&&gr(x)<=2&&gr(x)>0&&x.date&&dAgo(x.date)>=7);
if(old.length)A('old','عندك '+old.length+' écart (P1/P2) مفتوح من أكثر من 7 أيام. وقتاش نسدوه؟','ec','Écarts','worried');
return L}
function ossyPrio(){
const t=today(),cm=t.slice(0,7),day=+t.slice(8),ope=db.ec.filter(x=>x.st!=='done'),L=[],P=(w,tx,act,lb,md)=>L.push({w,tx,act,lb:lb||'شوف',md:md||'think'});
const p1=ope.filter(x=>gr(x)===1).length;if(p1)P(100,p1+' écart P1 مفتوح. هادو الأولوية.','ec','Écarts','worried');
const old=ope.filter(x=>gr(x)>0&&gr(x)<=2&&x.date&&dAgo(x.date)>=7).length;if(old)P(88,old+' écart (P1/P2) مفتوح من أكثر من 7 أيام.','ec','Écarts','worried');
const lt=[...ope,...db.am.filter(x=>x.st!=='done')].filter(late).length;if(lt)P(90,'فات الأجل ديال '+lt+' action فـ Plan d’action.','pl','Plan','worried');
{const n2=[...db.ec,...db.am].filter(x=>x.st!=='done'&&x.ech&&x.ech>=t&&x.ech<=addD(t,2)).length;if(n2)P(72,n2+' action(s) كتسالي أجلها فـ 2 أيام.','pl','Plan','think')}
const tk=(db.tk||[]).filter(x=>!x.f&&x.d<=t).length;if(tk)P(75,'عندك '+tk+' مهمة اليوم.','dh','Tâches');
if(okDay(t,MA)&&!(db.tr||{})[t])P(80,'الـ Tournée SST ما درتيهاش بعد.','dh','Tournée');
const z=REF.filter((_,i)=>nextPr(i).d<=t).map(r=>r.n);if(z.length)P(70,'خاص قياس الضغط: '+z.join('، ')+'.','pr','Pression');
{const ss=simStats(),dd=day;if(simAll().some(x=>x.st==='plan'&&x.date<=t))P(86,'عندك simulation مبرمجة وجا وقتها.','sim','Simulations');else if(!ss.cm&&(dd>=20||ss.pm&&dd>=15))P(60+Math.max(0,dd-20),'ما درتيش simulation هاد الشهر'+(ss.pm?' (مبرمجة: '+ss.pm+')':'')+'.','sim','Simulations')}
{const e=db.ec.filter(efDue).length;if(e)P(67,e+' écart مسدود من أكثر من 30 يوم: شوف واش المشكل رجع.','ec','Écarts');const r=rcList().filter(o=>o.due<t).length;if(r)P(64,r+' شخص خاصو recyclage (formation).','fm','Formations')}
const as=armShort();if(as.miss+as.bad)P(65,'الـ armoires: '+(as.miss?as.miss+' ناقص':'')+(as.miss&&as.bad?' و ':'')+(as.bad?as.bad+' خايب':'')+'.','mat','Matériel');
if(c8Due(cm)&&!(db.ck||{})[cm+'|7'])P(55,'مراقبة trimestriel ديال chariots à mousse هاد الشهر.','ck','Checklists');
const rest=CKN.filter((_,i)=>!(db.ck||{})[cm+'|'+i]).length;if(rest&&rjDX()>=20)P(50+day-20,'باقي '+rest+' checklist(s) قبل نهاية الشهر.','ck','Checklists');
{const rn=rqItems().filter(x=>!x.s).length;if(rn)P(45,'عندك '+rn+' remarque(s) خاصها تتفرز (écart / tâche / amélioration).','rq','Remarques')}
{const tl=twLateN(),nc=twNoCopy();if(tl)P(94,tl+' permis (travaux) مفتوح من 3 أيام أو أكثر.','tw','Travaux','worried');if(nc)P(62,nc+' permis بلا نسخة موقعة.','tw','Travaux')}
const cvn=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length;if(cvn)P(40,cvn+' معدة خاصها remplacement ولا réépreuve.','cv','Cycle de vie');
return L.sort((a,b)=>b.w-a.w)}
function ossyBrief(){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';const t=today(),h=new Date().getHours(),g=h<12?'صباح الخير':h<18?'نهارك مبروك':'مساء الخير',P=ossyPrio(),top=P.slice(0,3);
const hd=el('div','obh'),b=el('span','ob2');b.innerHTML=ossySvg(top.length?'happy':'cheer','br'+Date.now()%1000,false);
const tt=el('div');tt.append(el('h2',null,g+(UNM?' '+UNM:'')+' 👋'),el('div','meta','Résumé du jour · '+fr(t)));hd.append(b,tt);d.appendChild(hd);
const sk=tourStreak();if(sk>=2)d.appendChild(el('div','note','🔥 '+sk+' أيام متتالية فالـ Tournée SST'));
if(!top.length)d.appendChild(el('div','note','كلشي مزيان اليوم، ما كاين حتى حاجة مستعجلة 👏'));
else{d.appendChild(el('label',null,top.length>1?'أهم '+top.length+' حاجات اليوم':'الأولوية اليوم'));
top.forEach((p,i)=>{const r=el('div','note brr');r.append(el('span',null,(i+1)+'. '+p.tx));const bt=el('button','btn sm pri',p.lb);bt.onclick=()=>{d.close();goto_(p.act)};r.appendChild(bt);d.appendChild(r)});
if(P.length>3)d.appendChild(el('div','meta','+ '+(P.length-3)+' حاجة أخرى. سول Ossy باش تشوفهم.'))}
const r=el('div','row'),c=el('button','btn','💬 سول Ossy'),x=el('button','btn pri','Bonne journée');c.onclick=()=>ossyChat();x.onclick=()=>d.close();r.append(c,x);d.appendChild(r);if(!d.open)d.showModal()}
function ossyBriefAuto(){
try{if(!db||!mcOn()||!onU('brief'))return;const t=today();if(LS.g('oss-mb')===t)return;const d=$('#dlg');if(d.open||view!=='dh')return;LS.s('oss-mb',t);ossyBrief()}catch(e){}}
/* badges */
const BADGES=[
['first','🎯','Premier écart clôturé','سدّيتي أول écart',()=>db.ec.some(x=>x.st==='done')],
['streak7','🔥','Série de 7','7 د أيام متتالية فالـ Tournée SST',()=>tourStreak()>=7],
['nolate','⏱️','Zéro retard','ما كاين حتى action متأخرة',()=>db.ec.length+db.am.length>0&&![...db.ec,...db.am].some(late)],
['all8','✅','8/8 checklists','كملتي 8 checklists فشهر واحد',()=>{const cm=today().slice(0,7);return CKN.every((_,i)=>(db.ck||{})[cm+'|'+i])}],
['arm','🧯','Armoires nickel','كل الـ armoires conformes هاد الشهر',()=>{const cm=today().slice(0,7),r=db.cd[cm+'|7']||{};return db.c8.arm.length>0&&db.c8.arm.every(a=>r[a.u]&&r[a.u].s==='C')}],
['pr','💧','Pression OK','الضغط ≥ 2,5 bar فكل المناطق وما نسيتي حتى قياس',()=>{const t=today();return REF.every((_,i)=>{const n=nextPr(i);return n.L&&n.L.v>=2.5&&n.d>t})}],
['p1','🛡️','30 jours sans P1','30 يوم بلا écart P1',()=>{const t=today(),lim=addD(t,-30);return db.ec.some(x=>x.date&&x.date<=lim)&&!db.ec.some(x=>gr(x)===1&&(x.st!=='done'||(x.date||'')>=lim))}],
['defi','🏆','Défi du mois','حققتي défis ديال الشهر كاملين',()=>{const R=dshScore(),cm=today().slice(0,7),dn=db.ec.filter(x=>x.st==='done'&&(x.dd||'').slice(0,7)===cm).length,a=[...db.ec,...db.am].filter(x=>x.st!=='done');return dn>=1&&dn>=Math.max(1,Math.min(5,dn+R.ope))&&R.ckd>=CKN.length&&!a.some(late)}],
['qa','👀','Vigilant','صرحتي بأول quasi-accident',()=>incAll().some(x=>x.typ==='Quasi-accident')],
['iso','🎓','Étudiant ISO','ربح 8 مراحل فعالم ISO 45001 (ولا 8/10 فالـ quiz)',()=>(+UI.get('isoq')||0)>=8||gmDone('45')>=8],
['aps','🧯','Maître extincteurs','ربح 8 مراحل فعالم APSAD R4 (ولا 8/10 فالـ quiz)',()=>(+UI.get('isoqa')||0)>=8||gmDone('A')>=8],
['r7','🔔','Maître détection','ربح 8 مراحل فعالم APSAD R7 (ولا 8/10 فالـ quiz)',()=>(+UI.get('isoqr')||0)>=8||gmDone('R')>=8],
['dg','🚒','Maître Règlement incendie','ربح 8 مراحل فعالم DGPC (ولا 8/10 فالـ quiz)',()=>(+UI.get('isoqg')||0)>=8||gmDone('G')>=8],
['nb','🎓','Étudiant NEBOSH','ربح 8 مراحل فعالم NEBOSH IGC (ولا 10/13 فالـ quiz)',()=>(+UI.get('isoqn')||0)>=10||gmDone('N')>=8],
['dc7','🔥','Série de 7','7 أيام متتالية فتحدي اليوم',()=>(((db.gm||{})._dc||{}).b||0)>=7],
['hz','🔍','Œil de lynx','لقيتي كل الأخطار فجميع المشاهد',()=>gmHazDone()>=HZ.length],
['ct','⚖️','Maître Code du travail','ربح 8 مراحل فعالم Code du travail (ولا 8/10 فالـ quiz)',()=>(+UI.get('isoqt')||0)>=8||gmDone('T')>=8],
['epiw','🧤','Maître EPI','ربح 8 مراحل فعالم EPI',()=>gmDone('E')>=8],
['chmw','⚗️','Maître chimique','ربح 8 مراحل فعالم الخطر الكيماوي',()=>gmDone('K')>=8],
['otw','🧰','Maître outils HSE','ربح 8 مراحل فعالم Outils HSE',()=>gmDone('P')>=8],
['tk10','📝','10 tâches','سالّيتي 10 مهام',()=>(db.tk||[]).filter(x=>x.f).length>=10]];
function badgeCheck(){
if(!db||!db.ec)return;const first=!db.bd,bd=db.bd=db.bd||{},nw=[];
BADGES.forEach(b=>{if(!bd[b[0]]){let ok=false;try{ok=b[4]()}catch(e){}if(ok){bd[b[0]]=today();if(!first)nw.push(b)}}});
if(first||nw.length)save();
if(nw.length)setTimeout(()=>ossyPop('cheer','🏅 شارة جديدة: '+nw[0][2]+(nw.length>1?' (+'+(nw.length-1)+')':''),()=>badgeDlg(),'🏅 Badges'),700)}
function badgeDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';badgeCheck();const bd=db.bd||{},n=BADGES.filter(b=>bd[b[0]]).length;
d.appendChild(el('h2',null,'🏅 Mes badges'));d.appendChild(el('div','meta','🔥 Série Tournée : '+tourStreak()+' jour(s) · '+n+'/'+BADGES.length+' badges'));
const g=el('div','bgs');BADGES.forEach(b=>{const on=!!bd[b[0]],c=el('div','bgc'+(on?' on':''));c.append(el('div','bi',on?b[1]:'🔒'),el('b',null,b[2]),el('small',null,b[3]),el('small','bd2',on?'Obtenu le '+frs(bd[b[0]]):'À débloquer'));g.appendChild(c)});d.appendChild(g);
const r=el('div','row'),c=el('button','btn','💬 Ossy'),x=el('button','btn pri','Fermer');c.onclick=()=>ossyChat();x.onclick=()=>d.close();r.append(c,x);d.appendChild(r);if(!d.open)d.showModal()}
/* glossaire */
const GLOS=[
['Non-conformité (NC)','عدم احترام شرط ديال النظام ولا القانون SST. فالتطبيق كتتسجل كـ écart.'],
['Événement indésirable / Incident','حدث وقع فالخدمة وكان ممكن ولا وقع فيه إصابة ولا مرض: accident، quasi-accident، soin bénin…'],
['Quasi-accident','وقع شي حاجة وما وقعت إصابة (قريب بزاف). التصريح بيه كيمنع الحادث الجاي.'],
['Action corrective','إجراء كيحيد السبب ديال المشكل باش ما يتعاودش. وPréventive كتمنع مشكل ما وقعش بعد.'],
['5 pourquoi','طريقة بسيطة لإيجاد السبب الحقيقي: كتسول «علاش؟» 5 مرات، كل جواب كيقربك للسبب العميق.'],
['Hiérarchie des mesures','ترتيب الحلول من الأقوى للأضعف: 1 Élimination، 2 Substitution، 3 Protection collective، 4 Mesure administrative، 5 EPI.'],
['PDCA','Planifier، Réaliser، Vérifier، Améliorer: دورة التحسين المستمر ديال ISO 45001.'],
['Écart','Anomalie ولا نقص لقيتيه فالتفتيش (مثلا extincteur مخبّل، ممر مسدود). كيتسجل باش يتصلح.'],
['P1 P2 P3 gravité','P1 = خطير بزاف ومستعجل · P2 = مهم · P3 = بسيط. كيحدد الأولوية ديال الإصلاح.'],
['NC C conforme','C = Conforme (مزيان). NC = Non conforme (فيه مشكل)، كيتصاوب منو écart.'],
['Réépreuve','مراقبة دورية لمقاومة الجسم ديال الـ extincteur للضغط، كتدار بعد عدد معين ديال السنين. الـ app كتنبهك فـ Cycle de vie.'],
['Remplacement','تبديل المعدة ملي توصل نهاية عمرها (حسب تاريخ الصنع) ولا ملي تخرب.'],
['Cycle de vie','قسم كيتبع تواريخ الصنع، الـ réépreuve والـ remplacement ديال الـ extincteurs.'],
['RIA','Robinet d’Incendie Armé: خرطوم مع صنبور ماء فالحيط للتدخل ملي كتبدا النار.'],
['PIA poteau','نقطة ماء ديال الحريق (poteau) فالخارج.'],
['Pression 2,5 bar','الحد الأدنى للضغط اللي كتراقب الـ app فـ RIA. تحت 2,5 bar كيتعتبر ضعيف وكتنبهك.'],
['ABC poudre','extincteur بالبودرة متعدد الاستعمال: كيطفي نيران الصلب (A)، السوائل (B) والغاز (C).'],
['CO2','extincteur ثاني أكسيد الكربون: مزيان للنيران الكهربائية والسوائل (B)، ما كيخلّي حتى أثر.'],
['Type D','extincteur ديال المعادن اللي كتحرق (classe D)، بحال المغنيزيوم والألمنيوم.'],
['Eau additif AB','extincteur بالماء مع مادة مضافة: للصلب (A) والسوائل (B).'],
['Classes de feu','A صلب · B سوائل · C غاز · D معادن · F زيوت الطبخ.'],
['Chariot à mousse','عربة فيها مادة الرغوة (émulseur) لنيران المحروقات والسوائل (B) فالمساحات الكبيرة. كتتراقب كل trimestre.'],
['Haute pression','جهاز حريق بضغط عالي (HP) كيتراقب فـ checklist 8 بـ 37 نقطة.'],
['Armoire d’incendie','خزانة التدخل الأولي فيها معدات (لانس، مفاتيح، خراطيم...). كتراقب كل شهر.'],
['Checklist 8','المراقبة الشهرية ديال الـ armoires، chariots à mousse، chariots élévateurs. الـ trimestriel كيجي مارس، يونيو، شتنبر، دجنبر.'],
['FC fiche contrôle','أرقام الفورمات الورقية ديال Imacab اللي منها تصاوبو الـ checklists فالـ app.'],
['Tournée SST','الجولة اليومية ديال التفتيش فالمعمل. الـ streak كيحسب الأيام المتتالية.'],
['Plan d’action','لائحة الإجراءات التصحيحية مع المسؤول والأجل (échéance).'],
['Échéance','آخر أجل لإنجاز action. ملي يفوت كتولي متأخرة.'],
['Bilan','ملخص أسبوعي ولا شهري كيتصيفط للمجموعة.'],
['Fiche SST','وثيقة PDF كتفصّل écart واحد مع الصور والإجراء.'],
['Registre de travaux','قسم كيتبع الخدمات (بون + permis + صور) اللي طلبوها مصالح Imacab ولا المقاولين، من بداية الخدمة حتى تسالي.'],['Bon de travaux','ورقة (من الـ app ديال الشركة) كيطلب بها service الخدمة. كل بون عندو رقم.'],['Permis','ورقة تصريح قبل خدمة خطيرة (feu، hauteur، produits chimiques). خاصها تتوقع وتتصور.'],['SST','Santé et Sécurité au Travail.']];
const glosFind=q=>{const n=nrm(q),T=n.split(/[^a-z0-9؀-ۿ]+/).filter(w=>w.length>1);return GLOS.map(g=>{const k=nrm(g[0]),ks=k.split(/\s+/);let s=0;ks.forEach(w=>{if(w.length>1&&T.includes(w))s+=2;else if(w.length>3&&n.includes(w))s+=1});if(n.includes(k))s+=3;return [s,g]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).map(x=>x[1])};
function glosDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'📖 Glossaire'));
const q=el('input');q.type='search';q.placeholder='🔎 Chercher un mot…';const box=el('div','glb');
const draw=()=>{box.innerHTML='';const n=nrm(q.value.trim());GLOS.filter(g=>!n||nrm(g[0]+' '+g[1]).includes(n)).forEach(g=>{const c=el('div','note');c.append(el('b',null,g[0].split(' ')[0]==='P1'?'P1 · P2 · P3':g[0]),el('div',null,g[1]));box.appendChild(c)})};
q.oninput=draw;d.append(q,box);draw();const r=el('div','row'),c=el('button','btn','💬 Ossy'),x=el('button','btn pri','Fermer');c.onclick=()=>ossyChat();x.onclick=()=>d.close();r.append(c,x);d.appendChild(r);if(!d.open)d.showModal()}
const INTRO={tw:'Registre de travaux: كل خدمة طلبوها (بون ورقم) مع الـ permis، لائحة التأكيد قبل البداية والصور.',dh:'مرحبا! هادي الصفحة الرئيسية: مهام اليوم، التقدم والاختصارات. وتقدر تسولني بالزر 💬 لفوق.',sst:'هنا قسم QHSE: écarts، améliorations، Plan d’action، Bilan والتقرير.',mh:'هنا المعدات (MLCI): معدات، Cycle de vie، الضغط والـ checklists.',ec:'Écart = أي نقص لقيتيه. كتب الوصف، الزون، الخطورة (P1 الأخطر) وصوّر.',am:'هنا الأفكار ديال التحسين. سجل أي فكرة وتابعها.',pl:'Plan d’action: كل action عندها مسؤول وأجل. اللي فات أجلها كتبان بالأحمر.',mat:'هنا كاع المعدات. استعمل البحث بالرقم ولا النوع، وكليكي على المعدة للتفاصيل.',cv:'Cycle de vie: المعدات اللي قرب وقت réépreuve ولا remplacement ديالها.',pr:'قياس ضغط RIA. تحت 2,5 bar كتنبهك الـ app.',ck:'الـ checklists الشهرية. كلما كملتي وحدة كتتسجل وتبان فالتقدم.',ph:'سجل صور المانومتر باش تبقى عندك الحجة.',nt:'ملاحظاتك الشخصية. 📌 كتثبت الملاحظة فالأول.',fl:'Fiches SST: PDF ديال كل écart تقدر تصيفطو.',hz:'Historique ديال الشهور اللي دازت.',rp:'التقرير الشهري، تقدر تصيفطو للمسؤول.'};
/* chat : Ask Ossy */
const go=v=>{$('#dlg').close();goto_(v)};
function ossyAnswer(q0){
const q=nrm(q0),T=[],A=[],t=today(),cm=t.slice(0,7),ope=db.ec.filter(x=>x.st!=='done'),R=/./;
const has=re=>re.test(q),ret=(l,a)=>({t:l,a:a||[]});
{const ia=isoAnswer(q0);if(ia)return ia}
if(has(/(c.?est quoi|ashno|achno|chno|define|definition|signifie|what is)|شنو|ما هو|معنى|يعني/)){const g=glosFind(q0);if(g.length)return ret(g.slice(0,2).map(x=>x[0].split(' ')[0]+' : '+x[1]),[['📖 Glossaire',glosDlg]])}
if(has(/^(salut|salam|bonjour|hello|hi|cc|slt)|سلام|مرحب|اهلا/))return ret(['وعليكم السلام '+UNM+'! 👋 كيفاش نعاونك؟ سولني على الـ écarts، الضغط، المعدات ولا شنو خاصك اليوم.']);
if(has(/merci|shukran|chokran|thanks|شكرا/))return ret(['العفو! أنا هنا ملي تحتاجني 🦉']);
if(has(/badge|medal|وسام|شار|اوسمة/)){badgeCheck();const n=BADGES.filter(b=>(db.bd||{})[b[0]]).length;return ret(['عندك '+n+' من '+BADGES.length+' badges. الـ Tournée streak ديالك: '+tourStreak()+' يوم.'],[['🏅 شوف الـ badges',badgeDlg]])}
if(has(/priorit|faire|brief|resume|aujourd|today|اليوم|ندير|خاصني|شنو خاص/)){const P=ossyPrio();if(!P.length)return ret(['كلشي مزيان اليوم 👏 ما كاين حتى حاجة مستعجلة.']);return ret(['هادو هوما الأولويات اليوم:',...P.slice(0,5).map((p,i)=>(i+1)+'. '+p.tx)],P.slice(0,3).map(p=>[p.lb,()=>go(p.act)]))}
if(has(/retard|late|متاخر|متأخر|فات|تاخر/)){const L=[...ope,...db.am.filter(x=>x.st!=='done')].filter(late).sort((a,b)=>a.ech.localeCompare(b.ech));if(!L.length)return ret(['ما كاين حتى action متأخرة 👍']);return ret(['كاين '+L.length+' action متأخرة:',...L.slice(0,4).map(x=>'• '+x.id+' · '+(x.z||'—')+' · الأجل '+frs(x.ech))],[['Plan d’action',()=>{S.pl.f='late';go('pl')}]])}
if(has(/\bp1\b|urgent|grave|خطير/)){const L=ope.filter(x=>gr(x)===1);if(!L.length)return ret(['ما كاين حتى écart P1 مفتوح 👏']);return ret(['كاين '+L.length+' écart P1 مفتوح:',...L.slice(0,4).map(x=>'• '+x.id+' · '+(x.z||'—')+' · '+(x.desc||'').slice(0,50))],[['Écarts',()=>go('ec')]])}
if(has(/armoire|manque|racheter|bilan|ناقص|خزانة/)&&!/\d/.test(q)){const s=armShort();const l=[s.miss||s.bad?'فالـ armoires: '+s.miss+' حاجة ناقصة و '+s.bad+' فحالة خايبة.':'الـ armoires كلشي مزيان، ما كاين لا نقص لا خلل ✔'];const cd=db.cd[cm+'|7']||{},n=db.c8.arm.filter(a=>cd[a.u]).length;l.push('تراقبو '+n+' من '+db.c8.arm.length+' armoires هاد الشهر.');return ret(l,[['📋 Bilan des armoires',c8Bilan],['Matériel',()=>go('mat')]])}
if(has(/ecart|اكار|مشكل|nc\b|anomal/)){const z={};ope.forEach(x=>{z[x.z||'—']=(z[x.z||'—']||0)+1});const top=Object.entries(z).sort((a,b)=>b[1]-a[1]).slice(0,3);if(!ope.length)return ret(['ما كاين حتى écart مفتوح 👏']);return ret(['عندك '+ope.length+' écart مفتوح ('+ope.filter(x=>gr(x)===1).length+' P1، '+ope.filter(late).length+' متأخر).','أكثر المناطق: '+top.map(([k,n])=>k+' ('+n+')').join('، ')],[['Écarts',()=>go('ec')]])}
if(has(/pression|\bria\b|ضغط|manom/)){const l=REF.map((r,i)=>{const n=nextPr(i);return '• '+r.n+' : '+(n.L?n.L.v+' bar ('+frs(n.L.d)+')':'ما كاين قياس')+(n.d<=t?' · خاص قياس':'')});return ret(['آخر قياسات الضغط:',...l],[['💧 Pression',()=>go('pr')]])}
if(has(/checklist|check|liste|مراقب/)){const dn=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]),rest=CKN.filter((_,i)=>!(db.ck||{})[cm+'|'+i]);if(!rest.length)return ret(['كملتي كاع الـ checklists ديال هاد الشهر 🎉']);return ret(['كملتي '+dn.length+' من '+CKN.length+'. الباقي:',...rest.map(x=>'• '+x)],[['Checklists',()=>go('ck')]])}
if(has(/reepreuve|remplac|cycle|expir|peremp|صلاحية/)){const L=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'});const sn=db.mat.filter(x=>st(x).k==='soon').length;return ret([L.length?L.length+' معدة خاصها remplacement ولا réépreuve، و '+sn+' قريبة.':'ما كاين حتى معدة خاصها remplacement دابا'+(sn?' ('+sn+' قريبة)':'')+' 👍'],[['Cycle de vie',()=>go('cv')]])}
if(has(/travaux|permis|chantier|bon\b|خدمة|خدمات/)){const O=twAll().filter(x=>x.st!=='done');if(!O.length)return ret(['ما كاين حتى خدمة جارية فالـ Registre.'],[['Registre',()=>go('tw')]]);return ret([O.length+' خدمة جارية:',...O.slice(0,5).map(x=>'• '+twBn(x).replace('Bon n° ','بون ')+' · '+x.svc+(x.z?' · '+x.z:'')+(x.pm.some(p=>twLate(p,x))?' ⏱':''))],[['🛠 Registre',()=>go('tw')]])}
if(has(/tache|task|todo|مهم/)){const L=(db.tk||[]).filter(x=>!x.f&&x.d<=t);return ret([L.length?'عندك '+L.length+' مهمة اليوم:':'ما عندك حتى مهمة اليوم 👏',...L.slice(0,5).map(x=>'• '+x.t+(x.h?' · '+x.h:''))],[['Tâches',()=>go('dh')]])}
if(has(/note|ملاحظ/)){const n=(db.nt||[]).length;return ret(['عندك '+n+' ملاحظة.'],[['Notes',()=>go('nt')]])}
if(has(/tournee|streak|serie|متتال/)){const s=tourStreak();return ret([s?'🔥 '+s+' أيام متتالية فالـ Tournée SST.':'ما عندك حتى streak دابا. دير الـ Tournée اليوم وتبدا السلسلة!'])}
/* recherche matériel */
if(/\d/.test(q)||has(/co2|abc|ria|pia|armoire|chariot|mousse|haute|extincteur/)){
const W=q.split(/[^a-z0-9]+/).filter(w=>w&&!['n','no','chercher','cherche','trouve','ou','est','le','la','de','du','extincteur'].includes(w));
const E=matEntries().filter(en=>{const hay=nrm([en.t,en.n,en.z,en.e,en.o,en.id].join(' '));return W.every(w=>/^\d+$/.test(w)?(String(en.n)===String(+w)||String(en.n)===w||[en.e,en.t].some(s=>new RegExp('(^|[^0-9])0*'+(+w)+'([^0-9]|$)').test(nrm(s)))):hay.includes(w))});
if(E.length){const L=E.slice(0,5).map(en=>'• '+en.t+' n° '+en.n+(en.z?' · '+en.z:'')+(en.e?' · '+en.e:''));return ret([E.length+' نتيجة:',...L,E.length>5?'...':''].filter(Boolean),[['🔎 Ouvrir Matériel',()=>{S.mat.q=W.join(' ');S.mat.n=0;go('mat')}]])}
return ret(['ما لقيت والو بهاد البحث. جرب رقم ولا نوع بحال «co2 5 23».'])}
const g=glosFind(q0);if(g.length)return ret([g[0][0].split(' ')[0]+' : '+g[0][1]],[['📖 Glossaire',glosDlg]]);
return ret(['ما فهمتش مزيان 🤔 جرب سؤال بحال: «شنو خاصني ندير اليوم؟»، «écarts ouverts»، «pression»، ولا «c’est quoi réépreuve ؟».'],[['📖 Glossaire',glosDlg]])}
function ossyChat(q0){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';
const hd=el('div','obh'),b=el('span','ob2');b.innerHTML=ossySvg('happy','ch'+Date.now()%1000,false);const tt=el('div');tt.append(el('h2',null,'Ossy'),el('div','meta','سولني على بياناتك أو على ISO 45001'));hd.append(b,tt);d.appendChild(hd);
const log=el('div','ocl');d.appendChild(log);S.chat=S.chat||[];
const bub=(who,lines,acts)=>{const m=el('div','cm '+who);lines.forEach(l=>m.appendChild(el('div',null,l)));if(acts&&acts.length){const r=el('div','cma');acts.forEach(([l,f])=>{const x=el('button','btn sm pri',l);x.onclick=()=>f();r.appendChild(x)});m.appendChild(r)}log.appendChild(m);log.scrollTop=log.scrollHeight};
const ask=q=>{q=(q||'').trim();if(!q)return;bub('u',[q]);S.chat.push(['u',[q]]);let a;try{a=ossyAnswer(q)}catch(e){a={t:['وقع مشكل صغير فالجواب. عاود سول.'],a:[]}}const ty=document.createElement('div');ty.className='cm o typ';ty.innerHTML='<span></span><span></span><span></span>';const bx=log;bx.appendChild(ty);bx.scrollTop=bx.scrollHeight;setTimeout(()=>{ty.remove();bub('o',a.t,a.a);S.chat.push(['o',a.t])},document.documentElement.classList.contains('noanim')?120:520)};
if(!S.chat.length){const w={t:['مرحبا '+UNM+'! أنا Ossy 🦉 تقدر تسولني بالدارجة ولا بالفرونصي، أو كليكي على واحد من الاقتراحات. وكنعرف ISO 45001 مزيان، سولني عليها 📘'],a:[]};bub('o',w.t)}else S.chat.slice(-12).forEach(([w,l])=>bub(w,l));
const ch=el('div','qcs');[['📌 شنو خاصني ندير اليوم؟','شنو خاصني ندير اليوم'],['📘 ISO 45001','iso 45001 شنو هي'],['🛡 Hiérarchie','hiérarchie des mesures'],['🔎 Audit interne','audit interne'],['⚠️ Écarts ouverts','écarts ouverts'],['⏰ Retards','retard'],['💧 Pression','pression'],['✅ Checklists','checklists'],['🧯 Armoires','armoires'],['🔎 Matériel : co2 5','co2 5'],['🛠 Réépreuve','réépreuve remplacement'],['🏅 Badges','badges'],['📖 C’est quoi P1 ?','c’est quoi P1']].forEach(([l,q])=>{const x=el('button','chip',l);x.onclick=()=>ask(q);ch.appendChild(x)});d.appendChild(ch);
const f=el('form','qf'),i=el('input');i.type='text';i.placeholder='اكتب سؤالك…';i.autocomplete='off';const s=el('button','btn pri','➤');s.type='submit';f.append(i,s);f.onsubmit=e=>{e.preventDefault();const v=i.value;i.value='';ask(v)};d.appendChild(f);
const r=el('div','row'),g=el('button','btn','📖 Glossaire'),x=el('button','btn','Fermer');g.onclick=glosDlg;x.onclick=()=>d.close();r.append(g,x);d.appendChild(r);if(!d.open)d.showModal();if(q0)ask(q0)}

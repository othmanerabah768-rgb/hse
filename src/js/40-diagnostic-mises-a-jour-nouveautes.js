/* ===== v94 : Diagnostic, mises à jour, nouveautés ===== */
const CHG=[
[263,['📄 كل permis كيخرج PDF مكتوب بنفس الفورمة ديال الورقة: hauteur, feu, consignation, produits chimiques, nettoyage','🪢 fiche harnais حتى هي PDF','📷 الحواشي ديال الورقة كيتلقاو أحسن فالتصاور']],
[262,['📷 صور permis ولا plan de prévention ولا أي وثيقة: كتبقى نسخة بحال الأصلية وكتخرج PDF','✨ Ossy كيقرا الورقة ويعمر الـpermis ولا الـplan، وانت كتراجع قبل ما تسجل']],
[257,['🎓 الأكاديمية مشات لـ Alfred (الدروس، اللعبة، والتقدم ديالك)','🦅 Ossy باقي عاقل على الدروس كاملة: سولو على أي norme']],
[227,['⚙️ Paramètres مرتبين: 4 مجموعات واضحين وبحث على أي réglage','🔒 Sécurité و 🦅 Ossy/IA عندهم بلاصتهم، واللون رجع مع Affichage','🏠 Accueil بلا تكرار: المهام ديالك قبل الرappels','🦺 QHSE و 🧯 MLCI مقسمين على مواضيع، والخانات صغار']],
[209,['🦅 Ossy معاك فكل سؤال: كيفرح، كيتقلق، وكيشجعك','✨ رسوم متحركة: نجوم، combo 🔥، والكارطة كتهتز ملي كتغلط','🚶 Ossy كيمشي فالخريطة للمرحلة الجاية ملي كتربح','🦺 مهام الخدمة: سد écart، كمل tâche، سجل écart = ❤️ فاللعبة','🔊 الصوت خدام من الأول (تقدر تطفيه)']],
[208,['🎮 مغامرة QHSE: زر «▶ كمل» كيدخلك نيشان للمرحلة الجاية','❤️ القلوب كيرجعو بوحدهم: قلب كل 30 دقيقة (ماشي حتى لغدا)','✅ المرحلة كتدوز بغلطة وحدة (2/3)، و 3 نجوم غير بلا غلطة','📋 الجواب الصحيح ديال الغلطة كيبان حتى ملي كتدوز المرحلة']],
[206,['☁️ Synchro cloud: ملي كتبدل فجوج تيليفونات، التبديلات كتجمع وما كتمسحش','📷 التصاور كيتحطو فـ Supabase Storage، والمزامنة ولات لكاع espaces de travail','🔐 مفاتيح IA محميين فالسيرفر، ماشي فالتيليفون','🔢 رقم النسخة ولا صحيح فـ Diagnostic']],
[105,['📘 APSAD R7 فالأكاديمية: 16 درس + quiz + ترجمة فرنسية','🧮 حاسبة implantation ديال détecteurs (Amax، k، D)','🤖 Ossy كيفهم R7']],
[104,['🔔 Détection incendie (R7) : inventaire، visites LFS مع خطة النصف، registre des événements مع تحليل zones وتنبيه arrêt > 12 h']],
[103,['🌐 الحاسبات (دوطاسيون و TF/TG) كيتبعو اللغة لي مختارة فالأكاديمية']],
[102,['🧮 Calculateur : classe PRÉDOMINANTE (R4) — C calculé comme B, D/F spécifiques, danger localisé < 30 m², règle des zones multiples']],
[101,['🧯 Calculateur : toutes les classes de feu (A B C D F) + explication','🎛️ Listes déroulantes personnalisées (plus de liste native)']],
[100,['🇲🇦🇫🇷 مبدل اللغة فالأكاديمية: علم المغرب وعلم فرنسا بزر منزلق']],
[99,['🌐 الأكاديمية: زرين العربية / Français (الفرنسية كتبدل المحتوى كامل: دروس، quiz، تحدي اليوم)','🔤 إصلاح الكلمات المبعترين فالجمل المخلوطة (عربي + فرنسي)']],
[98,['🔎 MLCI: قسم Inspections جديد (6 أشهر، Clean Fire، ✔/✖/⛔ لكل extincteur)','⛔ حالة "Appareil inutilisable en l’état" فـ fiche ديال الجهاز','⏳ Cycle de vie: تاب Vérifications (سنوية، 5 سنوات، 10 سنوات)','🧮 Académie: حاسبة Dotation ديال APSAD']],
[97,['🧯 نورم جديدة فالأكاديمية: APSAD R4 (extincteurs) فيها 21 درس + quiz','🦅 Ossy كيجاوب على أسئلة APSAD (الدوتاسيون، الفترات، المسافات…)','🏅 badge جديد: Maître extincteurs']],
[96,['🦅 Ossy بلا خلفية وبحواف نظيفة'  ]],
[95,['🦅 Ossy جديد: مسكوت بصور كتتحرك (كيغمز، كيهضر، كيسلم، كيفرح، كيقلق)','⚡ إلى ما تحملوش الصور كيرجع الرسم القديم']],
[94,['🩺 Diagnostic: صفحة تفحص حالة التطبيق والبيانات (فـ 💾)','🔄 إشعار تلقائي إلى كاين نسخة جديدة','🆕 هاد النافذة "شنو جديد"','🧯 فاش تخلق écart كاين زر "Afficher plus" باش تشوف كل المعدات','Écart ديال الـ checklist ولا كيتفتح من تفاصيل الـ armoire']],
[93,['✨ كل إيقونات المربعات كتتحرك']],
[92,['🚀 Splash جديد بالحركة','✨ إيقونات متحركة وتأثير موجة عند اللمس']],
[91,['🛠 إصلاح Dashboard وبادج شريط التنقل']],
[90,['🎨 تصميم موحد وألوان لكل قسم، مع Ossy جديد']],
[89,['📚 Académie بتصميم جديد وتحدي اليوم']],
[88,['🔄 Recyclage ديال المكونين','🔍 مراقبة efficacité بعد 30 يوم','🔎 Cause racine و🔁 écarts متكررين']],
[87,['🦺 القسم ولا QHSE وإيقونات emoji فكل التطبيق']],
[86,['🔁 Simulations و🎓 Formations و🎯 Mes objectifs']]];
function chgDlg(){const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'🆕 شنو جديد'));
CHG.slice(0,5).forEach(([v,L],i)=>{const b=el('div','note');b.appendChild(el('b',null,'v'+v+(v===BUILD?' (النسخة الحالية)':'')));L.forEach(x=>b.appendChild(el('div',null,x)));d.appendChild(b)});
const r=el('div','row'),x=el('button','btn pri','Fermer');x.onclick=()=>d.close();r.appendChild(x);d.appendChild(r);if(!d.open)d.showModal()}
async function updCheck(){try{if(!navigator.onLine)return {err:'off'};const r=await fetch('index.html?_='+Date.now(),{cache:'no-store'}),s=await r.text(),m=s.match(/const BUILD=(\d+)/),nb=m?+m[1]:0;try{const g=await navigator.serviceWorker.getRegistration();g&&g.update()}catch(_){}return {nb,newer:nb>BUILD}}catch(e){return {err:'err'}}}
function updBanner(nb){if($('#updb'))return;const b=el('div');b.id='updb';const tx=el('span',null,'🆕 نسخة جديدة v'+nb+' جاهزة'),go=el('button','btn pri sm','تحديث'),x=el('button','btn sm','✕');go.onclick=()=>{try{navigator.serviceWorker.getRegistration().then(g=>g&&g.update())}catch(_){}setTimeout(()=>location.reload(),200)};x.onclick=()=>b.remove();b.append(tx,go,x);document.body.appendChild(b)}
let _uc=0;async function updAuto(){if(Date.now()-_uc<6e5)return;_uc=Date.now();const r=await updCheck();if(r.newer)updBanner(r.nb)}
function diagCheck(){
const mats=new Set(db.mat.map(a=>a.u)),P={ec:'ECA-',am:'AME-',sim:'SIM-',fm:'FOR-',asp:'ASP-'},A={ec:db.ec,am:db.am,sim:simAll(),fm:fmAll(),asp:aspAll()},L=[];
const orph=[...db.ec,...db.am].filter(x=>x.mu&&!mats.has(x.mu));if(orph.length)L.push({l:orph.length+' écart/amélioration مرتبط بمعدة محذوفة',fix:()=>orph.forEach(x=>{x.mu=''})});
const nd=[...db.ec,...db.am].filter(x=>x.st==='done'&&!x.dd);if(nd.length)L.push({l:nd.length+' عنصر منجز بلا تاريخ الإنجاز',fix:()=>nd.forEach(x=>{x.dd=x.date||today()})});
const ids=new Set(db.ec.map(x=>x.id));const bs=[...simAll().filter(x=>x.ec&&!ids.has(x.ec)),...aspAll().filter(x=>x.ec&&!ids.has(x.ec))];if(bs.length)L.push({l:bs.length+' رابط نحو écart محذوف (simulation/aspect)',fix:()=>bs.forEach(x=>{x.ec=''})});
Object.keys(P).forEach(k=>{const seen=new Set(),dup=[];A[k].forEach(x=>{if(!x.id)return;if(seen.has(x.id))dup.push(x);else seen.add(x.id)});if(dup.length)L.push({l:dup.length+' ID مكرر فـ '+k.toUpperCase(),fix:()=>dup.forEach(x=>{const m2=Math.max(0,...A[k].map(q=>parseInt(String(q.id||'').replace(/\D/g,''))||0));db.s[k]=Math.max(db.s[k]||0,m2)+1;x.id=P[k]+String(db.s[k]).padStart(3,'0')})});
const mx=Math.max(0,...A[k].map(x=>parseInt(String(x.id||'').replace(/\D/g,''))||0));if((db.s[k]||0)<mx)L.push({l:'عداد '+k.toUpperCase()+' أقل من آخر رقم (خطر تكرار)',fix:()=>{db.s[k]=Math.max(db.s[k]||0,...A[k].map(q=>parseInt(String(q.id||'').replace(/\D/g,''))||0))}})});
const nod=[...db.ec,...db.am,...simAll(),...fmAll()].filter(x=>!x.date);if(nod.length)L.push({l:nod.length+' عنصر بلا تاريخ (تحقق منهم يدويا)'});
const nt=[...simAll(),...fmAll()].filter(x=>!x.typ);if(nt.length)L.push({l:nt.length+' simulation/formation بلا نوع'});
const by={};fmAll().forEach(x=>(x.part||[]).forEach(p=>{if(!p.m||!p.n)return;(by[p.m]=by[p.m]||new Set()).add(p.n.toLowerCase())}));const bad=Object.keys(by).filter(m=>by[m].size>1);
if(bad.length)L.push({l:bad.length+' matricule عندو أكثر من اسم ('+bad.slice(0,3).join('، ')+')',fix:()=>{fmAll().forEach(x=>(x.part||[]).forEach(p=>{if(p.m&&bad.includes(p.m)&&(db.ppl||{})[p.m])p.n=db.ppl[p.m]}))}});
return L}
const DGT=[['cam','📷 الكاميرا','Écart جديد ← صورة ← Enregistrer، وتأكد الصورة كتبان'],['mic','🎤 الإملاء الصوتي','فحقل الوصف كليكي على 🎤 وهضر'],['wa','💬 WhatsApp','من أي écart ← Partager ← WhatsApp'],['pdf','📄 Fiche SST PDF','Écart ← Fiche SST ← يتحل الـ PDF'],['xl','📊 Export Excel','💾 ← Export Excel'],['bk','💾 Sauvegarde و Restauration','احفظ ملف، ثم جرب Restaurer (بحذر)'],['off','✈️ بلا إنترنت','طفي الواي فاي والداتا وحل التطبيق'],['cl','☁ المزامنة','إلى مفعلة: بدل شي حاجة وشوف ☁ synchronisé'],['ntf','🔔 التذكيرات','فعل تذكير وشوف الإشعار'],['an','✨ الحركات والـ splash','عاين الدخول والإيقونات'],['dk','🌙 Mode sombre','🌓']];
async function diagDlg(){
const d=$('#dlg');d.innerHTML='';d.className='';d.className='';d.appendChild(el('h2',null,'🩺 Diagnostic'));
const sec=(t)=>d.appendChild(el('label',null,t)),line=(x,c)=>{const n=el('div','note'+(c?' '+c:''),x);d.appendChild(n);return n};
sec('النسخة');const v=line('OSS v'+BUILD+' · '+BUILD_DATE),ub=el('button','btn sm','🔄 تحقق من التحديث'),uo=el('div','meta');ub.onclick=async()=>{uo.textContent='…';const r=await updCheck();uo.textContent=r.err==='off'?'ما كاينش إنترنت.':r.err?'ما قدرتش نتحقق.':r.newer?'🆕 كاين v'+r.nb+'. كليكي على "تحديث".':'✔ عندك آخر نسخة.';if(r&&r.newer)updBanner(r.nb)};d.append(ub,uo);
sec('التخزين والحماية');let pe=false,est=null;try{pe=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted():false;est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate():null}catch(_){}
line(pe?'✅ التخزين محمي من المسح التلقائي':'⚠️ التخزين غير محمي: Android يقدر يمسح البيانات إلى قل البلاصة',pe?'':'warn');
if(!pe){const pb=el('button','btn sm','🛡 اطلب حماية التخزين');pb.onclick=async()=>{let ok=false;try{ok=await navigator.storage.persist()}catch(_){}pb.textContent=ok?'✅ تحمى':'ما تقبلاتش: ثبت التطبيق فالشاشة الرئيسية وعاود';};d.appendChild(pb)}
if(est&&est.usage!=null)line('المساحة المستعملة: '+(est.usage/1048576).toFixed(1)+' MB');
const lb=+LS.g('oss-lb')||0,cloud=!!sess()&&SY.st!=='err',ls=lsGet();
line(lb?'💾 آخر sauvegarde بملف: '+new Date(lb).toLocaleDateString('fr-FR'):'💾 ما درتي حتى sauvegarde بملف',lb?'':'warn');
line(cloud?'☁ المزامنة خدامة (آخر مرة: '+(ls?new Date(ls).toLocaleString('fr-FR'):'—')+')':'☁ المزامنة مطفية: بياناتك غير فهاد التيليفون. فعلها من 💾 ← Cloud',cloud?'':'warn');
sec('البيانات');const cn=[['Matériel',db.mat.length],['Écarts',db.ec.length],['Améliorations',db.am.length],['Simulations',simAll().length],['Formations',fmAll().length],['Aspects',aspAll().length],['Incidents',(typeof incAll==='function'?incAll().length:0)]];
line(cn.map(([a,b])=>a+': '+b).join(' · ')+' · الحجم: '+Math.round(JSON.stringify(db).length/1024)+' KB');
sec('فحص سلامة البيانات');const L=diagCheck();
if(!L.length)line('✅ كلشي سليم');else{L.forEach(x=>line('⚠️ '+x.l,'warn'));if(L.some(x=>x.fix)){const fb=el('button','btn pri sm','🔧 إصلاح الكل');fb.onclick=()=>ask('نصلح المشاكل اللي تلقيناها؟ (كنصيحة: دير sauvegarde قبل)',()=>{L.forEach(x=>x.fix&&x.fix());save();diagDlg();toast('تصلح ✔')},'Réparer');d.appendChild(fb)}}
sec('اختبار على التيليفون (ديرو نتا)');d.appendChild(el('div','meta','هادشي ما نقدرش نجربو أنا. كوشك كل خطوة وسير بالترتيب.'));
const T=db.dgt=db.dgt||{};DGT.forEach(([k,l,h])=>{const r=el('label'),cb=el('input');cb.type='checkbox';cb.checked=!!T[k];cb.onchange=()=>{T[k]=cb.checked?1:0;save()};r.style.cssText='display:flex;gap:8px;align-items:flex-start;margin:6px 0';const tx=el('span');tx.append(el('b',null,l),el('div','meta',h));r.append(cb,tx);d.appendChild(r)});
const rw=el('div','row'),cg=el('button','btn','🆕 Nouveautés'),x=el('button','btn pri','Fermer');cg.onclick=chgDlg;x.onclick=()=>d.close();rw.append(cg,x);d.appendChild(rw);if(!d.open)d.showModal()}

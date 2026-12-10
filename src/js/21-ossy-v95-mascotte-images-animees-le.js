/* ===== Ossy v95 : mascotte images animées (le dessin vectoriel reste en secours) ===== */
const OSI={ok:false,F:['base','eyes_closed','mouth_closed','mouth_open','wave_up','wave_down','think','worry','cheer','wink']};
OSI.load=()=>new Promise(res=>{let n=0,bad=0;const done=()=>{if(++n>=3){OSI.ok=!bad;res()}};['base','mouth_open','think'].forEach(k=>{const i=new Image();i.onload=done;i.onerror=()=>{bad=1;done()};i.src=k+'.webp'})});
function ossySvg(mood,id,full){
if(!OSI.ok)return ossySvgV(mood,id,full);
const m=mood==='ch'||mood==='cheer'?'cheer':mood==='wo'||mood==='worried'?'worry':mood==='think'?'think':mood==='wink'?'wink':'base';
const fr=m==='base'?['base','eyes_closed','mouth_closed','mouth_open','wave_up','wave_down']:[m];
const cls=m==='cheer'?' ch':m==='worry'?' wo':m==='think'?' th':'';
const mk='oym'+(OSI.n=(OSI.n||0)+1);
return '<svg viewBox="'+(full?'0 0 460 480':'60 0 340 300')+'" aria-hidden="true" class="os oyw'+(full?' oyf':'')+cls+'" data-m="'+m+'" preserveAspectRatio="xMidYMid meet">'+(full?'':'<defs><linearGradient id="'+mk+'g" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset=".97" stop-color="#000"/></linearGradient><mask id="'+mk+'" maskUnits="userSpaceOnUse" x="0" y="0" width="460" height="300"><rect x="0" y="0" width="460" height="300" fill="url(#'+mk+'g)"/></mask></defs>')+'<g class="oyb"'+(full?'':' mask="url(#'+mk+')"')+'>'
+fr.map((k,i)=>'<image href="'+k+'.webp" data-k="'+k+'" x="0" y="0" width="460" height="480"'+(i?' style="display:none"':'')+'/>').join('')+'</g></svg>'}
document.addEventListener('error',e=>{try{const g=e.target;if(OSI.ok&&g&&g.closest&&g.closest('svg.oyw')){OSI.ok=false;render()}}catch(_){}},true);
(()=>{let tk=0;setInterval(()=>{if(document.hidden||!OSI.ok||document.documentElement.classList.contains('noanim'))return;tk++;
document.querySelectorAll('svg.oyw[data-m="base"]').forEach(s=>{
const im=s.querySelectorAll('image');if(im.length<6)return;
const talk=!!s.closest('.talk'),pt=!!s.closest('.pt');let k='base';
if(talk)k=['mouth_open','mouth_closed','mouth_open','base','mouth_closed'][tk%5];
else if(pt)k=['wave_up','wave_down','wave_up','base'][tk%4];
else{const c=tk%22;if(c===0)k='eyes_closed';else if(s.closest('.mc:not(.sm)')&&c>=10&&c<=13)k=['wave_up','wave_down','wave_up','wave_down'][c-10]}
if(s._k===k)return;s._k=k;im.forEach(x=>{x.style.display=x.dataset.k===k?'':'none'})})},170)})();
function ossySvgV(mood,id,full){
const o='#2b2118',c=mood==='cheer',W='#fff',SH='#dfe6ee';
const brow=(a,b,cc,d)=>'<path d="M'+a+' L'+b+' M'+cc+' L'+d+'" stroke="'+o+'" stroke-width="4" stroke-linecap="round"/>';
const arc=x=>'<path d="M'+(x-8)+' 49 Q'+x+' 38 '+(x+8)+' 49" fill="none" stroke="'+o+'" stroke-width="4" stroke-linecap="round"/>';
const eye=(x,px,py)=>'<ellipse cx="'+x+'" cy="46" rx="9.500" ry="10.500" fill="#fff"/><circle cx="'+(x+px)+'" cy="'+(46+py)+'" r="6.200" fill="#7a4a22"/><circle cx="'+(x+px)+'" cy="'+(46+py)+'" r="3.400" fill="'+o+'"/><circle cx="'+(x+px+2)+'" cy="'+(46+py-2.300)+'" r="1.900" fill="#fff"/>';
let eyes,brows,extra='',cls=c?' ch':mood==='worried'?' wo':mood==='think'?' th':'';
if(mood==='happy'||c){eyes=arc(44)+arc(76);brows=brow('33 31','52 33','87 31','68 33')}
else if(mood==='worried'){eyes='<g class="blink">'+eye(44,0,1.500)+eye(76,0,1.500)+'</g>';brows=brow('32 36','52 30','88 36','68 30');extra='<path d="M100 34 q5 8 0 11 q-5 -3 0 -11z" fill="#6ec6ff" stroke="#2b8fd6" stroke-width="1.200"/>'}
else if(mood==='think'){eyes='<g class="blink">'+eye(44,3.500,-4)+eye(76,3.500,-4)+'</g>';brows=brow('33 32','52 29','87 30','68 33');extra='<circle cx="104" cy="20" r="9" fill="#fff" stroke="'+o+'" stroke-width="2"/><text x="104" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="'+o+'">?</text>'}
else if(mood==='wink'){eyes='<g class="blink">'+eye(44,0,0)+'</g>'+arc(76);brows=brow('33 32','52 33','87 30','68 32')}
else{eyes='<g class="blink">'+eye(44,0,0)+eye(76,0,0)+'</g>';brows=brow('33 32','52 33','87 32','68 33')}
if(c)extra='<g class="sp"><path d="M10 30 l2.500 6 6 2.500 -6 2.500 -2.500 6 -2.500 -6 -6 -2.500 6 -2.500z" fill="#ffd23f"/><path d="M108 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#ff7a30"/><circle cx="112" cy="58" r="3" fill="#6ec6ff"/><circle cx="6" cy="64" r="3" fill="#ff8fb1"/></g>';
const glasses='<g fill="#cfe6ff" fill-opacity=".18" stroke="'+o+'" stroke-width="3.600"><rect x="30" y="33" width="29" height="26" rx="9"/><rect x="61" y="33" width="29" height="26" rx="9"/></g><path d="M59 44 H61" stroke="'+o+'" stroke-width="3.600"/><path d="M30 42 L24 40 M90 42 L96 40" stroke="'+o+'" stroke-width="3" stroke-linecap="round"/>';
const boot=x=>'<path d="M'+(x-18)+' 184 Q'+(x-20)+' 168 '+(x-6)+' 167 L'+(x+8)+' 167 Q'+(x+16)+' 170 '+(x+19)+' 184Z" fill="#1c1c22" stroke="'+o+'" stroke-width="2.200" stroke-linejoin="round"/><path d="M'+(x-19)+' 182 H'+(x+20)+'" stroke="#f5c518" stroke-width="3.400" stroke-linecap="round"/><path d="M'+(x-4)+' 172 l6 -1 M'+(x-4)+' 176 l7 -1" stroke="#f5c518" stroke-width="2.200" stroke-linecap="round"/>';
const armR='<path d="M84 84 Q98 82 106 66 L114 70 Q108 94 90 100Z" fill="#23345e" stroke="'+o+'" stroke-width="2.400" stroke-linejoin="round"/><path d="M106 66 Q112 52 120 56 Q122 62 114 70Z M110 62 Q118 50 123 54 M114 68 Q124 60 126 66" fill="'+W+'" stroke="'+o+'" stroke-width="2.200" stroke-linejoin="round"/>';
return '<svg viewBox="-4 -4 132 '+(full?196:122)+'" aria-hidden="true" class="os'+cls+'">'
+(full?'<ellipse cx="60" cy="186" rx="34" ry="4" fill="#000" opacity=".13"/>':'')
+'<g class="bob">'
+(full?'<path d="M40 128 L36 170 L56 170 L60 140 L64 140 L68 170 L84 170 L80 128Z" fill="#2a3350" stroke="'+o+'" stroke-width="2.400" stroke-linejoin="round"/><rect x="36" y="124" width="48" height="8" rx="3" fill="#1c1c22"/><rect x="55" y="125" width="10" height="6" rx="1.500" fill="#cfd3da"/>'+boot(47)+boot(75):'')
+'<path d="M32 84 Q60 74 88 84 L90 130 L30 130Z" fill="#23345e" stroke="'+o+'" stroke-width="2.400" stroke-linejoin="round"/>'
+'<path d="M36 82 L54 80 L57 128 L34 128Z M84 82 L66 80 L63 128 L86 128Z" fill="#d6f24a" stroke="'+o+'" stroke-width="2.200" stroke-linejoin="round"/><path d="M35 106 H56 M35 118 H57 M85 106 H64 M85 118 H63" stroke="#aeb4bd" stroke-width="5"/><path d="M70 92 q4 -7 8 0z" fill="#1c1c22"/>'
+'<g class="wing">'+armR+'</g>'
+'<g class="lw"><path d="M36 86 Q20 92 20 112 L30 118 Q34 104 42 98Z" fill="#23345e" stroke="'+o+'" stroke-width="2.400" stroke-linejoin="round"/><g transform="rotate(-12 28 108)"><rect x="12" y="92" width="26" height="34" rx="3" fill="#2a2a30" stroke="'+o+'" stroke-width="2"/><rect x="21" y="89" width="8" height="5" rx="1.500" fill="#9aa0a8"/><text x="25" y="106" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="Arial,sans-serif">HSE</text><path d="M20 112 h10 v4 q-5 5 -10 0z" fill="#2fa84f"/></g><path d="M14 112 Q10 122 24 122 Q34 116 30 108Z" fill="'+W+'" stroke="'+o+'" stroke-width="2.200" stroke-linejoin="round"/></g>'
+'<path d="M46 74 L60 90 L74 74Z" fill="#1b2a52" stroke="'+o+'" stroke-width="2"/>'
+'<path d="M30 60 Q22 72 36 76 Q40 70 40 66Z M90 60 Q98 72 84 76 Q80 70 80 66Z" fill="'+W+'" stroke="'+o+'" stroke-width="2.400" stroke-linejoin="round"/><ellipse cx="60" cy="46" rx="31" ry="30" fill="'+W+'" stroke="'+o+'" stroke-width="2.600"/>'
+'<path d="M34 22 L18 12 L30 28Z M44 17 L36 2 L52 15Z M58 15 L60 0 L68 15Z" fill="'+W+'" stroke="'+o+'" stroke-width="2.200" stroke-linejoin="round"/>'
+eyes+glasses+brows
+'<ellipse cx="34" cy="64" rx="5" ry="3.200" fill="#ff7a8a" opacity=".4"/><ellipse cx="86" cy="64" rx="5" ry="3.200" fill="#ff7a8a" opacity=".4"/>'
+'<g class="beakb"><path d="M52 68 Q62 72 72 68 L68 77 Q62 81 56 77Z" fill="#f09a00" stroke="'+o+'" stroke-width="2" stroke-linejoin="round"/><ellipse class="mo" cx="62" cy="71" rx="6" ry="2.800" fill="#e8524a"/></g>'
+'<path d="M46 55 Q61 44 77 55 Q81 70 66 83 Q63 72 54 68 Q46 63 46 55Z" fill="#ffc21a" stroke="'+o+'" stroke-width="2.200" stroke-linejoin="round"/><circle cx="56" cy="57" r="1.400" fill="'+o+'"/><circle cx="67" cy="57" r="1.400" fill="'+o+'"/>'
+extra+'</g></svg>'}
try{const sb=document.getElementById('spb');if(sb)sb.innerHTML='<img alt="" src="'+(OSI.ok?'base.webp':OS_FULL)+'" style="width:100%;height:100%;object-fit:contain">'}catch(e){}
const CHEERS=['برافو! تسجل ✔','مزيان! تحفظ ✔','تمّ ✔ خدمة نظيفة!','تسجل ✔ كمل هاك!'];
function cheer(msg){toast(msg||CHEERS[Math.floor(Math.random()*CHEERS.length)],'cheer')}
const tourStreak=()=>{let n=0,d=today();if(!(db.tr||{})[d])d=addD(d,-1);for(let k=0;k<60;k++){if(!okDay(d,MA)){d=addD(d,-1);continue}if((db.tr||{})[d]){n++;d=addD(d,-1)}else break}return n};
function ossyFor(v){
const t=today(),day=+t.slice(8),ope=db.ec.filter(x=>x.st!=='done'),p1=ope.filter(x=>gr(x)===1).length,lt=[...ope,...db.am.filter(x=>x.st!=='done')].filter(late).length,cm=t.slice(0,7);
const ckd=CKN.filter((_,i)=>(db.ck||{})[cm+'|'+i]).length,due=REF.map((r,i)=>[r,i]).filter(([r,i])=>nextPr(i).d<=t),cvn=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length,L=[];
const A=(tx,act,lb,md)=>L.push([tx,act,lb,md||'happy']);
if(v==='sst'){p1?A('عندك '+p1+' écart ف P1 مفتوح. هادو هوما الأولوية!','ec','شوف','worried'):ope.length?A('عندك '+ope.length+' écart مفتوح. كل واحد خاصو مسؤول وأجل.','ec','شوف','think'):A('ما كاين حتى écart مفتوح. برافو! 🎉',null,null,'cheer');
if(rjBilanDay())A('اليوم آخر نهار خدمة: صيفط الـ Bilan ديال الأسبوع لمجموعة الخدمة.',()=>shareIt(txtBilan()),'📤 Bilan');if(rjDX()>=25)A('الشهر قرّب يسالي: كمل الـ checklists وجهّز الـ Rapport.','rp','Rapport','think')}
else if(v==='mh'){cvn?A('كاين '+cvn+' معدة خاصها انتباه فـ Cycle de vie (remplacement ولا réépreuve).','cv','شوف','worried'):A('المعدات كلها مزيانة 👍',null,null,'cheer');due.length&&A('خاص قياس الضغط فـ '+due.map(([r])=>r.n).join('، ')+'.','pr','قيس','think')}
else if(v==='mat')A('استعمل البحث والفلاتر. كليكي على المعدة باش تعدلها، وزر Historique كيوريك الـ écarts ديالها.',null,null,'happy');
else if(v==='cv')A('ملي تبدل extincteur، كليكي ↻ Remplacé وكتب تاريخ الصنع الجديد.',null,null,'think');
else if(v==='pr'){const lo=REF.map((_,i)=>nextPr(i).L).filter(L=>L&&L.v<2.5).length;lo?A('كاين '+lo+' zone كان الضغط فيها تحت 2,5 bar فآخر قياس!',null,null,'worried'):0;due.length?A('خاص قياس '+due.map(([r])=>r.n).join('، ')+'. ما تنساش تصور المانومتر 📷',()=>prForm(due[0][1],null,nextPr(due[0][1]).p),'+ قياس','think'):A('كلشي مقاس فوقتو 👏',null,null,'cheer')}
else if(v==='ph'){const s=S.ph||{i:0,m:cm},mi=prMissing(s.i,s.m).length;mi?A('كاينين '+mi+' قياسات منسيين فهاد الشهر.',null,null,'worried'):A('كلشي مسجل مزيان فهاد الشهر 👏',null,null,'cheer')}
else if(v==='ck'){ckd===CKN.length?A('كملتي كل الـ checklists ديال هاد الشهر! 🎉',null,null,'cheer'):A('دازت '+ckd+' من '+CKN.length+' checklists هاد الشهر.'+(rjDX()>=25?' الشهر قرّب يسالي!':''),null,null,rjDX()>=25?'worried':'think')}
else if(v==='hz')A('الـ Historique كيجمع الشهور السابقة. زر 📤 كيصيفط الملخص.',null,null,'happy');
else if(v==='ec'){ope.length?A('عندك '+ope.length+' écart مفتوح'+(p1?' (منهم '+p1+' P1)':'')+'.',null,null,p1?'worried':'think'):A('ما كاين حتى écart مفتوح 👏',null,null,'cheer');A('لقيتي écart جديد؟ سجلو فالحين وصوّرو.',()=>trForm('ec'),'+ Écart')}
else if(v==='am')A('عندك فكرة تحسين؟ سجلها هنا 💡',()=>trForm('am'),'+ Amélioration');
else if(v==='pl'){lt?A('فات الأجل ديال '+lt+' action. خاصهم الأولوية!',()=>{S.pl.f='late';render()},'شوف المتأخرة','worried'):A('ما كاين حتى action متأخرة 👍',null,null,'cheer')}
else if(v==='fl')A('لكل écart تقدر تصاوب Fiche SST بالـ PDF، وتصيفطها.',null,null,'think');
else if(v==='tw'){const tl=twLateN(),nc=twNoCopy(),op=twAll().filter(x=>x.st!=='done').length;tl?A(tl+' permis مفتوح من 3 أيام أو أكثر. دير prolongation ولا سد الخدمة.',null,null,'worried'):0;nc?A(nc+' permis بلا نسخة موقعة. صورها باش يكمل الملف.',null,null,'think'):0;op&&!tl&&!nc?A('عندك '+op+' خدمة جارية، كلشي مضبوط 👍',null,null,'happy'):0;!op?A('ما كاينة حتى خدمة جارية. ملي كتجي وحدة، سجلها بزر ＋.',()=>twForm(),'＋ Travaux','think'):0}
else if(v==='iso'){if(acFr()){A('Posez-moi vos questions sur l’ISO 45001, 14001, 9001 et l’APSAD R4 : je les explique simplement, avec des exemples tirés de votre travail.',()=>ossyChat(),'💬 Ossy','happy');A('Essayez le quiz : 10 questions pour voir ce que vous avez retenu.',()=>isoQuiz(),'🧠 Quiz','think')}else{A('سولني أي سؤال على ISO 45001 و14001 و9001 وAPSAD R4، وكنشرحها ليك بالدارجة وبأمثلة من خدمتك.',()=>ossyChat(),'💬 Ossy','happy');A('جرب الـ quiz: 10 أسئلة وتشوف شحال فهمتي.',()=>isoQuiz(),'🧠 Quiz','think')}}
else if(v==='sim'){const a=simStats();a.cm?A('درتي simulation هاد الشهر 👏',null,null,'cheer'):A('ما درتيش simulation هاد الشهر'+(a.pm?' (مبرمجة: '+a.pm+')':'')+'.',null,null,'think');A('من نقطة ضعيفة فالـ simulation كتقدر دير écart بزر واحد.',null,null,'think')}
else if(v==='fm'){const f=fmStats();A('هاد العام: '+f.n+' formation و'+f.pp+' شخص مكون. كتقدر تلقى شكون تكون بالاسم ولا matricule.',null,null,'think')}
else if(v==='ob'){const L=obData(),b=L.filter(o=>o.s==='bad');b.length?A(b.length+' هدف خاصو انتباه: '+b[0].l+'.',null,null,'worried'):A('أهدافك كاملين مزيانين 👏',null,null,'cheer')}
else if(v==='asp'){const s=aspStats();s.sa?A(s.sa+' جانب significatif بلا action. دير ليه plan d’action.',null,null,'think'):s.n?A('الجوانب المهمة كاملين عندهم action 👏',null,null,'cheer'):A('بدا بنشاط واحد من الخدمة ديالك، مثلا تغيير الزيت. الجانب هو السبب والتأثير هو النتيجة.',null,null,'think');A('Note = gravité × fréquence. من '+ASPT+' فما فوق كيولي aspect significatif.',null,null,'think')}
else if(v==='inc'){const s=incStats();s.op?A(s.op+' incident مفتوح. كمّل 5 pourquoi وحدد action corrective.',null,null,'think'):A('ما كاين حتى incident مفتوح 👏',null,null,'cheer');A('التصريح بالـ quasi-accidents هو أحسن وقاية. ماشي عيب، هو علامة ديال ثقافة سلامة قوية.',()=>incForm(),'＋ Déclarer','happy');s.sans!=null?A('عندك '+s.sans+' نهار بلا accident.',null,null,'cheer'):0}
else if(v==='rq'){const n=rqItems().filter(x=>!x.s).length;n?A('عندك '+n+' remarque خاصها تتفرز: écart، tâche ولا amélioration.',null,null,'think'):A('كل الـ remarques متفرزين 👏',null,null,'cheer')}
else if(v==='rp'){const pm=mAdd(cm,-1),inM=(s,k)=>(s||'').slice(0,7)===k,c1=db.ec.filter(x=>inM(x.date,cm)).length,d1=db.ec.filter(x=>x.st==='done'&&inM(x.dd,cm)).length,c0=db.ec.filter(x=>inM(x.date,pm)).length;A('هادا التقرير ديال الشهر. دير 📤 باش تصيفطو للمسؤول.',null,null,'happy');A('هاد الشهر: '+c1+' écart تفتحو و '+d1+' تسدو'+(c0?' (الشهر الفايت '+c0+' تفتحو).':'.'),null,null,d1>=c1?'cheer':'think')}
else if(v==='nt')A('كتب أفكارك هنا، و📌 كتخليها الأولى.',null,null,'think');
return L}

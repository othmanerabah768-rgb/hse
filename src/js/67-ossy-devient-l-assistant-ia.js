/* ===== v230 : Ossy devient l'assistant IA ===== */
/* Ossy et l'assistant IA ne font plus qu'un :
   - le bouton flottant montre la tête d'Ossy, son humeur suit l'état du site (inquiet si P1/retard,
     content si tout est propre), une pastille compte les priorités, et il salue de temps en temps ;
   - en arrivant sur un écart, une bulle courte donne le conseil d'Ossy pour cet écran (1 fois par jour et par écran) ;
   - l'écran IA devient « Ossy » : avatar animé qui réfléchit pendant la réponse, parle quand elle arrive,
     se réjouit quand une action est confirmée ; accueil avec salut + priorités du jour + idées selon l'écran d'origine ;
   - Ossy a une personnalité (prénom, tutoiement, encourageant, darija) dans les réponses de l'IA ;
   - ossyChat(q) envoie la question à l'IA quand elle est configurée et en ligne (sinon l'ancien Ossy hors-ligne). */
try{NAMES.ia='Ossy · IA';ICON.ia='🦅'}catch(_){}
const ozHasIa=()=>{try{const c=iaCfg();return !!(iaKey(c,'groq')||iaKey(c,'gem'))}catch(_){return false}};
const ozOn=()=>{try{return mcOn()}catch(_){return true}};
/* humeur d'Ossy selon les priorités du jour */
function ozMood(){let P=[];try{P=ossyPrio()}catch(_){}
const w=P.filter(p=>p.md==='worried').length;return {P,n:P.length,mood:w?'worried':P.length?'happy':'cheer',tx:w?'عندك '+w+' حاجة مستعجلة':P.length?P.length+' حاجة اليوم':'كلشي مزيان ✨'}}
/* ---- personnalité dans l'IA ---- */
iagSys=(function(old){return function(){return 'Tu t’appelles Ossy : l’aigle mascotte de l’application OSS, collègue HSE de '+(UNM||'l’utilisateur')+'. Personnalité : chaleureux, motivant, un brin d’humour marocain, jamais moralisateur ; tu tutoies ; tu félicites quand ça va bien et tu alertes clairement quand c’est grave (P1, retard, permis ouvert). Ne te présentes pas et ne salues pas à chaque message. '+old.apply(this,arguments)}})(iagSys);
/* ---- ouvrir Ossy (IA) avec une question ---- */
function ozAsk(q){const s=S.ia=S.ia||{msgs:[]};if(q)s.q0=q;iaGo()}
ossyChat=(function(old){return function(q0){if(ozHasIa()&&navigator.onLine!==false){try{const d=$('#dlg');if(d&&d.open)d.close()}catch(_){}ozAsk(q0||'');return}return old.apply(this,arguments)}})(ossyChat);
/* ---- bouton flottant = Ossy ---- */
let _ozHop=0;
iaFab=(function(old){return function(){old();const b=$('#iafab');if(!b)return;
const on=ozOn();b.classList.toggle('oz',on);document.body.classList.toggle('ozon',on);
if(!on){if(b._oz){b._oz=0;b.innerHTML='<span aria-hidden="true">✨</span><b>IA</b>'}b.onclick=iaGo;return}
const M=ozMood(),k=M.mood+'|'+M.n;b.setAttribute('aria-label','Ossy, assistant IA : '+M.tx);b.title='Ossy · '+M.tx;
b.onclick=()=>{ozTipHide();iaGo()};
if(b._oz!==k){const was=b._oz;b._oz=k;b.innerHTML='<span class="ozf">'+ossySvg(M.mood,'fab',false)+'</span><b>Ossy</b><span class="ozs" aria-hidden="true">✨</span>'+(M.n?'<i>'+Math.min(M.n,9)+(M.n>9?'+':'')+'</i>':'');
 if(was){b.classList.remove('ozb');void b.offsetWidth;b.classList.add('ozb')}}
if(!b.hidden)ozTip(b)}})(iaFab);
/* petit salut toutes les ~25 s : saut + coucou */
setInterval(()=>{try{const b=$('#iafab');if(!b||b.hidden||!b.classList.contains('oz')||document.hidden||document.documentElement.classList.contains('noanim'))return;
_ozHop++;b.classList.add('ozh');const f=b.querySelector('.ozf');if(f&&_ozHop%2)f.classList.add('pt');setTimeout(()=>{b.classList.remove('ozh');f&&f.classList.remove('pt')},1600)}catch(_){}},25000);
/* ---- bulle de conseil selon l'écran (1 fois / jour / écran) ---- */
function ozTipFor(v){let P=[];try{P=ossyPrio()}catch(_){}
const p=P.find(x=>x.act===v);if(p)return [p.md,p.tx];
try{const d=ossyDetailTip(v);if(d)return d}catch(_){}
return null}
function ozTipHide(){const t=$('#oztip');if(t)t.classList.remove('on')}
function ozTip(b){try{if(!onU('react')||view==='dh'||view==='ia')return;const k='oss-oztip',t=today();let m={};try{m=JSON.parse(LS.g(k)||'{}')}catch(_){}
if(m.d!==t)m={d:t,v:[]};if(m.v.includes(view))return;const tp=ozTipFor(view);if(!tp)return;m.v.push(view);LS.s(k,JSON.stringify(m));
let e=$('#oztip');if(!e){e=el('div');e.id='oztip';e.setAttribute('role','status');document.body.appendChild(e)}
e.innerHTML='';const tx=el('span',null,tp[1]);tx.dir='auto';const a=el('button','btn sm pri','💬 سول Ossy');
a.onclick=ev=>{ev.stopPropagation();ozTipHide();ozAsk(tp[1]+' — شنو نصيحتك؟')};const x=el('button','ozx','✕');x.setAttribute('aria-label','Fermer');x.onclick=ev=>{ev.stopPropagation();ozTipHide()};
e.append(x,tx,a);e.onclick=ozTipHide;clearTimeout(e._t);setTimeout(()=>e.classList.add('on'),600);e._t=setTimeout(ozTipHide,9000);
const f=b.querySelector('.ozf');if(f){f.classList.add('talk');setTimeout(()=>f.classList.remove('talk'),2200)}}catch(_){}}
/* ---- écran IA = Ossy ---- */
const OZ_CTX={ec:[['⚠️ Mes écarts ouverts','شنو هوما الـ écarts المفتوحين اللي خاصني نبدا بيهم؟ رتبهم حسب الخطورة.']],
pl:[['⏰ Plan d’action','شنو هي الـ actions اللي فات الأجل ديالهم وشكون المسؤول؟']],
tw:[['🔥 Permis ouverts','شنو هوما الـ permis de travail المفتوحين وشنو الخطر فيهم؟']],
inc:[['🚑 Incidents','حلل ليا الـ incidents ديال 3 شهور اللخرة: فين وعلاش؟']],
mat:[['🧯 Matériel','شنو المعدات اللي خاصها remplacement ولا réépreuve قريب؟']],
fm:[['🎓 Formations','شكون خاصو recyclage ديال formation قريب؟']],
ck:[['✅ Checklists','شنو الـ checklists اللي باقي ما تداروش هاد الشهر؟']],
sim:[['🚨 Simulation','اقترح ليا سيناريو ديال simulation d’évacuation حسب الـ écarts ديالي.']]};
function ozHead(m){const hd=m.querySelector('.iahd');if(!hd)return null;const b=hd.querySelector(':scope>b');if(!b)return hd;
const w=el('div','ozhd'),av=el('span','ozav bird'),tt=el('div');av.innerHTML=ossySvg('happy','iah',false);
tt.append(el('b',null,'Ossy'),el('small','ozst','✨ مساعد IA'));w.append(av,tt);b.replaceWith(w);return hd}
function ozSet(m,mood,cls,st){const av=m.querySelector('.ozav');if(!av)return;if(av._m!==mood){av._m=mood;av.innerHTML=ossySvg(mood,'iah'+Date.now()%1e4,false)}
av.classList.remove('talk','pt');if(cls)av.classList.add(cls);const s=m.querySelector('.ozst');if(s&&st)s.textContent=st}
function ozWelcome(m){const w=m.querySelector('.iawel');if(!w)return;const s=S.ia||{};
const h=new Date().getHours(),g=h<12?'صباح الخير':h<18?'نهارك مبروك':'مساء الخير',M=ozMood();
const c=el('div','ozwel'),av=el('span','ozbig bird pt');av.innerHTML=ossySvg(M.mood==='worried'?'happy':M.mood,'iaw',false);
const tx=el('div');tx.append(el('b',null,g+(UNM?' '+UNM:'')+' 👋'),el('div',null,'أنا Ossy 🦅 كنقرا البيانات ديالك وكنقدر نزيد ليك écarts، tâches، ونسد actions (ديما من بعد ما تأكد). '+(M.n?'اليوم عندي ليك '+M.n+' حاجة:':'اليوم كلشي مزيان 👏 سولني على أي حاجة.')));
tx.lastChild.dir='auto';c.append(av,tx);w.replaceWith(c);setTimeout(()=>av.classList.remove('pt'),2400);
const sg=m.querySelector('.iasg');if(!sg)return;const ta=m.querySelector('.iatx');
const chip=(l,q,cl)=>{const b=el('button','chip'+(cl?' '+cl:''),l);b.type='button';b.onclick=()=>{if(ta){ta.value=q;ta.focus();ta.dispatchEvent(new Event('input'))}};return b};
const pre=[];M.P.slice(0,2).forEach(p=>pre.push(chip((p.md==='worried'?'🔴 ':'🟡 ')+p.tx,p.tx+' — شنو خاصني ندير بالضبط؟','ozp')));
(OZ_CTX[iaFrom]||[]).forEach(([l,q])=>pre.push(chip(l,q,'ozc')));pre.reverse().forEach(b=>sg.prepend(b))}
viewIa=(function(old){return function(m){old(m);try{const s0=S.ia||{};if(s0.q0&&m.querySelector('.iatx')){const q=s0.q0;s0.q0=null;const ta=m.querySelector('.iatx'),sd=m.querySelector('.iasd');ta.value=q;setTimeout(()=>sd.click(),60)}
if(!m.querySelector('.iaw')||!ozOn())return;m.querySelector('.iaw').classList.add('ozon');
ozHead(m);ozWelcome(m);const s=S.ia||{},list=m.querySelector('.iach');
if(s.wait)ozSet(m,'think',null,'🤔 كيفكر…');
if(list&&!list._oz){list._oz=1;let nA=list.querySelectorAll('.iamsg.a:not(.iagw)').length,nOk=list.querySelectorAll('.iagc.ok').length;
 new MutationObserver(()=>{const w=!!list.querySelector('.iagw'),a=list.querySelectorAll('.iamsg.a:not(.iagw)').length,ok=list.querySelectorAll('.iagc.ok').length;
  if(w){const st=list.querySelector('.iagw');ozSet(m,'think',null,'🤔 '+((st&&st.textContent||'').replace(/^⏳\s*…?/,'').trim()||'كيفكر…'));
   if(st&&!st.querySelector('.ozdots')){if(/^⏳\s*…?$/.test(st.textContent.trim()))st.textContent='';const d=el('span','ozdots');d.innerHTML='<i></i><i></i><i></i>';st.appendChild(d)}}
  else if(ok>nOk){ozSet(m,'cheer',null,'🎉 تدار!');setTimeout(()=>ozSet(m,'happy',null,'✨ مساعد IA'),2600)}
  else if(a>nA){ozSet(m,'happy','talk','💬 كيجاوب');setTimeout(()=>ozSet(m,'happy',null,'✨ مساعد IA'),1800)}
  nA=a;nOk=ok}).observe(list,{childList:true,subtree:true})}}catch(_){}}})(viewIa);

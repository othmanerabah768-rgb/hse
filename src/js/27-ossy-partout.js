/* ===== v73 : Ossy partout ===== */
function otipEl(mood,tx,click){const o=el('div','otip'),i=el('span');i.innerHTML=ossySvg(mood,'ot'+Math.floor(Math.random()*1e6),false);o.append(i,el('span',null,tx));if(click){o.style.margin='8px 16px 0';o.onclick=()=>ossyChat()}else o.style.cursor='default';return o}
function ossyDetailTip(v){
if(v==='cz')return ['think','ملاحظاتك (remarques) كتتسجل، وتقدر تفرزها من بعد فـ Remarques.'];
if(v==='fi')return ['think','كمل الـ Fiche SST وصيفطها بالـ PDF للمسؤول.'];
if(v==='twd'){const x=twFind(S.twId);if(!x)return null;if(x.st==='done')return ['cheer','الخدمة مسدودة 👏 الملف كامل ومحفوظ.'];
const lt=x.pm.filter(p=>twLate(p,x)).length,nc=x.pm.filter(p=>p.st!=='done'&&!p.ph).length,nf=x.pm.filter(p=>p.st!=='done'&&twFicheKey&&twItems(p).some(k=>twFicheKey(k))&&!(p.fn||[]).length).length;
if(!x.pm.length)return ['think','ما كاين حتى permis فهاد الخدمة. زيد وحد حسب نوع الخدمة.'];
if(lt)return ['worried',lt+' permis فات ليه 3 أيام. دير prolongation إيلا مازال الخدمة، ولا سدو.'];
if(nf)return ['think','كاين permis محتاج fiche ديال harnais قبل ما تبدا الخدمة.'];
if(nc)return ['think',nc+' permis بلا نسخة موقعة. صورها باش يكمل الملف.'];
return ['happy','كلشي مضبوط. ملي تسالي الخدمة، دير «Terminer».']}
return null}
const WINS=['خدمة نقية! 🎉','برافو، واحد أقل 💪','هكا هو الخدمة 👏','واصل على هاد المستوى! 🚀','نقص لينا الشغل، شكرا 🙌'];
function ossyWin(msg){
const left=[...db.ec,...db.am].filter(x=>x.st!=='done').length;
if(!msg)msg=left?'✔ تسد! بقاو '+left+' مفتوحين. '+WINS[Math.floor(Math.random()*WINS.length)]:'🎉 ما بقا حتى écart ولا action مفتوحة!';
ossyPop(left?'cheer':'cheer',msg);if(!left){try{confetti()}catch(_){}}}
function ossyFloat(){
let f=$('#ofl');if(!f){f=el('button');f.id='ofl';f.setAttribute('aria-label','Ossy');f.onclick=()=>ossyChat();document.body.appendChild(f)}
const on=mcOn()&&view!=='dh'&&view!=='dsh'&&view!=='iso';f.hidden=!on;f.classList.toggle('solo',!!($('#add')&&$('#add').hidden));if(!on)return;const n=ossyPrio().length;f.innerHTML='<span class="of">'+ossySvg(n?'think':'cheer','fl'+Date.now()%1e5,false)+'</span>'+(n?'<i>'+Math.min(n,9)+(n>9?'+':'')+'</i>':'')}

/* ===== v209 : jeu vivant (Ossy compagnon, effets, missions du travail réel) ===== */
const GMOZ={go:[['ركز، نتا قدها 💪','Concentrez-vous, vous gérez 💪'],['يلاه، سؤال جديد!','Allez, nouvelle question !'],['قرا مزيان قبل ما تجاوب 👀','Lisez bien avant de répondre 👀']],
ok:[['برافو! 🎉','Bravo ! 🎉'],['هادي هي! ✅','C’est ça ! ✅'],['خدام مزيان 👌','Bien joué 👌'],['ممتاز!','Excellent !']],
ko:[['ماشي مشكل، قرا الشرح 📖','Pas grave, lisez l’explication 📖'],['غادي تحفظها المرة الجاية','Vous la retiendrez la prochaine fois'],['آآه، قريب! 😅','Aïe, presque ! 😅']],
cb:[['🔥 كمل هكا!','🔥 Continuez comme ça !'],['⚡ ما كيوقفك حد!','⚡ Inarrêtable !']]};
const gmPk=a=>{const x=a[Math.floor(Math.random()*a.length)];return LX(x[0],x[1])};
const gmOzSrc=k=>OSI.ok?({ok:'cheer.webp',ko:'worry.webp',go:'base.webp',th:'think.webp'}[k]||'base.webp'):OS_FULL;
function gmOz(qi,n,streak){const r=el('div','gmoz'),im=el('img');im.alt='';im.src=gmOzSrc(qi===0?'go':'th');const bb=el('div','gmozb',qi===0?gmPk(GMOZ.go):qi===n-1?LX('آخر سؤال! 🏁','Dernière question ! 🏁'):streak>=2?gmPk(GMOZ.cb):gmPk(GMOZ.go));r.append(im,bb);r.classList.add('in');return r}
function gmFx(body,card,good,streak,btn){
const oz=body.querySelector('.gmoz');if(oz){const im=oz.querySelector('img'),bb=oz.querySelector('.gmozb');im.src=gmOzSrc(good?'ok':'ko');bb.textContent=good?(streak>=3?gmPk(GMOZ.cb):gmPk(GMOZ.ok)):gmPk(GMOZ.ko);oz.classList.remove('hop','sad','in');void oz.offsetWidth;oz.classList.add(good?'hop':'sad')}
if(good){if(btn){const r=btn.getBoundingClientRect(),c=card.getBoundingClientRect();const n=streak>=3?10:6;for(let i=0;i<n;i++){const s=el('i','gmspk',i%3?'✦':'⭐');s.style.left=(r.left-c.left+r.width*(.2+.6*Math.random()))+'px';s.style.top=(r.top-c.top+r.height/2)+'px';s.style.setProperty('--dx',(Math.random()*120-60)+'px');s.style.setProperty('--dy',(-40-Math.random()*70)+'px');s.style.animationDelay=(i*25)+'ms';card.appendChild(s);setTimeout(()=>s.remove(),1100)}}
if(streak>=2){const cb=el('div','gmcmb','🔥 ×'+streak);card.appendChild(cb);setTimeout(()=>cb.remove(),1300);if(streak>=3)setTimeout(()=>gmSnd('combo'),180)}}
else{card.classList.remove('gmshk');void card.offsetWidth;card.classList.add('gmshk')}}
function g_mv(w,si){const g=db.gm||(db.gm={});g._mv={w,si,t:Date.now()}}
/* missions du travail réel : ce que vous faites dans l'app rapporte des cœurs */
const GMJOB=[
['ec1','✅',['سد écart واحد','Clôturer 1 écart'],()=>(db.ec||[]).some(x=>x.st==='done'&&x.dd===today())],
['tk1','📋',['كمل مهمة (tâche)','Terminer 1 tâche'],()=>(db.tk||[]).some(x=>x.f===today())],
['ec0','⚠️',['سجل écart ولا ملاحظة جديدة','Noter 1 écart ou remarque'],()=>(db.ec||[]).some(x=>x.date===today())||(db.rq||[]).some(x=>String(x.date||x.d||'').slice(0,10)===today())]];
function gmJbS(){const g=db.gm||(db.gm={}),d=today();if(!g._jb||g._jb.d!==d)g._jb={d,c:{},n:(g._jb&&g._jb.n)||0};return g._jb}
function gmWorkCard(){const S=gmJbS(),bx=el('div','gmwm');const hd=el('div','gmwmh');hd.append(el('b',null,LX('🦺 مهام الخدمة ديال اليوم','🦺 Missions terrain du jour')),el('small',null,LX('الخدمة الحقيقية = ❤️ فاللعبة · المجموع: ','Le vrai travail = ❤️ dans le jeu · Total : ')+gmI(S.n)));bx.appendChild(hd);
GMJOB.forEach(([id,e,t,ok])=>{let done=false;try{done=!!ok()}catch(_){}const got=!!S.c[id],r=el('div','gmwmr'+(got?' got':done?' rdy':''));r.append(el('span','gmwme',e),el('span','gmwmt',LX(t[0],t[1])));
if(got)r.appendChild(el('span','gmwmk','✔ ❤️'));else if(done){const b=el('button','btn sm pri',LX('خود ❤️','Prendre ❤️'));b.type='button';b.onclick=ev=>{ev.stopPropagation();S.c[id]=1;S.n++;const h=gmHr();if(h.n<GMH)h.n++;save();gmSnd('coin');gmVib(20);try{confetti()}catch(_){}try{ossyPop('cheer','🦺 '+LX('خدمة نقية! +1 ❤️','Beau travail ! +1 ❤️'))}catch(_){}gmHub()};r.appendChild(b)}
else r.appendChild(el('span','gmwmk','○'));bx.appendChild(r)});return bx}

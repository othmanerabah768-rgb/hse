/* ===== v229 : bouton IA toujours visible ===== */
/* Un bouton « ✨ IA » flotte en bas à gauche sur tous les écrans (à droite il y a déjà + et Ossy) :
   un appui ouvre directement la discussion avec l'assistant. Dans l'assistant, « ← Retour » ramène
   à l'écran d'où l'on vient. Caché sur l'écran IA lui-même et pendant le verrouillage. */
let iaFrom=null;
function iaGo(){if(view!=='ia')iaFrom=view;const s=S.ia=S.ia||{msgs:[]};s.cfg=0;goto_('ia');scrollTo(0,0)}
function iaFab(){let b=$('#iafab');
if(!b){b=el('button');b.id='iafab';b.type='button';b.setAttribute('aria-label','Assistant IA');b.title='Assistant IA';
b.innerHTML='<span aria-hidden="true">✨</span><b>IA</b>';b.onclick=iaGo;document.body.appendChild(b)}
b.hidden=view==='ia'}
render=(function(old){return function(){const r=old.apply(this,arguments);try{iaFab()}catch(_){}return r}})(render);
viewIa=(function(old){return function(m){old(m);try{if(!iaFrom||iaFrom==='ia')return;const hd=m.querySelector('.iahd');
const bk=el('button','btn sm iabk','← Retour');bk.onclick=()=>{const v=iaFrom;iaFrom=null;goto_(v)};
if(hd)hd.prepend(bk);else{const tb=el('div','tabs');tb.appendChild(bk);m.prepend(tb)}}catch(_){}}})(viewIa);

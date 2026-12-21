/* ===== v242 : Fin des travaux = heure de clôture ===== */
/* Permis sans « Heure fin » : à la clôture (✔ Clôturer le permis ou Terminer le travail), l'heure de fin
   prend l'heure de clôture (p.fin). p.h2a garde la valeur mise automatiquement :
   - permis rouvert → l'heure automatique est retirée ;
   - heure fin modifiée à la main → elle est gardée telle quelle.
   Les permis déjà clôturés sans heure de fin sont complétés au démarrage. */
function twFinHM(iso){const d=new Date(iso);if(isNaN(d))return '';return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function twFinFill(){let n=0;(db&&db.tw||[]).forEach(x=>(x.pm||[]).forEach(p=>{
 if(p.h2a&&p.h2!==p.h2a){delete p.h2a;n++}
 if(p.st==='done'){if(!p.h2&&p.fin){const h=twFinHM(p.fin);if(h){p.h2=h;p.h2a=h;n++}}}
 else if(p.h2a){p.h2='';delete p.h2a;n++}}));return n}
{const _s=save;save=function(){try{twFinFill()}catch(e){console.warn('twFinFill',e)}return _s.apply(this,arguments)}}
setTimeout(()=>{try{if(twFinFill()){save();render()}}catch(e){console.warn('twFinFill',e)}},1200);

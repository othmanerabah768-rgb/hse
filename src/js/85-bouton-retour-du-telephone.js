/* ===== v261 : Bouton retour du téléphone ===== */
/* Avant : aucun historique, donc « retour » quittait OSS et il fallait redonner le PIN. Maintenant : ferme la fenêtre du dessus, puis rubrique d’avant, puis Accueil ; à l’Accueil, deux appuis pour quitter.
   Chrome saute les étapes d’historique ajoutées sans toucher l’écran : on n’en ajoute jamais pendant un « retour », on garde RB_N étapes d’avance, remplies à chaque toucher. */
const RB_N=15,RB={v:view,st:[],bas:0,z:0};
const rbEt=()=>history.state&&history.state.rb||0;
function rbFill(){const u=navigator.userActivation;if(u&&!u.isActive||RB.bas||document.getElementById('lk'))return;for(let i=rbEt()+1;i<=RB_N;i++)history.pushState({rb:i},'')}
['pointerup','click','keydown'].forEach(e=>addEventListener(e,rbFill,{passive:true,capture:true}));
/* chemin suivi : [rubrique, position dans la page] ; les onglets du bas repartent de l’Accueil */
render=(function(old){return function(){const y=scrollY,r=old.apply(this,arguments);if(view!==RB.v){const i=RB.st.findIndex(a=>a[0]===view);
if(view==='dh')RB.st=[];else if(['mh','sst','dsh'].includes(view))RB.st=[['dh',0]];else if(i>=0)RB.st.length=i;else RB.st.push([RB.v,y]);RB.v=view}return r}})(render);
/* ordre d’ouverture des fenêtres, pour fermer celle du dessus */
HTMLDialogElement.prototype.showModal=(function(old){return function(){const r=old.apply(this,arguments);this._rb=++RB.z;return r}})(HTMLDialogElement.prototype.showModal);
function rbBack(){
if(document.getElementById('lk'))return false;
const d=[...document.querySelectorAll('dialog[open]')].sort((a,b)=>(b._rb||0)-(a._rb||0))[0];
if(d){const b=d.id==='lk2'?d.querySelector('.lkl'):d.querySelector('.st-back');if(b)b.click();else if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}
if(view==='dh')return false;
const [v,y]=RB.st.pop()||['dh',0];RB.v=view=v;render();scrollTo(0,y);return true}
addEventListener('popstate',()=>{if(RB.bas){RB.bas=0;return}if(rbBack())return;
if(!document.getElementById('lk'))toast('Appuyez encore sur retour pour quitter');
const n=rbEt();if(n){RB.bas=1;history.go(-n)}});

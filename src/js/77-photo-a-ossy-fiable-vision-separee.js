/* ===== v234 : photo à Ossy fiable : vision séparée puis agent Groq ===== */
/* Avant : photo + ordre → tout partait à Gemini (outils + gros prompt), qui répondait 503 ou trop lentement.
   Maintenant, quand Groq est disponible : 1) Gemini décrit seulement la photo (petite requête, 40 s max au total,
   autres modèles si surchargé) ; 2) l'agent Groq (rapide, fiable pour les outils) lit l'ordre + la description et
   propose les cartes ; la photo est quand même jointe à l'écart / amélioration / formation créé.
   Si la vision ne répond pas, l'agent continue avec le texte seul (et le dit). */
var IA_TO=0;
const IAV_SYS='Tu décris une photo prise sur un site industriel au Maroc pour un animateur HSE. En français, 3 à 5 phrases factuelles : ce qu’on voit (matériel, installation, état), les dangers ou non-conformités visibles, les améliorations visibles, et tout texte lisible (étiquettes, références). N’invente rien.';
async function iavDescribe(c,img,q){const key=iaKey(c,'gem');if(!key)return null;let m=c.gemm;
 try{if(!m){m=iaPick('gem',await iaModels('gem',key));c.gemm=m;iaSv(c)}}catch(_){m='gemini-flash-latest'}
 IA_TO=20000;try{const t=await Promise.race([iaCall('gem',key,m,IAV_SYS,'Contexte donné par l’utilisateur : '+String(q||'').slice(0,400),img,false),new Promise(r=>setTimeout(()=>r(null),40000))]);return t&&String(t).trim()||null}
 catch(_){return null}finally{IA_TO=0}}
iagGroq=(function(old){return async function(c,hist,ctx,step){
 if(ctx&&ctx.img&&!ctx.vis&&hist.length){ctx.vis=1;step('📷 Ossy كيشوف التصويرة…');const last=hist[hist.length-1];
  const d=await iavDescribe(c,ctx.img,last.content);
  last.content=String(last.content||'')+(d?'\n\n[Photo jointe par l’utilisateur — description : '+iagAnon(d,c)+']':'\n\n[Photo jointe par l’utilisateur (le service photo ne répond pas : elle n’a pas été analysée). Elle sera quand même attachée à l’élément créé.]');
  ctx.visOk=!!d;step('⏳ …')}
 return old.apply(this,arguments)}})(iagGroq);
/* ouvrir l'élément créé depuis la carte (« 👁 Voir ») : la liste montre aussi les plus récents en premier */
function iagOpen(id){id=String(id).toUpperCase();const k=id.slice(0,3);
 if(k==='ECA'||k==='AME'){const kk=k==='ECA'?'ec':'am',x=db[kk].find(e=>e.id===id);if(!x)return info(id+' introuvable.');S[kk].tab=x.st==='done'?'done':'open';S[kk].q='';S[kk].f='';iaFrom='ia';goto_(kk);setTimeout(()=>trForm(kk,x),150);return}
 if(k==='INC'){const x=incAll().find(e=>e.id===id);if(x){goto_('inc');setTimeout(()=>incForm(x),150)}return}
 if(k==='FOR'){const x=fmAll().find(e=>e.id===id);if(x){goto_('fm');setTimeout(()=>fmForm(x),150)}}}

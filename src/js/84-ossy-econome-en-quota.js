/* ===== v241 : Ossy économe en quota ===== */
/* « ⚠️ Quota gratuit atteint » après une photo + une réponse : chaque tour renvoie le prompt, les 18 outils
   et l'historique à Groq (≈ 8 000 tokens par appel, 2 à 4 appels par question) → le quota du modèle s'épuise.
   - modèles épuisés pour la journée mémorisés et sautés, attente courte si la limite est à la minute (src/js/75) ;
   - si Groq est épuisé partout, la même question part chez Gemini (et inversement) ;
   - historique envoyé plus court (10 derniers messages, 900 caractères), résultats d'outils plafonnés ;
   - « اليوم » / pas de date = aujourd'hui : Ossy ne demande plus la date. */
const IA_Q=e=>e&&(e.status===429||e.status===413);
function iagTrim(hist){const H=(hist||[]).slice(-10);return H.map((h,i)=>i===H.length-1?h:Object.assign({},h,{content:String(h.content||'').slice(0,900)}))}
iagGroq=(function(old){return async function(c,hist,ctx,step){hist=iagTrim(hist);try{return await old(c,hist,ctx,step)}catch(e){
 if(IA_Q(e)&&iaKey(c,'gem')&&!(ctx&&ctx._fb)){if(ctx)ctx._fb=1;try{step('🔁 Groq عيا اليوم، كنكمل مع Gemini…')}catch(_){}try{return await iagGem(c,hist,ctx,step)}catch(e2){throw IA_Q(e2)?Object.assign({},e2,{both:1}):e2}}throw e}}})(iagGroq);
iagGem=(function(old){return async function(c,hist,ctx,step){hist=iagTrim(hist);try{return await old(c,hist,ctx,step)}catch(e){
 if(IA_Q(e)&&iaKey(c,'groq')&&!(ctx&&ctx._fb)){if(ctx)ctx._fb=1;try{step('🔁 Gemini عيا، كنكمل مع Groq…')}catch(_){}try{return await iagGroq(c,hist,ctx,step)}catch(e2){throw IA_Q(e2)?Object.assign({},e2,{both:1}):e2}}throw e}}})(iagGem);
/* un résultat d'outil plus court = moins de tokens renvoyés à chaque tour */
(function(){const t=IAG_TOOLS.find(x=>x[0]==='chercher');if(t&&t[2].limite)t[2].limite.description='Nombre max (défaut 10, max 40)'})();
iagFind=(function(old){return function(a){a=Object.assign({},a||{});if(!a.limite&&!a._all)a.limite=10;return old(a)}})(iagFind);
iaErr=(function(old){return function(e){if(e&&e.status===429){const ex=iaEx(),ks=Object.keys(ex);let h='';if(ks.length){const t=Math.min(...ks.map(k=>ex[k]));h=' (≈ '+new Date(t).toTimeString().slice(0,5)+')'}
 return e.both?'⚠️ Quota gratuit atteint sur Groq ET Gemini pour le moment. Réessayez plus tard'+h+'.':'⚠️ Quota gratuit atteint pour ce service. Ajoutez une clé Gemini (⚙️) pour qu’Ossy bascule tout seul, ou réessayez plus tard'+h+'.'}return old(e)}})(iaErr);
iagSys=(function(old){return function(){return old.apply(this,arguments)+' DATES : si l’utilisateur ne dit pas de date, ou dit « اليوم / aujourd’hui / dabba », c’est aujourd’hui ('+today()+') : ne demande JAMAIS la date dans ce cas. « غدا » = demain, « البارح » = hier.'}})(iagSys);
/* ---- photo : Groq prend le relais et la lecture reste dans la conversation ---- */
/* Othman : « بغيت دبا groq يكمل ليا لخدمة ». Si Gemini ne peut pas lire la photo (quota, surcharge), Groq la lit
   avec son modèle vision (Llama 4 Scout). Ce qui a été lu est gardé : les messages suivants (« magasin C, اليوم »)
   le renvoient à l'agent, qui peut donc terminer le permis sans relire la photo. Un document (bon de travaux,
   permis…) est recopié champ par champ. */
const IAV_DOC=' Si c’est un DOCUMENT (bon de travaux, permis, fiche, étiquette), recopie TOUS les champs lisibles sous forme « champ : valeur » (n°, date, demandeur, service, entreprise, nature des travaux, lieu/zone, noms, heures, signatures présentes ou non).';
const IAV_GROQ='meta-llama/llama-4-scout-17b-16e-instruct';
async function iavGroq(c,img,q){const key=iaKey(c,'groq');if(!key||!img)return null;
 const b={model:IAV_GROQ,temperature:.2,max_tokens:900,messages:[{role:'system',content:IAV_SYS+IAV_DOC},{role:'user',content:[{type:'text',text:'Contexte donné par l’utilisateur : '+String(q||'').slice(0,400)},{type:'image_url',image_url:{url:img}}]}]};
 try{const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(b)},key);if(!r.ok)return null;
  const j=await r.json();return String((((j.choices||[])[0]||{}).message||{}).content||'').trim()||null}catch(_){return null}}
iavDescribe=(function(old){return async function(c,img,q){let d=null;
 try{d=await old(c,img,q)}catch(_){d=null}
 if(!d){d=await iavGroq(c,img,q);if(d)try{console.log('[ia] photo lue par Groq (vision)')}catch(_){}}
 if(d){iavKeep(q,d)}return d}})(iavDescribe);
/* IAV_SYS est const : on ajoute la consigne document par le contexte envoyé à Gemini */
iavDescribe=(function(old){return function(c,img,q){return old(c,img,IAV_DOC.trim()+' '+String(q||''))}})(iavDescribe);
const IAV_K='oss-ia-vis';
function iavKeep(q,d){try{const k=String(q||'').replace(IAV_DOC.trim()+' ','').slice(0,160);const L=JSON.parse(localStorage.getItem(IAV_K)||'[]').filter(x=>x.k!==k);L.push({k,d:String(d).slice(0,1500)});localStorage.setItem(IAV_K,JSON.stringify(L.slice(-6)))}catch(_){}}
const iagTrim0=iagTrim;
iagTrim=function(hist){const H=iagTrim0(hist);let L=[];try{L=JSON.parse(localStorage.getItem(IAV_K)||'[]')}catch(_){}
 if(!L.length)return H;return H.map((h,i)=>{if(h.role!=='user'||/\[Photo jointe/.test(h.content||''))return h;const f=L.find(x=>x.k&&String(h.content||'').startsWith(x.k.slice(0,60)));
  return f?Object.assign({},h,{content:String(h.content).slice(0,900)+'\n\n[Photo jointe à ce message — lu : '+f.d+']'}):h})};

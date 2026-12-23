/* ===== v232 : IA plus solide quand un service est surchargé ===== */
/* Gemini / Groq gratuits répondent parfois 503 (« modèle surchargé ») ou 429 (quota de ce modèle).
   Avant : « Erreur du service (503) ». Maintenant : on réessaie une fois après 1,5 s, puis on passe
   à un autre modèle du même service (le quota gratuit est compté par modèle). Message clair si tout échoue. */
const IA_BUSY=[500,502,503,504],IA_ALT={gem:['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite'],groq:['openai/gpt-oss-120b','openai/gpt-oss-20b','qwen/qwen3.8-27b']};
/* v256 : modèles vérifiés le 22/12/2026 (Llama, Kimi et Gemini 2.x sont arrêtés). Qwen répond sans sa réflexion. */
const iaBody=(b,m)=>Object.assign({},b,{model:m},/^qwen/.test(m)?{reasoning_effort:'none'}:{});
/* v256 : modèle retiré par le service → on passe au suivant au lieu d’une erreur */
async function iaGone(r){if(r.status===404)return true;if(r.status!==400)return false;try{return /decommission|no longer (supported|available)|model_not_found|does not exist/i.test(await r.clone().text())}catch(_){return false}}
function iaAlts(p,path,init){let b;try{b=JSON.parse(init.body)}catch(_){return []}
if(p==='gem'){const m=(path.match(/^\/models\/([^:]+):generateContent$/)||[])[1];if(!m)return [];return IA_ALT.gem.filter(x=>x!==m).map(x=>['/models/'+x+':generateContent',init,x])}
if(p==='groq'&&b&&b.model&&!/image_url/.test(init.body))return IA_ALT.groq.filter(x=>x!==b.model).map(x=>[path,Object.assign({},init,{body:JSON.stringify(iaBody(b,x))}),x]);return []}
/* v241 : un modèle Groq qui a épuisé son quota du JOUR est mémorisé (oss-ia-ex) et sauté directement ;
   une limite à la minute (« try again in 7s ») est attendue puis on réessaie ; jusqu'à 5 autres modèles. */
const IA_EXK='oss-ia-ex',iaEx=()=>{try{const o=JSON.parse(localStorage.getItem(IA_EXK)||'{}'),n=Date.now();Object.keys(o).forEach(k=>{if(o[k]<n)delete o[k]});return o}catch(_){return {}}};
const iaExSet=(m,ms)=>{try{const o=iaEx();o[m]=Date.now()+ms;localStorage.setItem(IA_EXK,JSON.stringify(o))}catch(_){}};
function iaWaitS(t){const m=String(t||'').match(/try again in\s*(?:(\d+)h)?\s*(?:(\d+)m(?!s))?\s*(?:([\d.]+)s)?/i);if(!m)return null;return (+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)}
async function iaRL(r){let t='';try{const j=await r.clone().json();t=JSON.stringify(j.error||j)}catch(_){try{t=await r.clone().text()}catch(_){}}
 const w=iaWaitS(t),day=/per day|TPD|RPD|daily/i.test(t);return {t,w,day}}
const iaMdl=init=>{try{return JSON.parse(init.body).model}catch(_){return null}};
const iaSwap=(init,m)=>{return Object.assign({},init,{body:JSON.stringify(iaBody(JSON.parse(init.body),m))})};
iaUp=(function(old0){const old=async(...a)=>{try{return await old0(...a)}catch(e){if(e&&e.name==='AbortError')return {ok:false,status:504,_ab:e};throw e}};return async function(p,path,init,key){
 const EX=iaEx(),hasB=init&&init.body;
 if(p==='groq'&&hasB){const m0=iaMdl(init);if(m0&&EX[m0]){const f=IA_ALT.groq.find(x=>x!==m0&&!EX[x]);if(f)init=iaSwap(init,f)}}
 let r=await old(p,path,init,key);if(r._ab&&!hasB)throw r._ab;if(r.ok||!hasB)return r;const gone=await iaGone(r);if(!gone&&!(IA_BUSY.includes(r.status)||r.status===429||r.status===413))return r;
 if(r.status===429||r.status===413){const L=await iaRL(r),m=p==='groq'?iaMdl(init):((path.match(/^\/models\/([^:]+):/)||[])[1]);
  if(!L.day&&L.w!=null&&L.w<=20&&r.status===429){await new Promise(z=>setTimeout(z,Math.ceil(L.w*1000)+300));const r1=await old(p,path,init,key);if(r1.ok)return r1;if(r1.status===429)r=r1}
  if(m&&(L.day||r.status===429&&L.w>60))iaExSet(m,Math.min(24*3600,Math.max(600,(L.w||3600)))*1000)}
 else if(!gone){await new Promise(z=>setTimeout(z,1500));const r1=await old(p,path,init,key);if(r1.ok||!(IA_BUSY.includes(r1.status)||r1.status===429))return r1._ab?Promise.reject(r1._ab):r1;r=r1}
 const EX2=iaEx();
 for(const [pa,ini,m] of iaAlts(p,path,init).filter(x=>!EX2[x[2]]).slice(0,5)){let r2=null;try{r2=await old(p,pa,ini,key)}catch(e){if(e&&e.status==='oss')throw e;continue}
  if(r2._ab)continue;if(r2.ok){try{console.log('[ia] '+p+' : autre modèle utilisé → '+m)}catch(_){}return r2}
  if(r2.status===429){const L2=await iaRL(r2);if(L2.day||L2.w>60)iaExSet(m,Math.min(24*3600,Math.max(600,(L2.w||3600)))*1000)}
  if(!(IA_BUSY.includes(r2.status)||r2.status===429||r2.status===413||r2.status===404||r2.status===400))return r2}
 if(r._ab)throw r._ab;return r}})(iaUp);
iaErr=(function(old){return function(e){const s=e&&e.status;
 if(IA_BUSY.includes(s))return 'Le service IA est surchargé en ce moment ('+s+'), même après plusieurs essais et d’autres modèles. Réessayez dans une minute.'+(e.msg?' ['+String(e.msg).slice(0,90)+']':'');
 const m=old(e);return /^Erreur du service/.test(m)&&e&&e.msg?m+' ['+String(e.msg).slice(0,90)+']':m}})(iaErr);

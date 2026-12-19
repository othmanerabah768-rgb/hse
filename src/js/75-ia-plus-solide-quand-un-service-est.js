/* ===== v232 : IA plus solide quand un service est surchargé ===== */
/* Gemini / Groq gratuits répondent parfois 503 (« modèle surchargé ») ou 429 (quota de ce modèle).
   Avant : « Erreur du service (503) ». Maintenant : on réessaie une fois après 1,5 s, puis on passe
   à un autre modèle du même service (le quota gratuit est compté par modèle). Message clair si tout échoue. */
const IA_BUSY=[500,502,503,504],IA_ALT={gem:['gemini-2.5-flash','gemini-2.0-flash','gemini-flash-lite-latest','gemini-2.5-flash-lite'],groq:['openai/gpt-oss-120b','llama-3.3-70b-versatile','openai/gpt-oss-20b']};
function iaAlts(p,path,init){let b;try{b=JSON.parse(init.body)}catch(_){return []}
if(p==='gem'){const m=(path.match(/^\/models\/([^:]+):generateContent$/)||[])[1];if(!m)return [];return IA_ALT.gem.filter(x=>x!==m).map(x=>['/models/'+x+':generateContent',init,x])}
if(p==='groq'&&b&&b.model)return IA_ALT.groq.filter(x=>x!==b.model).map(x=>[path,Object.assign({},init,{body:JSON.stringify(Object.assign({},b,{model:x}))}),x]);return []}
iaUp=(function(old0){const old=async(...a)=>{try{return await old0(...a)}catch(e){if(e&&e.name==='AbortError')return {ok:false,status:504,_ab:e};throw e}};return async function(p,path,init,key){
 let r=await old(p,path,init,key);if(r._ab&&(!init||!init.body))throw r._ab;if(r.ok||!init||!init.body||!(IA_BUSY.includes(r.status)||r.status===429))return r;
 if(r.status!==429){await new Promise(z=>setTimeout(z,1500));const r1=await old(p,path,init,key);if(r1.ok||!(IA_BUSY.includes(r1.status)||r1.status===429))return r1._ab?Promise.reject(r1._ab):r1;r=r1}
 for(const [pa,ini,m] of iaAlts(p,path,init).slice(0,3)){let r2=null;try{r2=await old(p,pa,ini,key)}catch(e){if(e&&e.status==='oss')throw e;continue}
  if(r2._ab)continue;if(r2.ok){try{console.log('[ia] '+p+' : autre modèle utilisé → '+m)}catch(_){}return r2}
  if(!(IA_BUSY.includes(r2.status)||r2.status===429||r2.status===404||r2.status===400))return r2}
 if(r._ab)throw r._ab;return r}})(iaUp);
iaErr=(function(old){return function(e){const s=e&&e.status;
 if(IA_BUSY.includes(s))return 'Le service IA est surchargé en ce moment ('+s+'), même après plusieurs essais et d’autres modèles. Réessayez dans une minute.'+(e.msg?' ['+String(e.msg).slice(0,90)+']':'');
 const m=old(e);return /^Erreur du service/.test(m)&&e&&e.msg?m+' ['+String(e.msg).slice(0,90)+']':m}})(iaErr);

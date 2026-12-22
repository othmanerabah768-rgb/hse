/* ===== octets en texte (base64) ===== */
/* La salle privée est devenue l'application Alfred (dépôt « alfred »). Ses données chiffrées restent dans IndexedDB « hse-priv » et la ligne cloud « __pv » : OSS n'y touche plus. */
const pvB64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const pvUnB=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};

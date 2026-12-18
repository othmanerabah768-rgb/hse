/* ===== v224 : clés sauvegardées dans le cloud ===== */
/* Les clés (Groq, Gemini, Google Sheets, Google Drive) étaient seulement dans le téléphone : téléphone perdu = tout ressaisir.
   Ici elles sont gardées dans le cloud, CHIFFRÉES avec un « code des clés » que seul l'utilisateur connaît (PBKDF2 + AES-GCM, comme la salle privée).
   Ligne ws_state ws='__keys' (meta vide : wsPull l'ignore). Sur un nouveau téléphone, après connexion au cloud, l'app propose de les remettre.
   La clé de chiffrement (non exportable) reste dans IndexedDB de ce téléphone : ensuite toute clé modifiée est renvoyée toute seule. */
const KVW='__keys',KV={rec:undefined,ld:null,busy:null,asked:0,last:0};
const kvIsK=k=>/^oss-(ia|gs|gcid)$/.test(k)||/^oss-g(on|bk|bkl|bkt|ph|pht|sh|sht)(-.+)?$/.test(k);
function kvBundle(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&kvIsK(k)){const v=localStorage.getItem(k);if(v!=null&&v!=='')o[k]=v}}}catch(_){}return o}
const kvSig=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
const kvHasAny=o=>{let ia={};try{ia=JSON.parse(o['oss-ia']||'{}')}catch(_){}let gs={};try{gs=JSON.parse(o['oss-gs']||'{}')}catch(_){}return !!(ia.groqk||ia.gemk||ia.srv||gs.url||gs.tok||o['oss-gcid'])};
/* petite base locale : {key (CryptoKey), salt, sig (dernier état envoyé/reçu), up (updated_at du cloud), at, err} */
let _kvDb=null;
function kvIdb(){if(_kvDb)return _kvDb;_kvDb=new Promise((ok,ko)=>{const q=indexedDB.open('oss-kv',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=()=>{_kvDb=null;ko(q.error)}});return _kvDb}
async function kvGet(){try{const d=await kvIdb();return await new Promise(ok=>{const q=d.transaction('k').objectStore('k').get('r');q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(_){return null}}
async function kvPut(r){const d=await kvIdb();await new Promise((ok,ko)=>{const t=d.transaction('k','readwrite');r?t.objectStore('k').put(r,'r'):t.objectStore('k').delete('r');t.oncomplete=ok;t.onerror=()=>ko(t.error)});KV.rec=r}
async function kvLoad(){if(!KV.ld)KV.ld=kvGet().then(r=>{if(KV.rec===undefined)KV.rec=r});await KV.ld;return KV.rec||null}
async function kvSet(o){const r=Object.assign({},KV.rec||await kvLoad(),o);await kvPut(r);return r}
async function kvKey(code,salt){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function kvEnc(key,salt,o){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify({v:o,t:Date.now()})));return {kv:1,salt:pvB64(salt),iv:pvB64(iv),ct:pvB64(ct)}}
async function kvDec(key,d){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:pvUnB(d.iv)},key,pvUnB(d.ct));return (JSON.parse(new TextDecoder().decode(pt))||{}).v||{}}
const kvSame=(a,b)=>{if(!a||!b||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true};
async function kvRow(full){const r=await sbFetch('ws_state?ws=eq.'+KVW+'&select='+(full?'data,updated_at':'updated_at'));return r[0]||null}
/* écrit les clés reçues : le cloud gagne pour chaque clé qu'il contient */
function kvApply(o){Object.keys(o).forEach(k=>{if(kvIsK(k))try{localStorage.setItem(k,o[k])}catch(_){}});try{GG.tok=''}catch(_){}}
async function kvUpload(key,salt,force,up){const body=JSON.stringify({ws:KVW,meta:null,data:await kvEnc(key,salt,kvBundle()),updated_at:new Date().toISOString()});
if(force||!up)return sbFetch('ws_state?on_conflict=owner,ws&select=updated_at',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body});
return sbFetch('ws_state?ws=eq.'+KVW+'&updated_at=eq.'+encodeURIComponent(up)+'&select=updated_at',{method:'PATCH',headers:{Prefer:'return=representation'},body})}
/* 1re sauvegarde (ou nouveau code) : remplace ce qu'il y a dans le cloud */
async function kvSetup(code){const salt=crypto.getRandomValues(new Uint8Array(16)),key=await kvKey(code,salt),rows=await kvUpload(key,salt,1);
await kvPut({key,salt,sig:kvSig(kvBundle()),up:rows[0]&&rows[0].updated_at,at:Date.now(),err:''});return true}
/* nouveau téléphone : récupère avec le code ; false si code faux, null si rien dans le cloud */
async function kvRestore(code){const r=await kvRow(1);if(!r||!r.data||!r.data.ct)return null;const salt=pvUnB(r.data.salt);let key,o;
try{key=await kvKey(code,salt);o=await kvDec(key,r.data)}catch(_){return false}
kvApply(o);await kvPut({key,salt,sig:kvSig(o),up:r.updated_at,at:Date.now(),err:''});
if(kvSig(kvBundle())!==kvSig(o))kvSync().catch(()=>{});/* ce téléphone avait d'autres clés en plus : on les ajoute au cloud */
return true}
/* synchro : reçoit ce qui a changé ailleurs, puis envoie ce qui a changé ici */
async function kvSync(){if(KV.busy)return KV.busy;KV.busy=(async()=>{try{const r=await kvLoad();if(!r||!r.key||!sess())return;
const c=await kvRow();
if(!c){const rows=await kvUpload(r.key,r.salt,1);await kvSet({sig:kvSig(kvBundle()),up:rows[0]&&rows[0].updated_at,at:Date.now(),err:''});return}
if(c.updated_at!==r.up){const f=await kvRow(1);if(!f||!f.data)return;
if(!kvSame(pvUnB(f.data.salt),r.salt)){await kvPut(null);KV.asked=0;toast('🔑 Le code des clés a été changé sur un autre téléphone : entrez le nouveau code.');return}
const o=await kvDec(r.key,f.data),mine=kvBundle(),changed=kvSig(mine)!==r.sig;
/* le cloud gagne, sauf pour les clés modifiées ici depuis la dernière synchro */
let old={};try{old=Object.fromEntries(JSON.parse(r.sig||'[]'))}catch(_){}
const keep={};if(changed)Object.keys(mine).forEach(k=>{if(mine[k]!==old[k])keep[k]=mine[k]});
kvApply(Object.assign({},o,keep));await kvSet({sig:kvSig(Object.assign({},o)),up:f.updated_at});if(typeof render==='function'&&!document.querySelector('dialog[open]'))try{render()}catch(_){}}
const r2=KV.rec,now=kvBundle();
if(kvSig(now)!==r2.sig){const rows=await kvUpload(r2.key,r2.salt,0,r2.up);if(!rows.length){await kvSet({up:''});return}/* modifié ailleurs entre-temps : prochain tour */
await kvSet({sig:kvSig(now),up:rows[0].updated_at})}
await kvSet({at:Date.now(),err:''})}
catch(e){try{await kvSet({err:e&&e.code==='auth'?'auth':String(e&&(e.txt||e.message||e.code)||'erreur').slice(0,100)})}catch(_){}}
finally{KV.busy=null}})();return KV.busy}
/* demande du code : saisie masquée */
function kvAskCode(msg,lab,cb){cfDlg(msg,[[lab,'pri',v=>cb(v)],['Plus tard','']],'Code des clés');const i=$('#cf input');if(i){i.type='password';i.autocomplete='off';i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#cf').close();cb(i.value.trim())}}}}
function kvNewCode(done){
if(!sess()){info('Connectez-vous d’abord au cloud (juste au-dessus).');return}
kvAskCode('🔑 Choisissez un code pour protéger vos clés (6 caractères minimum).\n\nIl sera demandé une seule fois sur un nouveau téléphone. Notez-le bien : sans lui, les clés ne peuvent pas être lues (même par le serveur).','Suivant',a=>{
if(!a)return;if(a.length<6){info('Code trop court : 6 caractères minimum.');return}
kvAskCode('Retapez le même code pour confirmer.','Enregistrer',async b=>{if(b!==a){info('Les deux codes ne sont pas pareils. Recommencez.');return}
try{await kvSetup(a);toast('🔑 Clés sauvegardées dans le cloud ✅');if(done)done()}catch(e){info(e&&e.code==='auth'?'Session cloud expirée : reconnectez-vous.':'Sauvegarde impossible (connexion ?).')}})})}
function kvRestoreDlg(done,bad){
kvAskCode((bad?'❌ Code incorrect. Réessayez.\n\n':'')+'🔑 Vos clés (Groq, Gemini, Google Sheets, Google Drive) sont sauvegardées dans le cloud.\n\nEntrez votre code des clés pour les remettre sur ce téléphone.','Récupérer',async v=>{if(!v)return;
let ok;try{ok=await kvRestore(v)}catch(e){info('Récupération impossible (connexion ?).');return}
if(ok===null){info('Aucune clé sauvegardée dans le cloud.');return}
if(!ok){setTimeout(()=>kvRestoreDlg(done,1),50);return}
toast('🔑 Clés récupérées ✅');try{render()}catch(_){}if(done)done()})}
/* au démarrage / toutes les 30 s : synchro discrète, et proposition de récupération sur un téléphone sans clés */
async function kvTick(){if(!sess()||!(window.crypto&&crypto.subtle))return;const r=await kvLoad();
if(r&&r.key){if(Date.now()-KV.last>25000||kvSig(kvBundle())!==r.sig){KV.last=Date.now();await kvSync()}return}
if(KV.asked)return;KV.asked=1;let no=0;try{no=localStorage.getItem('oss-kvno')==='1'}catch(_){}if(no)return;
let c=null;try{c=await kvRow()}catch(_){KV.asked=0;return}if(!c)return;
const show=()=>{if(document.querySelector('dialog[open]')||document.getElementById('pv')){setTimeout(show,3000);return}kvRestoreDlg()};show()}
setTimeout(()=>{kvTick().catch(()=>{});setInterval(()=>kvTick().catch(()=>{}),30000)},2500);
/* Paramètres → Cloud : carte « Clés » */
const _kvCloudBox=cloudBox;
cloudBox=function(){const w=_kvCloudBox();if(!sess())return w;
const g=stGrp('🔑 Clés (Groq, Gemini, Google)',w),st=el('div','st-note');st.style.padding='12px';st.textContent='…';g.appendChild(st);const acts=el('div');g.appendChild(acts);
const refresh=()=>{const d=document.getElementById('dlg');if(d&&d.open&&w.isConnected){const n=cloudBox();w.replaceWith(n)}};
(async()=>{const r=await kvLoad();acts.innerHTML='';
if(r&&r.key){st.textContent='✅ Sauvegardées dans le cloud, chiffrées avec votre code.'+(r.at?' Dernière synchro : '+new Date(r.at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+'.':'')+(r.err?'\n⚠ '+(r.err==='auth'?'Session cloud expirée.':r.err):'')+'\nSur un nouveau téléphone : connectez-vous au cloud, puis entrez ce code une seule fois.';st.style.whiteSpace='pre-wrap';
acts.append(stAct('🔄','Synchroniser les clés maintenant','Envoie ou reçoit les dernières clés',async()=>{KV.last=0;await kvSync();toast((KV.rec&&KV.rec.err)?'⚠ '+KV.rec.err:'🔑 Clés à jour ✅');refresh()},STC.cloud),
stAct('🔁','Changer le code des clés','Les autres téléphones redemanderont le nouveau code',()=>kvNewCode(refresh),STC.cloud),
stAct('🗑','Arrêter la sauvegarde des clés','Supprime la copie chiffrée du cloud (les clés restent sur ce téléphone)',()=>ask('Supprimer les clés du cloud ? Elles restent sur ce téléphone.',async()=>{try{await sbFetch('ws_state?ws=eq.'+KVW+'&select=ws',{method:'DELETE',headers:{Prefer:'return=representation'}});await kvPut(null);toast('Clés retirées du cloud');refresh()}catch(_){info('Suppression impossible (connexion ?).')}},'Supprimer'),STC.cloud,1));return}
let c=null;try{c=await kvRow()}catch(_){}
if(c){st.textContent='Des clés sont sauvegardées dans le cloud (depuis un autre téléphone). Entrez votre code des clés pour les remettre ici.';acts.append(stAct('📥','Récupérer mes clés','Groq, Gemini, Google Sheets, Google Drive',()=>kvRestoreDlg(refresh),STC.cloud))}
else{st.textContent=kvHasAny(kvBundle())?'Vos clés sont seulement sur ce téléphone. Si vous le perdez, il faudra tout ressaisir.':'Aucune clé sur ce téléphone pour l’instant. Ajoutez-les (Assistant IA ⚙️, Google Sheets, Google Drive), puis sauvegardez-les ici.';
acts.append(stAct('☁️','Sauvegarder mes clés dans le cloud','Chiffrées avec un code que vous choisissez',()=>kvNewCode(refresh),STC.cloud))}})();
return w};

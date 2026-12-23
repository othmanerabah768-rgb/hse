/* ===== synchronisation cloud (Supabase) ===== */
const SB={url:'https://gxemyngyizlpebfhfeil.supabase.co',key:'sb_publishable_Ht5r0tItJ92Y5fYVxDYJ9A_mob66cDr'};
const WSK=new Set(['oss-lm','oss-lb','oss-ls','oss-ctl','oss-snd']),sk=k=>WSID!=='main'&&WSK.has(k)?k+'@'+WSID:k;
const LS={g:k=>{try{return localStorage.getItem(sk(k))}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem(sk(k),v)}catch(e){}},d:k=>{try{localStorage.removeItem(sk(k))}catch(e){}}};
const SY={busy:false,st:'off',msg:'',t:null};
const sess=()=>{try{return JSON.parse(LS.g('oss-sess')||'null')}catch(e){return null}};
function csShow(){const e=$('#cs');if(!e)return;const M={off:'☁ non connecté',ok:'☁ synchronisé',wait:'☁ en attente…',sync:'☁ synchro…',net:'☁ hors ligne',auth:'☁ reconnexion',err:'☁ erreur'};e.textContent=M[SY.st]||'';e.className=(SY.st==='ok'?'ok':SY.st==='off'?'':'wr')}
const setSt=(s,m)=>{SY.st=s;SY.msg=m||'';csShow();const x=$('#csm');if(x)x.textContent=SY.msg}
/* renouvellement du jeton : un seul à la fois ; on ne déconnecte que si Supabase refuse vraiment la session (400/401/403), pas pour une panne passagère */
let _tokP=null;
async function sbTok(){
const s=sess();if(!s)throw {code:'auth'};
if(Date.now()<s.exp-60000)return s.at;
if(_tokP)return _tokP;
_tokP=(async()=>{
const r=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.rt})});
if(!r.ok){if(r.status===400||r.status===401||r.status===403){const c=sess();if(c&&c.rt===s.rt)LS.d('oss-sess');throw {code:'auth'}}throw {code:'net',txt:'Serveur indisponible ('+r.status+')'}}
const j=await r.json();LS.s('oss-sess',JSON.stringify({at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,em:s.em}));return j.access_token})();
try{return await _tokP}finally{_tokP=null}}
async function sbFetch(path,opt){
const tk=await sbTok(),r=await fetch(SB.url+'/rest/v1/'+path,Object.assign({},opt,{headers:Object.assign({apikey:SB.key,Authorization:'Bearer '+tk,'Content-Type':'application/json'},(opt&&opt.headers)||{})}));
if(!r.ok){const t=await r.text().catch(()=>'');throw {code:r.status,txt:t}}return r.json()}
async function sbLogin(em,pw){
const r=await fetch(SB.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw})});
const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error_description||j.msg||j.message||('Erreur '+r.status));
LS.s('oss-sess',JSON.stringify({at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,em}))}
const lmGet=()=>+LS.g('oss-lm')||0,lsGet=()=>+LS.g('oss-ls')||0;
/* « modifié » = lm > ls. lm ne descend jamais sous ls+1, même si l'horloge du téléphone retarde sur celle du serveur */
function markDirty(){if(SY.busy||!sess())return;LS.s('oss-lm',String(Math.max(Date.now(),lsGet()+1)));setSt('wait');clearTimeout(SY.t);SY.t=setTimeout(()=>syncNow(),3000)}
/* base = copie du dernier état synchronisé (valable seulement pour la version cloud ls) : sert à la fusion à 3 voies */
async function baseGet(){try{const d=await idb(),b=await to(new Promise((ok,ko)=>{const q=d.transaction('k').objectStore('k').get('sbase');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}),10000);return b&&b.t===lsGet()?b.d:undefined}catch(e){return undefined}}
async function baseSet(t,v){try{const d=await idb();await to(new Promise((ok,ko)=>{const x=d.transaction('k','readwrite');x.objectStore('k').put({t,d:v},'sbase');x.oncomplete=()=>{LS.s('oss-bt',String(t));ok()};x.onerror=()=>ko(x.error)}),10000)}catch(e){}}
/* fusion à 3 voies : o = base commune, a = ce téléphone, b = cloud. Rien n'est perdu : ajouts des deux côtés gardés, suppression gardée seulement si l'autre côté n'a pas modifié l'élément */
const jeq=(x,y)=>x===y||JSON.stringify(x)===JSON.stringify(y);
const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function mrg(o,a,b,p,nb){
if(jeq(a,b))return a;
if(!nb){if(jeq(o,a))return b;if(jeq(o,b))return a}
if(Array.isArray(a)&&Array.isArray(b))return mrgA(nb||!Array.isArray(o)?[]:o,a,b,p,nb);
if(isObj(a)&&isObj(b)){const oo=!nb&&isObj(o)?o:{},r={};
new Set(Object.keys(a).concat(Object.keys(b))).forEach(k=>{const iA=k in a,iB=k in b,iO=k in oo;
if(iA&&iB)r[k]=mrg(oo[k],a[k],b[k],p+'.'+k,nb||!iO);
else if(iA){if(!(iO&&jeq(oo[k],a[k])))r[k]=a[k]}
else{if(!(iO&&jeq(oo[k],b[k])))r[k]=b[k]}});return r}
if(typeof a==='number'&&typeof b==='number'&&/^\.s\./.test(p))return Math.max(a,b);
return nb?b:a}
function mrgA(o,a,b,p,nb){
const ky=L=>{const c={};return L.map(x=>{const k=isObj(x)&&x.u!=null?'u:'+x.u:isObj(x)&&x.id!=null?'i:'+x.id:'j:'+JSON.stringify(x);c[k]=(c[k]||0)+1;return k+'#'+c[k]})};
const ko=ky(o),ka=ky(a),kb=ky(b),O=new Map(ko.map((k,i)=>[k,o[i]])),A=new Set(ka),B=new Map(kb.map((k,i)=>[k,b[i]])),r=[];
ka.forEach((k,i)=>{const va=a[i];
if(B.has(k)){const vb=B.get(k);
if(O.has(k)||nb)r.push({k,v:mrg(O.get(k),va,vb,p+'[]',nb||!O.has(k))});
else if(jeq(va,vb))r.push({k,v:va});
else{r.push({k,v:vb});r.push({k:k+'~',v:va})}}
else if(!(O.has(k)&&jeq(O.get(k),va)))r.push({k,v:va})});
kb.forEach((k,j)=>{if(A.has(k))return;const vb=b[j];if(O.has(k)&&jeq(O.get(k),vb))return;
let at=0;for(let q=j-1;q>=0;q--){const x=r.findIndex(e=>e.k===kb[q]);if(x>=0){at=x+1;break}}r.splice(at,0,{k,v:vb})});
return r.map(e=>e.v)}
/* deux téléphones peuvent créer le même numéro (ex. ECA-012) : on renumérote le doublon */
function fixDupIds(d){Object.keys(d).forEach(k=>{const L=d[k];if(!Array.isArray(L))return;const seen=new Set();let mx=0,dup=[];
L.forEach(x=>{if(!isObj(x)||typeof x.id!=='string')return;const m=/^(\D*?)(\d+)$/.exec(x.id);if(m)mx=Math.max(mx,+m[2]);if(seen.has(x.id))dup.push(x);else seen.add(x.id)});
dup.forEach(x=>{const m=/^(\D*?)(\d+)$/.exec(x.id);if(!m)return;mx++;x.id=m[1]+String(mx).padStart(m[2].length,'0')});
if(dup.length&&d.s&&typeof d.s[k]==='number')d.s[k]=Math.max(d.s[k],mx)})}
function mrgDb(o,a,b){const r=mrg(o,a,b,'',o===undefined);if(r!==a&&r!==b)fixDupIds(r);return r}

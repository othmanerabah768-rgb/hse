/* ===== v242 : Copie vide de l'app dans Drive ===== */
/* Othman veut garder dans Drive (dossier OSS, comme Photos / Rapports / sauvegarde) une copie de l'application
   sans aucune donnée, « au cas où ». On met dans OSS/Application un fichier ZIP avec tous les fichiers de l'app
   (index.html, sw.js, manifest, icônes, images d'Ossy) + LISEZ-MOI.txt. Les données ne sont jamais dans ces
   fichiers (elles vivent dans le téléphone et le cloud), donc la copie est vide par construction.
   - un seul fichier, remplacé à chaque mise à jour (pas de doublons) ;
   - bouton dans Google Drive & Sheets ; mise à jour toute seule après une sauvegarde Drive quand la version a changé. */
const APP_FILES=['index.html','sw.js','manifest.webmanifest','eagle-192.png','eagle-512.png','eagle-maskable-512.png','base.webp','eyes_closed.webp','mouth_closed.webp','mouth_open.webp','wave_up.webp','wave_down.webp','think.webp','worry.webp','cheer.webp','wink.webp'];
/* ZIP « stocké » (sans compression) pour des fichiers binaires ; zipStore (46) ne prend que du texte */
function zipBin(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
const n=new Date(),dt=u16(((n.getHours()<<11)|(n.getMinutes()<<5)|(n.getSeconds()>>1))&0xffff),dd=u16((((n.getFullYear()-1980)<<9)|((n.getMonth()+1)<<5)|n.getDate())&0xffff);
files.forEach(f=>{const nm=enc.encode(f.n),d=f.d instanceof Uint8Array?f.d:enc.encode(f.d),c=crc32(d);
const h=new Uint8Array([0x50,0x4b,3,4,20,0,0,8,0,0,...dt,...dd,...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),0,0]);
parts.push(h,nm,d);
cd.push(new Uint8Array([0x50,0x4b,1,2,20,0,20,0,0,8,0,0,...dt,...dd,...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(off)]),nm);
off+=h.length+nm.length+d.length});
const cs=cd.reduce((s,a)=>s+a.length,0),k=files.length;
return new Blob([...parts,...cd,new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(k),...u16(k),...u32(cs),...u32(off),0,0])],{type:'application/zip'})}
/* un fichier de l'app : réseau d'abord (version à jour), sinon la copie du téléphone (cache du service worker) */
async function appFile(u){try{const r=await fetch(u+'?copie='+Date.now(),{cache:'no-store'});if(r.ok)return new Uint8Array(await r.arrayBuffer())}catch(_){}
try{if(window.caches){const r=await caches.match(u,{ignoreSearch:true});if(r)return new Uint8Array(await r.arrayBuffer())}}catch(_){}return null}
function appReadme(){return ['OSS — copie vide de l\'application (version v'+BUILD+' du '+BUILD_DATE+')','',
'Ce dossier contient l\'application OSS SANS aucune donnée : pas d\'écarts, pas de photos, pas de clés, pas de compte.','',
'Pour l\'utiliser sur un ordinateur :','  1. Téléchargez ce ZIP et décompressez-le (clic droit → Extraire tout).','  2. Ouvrez index.html avec Chrome ou Edge. L\'application démarre vide, même sans internet.','',
'Pour la remettre en ligne (téléphone) : déposez tous ces fichiers sur un hébergement de pages (ex. GitHub Pages),','puis ouvrez l\'adresse dans Chrome et « Ajouter à l\'écran d\'accueil ».','',
'Pour retrouver vos données : Paramètres → Cloud (connexion) ou Google Drive → « Restaurer depuis Drive ».',''].join('\r\n')}
async function appPack(){const L=[];const miss=[];for(const u of APP_FILES){const d=await appFile(u);if(d)L.push({n:'OSS/'+u,d});else miss.push(u)}
if(!L.some(f=>f.n==='OSS/index.html'))throw new Error('Impossible de lire l’application (internet ?).');
L.push({n:'OSS/LISEZ-MOI.txt',d:appReadme()});return {blob:zipBin(L),miss}}
async function ggAppCopy(){const {blob,miss}=await appPack(),root=await ggFolder('OSS'),fd=await ggFolder('Application',root);let id=ggGet('app')||'';
if(id){try{const r=await ggFetch('https://www.googleapis.com/drive/v3/files/'+id+'?fields=id,trashed');if((await r.json()).trashed)id=''}catch(_){id=''}}
const j=await ggUp('OSS-application-vide.zip',blob,'application/zip',fd,id);
try{await ggFetch('https://www.googleapis.com/drive/v3/files/'+j.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({description:'Application OSS vide (sans données) · v'+BUILD+' du '+BUILD_DATE})})}catch(_){}
ggSet('app',j.id);ggSet('appv',String(BUILD));ggSet('appt',String(Date.now()));ggSet('appl',j.webViewLink||'');return Object.assign(j,{miss})}
/* après une sauvegarde Drive : si l'app a changé de version depuis la dernière copie, on remplace la copie (sans bloquer) */
{const _b=ggBackup;ggBackup=async function(){const j=await _b.apply(this,arguments);if(WSID==='main'&&ggGet('appv')!==String(BUILD)){ggAppCopy().catch(()=>{})}return j}}
/* bouton dans « Google Drive & Sheets », juste avant la note du bas */
{const _g=gDlg;gDlg=function(){_g.apply(this,arguments);try{const d=$('#dlg'),bd=d.querySelector('.fb');if(!bd||bd.querySelector('.app-copy'))return;
const st=bd.querySelector('.meta[style*="min-height"]'),b=el('button','btn app-copy','📦 Copie vide de l’application');b.style.cssText='width:100%;margin:5px 0;padding:13px;border-radius:12px';
const sub=el('div','meta app-copy-st',ggGet('appv')?'Copie dans OSS/Application : v'+ggGet('appv')+' ('+ggWhen(ggGet('appt'))+')'+(ggGet('appv')!==String(BUILD)?' · sera mise à jour (v'+BUILD+')':''):'Aucune copie encore. Elle ira dans OSS/Application.');sub.style.cssText='margin:-2px 0 6px;font-size:12px';
b.onclick=async()=>{b.disabled=true;b.style.opacity=.6;if(st)st.textContent='Préparation de la copie…';try{const j=await ggAppCopy();if(st){st.innerHTML='';st.appendChild(document.createTextNode('✔ Copie v'+BUILD+' dans OSS/Application'+(j.miss.length?' ('+j.miss.length+' image(s) manquante(s))':'')+'. '));if(j.webViewLink){const a=el('a',null,'Ouvrir');a.href=j.webViewLink;a.target='_blank';a.rel='noopener';st.appendChild(a)}}
sub.textContent='Copie dans OSS/Application : v'+BUILD+' ('+ggWhen(ggGet('appt'))+')';toast('Copie de l’application ✔')}catch(e){if(st)st.textContent='';info(e.message||'Erreur.')}finally{b.disabled=false;b.style.opacity=1}};
const notes=[...bd.querySelectorAll(':scope > .meta')],last=notes[notes.length-1];if(last&&last!==st)bd.insertBefore(b,last);else bd.appendChild(b);b.after(sub)}catch(_){}}}
/* recherche des réglages : « copie », « application vide »… */
{const _s=stIndex;stIndex=function(){const L=_s.apply(this,arguments);L.push(['📦','Copie vide de l’application','Dans Drive · OSS/Application','copie application vide zip drive secours',gDlg,'data']);return L}}

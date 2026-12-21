/* ===== v243 : Photos Drive sans doublons ===== */
/* Pourquoi OSS/Photos se remplissait de doublons : l'envoi se souvenait des photos déjà envoyées
   seulement dans une liste sur le téléphone (une par espace de travail, 3 000 au plus), et chaque fichier
   recevait un nom au hasard. Nouveau téléphone, autre espace, données du navigateur effacées, ou deux
   téléphones qui se réécrivent la liste → les mêmes photos repartaient encore.
   Maintenant Drive est la référence : avant d'envoyer, l'app lit OSS/Photos et compare le CONTENU
   (empreinte MD5 que Drive calcule lui-même pour chaque fichier). Une photo déjà là n'est jamais renvoyée.
   « 🧹 Nettoyer les doublons » : liste les copies en trop (même contenu exact), puis, seulement après
   confirmation, les met dans la corbeille Drive (récupérables 30 jours). Une copie de chaque photo est
   toujours gardée, de préférence celle du dossier OSS/Photos principal et celle qui correspond à une photo
   encore utilisée dans l'app. Les photos rangées dans un autre dossier « Photos » de l'app sont regroupées
   dans OSS/Photos. Rien d'autre n'est touché : l'app ne voit que les fichiers qu'elle a créés elle-même. */
const MD5K=(()=>{const k=new Int32Array(64);for(let i=0;i<64;i++)k[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;return k})();
const MD5S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
function md5u8(m){const n=m.length,len=(((n+8)>>>6)+1)*64,b=new Uint8Array(len);b.set(m);b[n]=0x80;const v=new DataView(b.buffer);
v.setUint32(len-8,(n*8)>>>0,true);v.setUint32(len-4,Math.floor(n/0x20000000),true);
let a0=0x67452301,b0=0xefcdab89|0,c0=0x98badcfe|0,d0=0x10325476;const M=new Int32Array(16);
for(let o=0;o<len;o+=64){for(let j=0;j<16;j++)M[j]=v.getInt32(o+j*4,true);let A=a0,B=b0,C=c0,D=d0;
for(let i=0;i<64;i++){let F,g;const r=i>>4;
if(r===0){F=(B&C)|(~B&D);g=i}else if(r===1){F=(D&B)|(~D&C);g=(5*i+1)&15}else if(r===2){F=B^C^D;g=(3*i+5)&15}else{F=C^(B|~D);g=(7*i)&15}
const s=MD5S[r*4+(i&3)];F=(F+A+MD5K[i]+M[g])|0;A=D;D=C;C=B;B=(B+((F<<s)|(F>>>(32-s))))|0}
a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0}
let h='';for(const x of [a0,b0,c0,d0])for(let k=0;k<4;k++)h+=((x>>>(k*8))&255).toString(16).padStart(2,'0');return h}
const GGF='https://www.googleapis.com/drive/v3/files';
/* dossier : s'il en existe plusieurs du même nom, on prend toujours le plus ancien (le même sur tous les téléphones) */
async function ggFolder(name,parent){const key='fd-'+name+(parent||'');let id=ggGet(key);if(id){try{const r=await ggFetch(GGF+'/'+id+'?fields=id,trashed');const j=await r.json();if(!j.trashed)return id}catch(_){}}
const q="name='"+name+"' and mimeType='application/vnd.google-apps.folder' and trashed=false"+(parent?" and '"+parent+"' in parents":'');const r=await ggFetch(GGF+'?q='+encodeURIComponent(q)+'&orderBy=createdTime&fields=files(id)&pageSize=1');const j=await r.json();
if(j.files&&j.files[0]){id=j.files[0].id}else{const c=await ggFetch(GGF+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:'application/vnd.google-apps.folder',parents:parent?[parent]:undefined})});id=(await c.json()).id}
ggSet(key,id);return id}
async function ggList(q,fields){const out=[];let pt='';do{const r=await ggFetch(GGF+'?q='+encodeURIComponent(q)+'&orderBy=createdTime&pageSize=1000&fields='+encodeURIComponent('nextPageToken,files('+fields+')')+(pt?'&pageToken='+encodeURIComponent(pt):''));const j=await r.json();(j.files||[]).forEach(f=>out.push(f));pt=j.nextPageToken||''}while(pt);return out}
/* tous les dossiers « Photos » que l'app a créés (le principal d'abord) */
async function ggPhFolders(fd){const L=await ggList("name='Photos' and mimeType='application/vnd.google-apps.folder' and trashed=false",'id');return [fd,...L.map(f=>f.id).filter(id=>id!==fd)]}
async function ggPhFiles(F){const out=[];for(const id of F){const L=await ggList("'"+id+"' in parents and trashed=false",'id,name,md5Checksum,size,createdTime,mimeType,parents,appProperties');L.forEach(f=>{if(f.md5Checksum&&/^image\//.test(f.mimeType||'image/'))out.push(f)})}
const seen=new Set();return out.filter(f=>!seen.has(f.id)&&seen.add(f.id))}
async function ggUpPh(name,blob,parent,h,md5){const meta={name,parents:[parent],appProperties:{oss:'photo',h:h||'',md5}},bd='oss'+Math.random().toString(36).slice(2),
body=new Blob(['--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+bd+'\r\nContent-Type: '+(blob.type||'image/jpeg')+'\r\n\r\n',blob,'\r\n--'+bd+'--']);
const r=await ggFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,md5Checksum',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body});return await r.json()}
async function ggSendPhotos(prog){const U=[],seen=new Set();for(const x of ggPhotos())if(!seen.has(x.d)){seen.add(x.d);U.push(x)}
const root=await ggFolder('OSS'),fd=await ggFolder('Photos',root),have=new Set();for(const f of await ggPhFiles(await ggPhFolders(fd)))have.add(f.md5Checksum);
let n=0,k=0;for(const x of U){k++;if(prog)prog(k,U.length);const b=await (await fetch(x.d)).blob(),m=md5u8(new Uint8Array(await b.arrayBuffer()));if(have.has(m))continue;
const ext=(b.type.split('/')[1]||'jpg').replace('jpeg','jpg'),nm=String(x.id).replace(/[^A-Za-z0-9._-]+/g,'_').slice(0,60)+'-'+m.slice(0,8)+'.'+ext;let h='';try{h=await phHash(x.d)}catch(_){}
await ggUpPh(nm,b,fd,h,m);have.add(m);n++}
ggSet('pht',String(Date.now()));return {n,total:U.length}}
/* analyse : rien n'est modifié ici */
async function ggDupScan(){const root=await ggFolder('OSS'),fd=await ggFolder('Photos',root),F=await ggPhFolders(fd),files=await ggPhFiles(F),used=new Set();
try{for(const s of phList(db,isPh))used.add(await phHash(s))}catch(_){}
const G=new Map();files.forEach(f=>{if(!G.has(f.md5Checksum))G.set(f.md5Checksum,[]);G.get(f.md5Checksum).push(f)});
const sc=f=>((f.parents||[]).includes(fd)?4:0)+(f.appProperties&&used.has(f.appProperties.h)?2:0);
const trash=[],move=[];
for(const L of G.values()){L.sort((a,b)=>sc(b)-sc(a)||String(a.createdTime||'').localeCompare(String(b.createdTime||'')));const K=L[0];
if(!(K.parents||[]).includes(fd))move.push(K);L.slice(1).forEach(f=>trash.push(Object.assign(f,{keep:K.name})))}
return {fd,folders:F.length,files:files.length,unique:G.size,trash,move,bytes:trash.reduce((s,f)=>s+(+f.size||0),0)}}
/* nettoyage : corbeille Drive (pas de suppression définitive) + regroupement dans OSS/Photos */
async function ggDupClean(S,prog){let t=0,m=0;const J={'Content-Type':'application/json'};
for(const f of S.trash){await ggFetch(GGF+'/'+f.id+'?fields=id',{method:'PATCH',headers:J,body:JSON.stringify({trashed:true})});t++;if(prog)prog(t,S.trash.length)}
for(const f of S.move){const rm=(f.parents||[]).filter(p=>p!==S.fd).join(',');await ggFetch(GGF+'/'+f.id+'?addParents='+S.fd+(rm?'&removeParents='+rm:'')+'&fields=id',{method:'PATCH',headers:J,body:'{}'});m++}
return {t,m}}
const ggMo=b=>b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' Mo':Math.max(1,Math.round(b/1024))+' Ko';
function ggDupDlg(){const d=$('#dlg');d.innerHTML='';d.className='sheet';d.appendChild(el('h2',null,'🧹 Doublons dans OSS/Photos'));
const bd=el('div','fb');d.appendChild(bd);const st=el('div','meta','Analyse du dossier OSS/Photos…');st.style.cssText='margin:10px 0;min-height:20px';bd.appendChild(st);
const f=el('div','row st-f'),b1=el('button','btn','‹ Retour'),b2=el('button','btn','Fermer');b1.onclick=()=>gDlg();b2.onclick=()=>d.close();f.append(b1,b2);d.appendChild(f);if(!d.open)d.showModal();
const note=(t,ar)=>{const n=el('div','meta',ar?bdx(t):t);if(ar)n.dir='rtl';n.style.margin='6px 0';bd.appendChild(n)};
ggDupScan().then(S=>{if(!d.open)return;
st.textContent=S.files+' photo(s) dans Drive · '+S.unique+' différente(s)'+(S.folders>1?' · '+S.folders+' dossiers « Photos »':'')+'.';
if(!S.trash.length&&!S.move.length){note('✔ ما كاين حتى شي صورة معاودة. Drive نقي.',1);return}
if(S.trash.length){note(S.trash.length+' copie(s) en trop ('+ggMo(S.bytes)+') : même contenu exact qu’une autre photo, qui elle est gardée.');
const ul=el('div','meta');ul.style.cssText='max-height:200px;overflow:auto;font-size:12px;margin:6px 0;padding:8px;border:1px solid var(--line,#ccc);border-radius:10px';
S.trash.slice(0,60).forEach(x=>ul.appendChild(el('div',null,'🗑 '+x.name+'  →  gardée : '+x.keep)));if(S.trash.length>60)ul.appendChild(el('div',null,'… et '+(S.trash.length-60)+' autre(s)'));bd.appendChild(ul)}
if(S.move.length)note(S.move.length+' photo(s) d’un autre dossier « Photos » seront rangées dans OSS/Photos.');
note('الصور المعاودة كيمشيو لـ « Corbeille » ديال Drive (تقدر ترجعهم حتى 30 يوم). نسخة وحدة من كل صورة كتبقى ديما.',1);
const go=el('button','btn pri',S.trash.length?'🧹 Mettre '+S.trash.length+' doublon(s) à la corbeille':'📁 Ranger dans OSS/Photos');go.style.cssText='width:100%;margin:8px 0;padding:13px;border-radius:12px';bd.appendChild(go);
go.onclick=()=>ask((S.trash.length?S.trash.length+' doublon(s) iront dans la corbeille Drive (récupérables 30 jours). Une copie de chaque photo reste dans OSS/Photos. ':'')+(S.move.length?S.move.length+' photo(s) seront rangées dans OSS/Photos. ':'')+'Continuer ?',async()=>{go.disabled=true;go.style.opacity=.6;
try{const r=await ggDupClean(S,(k,t)=>{st.textContent='Corbeille '+k+' / '+t+'…'});st.textContent='✔ '+r.t+' doublon(s) mis à la corbeille'+(r.m?', '+r.m+' photo(s) rangée(s)':'')+'.';go.remove();toast('Drive nettoyé ✔')}
catch(e){st.textContent='';info((e&&e.message)||'Erreur.');go.disabled=false;go.style.opacity=1}},S.trash.length?'Mettre à la corbeille':'Ranger')})
.catch(e=>{st.textContent='';info((e&&e.message)||'Erreur.')})}
/* bouton dans « Google Drive & Sheets », juste sous « Envoyer les photos » */
{const _g=gDlg;gDlg=function(){const r=_g.apply(this,arguments);try{const bd=$('#dlg .fb'),ph=[...bd.querySelectorAll('button')].find(b=>/Envoyer les photos/.test(b.textContent));
const b=el('button','btn','🧹 Nettoyer les doublons (OSS/Photos)');b.style.cssText='width:100%;margin:5px 0;padding:13px;border-radius:12px';b.onclick=()=>{if(ci&&ci.value.trim()!==ggCid()){try{localStorage.setItem('oss-gcid',ci.value.trim())}catch(_){}GG.tok=''}ggDupDlg()};
const ci=bd.querySelector('input[type=text]');if(ph)ph.after(b);else bd.appendChild(b)}catch(e){console.warn('ggDup btn',e)}return r}}

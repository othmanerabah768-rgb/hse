/* ===== v148 : Google Drive & Sheets ===== */
const GG={tok:'',exp:0,sc:'https://www.googleapis.com/auth/drive.file'};
const ggK=k=>'oss-g'+k+(WSID==='main'?'':'-'+WSID);
const ggGet=k=>{try{return localStorage.getItem(ggK(k))||''}catch(_){return ''}};
const ggSet=(k,v)=>{try{localStorage.setItem(ggK(k),v)}catch(_){}};
const ggCid=()=>{try{return localStorage.getItem('oss-gcid')||''}catch(_){return ''}};
function ggLoad(){return new Promise((ok,ko)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return ok();let s=document.getElementById('gsi');if(!s){s=document.createElement('script');s.id='gsi';s.src='https://accounts.google.com/gsi/client';s.async=true;document.head.appendChild(s)}
s.addEventListener('load',()=>ok());s.addEventListener('error',()=>ko(new Error('Connexion à Google impossible (internet ?).')));let n=0;const t=setInterval(()=>{if(window.google&&google.accounts&&google.accounts.oauth2){clearInterval(t);ok()}else if(++n>80){clearInterval(t);ko(new Error('Google ne répond pas.'))}},250)})}
async function ggToken(force){const cid=ggCid();if(!cid)throw new Error('Collez d’abord votre Client ID.');if(!force&&GG.tok&&Date.now()<GG.exp-60000)return GG.tok;
await ggLoad();return await new Promise((ok,ko)=>{const tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:GG.sc,callback:r=>{if(r&&r.access_token){GG.tok=r.access_token;GG.exp=Date.now()+(r.expires_in||3600)*1000;ggSet('on','1');ok(GG.tok)}else ko(new Error((r&&r.error_description)||(r&&r.error)||'Connexion refusée.'))},error_callback:e=>ko(new Error(e&&e.type==='popup_closed'?'Fenêtre Google fermée.':e&&e.type==='popup_failed_to_open'?'Le navigateur a bloqué la fenêtre Google.':'Connexion refusée.'))});tc.requestAccessToken({prompt:ggGet('on')?'':'consent'})})}
async function ggFetch(url,o,retry){const t=await ggToken();o=o||{};o.headers=Object.assign({},o.headers,{Authorization:'Bearer '+t});const r=await fetch(url,o);if(r.status===401&&!retry){GG.tok='';await ggToken(true);return ggFetch(url,o,1)}
if(!r.ok){let m='';try{const j=await r.json();m=(j.error&&(j.error.message||j.error))||''}catch(_){}throw new Error('Google : '+(m||r.status))}return r}
async function ggFolder(name,parent){const key='fd-'+name+(parent||'');let id=ggGet(key);if(id){try{const r=await ggFetch('https://www.googleapis.com/drive/v3/files/'+id+'?fields=id,trashed');const j=await r.json();if(!j.trashed)return id}catch(_){}}
const q="name='"+name+"' and mimeType='application/vnd.google-apps.folder' and trashed=false"+(parent?" and '"+parent+"' in parents":'');const r=await ggFetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id)&pageSize=1');const j=await r.json();
if(j.files&&j.files[0]){id=j.files[0].id}else{const c=await ggFetch('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:'application/vnd.google-apps.folder',parents:parent?[parent]:undefined})});id=(await c.json()).id}
ggSet(key,id);return id}
async function ggUp(name,blob,mime,parent,id,toMime){const meta={name};if(!id){meta.parents=[parent];if(toMime)meta.mimeType=toMime}const bd='oss'+Math.random().toString(36).slice(2),
body=new Blob(['--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+bd+'\r\nContent-Type: '+mime+'\r\n\r\n',blob,'\r\n--'+bd+'--']);
const u='https://www.googleapis.com/upload/drive/v3/files'+(id?'/'+id:'')+'?uploadType=multipart&fields=id,webViewLink';const r=await ggFetch(u,{method:id?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body});return await r.json()}
const ggWhen=t=>{const n=+t;return n?new Date(n).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'jamais'};
async function ggBackup(){const root=await ggFolder('OSS'),nm='OSS-sauvegarde'+(WSID==='main'?'':'-'+WSID)+'.json';const j=await ggUp(nm,new Blob([JSON.stringify(db)],{type:'application/json'}),'application/json',root,ggGet('bk')||'');ggSet('bk',j.id);ggSet('bkt',String(Date.now()));ggSet('bkl',j.webViewLink||'');return j}
async function ggRestore(){const id=ggGet('bk');if(!id)throw new Error('Aucune sauvegarde Drive trouvée sur cet appareil. Faites d’abord une sauvegarde.');const r=await ggFetch('https://www.googleapis.com/drive/v3/files/'+id+'?alt=media');const n=JSON.parse(await r.text());if(!Array.isArray(n.mat)||!Array.isArray(n.ec)||!Array.isArray(n.am))throw new Error('Fichier invalide.');return n}
async function ggSheets(){const root=await ggFolder('OSS'),bl=xlBuild(),j=await ggUp('OSS — Export '+today(),bl,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',root,'','application/vnd.google-apps.spreadsheet');ggSet('sh',j.webViewLink||'');ggSet('sht',String(Date.now()));return j}
function ggPhotos(){const out=[];const walk=(o,id,p)=>{if(typeof o==='string'){if(o.startsWith('data:image/')&&o.length>200)out.push({id:id||p,d:o});return}if(Array.isArray(o)){o.forEach((x,i)=>walk(x,id,p+'.'+i))}else if(o&&typeof o==='object'){const nid=o.id&&typeof o.id==='string'?o.id:id;Object.keys(o).forEach(k=>walk(o[k],nid,p+'.'+k))}};walk(db,'','db');return out}
const ggSig=d=>d.length+':'+d.slice(60,100)+d.slice(-40);
async function ggSendPhotos(prog){const L=ggPhotos();let seen=[];try{seen=JSON.parse(ggGet('ph')||'[]')}catch(_){}const S=new Set(seen),root=await ggFolder('OSS'),fd=await ggFolder('Photos',root);let n=0,k=0;
for(const x of L){const sg=ggSig(x.d);if(S.has(sg))continue;k++;if(prog)prog(k,L.length);const b=await (await fetch(x.d)).blob(),ext=(b.type.split('/')[1]||'jpg').replace('jpeg','jpg');const nm=String(x.id).replace(/[^A-Za-z0-9._-]+/g,'_').slice(0,60)+'-'+sg.length%1000+'-'+Math.random().toString(36).slice(2,6)+'.'+ext;await ggUp(nm,b,b.type||'image/jpeg',fd,'');S.add(sg);n++}
ggSet('ph',JSON.stringify([...S].slice(-3000)));ggSet('pht',String(Date.now()));return {n,total:L.length}}
function ggStatus(){return !ggCid()?'À configurer · Client ID':ggGet('bkt')?'Dernière sauvegarde : '+ggWhen(ggGet('bkt')):'Connecté · aucune sauvegarde encore'}
function gDlg(){const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';d.appendChild(el('h2',null,'☁️ Google Drive & Sheets'));
const bd=el('div','fb');d.appendChild(bd);try{ggLoad().catch(()=>{})}catch(_){}
const note=t=>{const n=el('div','meta',bdx(t));n.style.margin='6px 0';return n};
bd.appendChild(note('كتسجل الدخول بحساب Google ديالك فصفحة Google نفسها. التطبيق ما كيشوف لا كلمة السر ولا الإيميل، وكيوصل غير للملفات اللي صنع هو (دوسي OSS).'));
const lab=el('div','meta','Client ID (Google Cloud)');lab.style.marginTop='10px';bd.appendChild(lab);
const ci=el('input');ci.type='text';ci.placeholder='xxxx.apps.googleusercontent.com';ci.value=ggCid();ci.autocomplete='off';ci.style.cssText='width:100%;padding:12px;border-radius:10px;border:1px solid var(--line,#ccc);font:inherit';
ci.onchange=()=>{try{localStorage.setItem('oss-gcid',ci.value.trim())}catch(_){}GG.tok='';toast('Client ID enregistré ✔')};bd.appendChild(ci);
const st=el('div','meta','');st.style.cssText='margin:10px 0;min-height:20px';bd.appendChild(st);
const busy=(b,on)=>{b.disabled=on;b.style.opacity=on?.6:1};
const run=async(b,msg,fn)=>{if(ci.value.trim()!==ggCid()){try{localStorage.setItem('oss-gcid',ci.value.trim())}catch(_){}GG.tok=''}busy(b,1);st.textContent=msg;try{await fn();}catch(e){st.textContent='';info(e.message||'Erreur.')}finally{busy(b,0)}};
const act=(t,msg,fn,pri)=>{const b=el('button','btn'+(pri?' pri':''),t);b.style.cssText='width:100%;margin:5px 0;padding:13px;border-radius:12px';b.onclick=()=>run(b,msg,fn);bd.appendChild(b);return b};
const done=(m,link)=>{st.innerHTML='';st.appendChild(document.createTextNode(m+' '));if(link){const a=el('a',null,'Ouvrir');a.href=link;a.target='_blank';a.rel='noopener';st.appendChild(a)}};
act('💾 Sauvegarder maintenant sur Drive','Sauvegarde…',async()=>{const j=await ggBackup();done('✔ Sauvegarde envoyée ('+ggWhen(ggGet('bkt'))+').',j.webViewLink);toast('Sauvegarde Drive ✔')},1);
act('⬇️ Restaurer depuis Drive','Lecture de la sauvegarde…',async()=>{const n=await ggRestore();st.textContent='';ask('Remplacer toutes les données actuelles par la sauvegarde Drive ?',()=>{try{snapMaybe&&snapMaybe(true)}catch(_){}db=n;ensureIds();db.s=db.s||{ec:db.ec.length,am:db.am.length};save();d.close();render();toast('Données restaurées ✔')},'Remplacer')});
act('📊 Exporter vers Google Sheets','Création de la feuille…',async()=>{const j=await ggSheets();done('✔ Feuille créée.',j.webViewLink);toast('Google Sheets ✔')});
{const b=el('button','btn','🔗 Google Sheets lié (le Sheet ↔ l’app)');b.style.cssText='width:100%;margin:5px 0;padding:13px;border-radius:12px';b.onclick=()=>gsDlg();bd.appendChild(b)}
act('📷 Envoyer les photos vers Drive','Recherche des photos…',async()=>{const r=await ggSendPhotos((k,t)=>{st.textContent='Photo '+k+' / '+t+'…'});done(r.n?'✔ '+r.n+' photo(s) envoyée(s) dans OSS/Photos.':'Rien de nouveau : '+r.total+' photo(s) déjà envoyée(s).');});
bd.appendChild(note('الصور اللي تبعتات من قبل ما كتعاود تتبعت. الـ Sheet كيتصنع جديد فكل مرة (بتاريخ اليوم)، فدوسي OSS فـ Drive.'));
const f=el('div','row st-f'),b1=el('button','btn','‹ Retour'),b2=el('button','btn','Fermer');b1.onclick=()=>backupDlg('data');b2.onclick=()=>d.close();f.append(b1,b2);d.appendChild(f);if(!d.open)d.showModal()}

// Copie vide de l'application dans Drive (OSS/Application) : ZIP de tous les fichiers de l'app, sans données.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const os=require('os');const {execFileSync}=require('child_process');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const G={folders:[],up:[],patch:[]};
async function drive(route){const q=route.request(),u=new URL(q.url()),j=(x)=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(x)});
 if(u.pathname.startsWith('/upload/')){const b=q.postDataBuffer();G.up.push({m:q.method(),p:u.pathname,b});const id=u.pathname.split('/files/')[1]||('F'+G.up.length);return j({id,webViewLink:'https://drive.google.com/file/d/'+id})}
 if(u.pathname==='/drive/v3/files'&&q.method()==='GET')return j({files:[]});
 if(u.pathname==='/drive/v3/files'&&q.method()==='POST'){const d=JSON.parse(q.postData());G.folders.push(d);return j({id:'D-'+d.name})}
 if(q.method()==='PATCH'){G.patch.push(JSON.parse(q.postData()||'{}'));return j({id:'x'})}
 return j({id:u.pathname.split('/').pop(),trashed:false})}
function unzip(buf){const out={};let i=0;while(buf.readUInt32LE(i)===0x04034b50){const sz=buf.readUInt32LE(i+18),nl=buf.readUInt16LE(i+26),el=buf.readUInt16LE(i+28),n=buf.slice(i+30,i+30+nl).toString();const s=i+30+nl+el;out[n]=buf.slice(s,s+sz);i=s+sz}return out}
const zipOf=b=>{const s=b.indexOf(Buffer.from([0x50,0x4b,3,4]));return b.slice(s)};
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>console.log('pageerror',e.message));
 await c.route('https://www.googleapis.com/**',drive);
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof ggAppCopy==='function'&&typeof render==='function',null,{timeout:20000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{GG.tok='t';GG.exp=Date.now()+3600e3;localStorage.setItem('oss-gcid','x.apps.googleusercontent.com');db.ec.push({id:'E-SECRET',date:'2026-12-01',z:'Zone',desc:'DONNEE-PRIVEE-XYZ',g:'1',resp:'A',ech:'2026-12-02',st:'open'});save()});
 await p.evaluate(()=>gDlg());
 const btn=p.locator('#dlg button.app-copy');assert(await btn.count()===1,'bouton « Copie vide de l’application » dans Google Drive & Sheets');
 await btn.click();await p.waitForFunction(()=>localStorage.getItem('oss-gappv'),null,{timeout:15000});
 assert(G.folders.some(f=>f.name==='OSS')&&G.folders.some(f=>f.name==='Application'&&(f.parents||[])[0]==='D-OSS'),'dossier OSS/Application créé');
 const up=G.up[0];assert(up&&up.m==='POST'&&/OSS-application-vide\.zip/.test(up.b.toString('latin1').slice(0,400)),'fichier OSS-application-vide.zip envoyé');
 const z=unzip(zipOf(up.b));const names=Object.keys(z);
 ['index.html','sw.js','manifest.webmanifest','eagle-192.png','base.webp','LISEZ-MOI.txt'].forEach(n=>assert(names.includes('OSS/'+n),'le ZIP contient '+n));
 assert(z['OSS/index.html'].equals(fs.readFileSync(path.join(__dirname,'..','index.html'))),'index.html = la version publiée, octet par octet');
 assert(z['OSS/base.webp'].equals(fs.readFileSync(path.join(__dirname,'..','base.webp'))),'images intactes (binaire)');
 assert(!names.some(n=>z[n].includes('DONNEE-PRIVEE-XYZ')),'aucune donnée de l’utilisateur dans la copie');
 assert(G.patch.some(x=>/v\d+/.test(x.description||'')),'version notée dans la description Drive');
 assert(/OSS\/Application/.test(await p.textContent('#dlg')),'message de confirmation');
 // deuxième fois : même fichier remplacé, pas de doublon
 G.up=[];await p.evaluate(()=>ggAppCopy());assert(G.up.length===1&&G.up[0].m==='PATCH','copie suivante remplace le même fichier');
 // sauvegarde Drive : copie mise à jour seulement si la version a changé
 G.up=[];await p.evaluate(()=>ggBackup());await p.waitForTimeout(800);assert(G.up.length===1,'sauvegarde seule quand la copie est à jour');
 G.up=[];await p.evaluate(()=>{localStorage.setItem('oss-gappv','1')});await p.evaluate(()=>ggBackup());await p.waitForFunction(()=>localStorage.getItem('oss-gappv')===String(BUILD),null,{timeout:15000});
 assert(G.up.length===2,'après une mise à jour de l’app, la sauvegarde Drive rafraîchit aussi la copie');
 const s=await p.evaluate(()=>stIndex().some(r=>/Copie vide/.test(r[1])));assert(s,'trouvable dans la recherche des réglages');
 // la copie s'ouvre toute seule depuis le disque, vide
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'oss-copie-'));for(const n of names){const f=path.join(dir,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,z[n])}
 const c2=await br.newContext({serviceWorkers:'block'});const p2=await c2.newPage();const errs=[];p2.on('pageerror',e=>errs.push(e.message));
 await p2.goto('file://'+path.join(dir,'OSS','index.html'));
 await p2.waitForFunction(()=>typeof render==='function'&&typeof db==='object'&&db,null,{timeout:20000});await p2.waitForTimeout(1500);
 const e=await p2.evaluate(()=>({ec:db.ec.length,am:db.am.length,img:[...document.images].filter(i=>/\.webp/.test(i.src)).every(i=>i.complete&&i.naturalWidth>0)}));
 assert(e.ec===0&&e.am===0,'copie ouverte depuis le disque : application vide');
 assert(!errs.length,'aucune erreur à l’ouverture ('+errs.join(' | ')+')');
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

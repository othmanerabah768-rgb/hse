// v245 : photos Drive sans doublons. Drive simulé : l'envoi compare le contenu (MD5) avec ce qui est déjà dans OSS/Photos,
// et « Nettoyer les doublons » met les copies en trop à la corbeille (après confirmation) en gardant une copie de chaque photo.
const {chromium}=require('playwright');
const crypto=require('crypto');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const md5=b=>crypto.createHash('md5').update(b).digest('hex');
const img=n=>Buffer.concat([Buffer.from([0xff,0xd8,0xff,0xe0]),crypto.randomBytes(400+n)]);
const A=img(1),B=img(2),C=img(3),D=img(4);
const url=b=>'data:image/jpeg;base64,'+b.toString('base64');
const FOLDER='application/vnd.google-apps.folder';
const F={},up=[];let nid=0,t0=Date.parse('2026-01-01');
const add=o=>{const id='f'+(++nid);F[id]=Object.assign({id,trashed:false,createdTime:new Date(t0+nid*864e5).toISOString()},o);return id};
const root=add({name:'OSS',mimeType:FOLDER,parents:['root']});
const ph=add({name:'Photos',mimeType:FOLDER,parents:[root]});
const ph2=add({name:'Photos',mimeType:FOLDER,parents:[root]}); // 2e dossier « Photos » créé par un autre téléphone
const pic=(name,b,par)=>add({name,mimeType:'image/jpeg',parents:[par],md5Checksum:md5(b),size:String(b.length)});
const a1=pic('ECA-1-x1.jpg',A,ph),a2=pic('ECA-1-x2.jpg',A,ph),a3=pic('ECA-1-x3.jpg',A,ph2),b1=pic('AME-2.jpg',B,ph2),c1=pic('ECA-3.jpg',C,ph),c2=pic('ECA-3-b.jpg',C,ph);
const other=add({name:'OSS — Export',mimeType:'application/vnd.google-apps.spreadsheet',parents:[root]});
function list(q){let L=Object.values(F);const m=q.match(/name='([^']+)'/),p=q.match(/'([^']+)' in parents/);
 if(m)L=L.filter(f=>f.name===m[1]);if(/mimeType='application\/vnd.google-apps.folder'/.test(q))L=L.filter(f=>f.mimeType===FOLDER);if(p)L=L.filter(f=>f.parents.includes(p[1]));if(/trashed=false/.test(q))L=L.filter(f=>!f.trashed);
 return L.sort((a,b)=>a.createdTime.localeCompare(b.createdTime))}
async function drive(route){const r=route.request(),u=new URL(r.url()),j=(x,s)=>route.fulfill({status:s||200,contentType:'application/json',body:JSON.stringify(x)});
 if(r.headers().authorization!=='Bearer tok')return j({error:{message:'auth'}},401);
 if(u.pathname==='/upload/drive/v3/files'&&r.method()==='POST'){const buf=r.postDataBuffer(),bd=/boundary=(.+)$/.exec(r.headers()['content-type'])[1],s=buf.toString('latin1'),parts=s.split('--'+bd);
  const meta=JSON.parse(parts[1].split('\r\n\r\n')[1]),body=Buffer.from(parts[2].split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/,''),'latin1');
  const id=add({name:meta.name,mimeType:'image/jpeg',parents:meta.parents,md5Checksum:md5(body),size:String(body.length),appProperties:meta.appProperties});up.push(F[id]);return j({id,md5Checksum:F[id].md5Checksum})}
 const m=/^\/drive\/v3\/files\/?([^/]*)$/.exec(u.pathname);if(!m)return j({error:{message:'?'}},404);const id=m[1];
 if(!id&&r.method()==='GET'){const L=list(u.searchParams.get('q')||'');const n=+u.searchParams.get('pageSize')||100,st=+(u.searchParams.get('pageToken')||0);return j({files:L.slice(st,st+n),nextPageToken:st+n<L.length?String(st+n):undefined})}
 if(!id&&r.method()==='POST'){const o=JSON.parse(r.postData());return j({id:add({name:o.name,mimeType:o.mimeType,parents:o.parents||['root']})})}
 const f=F[id];if(!f)return j({error:{message:'notFound'}},404);
 if(r.method()==='GET')return j({id,trashed:f.trashed});
 if(r.method()==='PATCH'){const o=JSON.parse(r.postData()||'{}');if(o.trashed)f.trashed=true;const ad=u.searchParams.get('addParents'),rm=u.searchParams.get('removeParents');
  if(rm)f.parents=f.parents.filter(x=>!rm.split(',').includes(x));if(ad&&!f.parents.includes(ad))f.parents.push(ad);return j({id})}
 if(r.method()==='DELETE'){delete F[id];return j({})}
 return j({error:{message:'?'}},400)}
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>console.log('ERR pageerror',e.message));
 await c.route('https://www.googleapis.com/**',drive);
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>typeof ggDupScan==='function'&&typeof db==='object'&&db&&db.ec,null,{timeout:20000});await p.waitForTimeout(800);
 await p.evaluate(([a,c,d])=>{localStorage.setItem('oss-gcid','cid.apps.googleusercontent.com');GG.tok='tok';GG.exp=Date.now()+1e9;
  db.ec.unshift({id:'ECA-1',date:today(),desc:'a',st:'open',p1:a},{id:'ECA-3',date:today(),desc:'c',st:'open',p1:c,p2:a},{id:'ECA-4',date:today(),desc:'d',st:'open',p1:d});
  localStorage.removeItem(ggK('ph'))},[url(A),url(C),url(D)]);

 // 1) envoi : seule la photo D (nouvelle) part, même sans la liste du téléphone
 let r=await p.evaluate(()=>ggSendPhotos());
 assert(up.length===1&&up[0].md5Checksum===md5(D),'only the new photo is uploaded ('+up.length+')');
 assert(up[0].parents[0]===ph&&up[0].appProperties&&up[0].appProperties.md5===md5(D)&&/^ECA-4-/.test(up[0].name),'uploaded into OSS/Photos with its fingerprint');
 assert(r.n===1&&r.total===3,'result: 1 sent / 3 photos ('+JSON.stringify(r)+')');
 r=await p.evaluate(()=>ggSendPhotos());
 assert(up.length===1&&r.n===0,'sending again uploads nothing');

 // 2) analyse
 const S=await p.evaluate(async()=>{const S=await ggDupScan();return {trash:S.trash.map(f=>f.id),move:S.move.map(f=>f.id),files:S.files,unique:S.unique}});
 assert(S.files===7&&S.unique===4,'scan: 7 photos, 4 different ('+S.files+'/'+S.unique+')');
 assert(S.trash.sort().join()==[a2,a3,c2].sort().join(),'extras = 2 copies of A + 1 copy of C ('+S.trash+')');
 assert(S.move.join()===b1,'unique photo in the 2nd « Photos » folder gets moved');
 assert(Object.values(F).every(f=>!f.trashed),'scan changes nothing');

 // 3) dialogue : bouton, liste, confirmation
 await p.evaluate(()=>gDlg());await p.waitForTimeout(300);
 const btn=p.locator('#dlg button',{hasText:'Nettoyer les doublons'});
 assert(await btn.count()===1,'« Nettoyer les doublons » button in Google Drive dialog');
 await btn.click();await p.waitForTimeout(800);
 let txt=await p.locator('#dlg').innerText();
 if(process.env.SHOT)await p.locator('#dlg').screenshot({path:process.env.SHOT});
 assert(/7 photo\(s\) dans Drive · 4 différente\(s\)/.test(txt)&&/3 copie\(s\) en trop/.test(txt)&&/1 photo\(s\) d’un autre dossier/.test(txt),'dialog shows the summary');
 await p.locator('#dlg .btn.pri').click();await p.waitForTimeout(200);
 assert(Object.values(F).every(f=>!f.trashed)&&await p.locator('#cf[open]').count()===1,'nothing touched before confirming');
 await p.locator('#cf .btn',{hasText:'Annuler'}).click();await p.waitForTimeout(200);
 assert(Object.values(F).every(f=>!f.trashed),'cancel = nothing touched');
 await p.locator('#dlg .btn.pri').click();await p.waitForTimeout(200);
 await p.locator('#cf .btn.pri').click();await p.waitForTimeout(1000);
 txt=await p.locator('#dlg').innerText();
 assert(/3 doublon\(s\) mis à la corbeille, 1 photo\(s\) rangée\(s\)/.test(txt),'done message');
 assert(F[a2].trashed&&F[a3].trashed&&F[c2].trashed&&!F[a1].trashed&&!F[c1].trashed&&!F[b1].trashed,'only extras trashed, one copy of each kept');
 assert(Object.keys(F).length===nid,'nothing deleted for good (trash only)');
 assert(F[b1].parents.join()===ph,'photo moved into OSS/Photos');
 assert(!F[other].trashed&&!F[ph2].trashed&&!F[root].trashed,'other files and folders untouched');
 const live=Object.values(F).filter(f=>!f.trashed&&f.md5Checksum);
 assert([A,B,C,D].every(b=>live.filter(f=>f.md5Checksum===md5(b)).length===1),'each photo exactly once in Drive now');

 // 4) après nettoyage : Drive propre, rien à renvoyer
 const S2=await p.evaluate(async()=>{const S=await ggDupScan();return S.trash.length+S.move.length});
 assert(S2===0,'second scan: nothing left');
 r=await p.evaluate(()=>ggSendPhotos());assert(r.n===0&&up.length===1,'no re-upload after cleaning');
 await br.close()})().catch(e=>{console.log('FAIL',e.message);process.exitCode=1});

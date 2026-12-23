// v260 : liste des machines lue depuis un Excel (jamais dans le code), choix dans les formulaires, classement, Ossy. Machines fictives.
const {chromium}=require('playwright');const zlib=require('zlib');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
/* petit .xlsx compressé, comme celui d'Excel */
function zip(files){const L=[],C=[];let off=0;for(const [n,t] of files){const nb=Buffer.from(n),raw=Buffer.from(t),d=zlib.deflateRawSync(raw),h=Buffer.alloc(30),c=Buffer.alloc(46);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(8,8);h.writeUInt32LE(d.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(nb.length,26);
 c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(8,10);c.writeUInt32LE(d.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(nb.length,28);c.writeUInt32LE(off,42);L.push(h,nb,d);C.push(c,nb);off+=30+nb.length+d.length}
 const cd=Buffer.concat(C),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(files.length,8);e.writeUInt16LE(files.length,10);e.writeUInt32LE(cd.length,12);e.writeUInt32LE(off,16);return Buffer.concat([...L,cd,e])}
function xlsx(rows){const S=[],x=s=>s.replace(/&/g,'&amp;'),si=v=>{let i=S.indexOf(v);if(i<0)i=S.push(v)-1;return i};
 const b=rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>v?'<c r="'+'BCDE'[j]+(i+1)+'" t="s"><v>'+si(v)+'</v></c>':'').join('')+'</row>').join(''),ns=' xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
 return zip([['xl/worksheets/sheet1.xml','<worksheet'+ns+'><sheetData>'+b+'</sheetData></worksheet>'],['xl/sharedStrings.xml','<sst'+ns+'>'+S.map(s=>'<si><t>'+x(s)+'</t></si>').join('')+'</sst>']])}
const H=['Nom_Machine','Nom_Filiere','Activite_Zone','Magasin_Usine'],A='Usine A / Magasin A',C='Magasin C / Usine C';
const ROWS=[H,['ZETA 1','Métallurgie - Test','Câblage',A],['ZETA 11','Métallurgie - Test','Câblage',A],['OMEGA 2','Énergie BT','Armure',A],['LIGNE 1','Énergie MT','Isolation MT',C],['DUO','Domestique','Couronnage',A],['DUO','Énergie BT','Dévidage',A],[],['','Nom_Filiere','Magasin_Usine'],['','Énergie BT',A]];
(async()=>{const br=await chromium.launch();const c=await br.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof viewMch==='function'&&db&&db.ec,null,{timeout:20000});await p.waitForTimeout(1200);
 const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});await close();
 assert(await p.evaluate(()=>{trForm('ec');const n=/Machine :/.test($('#dlg').textContent);$('#dlg').close();return !n&&!pgSteps({k:['net'],a:{}}).includes('mch')}),'sans liste : formulaires inchangés');
 const imp=async(rows,name)=>{await p.evaluate(()=>goto_('mch'));await p.waitForTimeout(200);const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#main button:has-text("Excel")')]);await fc.setFiles({name:name||'m.xlsx',mimeType:'application/octet-stream',buffer:rows});await p.waitForTimeout(500)};
 await imp(Buffer.from('pas un excel'));assert(await p.evaluate(()=>mchAll().length===0),'mauvais fichier : rien ajouté');await close();
 await imp(xlsx(ROWS));
 const r=await p.evaluate(()=>mchAll().map(m=>[mchLbl(m),m.z]));
 assert(JSON.stringify(r)===JSON.stringify([['ZETA 1','Métallurgie'],['ZETA 11','Métallurgie'],['OMEGA 2','Énergie'],['LIGNE 1','Magasin C'],['DUO · Domestique','Domestique'],['DUO · Énergie BT','Énergie']]),'import, zones, doublons : '+JSON.stringify(r));
 await p.evaluate(()=>{const m=mchFind('OMEGA 2');m.z='ADV';m.zm=1;save()});const R2=ROWS.slice();R2.splice(1,0,['NOUVO 9','Domestique','X',A]);await imp(xlsx(R2));
 assert(await p.evaluate(()=>mchAll().length===7&&mchFind('omega2').z==='ADV'),'2e import : ajoute sans doubler, garde la zone corrigée');
 /* formulaire écart */
 await p.evaluate(()=>trForm('ec'));await p.fill('#dlg input[placeholder^="Taper le nom"]','ligne1');await p.click('#dlg .pick .pk:has-text("LIGNE 1")');
 await p.locator('#dlg button:has-text("P2")').first().click();await p.locator('#dlg textarea').first().fill('Carter absent');await p.click('#dlg .btn.pri:has-text("Enregistrer")');await p.waitForTimeout(300);
 const e=await p.evaluate(()=>db.ec[0]);assert(e.mch==='LIGNE 1'&&e.z==='Magasin C','écart : machine choisie, zone remplie : '+e.mch+' / '+e.z);await close();
 /* texte des anciens écarts */
 const t=await p.evaluate(()=>['Extincteur de zone zeta1 expiré','zone ZETA 11 encombrée','entre zeta 1 et omega 2','DUO bloquée','zetaa 1'].map(mchIn));
 assert(JSON.stringify(t)==='["ZETA 1","ZETA 11","","",""]','machine reconnue dans le texte seulement si sûre : '+JSON.stringify(t));
 const s=await p.evaluate(()=>{const b=db.ec.length;db.ec.unshift({id:'ECA-901',date:today(),z:'ADV',desc:'Fuite zeta 11',st:'open'},{id:'ECA-902',date:'2020-01-01',z:'ADV',desc:'Bruit',mch:'ZETA 11',st:'done'});const T=mchStats(),U=mchStats(addD(today(),-30)),f=n=>T.find(x=>x.n===n);
  const q=iagFind({type:'ecarts',machine:'zeta 11'}),q2=iagFind({type:'ecarts',machine:'inconnue 5'}),k=mchTool({});return {top:T[0].n,ec:f('ZETA 11').ec,op:f('ZETA 11').op,m:U.find(x=>x.n==='ZETA 11').ec,q:q.total,q2:!!q2.erreur,k:k.machines[0].machine,kn:k.total}});
 assert(s.top==='ZETA 11'&&s.ec===2&&s.op===1&&s.m===1,'classement et période '+JSON.stringify(s));assert(s.q===2&&s.q2&&s.k==='ZETA 11'&&s.kn===7,'Ossy : recherche et classement par machine');
 const a=await p.evaluate(()=>{IAG_ACT.creer_ecart.run({description:'Test IA',machine:'ligne 1',priorite:'2'},{});const x=db.ec[0];IAG_ACT.creer_travaux.run({service:'Maintenance',description:'Nettoyer',machine:'zeta 1',permis:['net','con']},{});const w=twAll()[0];return {m:x.mch,z:x.z,w:w.mch,wz:w.z,mz:w.pm.find(q=>q.k==='net').x.mz,mc:w.pm.find(q=>q.k==='con').x.mc}});
 assert(a.m==='LIGNE 1'&&a.z==='Magasin C'&&a.w==='ZETA 1'&&a.wz==='Métallurgie'&&a.mz==='ZETA 1'&&a.mc==='ZETA 1','Ossy crée avec la machine, permis pré-remplis '+JSON.stringify(a));
 /* permis guidé */
 const g=await p.evaluate(()=>{pgStart('');const st=pgGet();st.k=['net'];st.a={desc:'x'};pgPut(st);const c1=pgCur(st);pgAnswer('ligne1');const c2=pgCur(pgGet()),v=pgGet().a;pgPut(null);pgStart('permis nettoyage zeta 11');const w=pgGet().a;pgPut(null);return {c1,c2,m:v.mch,z:v.z,w:w.mch,wz:w.z}});
 assert(g.c1==='mch'&&g.c2==='svc'&&g.m==='LIGNE 1'&&g.z==='Magasin C'&&g.w==='ZETA 11','permis guidé : machine puis zone automatique '+JSON.stringify(g));
 const x=await p.evaluate(()=>{const S=xlSheets(),e=S.find(q=>q.name==='Écarts'),i=e.cols.findIndex(c=>c.h==='Machine');return i>=0&&e.rows.some(r=>r[i]==='LIGNE 1')});assert(x,'Excel : colonne Machine');
 const mg=await p.evaluate(()=>{const o=JSON.parse(JSON.stringify({mch:mchAll()})),a=JSON.parse(JSON.stringify(o)),b=JSON.parse(JSON.stringify(o));a.mch[0].z='A1';b.mch[1].z='B1';b.mch.push({u:'mch:q|',n:'Q'});const r=mrgDb(o,a,b).mch;return r.length===o.mch.length+1&&r[0].z==='A1'&&r[1].z==='B1'});assert(mg,'synchro : deux téléphones fusionnés');
 await p.evaluate(()=>goto_('mch'));await p.waitForTimeout(300);await p.locator('.mchi:has(b:text-is("ZETA 11"))').click();await p.waitForTimeout(200);assert(await p.evaluate(()=>/ZETA 11/.test($('#dlg h2').textContent)&&/Écarts \(2\)/.test($('#dlg').textContent)),'fiche machine');await close();
 await p.evaluate(()=>goto_('sst'));await p.waitForTimeout(300);assert(await p.evaluate(()=>/Machines/.test($('#main').textContent)),'tuile dans QHSE');
 assert(errs.length===0,'no page errors'+(errs.length?': '+errs.join(' | '):''));
 await br.close()})().catch(e=>{console.log('ERR',e);process.exitCode=1});

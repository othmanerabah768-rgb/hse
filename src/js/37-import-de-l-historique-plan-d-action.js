/* ===== v149 : import de l'historique (Plan d'action + pression RIA) ===== */
/* Ces données (noms, contacts, écarts) ne sont pas dans le code, qui est public : elles viennent d'un fichier choisi sur le téléphone. */
let IMPD={ec:[],am:[],pr:[]};
function impRead(t){const o=JSON.parse(t),L=k=>Array.isArray(o[k])?o[k].filter(x=>x&&typeof x==='object'):[];
if(!o||o.oss!=='historique')throw new Error('format');
return {ec:L('ec').filter(x=>x.date&&x.desc),am:L('am').filter(x=>x.date&&x.desc),pr:L('pr').filter(x=>x.d&&x.p),contacts:o.contacts||null}}
const impLoaded=()=>IMPD.ec.length+IMPD.am.length+IMPD.pr.length>0||!!IMPD.contacts;
function impKeys(){const lo=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const E=new Set([...db.ec,...db.am].map(x=>x.date+'|'+lo(x.desc))),P=new Set((db.pr||[]).map(x=>x.s+'|'+x.d+'|'+x.p));return {lo,E,P}}
function impCount(){const k=impKeys();return {ec:IMPD.ec.filter(o=>!k.E.has(o.date+'|'+k.lo(o.desc))).length,am:IMPD.am.filter(o=>!k.E.has(o.date+'|'+k.lo(o.desc))).length,pr:IMPD.pr.filter(o=>!k.P.has(o.s+'|'+o.d+'|'+o.p)).length}}
function impRun(){const k=impKeys();let a=0,b=0,c=0;db.pr=db.pr||[];
const add=(arr,kk,pre,L)=>arr.slice().sort((x,y)=>x.date.localeCompare(y.date)).forEach(o=>{const key=o.date+'|'+k.lo(o.desc);if(k.E.has(key))return;db.s[kk]++;const n=Object.assign({},o,{id:pre+String(db.s[kk]).padStart(3,'0'),imp:'h149'});db[kk].push(n);L()});
add(IMPD.ec,'ec','ECA-',()=>a++);add(IMPD.am,'am','AME-',()=>b++);
IMPD.pr.forEach(o=>{const key=o.s+'|'+o.d+'|'+o.p;if(k.P.has(key))return;k.P.add(key);db.pr.push(Object.assign({},o,{imp:'h149'}));c++});
impCtc();save();return {ec:a,am:b,pr:c}}
/* contacts du fichier : seulement si rien n'est déjà saisi dans l'app */
const impCtcNew=()=>{const c=IMPD.contacts;return !!(c&&((c.resp&&!ctcGet().resp)||((c.urg||[]).length&&!ctcGet().urg.length)))};
function impCtc(){const c=IMPD.contacts,o=ctcGet();if(!c)return;db.ctc={resp:o.resp||String(c.resp||''),urg:o.urg.length?o.urg:(c.urg||[]).map(String)}}
function impDlg(){const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';d.appendChild(el('h2',null,'📥 Importer l’historique'));
const bd=el('div','fb');d.appendChild(bd);const c=impCount();
const m=el('div','meta',bdx('Données de ton ancien fichier Excel. Rien n’est supprimé ni remplacé : on ajoute seulement ce qui n’existe pas déjà.'));m.style.margin='6px 0';bd.appendChild(m);
const fi=el('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';
fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{IMPD=impRead(r.result)}catch(_){toast('Ce fichier n’est pas un historique OSS');return}impDlg()};r.readAsText(f)};bd.appendChild(fi);
const pk=el('button','btn'+(impLoaded()?'':' pri'),impLoaded()?'📄 Choisir un autre fichier':'📄 Choisir le fichier OSS-historique.json');pk.style.cssText='width:100%;margin:8px 0;padding:13px;border-radius:12px';pk.onclick=()=>fi.click();bd.appendChild(pk);
if(impLoaded()){const ul=el('div','item');ul.innerHTML='<b>À ajouter</b><br>• Plan d’action (écarts) : '+c.ec+' / '+IMPD.ec.length+'<br>• Améliorations : '+c.am+' / '+IMPD.am.length+'<br>• Mesures de pression RIA : '+c.pr+' / '+IMPD.pr.length+(impCtcNew()?'<br>• Contacts SST':'');bd.appendChild(ul)}
const ctn=impCtcNew(),tot=c.ec+c.am+c.pr+(ctn?1:0);
if(!impLoaded()){}
else if(!tot){bd.appendChild(el('div','meta','✔ Tout est déjà importé.'))}
else{const b=el('button','btn pri','📥 Importer maintenant ('+tot+')');b.style.cssText='width:100%;margin:8px 0;padding:13px;border-radius:12px';
b.onclick=()=>{try{snapMaybe&&snapMaybe(true)}catch(_){}const r=impRun();d.close();render();toast('Importé : '+r.ec+' écarts · '+r.am+' améliorations · '+r.pr+' mesures ✔')};bd.appendChild(b);
bd.appendChild(el('div','meta','💡 Fais d’abord « Sauvegarder sur Drive ». Une copie de sécurité locale est aussi créée avant l’import.'))}
const f=el('div','row st-f'),b1=el('button','btn','‹ Retour'),b2=el('button','btn','Fermer');b1.onclick=()=>backupDlg('data');b2.onclick=()=>d.close();f.append(b1,b2);d.appendChild(f);if(!d.open)d.showModal()}

/* ===== v260 : Machines ===== */
/* Othman a donné la liste des machines de l'usine (Excel : machine, filière, activité, magasin). Le code est public :
   la liste n'y est pas, elle est lue depuis le fichier Excel choisi sur le téléphone et gardée dans db.mch (synchronisé).
   - on choisit la machine dans un écart, une amélioration, un incident, des travaux : la zone se remplit toute seule ;
   - les anciens écarts comptent aussi quand leur texte nomme clairement une seule machine ;
   - Ossy cherche par machine et connaît le classement. */
const mchAll=()=>Array.isArray(db.mch)?db.mch:[];
/* « TRO1 », « tro 1 », « M85-CU1 » : même écriture */
const mchN=s=>nrm(s).replace(/([a-z])(\d)/g,'$1 $2').replace(/(\d)([a-z])/g,'$1 $2').replace(/[^a-z0-9]+/g,' ').trim();
let _mchI=null;
/* index refait quand la liste change */
function mchIdx(){if(_mchI&&_mchI.src===db.mch)return _mchI;const L=mchAll();
 const c={};L.forEach(m=>{const k=mchN(m.n);c[k]=(c[k]||0)+1});
 return _mchI={src:db.mch,L,dup:k=>c[k]>1,T:Object.keys(c).filter(k=>k.length>=4).sort((a,b)=>b.length-a.length)}}
/* même nom dans deux filières : la filière fait partie du nom affiché */
const mchLbl=m=>mchIdx().dup(mchN(m.n))?m.n+' · '+m.f:m.n;
const mchFind=t=>{const k=mchN(t);if(!k)return null;const L=mchAll();return L.find(m=>mchN(mchLbl(m))===k)||(mchIdx().dup(k)?null:L.find(m=>mchN(m.n)===k))||null};
const mchCanon=t=>{const m=mchFind(t);return m?mchLbl(m):String(t||'').trim()};
/* machine d'un élément : celle choisie, sinon celle nommée dans le texte (une seule possible) */
function mchIn(txt){const I=mchIdx();let s=' '+mchN(txt)+' ';const R=[];I.T.forEach(k=>{if(s.includes(' '+k+' ')){R.push(k);s=s.split(' '+k+' ').join(' | ')}});
 return R.length===1&&!I.dup(R[0])?mchLbl(I.L.find(m=>mchN(m.n)===R[0])):''}
const mchOf=x=>!x?'':x.mch?mchCanon(x.mch):!mchAll().length?'':mchIn([x.desc,x.loc,x.mo,...(x.pm||[]).flatMap(p=>[(p.x||{}).mz,(p.x||{}).mc])].filter(Boolean).join(' | '));
function mchZone(f,s){const F=nrm(f),S=nrm(s),z=/(usine|magasin) c\b/.test(S)?'Magasin C':/(usine|magasin) b\b/.test(S)?'Magasin B':/\badv\b/.test(S+' '+F)?'ADV':/^metallurgie/.test(F)?'Métallurgie':/^energie/.test(F)?'Énergie':/^domestique/.test(F)?'Domestique':'';
 return zl().includes(z)?z:''}
/* ---- lire le fichier Excel (sans librairie) ---- */
async function xlsxRead(buf){const v=new DataView(buf),u=new Uint8Array(buf),td=new TextDecoder();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
 const F={};let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i>0;i--){const n=v.getUint16(p+28,true);F[td.decode(u.subarray(p+46,p+46+n))]={m:v.getUint16(p+10,true),c:v.getUint32(p+20,true),o:v.getUint32(p+42,true)};p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 const get=async k=>{const f=F[k];if(!f)return null;const a=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true),d=u.subarray(a,a+f.c);return new DOMParser().parseFromString(f.m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():td.decode(d),'text/xml')};
 const tx=n=>[...n.getElementsByTagNameNS('*','t')].filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join(''),ss=await get('xl/sharedStrings.xml'),S=ss?[...ss.getElementsByTagNameNS('*','si')].map(tx):[],out=[];
 for(const k of Object.keys(F).filter(k=>/^xl\/worksheets\/[^/]+\.xml$/.test(k)).sort()){const x=await get(k),R=[];
  [...x.getElementsByTagNameNS('*','row')].forEach(r=>{const L=[];[...r.getElementsByTagNameNS('*','c')].forEach((c,j)=>{const m=/^[A-Z]+/.exec(c.getAttribute('r')||''),i=m?[...m[0]].reduce((s,h)=>s*26+h.charCodeAt(0)-64,0)-1:j,t=c.getAttribute('t'),q=c.getElementsByTagNameNS('*','v')[0];L[i]=t==='inlineStr'?tx(c):t==='s'?S[+(q&&q.textContent)]||'':q?q.textContent:''});R.push(Array.from(L,s=>String(s||'').trim()))});out.push(R)}
 return out}
/* lignes sous l'en-tête « Nom_Machine | Nom_Filiere | Activite_Zone | Magasin_Usine », jusqu'à la première ligne sans machine ou un autre en-tête */
function mchParse(sheets){for(const R of sheets){const h=R.findIndex(r=>r.some(c=>/^nom[ _]?machine$|^machine$/.test(nrm(c))));if(h<0)continue;
  const ix=x=>R[h].findIndex(c=>x.test(nrm(c))),c=[ix(/^(nom[ _]?)?machine$/),ix(/filiere/),ix(/activite/),ix(/magasin|usine/)],g=(r,i)=>i<0?'':r[i]||'',L=[],K=new Set();
  for(const r of R.slice(h+1)){const n=g(r,c[0]);if(!n){if(r.some(Boolean))break;continue}const f=g(r,c[1]),u='mch:'+mchN(n)+'|'+mchN(f);if(K.has(u))continue;K.add(u);L.push({u,n,f,a:g(r,c[2]),s:g(r,c[3])})}
  if(L.length)return L}return []}
/* ajoute et met à jour ; ne supprime rien, ne touche pas à une zone corrigée à la main (zm) */
function mchMerge(L){const M=new Map(mchAll().map(m=>[m.u,m])),r={add:0,upd:0,same:0};db.mch=mchAll().slice();
 L.forEach(m=>{const o=M.get(m.u),z=mchZone(m.f,m.s);if(!o){db.mch.push(Object.assign({},m,{z}));r.add++;return}
  const w=Object.assign({},m,o.zm?{}:{z});if(Object.keys(w).some(k=>o[k]!==w[k])){Object.assign(o,w);r.upd++}else r.same++});_mchI=null;save();return r}
function mchPickFile(){const i=el('input');i.type='file';i.accept='.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';i.onchange=async()=>{const f=i.files[0];if(!f)return;let L=[];try{L=mchParse(await xlsxRead(await f.arrayBuffer()))}catch(e){console.warn('machines',e)}
  if(!L.length){info('Aucune machine trouvée. Le fichier doit être un Excel (.xlsx) avec une colonne « Nom_Machine ».');return}
  const r=mchMerge(L);logAdd('Machines · import '+L.length);render();toast(L.length+' machines lues : '+r.add+' ajoutée(s), '+r.upd+' mise(s) à jour ✔')};i.click()}
/* ---- champ « Machine » (formulaires) ---- */
function mchField(i,zone,onPick){const rs=el('div','pick');i.placeholder='Taper le nom de la machine…';i.autocomplete='off';
 const show=()=>{rs.innerHTML='';const q=mchN(i.value),z=zone();const ex=mchFind(i.value);if(ex&&mchLbl(ex)===i.value)return;
  const cnt=mchCount(),L=mchAll().filter(m=>!q||q.split(' ').every(w=>(' '+mchN(m.n+' '+m.f)).includes(' '+w))).map(m=>[m,(z&&m.z===z?1e4:0)+(cnt[mchLbl(m)]||0)]).sort((a,b)=>b[1]-a[1]||a[0].n.localeCompare(b[0].n,'fr',{numeric:true}));
  L.slice(0,q?30:8).forEach(([m])=>{const r=el('div','pk'),t=el('div','pkt');t.appendChild(el('b',null,m.n));r.append(t,el('div','meta',[m.f,m.a!==m.f&&m.a,m.z&&'🏭 '+m.z].filter(Boolean).join(' · ')));r.onclick=()=>{i.value=mchLbl(m);rs.innerHTML='';onPick(m)};rs.appendChild(r)});
  if(!L.length)rs.appendChild(el('div','meta','Pas dans la liste : le nom sera gardé tel quel.'))};
 /* nom écrit en entier sans toucher la liste : la zone se remplit aussi, si elle est vide */
 i.oninput=show;i.onfocus=show;i.addEventListener('blur',()=>{const m=mchFind(i.value);if(m&&!zone())onPick(m)});return rs}
openForm=(function(old){return function(o){
 if(mchAll().length&&Array.isArray(o.fields)&&!o.fields.some(f=>f.k==='mch')&&/écart|amélioration|incident/i.test(o.title||'')&&['desc'].includes(o.req)){const at=o.fields.findIndex(f=>f.k==='z');
  if(at>=0){o=Object.assign({},o,{fields:o.fields.slice()});o.fields.splice(at,0,{k:'mch',l:'Machine : la zone se remplit toute seule — facultatif',t:'mch',h:o.fields[at].h,fmt:mchCanon});if(o.fields[at+1].h)o.fields[at+1]=Object.assign({},o.fields[at+1],{h:''})}}
 return old.call(this,o)}})(openForm);
function mchSetZone(s,m){if(!s||!m.z)return;if(s.tagName==='SELECT'&&![...s.options].some(o=>o.value===m.z)){const o=el('option',null,m.z);o.value=m.z;s.appendChild(o)}s.value=m.z;s.dispatchEvent(new Event('sync'))}
/* ---- chiffres ---- */
const mchCount=()=>{const c={};[...db.ec,...incAll()].forEach(x=>{const k=mchOf(x);if(k)c[k]=(c[k]||0)+1});return c};
function mchStats(dep){const S={},ok=x=>!dep||String(x.date||'')>=dep,g=k=>S[k]=S[k]||{n:k,ec:0,op:0,lt:0,inc:0,tw:0,txt:0};mchAll().forEach(m=>{g(mchLbl(m)).m=m});
 const run=(L,f)=>L.filter(ok).forEach(x=>{const k=mchOf(x);if(!k)return;const s=g(k);if(!x.mch)s.txt++;f(s,x)});
 run(db.ec,(s,x)=>{s.ec++;if(x.st!=='done'){s.op++;if(late(x))s.lt++}});run(incAll(),s=>{s.inc++});run(twAll(),s=>{s.tw++});
 return Object.values(S).sort((a,b)=>(b.ec+b.inc)-(a.ec+a.inc)||b.op-a.op||a.n.localeCompare(b.n,'fr',{numeric:true}))}
/* ---- page Machines ---- */
function viewMch(m){const s=S.mch||(S.mch={q:'',f:'',p:''}),A=mchAll();
 m.appendChild(el('div','sub','Les machines de l’usine et leurs problèmes : écarts, incidents, travaux.'));
 if(!A.length){m.appendChild(emptyBox('Aucune machine. Choisis ton fichier Excel (colonnes Nom_Machine, Nom_Filiere, Activite_Zone, Magasin_Usine).','📄 Choisir le fichier Excel',mchPickFile));return}
 const dep=s.p?addD(today(),-s.p):'',T=mchStats(dep),hit=T.filter(x=>x.ec+x.inc),k=el('div','kpis'),K=(n,l,sb,bad)=>{const c=el('div','kpi'+(bad?' bad':''));c.append(el('div','n',String(n)),el('div','l',l),el('div','ks',sb));return c};
 const op=T.reduce((a,x)=>a+x.op,0),fl=new Set(A.map(x=>x.f).filter(Boolean));k.append(K(A.length,'Machines',fl.size+' filières',false),K(hit.length,'Avec un problème',s.p?s.p+' derniers jours':'depuis le début',false),K(op,'Écarts ouverts','sur des machines',op>0));m.appendChild(k);
 const pr=el('div','chips q qf');[['','Tout'],[30,'30 jours'],[90,'3 mois'],[365,'1 an']].forEach(([v,l])=>{const b=el('button',s.p===v?'on':'',l);b.type='button';b.onclick=()=>{s.p=v;render()};pr.appendChild(b)});
 const bar=el('div','bar'),q=el('input'),fs=el('select');q.type='search';q.placeholder='Rechercher…';q.value=s.q;[['','Toutes les filières'],...[...fl].sort((a,b)=>a.localeCompare(b,'fr')).map(f=>[f,f])].forEach(([v,l])=>{const o=el('option',null,l);o.value=v;fs.appendChild(o)});fs.value=s.f;bar.append(q,fs);
 const box=el('div','list');m.append(pr,bar,box);
 const draw=()=>{box.innerHTML='';const w=mchN(s.q),L=T.filter(x=>(!w||mchN([x.n,x.m&&x.m.f,x.m&&x.m.a].join(' ')).includes(w))&&(!s.f||x.m&&x.m.f===s.f)),mx=Math.max(1,...T.map(x=>x.ec+x.inc));
  if(!L.length)box.appendChild(emptyBox('Aucun résultat.'));
  L.forEach(x=>{const n=x.ec+x.inc,c=el('div','item mchi');c.style.borderLeft='5px solid '+(x.op?'#e03b3b':n?'#e08a1e':'#2a9d8f');const h=el('div');h.appendChild(el('b',null,x.n));if(n)h.appendChild(el('span','badge',n+' problème'+(n>1?'s':'')));c.appendChild(h);
   if(n){const b=el('div','mchb'),i=el('i');i.style.width=Math.round(100*n/mx)+'%';b.appendChild(i);c.appendChild(b)}
   c.appendChild(cps([x.m&&x.m.f,x.m&&x.m.z&&'🏭 '+x.m.z,!x.m&&'pas dans la liste',x.ec&&'⚠️ '+x.ec+' écart'+(x.ec>1?'s':'')+(x.op?' ('+x.op+' ouvert'+(x.op>1?'s':'')+')':''),x.lt&&'⏰ '+x.lt+' en retard',x.inc&&'🚨 '+x.inc+' incident'+(x.inc>1?'s':''),x.tw&&'🛠 '+x.tw+' travaux']));c.onclick=()=>mchDlg(x.n);box.appendChild(c)})};
 q.oninput=()=>{s.q=q.value;draw()};fs.onchange=()=>{s.f=fs.value;draw()};draw();
 const r=el('div','row'),b1=el('button','btn','＋ Machine'),b2=el('button','btn','📄 Mettre à jour depuis Excel');b1.onclick=()=>mchForm();b2.onclick=mchPickFile;r.append(b1,b2);m.appendChild(r);
 if(T.some(x=>x.txt))m.appendChild(el('div','note','Quand la machine n’a pas été choisie, elle est reconnue par son nom dans le texte de l’écart.'))}
function mchDlg(n){const o=mchFind(n),[d,bd]=twSheet('⚙️ '+n);if(o)bd.appendChild(el('div','meta',[o.f,o.a,o.s,o.z&&'🏭 '+o.z].filter(Boolean).join(' · ')));
 const sec=(t,L,row)=>{if(!L.length)return;bd.appendChild(el('div','fs',t+' ('+L.length+')'));L.slice().sort((a,b)=>(a.st==='done')-(b.st==='done')||String(b.date||'').localeCompare(String(a.date||''))).forEach(x=>{const c=el('div','pk'),[a,b,f]=row(x);c.append(el('b',null,a),el('div','meta',b));c.onclick=()=>{d.close();f()};bd.appendChild(c)})},mine=L=>L.filter(x=>mchOf(x)===n),stt=x=>(x.st==='done'?'✔ ':'')+frs(x.date||'');
 const E=mine(db.ec),A=mine(db.am),I=mine(incAll()),W=mine(twAll());
 sec('⚠️ Écarts',E,x=>[x.id+' · '+(x.desc||'').slice(0,90),stt(x),()=>trForm('ec',x)]);sec('🚨 Incidents',I,x=>[x.id+' · '+(x.desc||'').slice(0,90),stt(x)+' · '+(x.typ||''),()=>incForm(x)]);sec('💡 Améliorations',A,x=>[x.id+' · '+(x.desc||'').slice(0,90),stt(x),()=>trForm('am',x)]);sec('🛠 Travaux',W,x=>[(x.desc||x.svc||'').slice(0,90),stt(x)+' · '+(x.svc||''),()=>{S.twId=x.id;goto_('twd')}]);
 if(!E.length&&!A.length&&!I.length&&!W.length)bd.appendChild(emptyBox('Rien sur cette machine pour le moment.'));
 const r=el('div','row'),b1=el('button','btn pri','⚠️ Nouvel écart'),b2=el('button','btn',o?'✏️ Modifier':'＋ Ajouter à la liste'),b3=el('button','btn','Fermer');b1.onclick=()=>{d.close();trForm('ec',null,{mch:n,z:o?o.z:''})};b2.onclick=()=>{d.close();mchForm(o,o?null:{n})};b3.onclick=()=>d.close();r.append(b1,b2,b3);d.appendChild(r);if(!d.open)d.showModal()}
function mchForm(x,pre){const old=x?mchLbl(x):'';openForm({title:x?'Modifier la machine':'⚙️ Nouvelle machine',req:'n',v:Object.assign({},x||pre||{}),fields:[{k:'n',l:'Nom de la machine'},{k:'f',l:'Filière',list:'mchf'},{k:'a',l:'Activité'},{k:'s',l:'Magasin / usine'},{k:'z',l:'Zone dans OSS',t:'zone'}],
 check:v=>mchAll().some(m=>m!==x&&mchN(m.n)===mchN(v.n)&&mchN(m.f)===mchN(v.f))?'Cette machine existe déjà dans cette filière.':'',
 save:v=>{if(x){if(v.z!==x.z)v.zm=1;Object.assign(x,v);_mchI=null;const nw=mchLbl(x);if(nw!==old)[...db.ec,...db.am,...incAll(),...twAll()].forEach(e=>{if(e.mch===old)e.mch=nw})}else{if(!v.z)v.z=mchZone(v.f,v.s);else v.zm=1;v.u='mch:'+mchN(v.n)+'|'+mchN(v.f);if(mchAll().some(m=>m.u===v.u))v.u+='#'+uid();db.mch=[...mchAll(),v]}},
 del:x?()=>{db.mch=mchAll().filter(m=>m!==x)}:null})}
/* ---- Ossy ---- */
/* « gaineuse » → toutes les gaineuses ; « gaineuse 3 » → celle-là seulement */
function mchAsk(t){const m=mchFind(t);if(m)return [mchLbl(m)];const k=mchN(t);if(k.length<2)return [];return mchAll().filter(m=>(' '+mchN(m.n)+' ').includes(' '+k+' ')||(!/\d/.test(k)&&mchN(m.n).startsWith(k))).map(mchLbl)}
iagFind=(function(old){return function(a){a=Object.assign({},a||{});const t=String(a.machine||'').trim();delete a.machine;if(!t)return old(a);const M=new Set(mchAsk(t));
 if(!M.size)return {erreur:'machine « '+t+' » inconnue dans la liste'};if(!IAG_SRC[a.type])return old(a);
 const sv=IAG_SRC[a.type],keep=sv().filter(x=>M.has(mchOf(x)));IAG_SRC[a.type]=()=>keep;try{const r=old(a);if(r&&!r.erreur)r.machines=[...M];return r}finally{IAG_SRC[a.type]=sv}}})(iagFind);
function mchTool(a){const M=a.machine?new Set(mchAsk(a.machine)):null,f=nrm(a.filiere||''),j=+a.jours||0;if(!mchAll().length)return {erreur:'liste des machines pas encore importée (QHSE → Machines)'};
 const L=mchStats(j?addD(today(),-j):'').filter(x=>(!M||M.has(x.n))&&(!f||x.m&&nrm(x.m.f+' '+x.m.a).includes(f)));
 return {total:L.length,avec_probleme:L.filter(x=>x.ec+x.inc).length,machines:L.slice(0,25).map(x=>({machine:x.n,filiere:x.m&&x.m.f,zone:x.m&&x.m.z,ecarts:x.ec,ouverts:x.op,en_retard:x.lt,incidents:x.inc,travaux:x.tw}))}}
(function(){const T=n=>IAG_TOOLS.find(t=>t[0]===n),c=T('chercher'),mp=S_('Nom de la machine concernée, comme dit par l’utilisateur (ex. CORT 1). Facultatif.');
 if(c)c[2].machine=S_('Filtre machine (écarts, améliorations, incidents, travaux), ex. « GAINEUSE 3 ». Facultatif.');
 ['creer_ecart','creer_amelioration','creer_incident','creer_travaux'].forEach(n=>{const t=T(n),A=IAG_ACT[n];if(!t||!A)return;t[2].machine=mp;const g={creer_ecart:()=>db.ec[0],creer_amelioration:()=>db.am[0],creer_incident:()=>incAll()[0],creer_travaux:()=>twAll()[0]}[n],show=A.show,run=A.run,zn=a=>{const m=mchFind(a.machine);return m&&m.z?Object.assign({},a,{zone:m.z}):a};
  A.show=function(a){const r=show.call(this,zn(a));return a.machine?[...r,['Machine',mchCanon(a.machine)]]:r};
  A.run=function(a,x){const b=g(),r=run.call(this,zn(a),x),o=g();if(a.machine&&o&&o!==b){o.mch=mchCanon(a.machine);(o.pm||[]).forEach(p=>mchPm(p,o))}return r}});
 IAG_TOOLS.push(['machines','Liste des machines de l’usine et classement par nombre de problèmes (écarts, incidents, travaux). Pour « quelle machine a le plus de problèmes », « les machines de telle filière ».',{machine:S_('Nom ou début du nom (facultatif)'),filiere:S_('Filière ou activité (facultatif)'),jours:{type:'integer',description:'Période en jours (facultatif, sinon tout)'}},[]])})();
iagExec=(function(old){return async function(n,a,c,x,step){if(n!=='machines')return old.apply(this,arguments);step('⚙️ Je regarde les machines…');return mchTool(iagDeanonObj(a||{},c))}})(iagExec);
/* permis : « Machine / zone » et « équipement à consigner » déjà remplis */
function mchPm(p,x){if(!x||!x.mch)return p;const k={net:'mz',con:'mc'}[p.k];if(k&&!p.x[k])p.x[k]=x.mch;return p}
twNewPm=(function(old){return function(k,x){return mchPm(old(k,x),x)}})(twNewPm);

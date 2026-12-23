/* ===== Google Sheets (Apps Script) ===== */
const GS_K='oss-gs';
function gsCfg(){try{return JSON.parse(localStorage.getItem(GS_K)||'{}')}catch(_){return{}}}
function gsSave(o){try{localStorage.setItem(GS_K,JSON.stringify(o))}catch(_){}}
function gsPayload(tok){const S=xlSheets(),D=xlDash(S);return {token:tok,date:today(),sheets:S.map(s=>({name:s.name,tab:s.tab,cols:s.cols.map(c=>({h:c.h,w:c.w,c:c.c,f:c.f})),rows:s.rows,cf:s.cf,refs:gsRefs(s),late:(xlLate(s)||{}).f||'',fz:xlFz(s),dv:(s.dv||[]).map(d=>({c:d.c,o:d.o,s:d.s}))})),dash:{kpis:D.kpis,tables:D.tables,r1:D.r1,links:D.links}}}
async function gsSync(silent,noPull){if(!noPull&&gsCfg().v2!==false){try{await gsPull(true,1)}catch(_){}}
const c=gsCfg();if(!c.url||!c.tok){if(!silent)info('Configurez d’abord le lien et le code.');return false}
gsNewRef=0;const body=JSON.stringify(gsPayload(c.tok));if(gsNewRef)save();
try{const r=await fetch(c.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body,redirect:'follow'});const j=await r.json();
if(j.ok){c.last=new Date().toISOString();c.v2=!!j.data;c.ws=WSID;gsSave(c);if(j.data)gsBaseSet(j.data);if(!silent)info(j.data?'Google Sheets mis à jour ✅\n\nLes modifications faites dans le Sheet apparaîtront maintenant dans l’app (vérification chaque minute).':'Google Sheets mis à jour ✅\n\nPour voir dans l’app ce que vous modifiez dans le Sheet : collez le nouveau script (bouton 📋) et redéployez.');return true}
if(!silent)info(j.err==='token'?'Code incorrect : vérifiez le code secret.':'Erreur : '+(j.err||'inconnue'));return false}
catch(e){try{await fetch(c.url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body});c.last=new Date().toISOString();gsSave(c);if(!silent)info('Envoyé. Ouvrez Google Sheets pour vérifier (réponse non confirmée).');return true}
catch(e2){if(!silent)info('Envoi impossible (connexion ?).');return false}}}
function gsAuto(){const c=gsCfg();if(c.auto&&c.url&&c.tok&&(c.last||'').slice(0,10)!==today())setTimeout(()=>gsSync(true),6000)}
const GS_SCRIPT=`const TOKEN='CHOISISSEZ-UN-CODE-ICI';
function doPost(e){try{const d=JSON.parse(e.postData.contents);if(d.token!==TOKEN)return o_({ok:false,err:'token'});
if(d.action==='read')return o_({ok:true,v:2,data:read_(SpreadsheetApp.getActive())});
if(d.action==='pdf'){const fn=d.folder||'OSS Rapports',it=DriveApp.getFoldersByName(fn),fd=it.hasNext()?it.next():DriveApp.createFolder(fn),old=fd.getFilesByName(d.name);while(old.hasNext())old.next().setTrashed(true);const fl=fd.createFile(Utilities.newBlob(Utilities.base64Decode(d.b64),'application/pdf',d.name));return o_({ok:true,url:fl.getUrl()})}
const ss=SpreadsheetApp.getActive();let dash=ss.getSheetByName('Tableau de bord');if(!dash){dash=ss.insertSheet('Tableau de bord',0)}
d.sheets.forEach(function(sh){let w=ss.getSheetByName(sh.name);if(!w)w=ss.insertSheet(sh.name);
if(w.getFilter())w.getFilter().remove();w.clear();w.clearConditionalFormatRules();w.getRange(1,1,w.getMaxRows(),w.getMaxColumns()).clearDataValidations();const nc=sh.cols.length,nr=sh.rows.length;
w.getRange(1,1,1,nc).setValues([sh.cols.map(function(c){return c.h})]).setBackground('#17715A').setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
w.setRowHeight(1,36);w.setFrozenRows(1);w.setFrozenColumns(sh.fz?1:0);w.setHiddenGridlines(true);w.setTabColor('#'+sh.tab.slice(2));
sh.cols.forEach(function(c,i){w.setColumnWidth(i+1,Math.round(c.w*7.5))});
if(nr){const dc={};const vals=sh.rows.map(function(r){return r.map(function(c,i){if(c&&c.d!=null){dc[i]=1;return c.d}return c==null?'':c})});
const rg=w.getRange(2,1,nr,nc);rg.setValues(vals).setVerticalAlignment('top').setWrap(true).setBorder(true,true,true,true,true,true,'#D0D7D4',SpreadsheetApp.BorderStyle.SOLID);
sh.cols.forEach(function(c,i){const g=w.getRange(2,i+1,nr,1);if(c.c)g.setHorizontalAlignment('center');if(c.f)g.setNumberFormat(c.f)});Object.keys(dc).forEach(function(i){w.getRange(2,+i+1,nr,1).setNumberFormat('dd/mm/yyyy').setHorizontalAlignment('center')});
w.getRange(1,1,nr+1,nc).createFilter();
const rules=[];(sh.cf||[]).forEach(function(cf){const ci=sh.cols.findIndex(function(c){return c.h===cf.c});if(ci<0)return;const rr=w.getRange(2,ci+1,Math.max(nr,1),1);
cf.r.forEach(function(r){const col=[['#FDE0DC','#9C1C1C'],['#DDF3E4','#17603F'],null,['#FFEFD5','#8A4B00'],['#EEF1F5','#475467']][r.d];if(!col)return;rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextContains(r.t).setBackground(col[0]).setFontColor(col[1]).setRanges([rr]).build())})});
if(sh.late){const ei=sh.cols.findIndex(function(c){return c.h==='Échéance'});if(ei>=0)rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('='+sh.late).setBackground('#FDE0DC').setFontColor('#B42318').setBold(true).setRanges([w.getRange(2,ei+1,nr,1)]).build());rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('='+sh.late).setBackground('#FFF4F2').setRanges([w.getRange(2,1,nr,nc)]).build())}
rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=MOD(ROW(),2)=0').setBackground('#F4F7F6').setRanges([w.getRange(2,1,nr,nc)]).build());w.setConditionalFormatRules(rules)}dv_(w,sh,nr);ref_(w,sh,nc,nr)});
dash.clear();dash.clearConditionalFormatRules();dash.getCharts().forEach(function(c){dash.removeChart(c)});dash.setHiddenGridlines(true);dash.setTabColor('#0B4F3F');
for(let i=1;i<=12;i++)dash.setColumnWidth(i,i%3===1?150:90);
dash.getRange('A1').setValue('OSS · Tableau de bord QHSE / MLCI').setFontSize(20).setFontWeight('bold').setFontColor('#17715A');
dash.getRange('A2').setValue('Mis à jour le '+d.date+' · se recalcule à partir des feuilles de données').setFontColor('#555555');
d.dash.kpis.forEach(function(k,i){const r=4+Math.floor(i/4)*3,c=1+(i%4)*3;const a=dash.getRange(r,c,1,3).merge(),b=dash.getRange(r+1,c,1,3).merge();
const bad=k.bad&&k.v>0;dash.getRange(r,c).setFormula('='+k.f);a.setHorizontalAlignment('center').setVerticalAlignment('middle').setFontSize(26).setFontWeight('bold').setFontColor(bad?'#B84A12':'#17715A').setBackground(bad?'#FDEBE3':'#EEF4F2');
dash.getRange(r+1,c).setValue(k.lab);b.setHorizontalAlignment('center').setFontSize(10).setFontColor('#555555').setBackground(bad?'#FDEBE3':'#EEF4F2');dash.setRowHeight(r,46);dash.setRowHeight(r+2,8)});
(d.dash.links||[]).forEach(function(l,i){if(!i)dash.getRange(l.r-1,1).setValue('Accès rapide aux feuilles').setFontWeight('bold').setFontSize(12).setFontColor('#17715A');const g=dash.getRange(l.r,l.c+1,1,3).merge(),t=ss.getSheetByName(l.name);dash.getRange(l.r,l.c+1).setFormula('=HYPERLINK("#gid='+(t?t.getSheetId():0)+'","› '+l.name+'  ·  '+l.n+'")');g.setBackground('#EEF4F2').setFontColor('#17715A').setFontWeight('bold').setBorder(true,true,true,true,null,null,'#D0D7D4',SpreadsheetApp.BorderStyle.SOLID);dash.setRowHeight(l.r,24)});
const T=d.dash.tables;T.forEach(function(t){const r=t.r,c=t.c+1;dash.getRange(r,c).setValue(t.title).setFontWeight('bold').setFontSize(12).setFontColor('#17715A');
dash.getRange(r+1,c,1,t.heads.length).setValues([t.heads]).setBackground('#17715A').setFontColor('#ffffff').setFontWeight('bold');
t.rows.forEach(function(row,ri){row.forEach(function(cell,j){const g=dash.getRange(r+2+ri,c+j);if(cell&&cell.f)g.setFormula('='+cell.f);else g.setValue(cell);if(j)g.setHorizontalAlignment('center')})});
dash.getRange(r+1,c,t.rows.length+1,t.heads.length).setBorder(true,true,true,true,true,true,'#D0D7D4',SpreadsheetApp.BorderStyle.SOLID)});
const cr=T[0].r+2+Math.max(T[1].rows.length,T[2].rows.length,T[3].rows.length)+2;
function ch(t,type,cols,col,x,y,w,h,title){const b=dash.newChart().setChartType(type).setNumHeaders(1).setOption('title',title).setOption('colors',col).setPosition(x,y,0,0).setOption('width',w).setOption('height',h).setOption('legend',{position:cols>1?'bottom':'none'});
b.addRange(dash.getRange(t.r+1,t.c+1,t.rows.length+1,1));for(let k=1;k<=cols;k++)b.addRange(dash.getRange(t.r+1,t.c+1+k,t.rows.length+1,1));dash.insertChart(b.build())}
ch(T[1],Charts.ChartType.BAR,1,['#2383E3'],cr,1,520,320,'Écarts ouverts par zone');ch(T[2],Charts.ChartType.BAR,1,['#E03B3B'],cr,7,520,320,'Incidents par type');ch(T[3],Charts.ChartType.COLUMN,2,['#17715A','#B0B8B5'],cr+17,1,1040,320,'Écarts créés et clôturés par mois');
dash.activate();return o_({ok:true,v:2,data:read_(ss)})}catch(err){return o_({ok:false,err:String(err)})}}
function dv_(w,sh,nr){(sh.dv||[]).forEach(function(v){const ci=sh.cols.findIndex(function(c){return c.h===v.c});if(ci<0||!v.o||!v.o.length)return;const n=Math.max(nr,300);if(w.getMaxRows()<n+1)w.insertRowsAfter(w.getMaxRows(),n+1-w.getMaxRows());
w.getRange(2,ci+1,n,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(v.o,true).setAllowInvalid(!v.s).setHelpText(v.s?'Choisissez une valeur de la liste.':'Choisissez dans la liste ou tapez une nouvelle valeur.').build())})}
function ref_(w,sh,nc,nr){if(!sh.refs)return;w.getRange(1,nc+1).setValue('_oss');if(nr)w.getRange(2,nc+1,nr,1).setNumberFormat('@').setValues(sh.refs.map(function(r){return [r||'']}));w.hideColumns(nc+1)}
function read_(ss){const tz=ss.getSpreadsheetTimeZone(),o={};ss.getSheets().forEach(function(w){const v=w.getDataRange().getValues();if(!v.length)return;const h=v[0].map(String);if(h.indexOf('_oss')<0)return;
o[w.getName()]={h:h,rows:v.slice(1).map(function(r){return r.map(function(c){return c instanceof Date?Utilities.formatDate(c,tz,c.getFullYear()<1900?'HH:mm':'yyyy-MM-dd'):c})})}});return o}
function o_(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON)}`;
function gsDlg(){const d=$('#dlg');d.innerHTML='';d.className='';d.className='sheet';d.appendChild(el('h2',null,'📊 Google Sheets lié'));const bd=el('div','fb');d.appendChild(bd);const c=gsCfg();
const note=t=>{const n=el('div','meta',t);n.style.margin='6px 0';return n};
bd.appendChild(note(bdx('ملي تبدل شي حاجة فالـ Sheet (نص، تاريخ، statut…)، كتبان فالتطبيق بوحدها فدقيقة. والتطبيق كيصيفط ليه الجديد ديالو.')));
bd.appendChild(note('Une seule fois : 1) créez une feuille Google Sheets vide ; 2) menu Extensions → Apps Script ; 3) collez le script (bouton ci-dessous) et remplacez CHOISISSEZ-UN-CODE-ICI par un code de votre choix (ne le donnez à personne) ; 4) Déployer → Nouveau déploiement → Application Web → Exécuter en tant que : moi, Accès : tout le monde → copiez le lien. Collez ensuite ici le lien et le même code.'));
bd.appendChild(note('Script déjà installé ? Collez le nouveau script, puis Déployer → Gérer les déploiements → ✏️ → Version : Nouvelle version → Déployer (le lien ne change pas).'));
const cp=el('button','btn','📋 Copier le script');cp.onclick=async()=>{try{await navigator.clipboard.writeText(GS_SCRIPT);info('Script copié')}catch(_){info('Copie impossible')}};bd.appendChild(cp);
const u=el('input');u.placeholder='Lien de l’application Web (https://script.google.com/…)';u.value=c.url||'';u.style.cssText='width:100%;margin:8px 0;padding:10px;box-sizing:border-box';
const t=el('input');t.type='password';t.placeholder='Code choisi dans le script';t.value=c.tok||'';t.style.cssText='width:100%;margin:0 0 8px;padding:10px;box-sizing:border-box';bd.append(u,t);
const lb=el('label');lb.style.cssText='display:flex;gap:8px;align-items:center;margin:6px 0';const ck=el('input');ck.type='checkbox';ck.checked=!!c.auto;lb.append(ck,document.createTextNode('Envoyer automatiquement les données de l’app 1 fois par jour'));bd.appendChild(lb);
if(c.last)bd.appendChild(note('Dernier envoi : '+c.last.slice(0,10)+' '+c.last.slice(11,16)));
if(c.url)bd.appendChild(note(c.v2===true?'✅ Modifications du Sheet → app : actives (chaque minute'+(c.pull?' · dernière vérification '+c.pull.slice(11,16):'')+')':c.v2===false?'⚠️ Modifications du Sheet → app : mettez à jour le script (voir ci-dessus).':'Modifications du Sheet → app : faites un premier envoi.'));
const cur=()=>{const n={...gsCfg(),url:u.value.trim(),tok:t.value.trim(),auto:ck.checked};if(!/^https:\/\/script\.google\.com\//.test(n.url)){info('Lien invalide');return null}gsSave(n);return n};
const row=el('div','row'),go=el('button','btn pri','🔄 Enregistrer et synchroniser');go.onclick=async()=>{if(!cur())return;go.disabled=true;go.textContent='Envoi…';await gsSync(false);go.disabled=false;go.textContent='🔄 Enregistrer et synchroniser';gsDlg()};
const pl=el('button','btn','⬇️ Récupérer les modifications du Sheet');pl.onclick=async()=>{if(!cur())return;pl.disabled=true;await gsPull(false);pl.disabled=false};
const bk=el('button','btn','‹ Retour');bk.onclick=()=>gDlg();const cl=el('button','btn','Fermer');cl.onclick=()=>d.close();row.append(go,pl);d.appendChild(row);const r2=el('div','row');r2.append(bk,cl);d.appendChild(r2);if(!d.open)d.showModal()}

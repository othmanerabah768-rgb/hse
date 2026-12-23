/* ===== bandeaux de résumé + puces ===== */
const cps=a=>{const d=el('div','cps');a.filter(Boolean).forEach(x=>{const s=el('span',Array.isArray(x)&&x[1]?'w':null,Array.isArray(x)?x[0]:x);d.appendChild(s)});return d};
function ssBox(title,L){const d=el('div','ss');d.appendChild(el('h4',null,title));const g=el('div','g3s');L.forEach(([n,l,al])=>{const c=el('div',al?'hot':null);c.innerHTML='<b>'+n+'</b>'+l;g.appendChild(c)});d.appendChild(g);return d}
function stripFor(v){
const t=today(),cm=t.slice(0,7),ec=db.ec,am=db.am,O=ec.filter(x=>x.st!=='done'),OA=am.filter(x=>x.st!=='done'),inM=s=>(s||'').slice(0,7)===cm;
if(v==='ec')return ssBox('⚠️ Écarts',[[O.filter(x=>gr(x)===1).length,'P1 urgents',O.some(x=>gr(x)===1)],[O.length,'ouverts'],[ec.filter(x=>x.st==='done'&&inM(x.dd)).length,'clôturés ce mois']]);
if(v==='am')return ssBox('💡 Améliorations',[[OA.length,'ouvertes'],[am.filter(x=>x.st==='done').length,'réalisées'],[OA.filter(late).length,'en retard',OA.some(late)]]);
if(v==='pl'){const A=[...ec,...am],n=A.filter(x=>x.st==='done').length;return ssBox('📋 Plan d’action',[[A.length-n,'en cours'],[A.filter(late).length,'en retard',A.some(late)],[A.length?Math.round(n/A.length*100)+' %':'—','réalisé']])}
if(v==='mat'){const c=db.mat.filter(x=>{const k=st(x).k;return k==='rempl'||k==='reep'}).length;return ssBox('📦 Matériel',[[db.mat.length+c8n(),'équipements'],[uniq('z').length,'zones'],[c,'à traiter',c>0]])}
if(v==='cv'){const c={rempl:0,reep:0,soon:0};db.mat.forEach(x=>{const k=st(x).k;if(c[k]!=null)c[k]++});return ssBox('⏳ Cycle de vie',[[c.rempl,'à remplacer',c.rempl>0],[c.reep,'réépreuve',c.reep>0],[c.soon,'bientôt']])}
if(v==='pr'){const ms=(db.pr||[]).filter(x=>inM(x.d));return ssBox('💧 Pression RIA',[[ms.length,'mesures ce mois'],[ms.filter(x=>x.v<2.5).length,'sous 2,5 bar',ms.some(x=>x.v<2.5)],[REF.filter((_,i)=>nextPr(i).d<=t).length,'à faire',REF.some((_,i)=>nextPr(i).d<=t)]])}
if(v==='ck'){const s=S.ck.m||cm,d=CKN.filter((_,i)=>(db.ck||{})[s+'|'+i]).length,n=ec.filter(x=>CKN.includes(x.src)&&(x.date||'').slice(0,7)===s).length;return ssBox('✅ Checklists',[[d+'/'+CKN.length,'faites'],[Math.round(d/CKN.length*100)+' %','avancement'],[n,'écarts trouvés',n>0]])}
if(v==='nt'){const N=db.nt||[];return ssBox('📝 Mur d’idées',[[N.length,'notes'],[N.filter(x=>x.p).length,'épinglées'],[N.filter(x=>(x.d||'').slice(0,7)===cm).length,'ce mois']])}
if(v==='fl'){const L=ec.filter(x=>x.fi).length;return ssBox('📄 Fiches d’enquête',[[L,'fiches'],[O.filter(x=>!x.fi).length,'écarts sans fiche',O.some(x=>!x.fi)],[ec.filter(x=>x.fi&&inM(x.date)).length,'ce mois']])}
return null}

/* ===== export Excel (xlsx minimal) ===== */
const CRCT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zipStore(files){
const enc=new TextEncoder(),parts=[],cd=[];let off=0;const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
files.forEach(f=>{const nm=enc.encode(f.n),d=enc.encode(f.d),c=crc32(d);
const h=new Uint8Array([0x50,0x4b,3,4,20,0,0,8,0,0,0,0,0x21,0,...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),0,0]);
parts.push(h,nm,d);
cd.push(new Uint8Array([0x50,0x4b,1,2,20,0,20,0,0,8,0,0,0,0,0x21,0,...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(off)]),nm);
off+=h.length+nm.length+d.length});
const cs=cd.reduce((s,a)=>s+a.length,0),n=files.length;
return new Blob([...parts,...cd,new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(n),...u16(n),...u32(cs),...u32(off),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const xe=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
const xcol=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
function xlsxSheet(rows,widths){
const R=rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((v,ci)=>{const a=xcol(ci)+(ri+1);return typeof v==='number'?'<c r="'+a+'"><v>'+v+'</v></c>':'<c r="'+a+'" t="inlineStr"'+(ri===0?' s="1"':'')+'><is><t xml:space="preserve">'+xe(v)+'</t></is></c>'}).join('')+'</row>').join('');
return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+R+'</sheetData></worksheet>'}
function xlsxBlob(sheets){
const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',N='http://schemas.openxmlformats.org/';
const F=[{n:'[Content_Types].xml',d:H+'<Types xmlns="'+N+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'},
{n:'_rels/.rels',d:H+'<Relationships xmlns="'+N+'package/2006/relationships"><Relationship Id="rId1" Type="'+N+'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
{n:'xl/workbook.xml',d:H+'<workbook xmlns="'+N+'spreadsheetml/2006/main" xmlns:r="'+N+'officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xe(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'},
{n:'xl/_rels/workbook.xml.rels',d:H+'<Relationships xmlns="'+N+'package/2006/relationships">'+sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+N+'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+N+'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
{n:'xl/styles.xml',d:H+'<styleSheet xmlns="'+N+'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>'},
...sheets.map((s,i)=>({n:'xl/worksheets/sheet'+(i+1)+'.xml',d:xlsxSheet(s.rows,s.w)}))];
return zipStore(F)}
function exportXlsx(){
const stt=e=>e.st==='done'?'Réalisé':late(e)?'En retard':'En cours';
const ecR=[['N°','Date','Zone','Matériel','Emplacement','Description','Priorité','Action','Type d’action','Responsable','Échéance','Statut','Réalisé le','Source','Type d’événement']].concat(db.ec.map(e=>[e.id,e.date||'',e.z||'',e.m||e.mo||'',e.loc||'',e.desc||'',gr(e)||'',e.act||'',e.typ||'',e.resp||'',e.ech||'',stt(e),e.dd||'',e.src||'',e.evt||'NC SST']));
const amR=[['N°','Date','Zone','Description','Action','Responsable','Échéance','Statut','Réalisé le']].concat(db.am.map(e=>[e.id,e.date||'',e.z||'',e.desc||'',e.act||'',e.resp||'',e.ech||'',stt(e),e.dd||'']));
const prR=[['Zone','Date','Moment','Pression (bar)','Remarque']].concat((db.pr||[]).slice().sort((a,b)=>(a.d+a.p).localeCompare(b.d+b.p)).map(r=>[REF[r.s]?REF[r.s].n:'',r.d,r.p,r.v,r.o||'']));
const bl=xlsxBlob([{name:'Écarts',rows:ecR,w:[10,12,18,22,22,50,9,36,14,16,12,11,12,22,16]},{name:'Améliorations',rows:amR,w:[10,12,18,50,36,16,12,11,12]},{name:'Pression RIA',rows:prR,w:[20,12,12,14,36]}]);
const nm='OSS-export-'+today()+'.xlsx';
try{const f=new File([bl],nm,{type:bl.type});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}}catch(e){}
const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=nm;document.body.appendChild(a);a.click();a.remove();toast('Fichier Excel téléchargé')}

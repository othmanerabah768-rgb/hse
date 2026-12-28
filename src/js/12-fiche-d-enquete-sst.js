/* ===== Fiche d’enquête SST ===== */
const FIC={ref:'PS-01/FO-02',ver:'07',maj:'01/06/2021',emit:'Othmane Rabah',resp:['','Responsable SST'],anim:['Othmane Rabah','Animateur SST']};
/* responsable et numéros d'urgence : saisis dans l'app (db.ctc, synchronisé), jamais dans le code public */
const ctcGet=()=>{const c=(db&&db.ctc)||{};return {resp:String(c.resp||''),urg:Array.isArray(c.urg)?c.urg.filter(Boolean):[]}};
if(WSC.main)Object.defineProperty(FIC,'resp',{get:()=>[ctcGet().resp,'Responsable SST']});
function ctcDlg(after){const c=ctcGet(),d=el('dialog');d.className='ctcd';d.append(el('b',null,'☎️ Contacts SST'),el('div','meta','Ils apparaissent dans la fiche d’enquête et le plan de prévention.'));
const fld=(l,v,ph)=>{const i=el('input');i.value=v;i.placeholder=ph;d.append(el('label',null,l),i);return i};
const n=fld('Responsable SST',c.resp,'Prénom Nom'),t=el('textarea');t.rows=3;t.value=c.urg.join('\n');t.placeholder='Responsable sécurité : poste, téléphone';d.append(el('label',null,'Numéros d’urgence (un par ligne)'),t);
const f=el('div','row'),x=el('button','btn','Annuler'),ok=el('button','btn pri','Enregistrer');x.type=ok.type='button';f.append(x,ok);d.appendChild(f);
const end=()=>{d.close();d.remove()};x.onclick=end;d.oncancel=e=>{e.preventDefault();end()};
ok.onclick=()=>{db.ctc={resp:n.value.trim(),urg:t.value.split('\n').map(s=>s.trim()).filter(Boolean)};save();end();if(after)after()};
document.body.appendChild(d);d.showModal()}
if(!WSC.main){LOGO=WSC.logo||'';FIC.ref='';FIC.ver='';FIC.maj='';FIC.emit=(WSC.anim&&WSC.anim[0])||'';FIC.resp=[(WSC.resp&&WSC.resp[0])||'',(WSC.resp&&WSC.resp[1])||'Responsable SST'];FIC.anim=[FIC.emit,(WSC.anim&&WSC.anim[1])||'Animateur SST'];
const zz=(WSC.zones&&WSC.zones.length)?WSC.zones:['Zone principale'];ZONES.length=0;zz.forEach(z=>ZONES.push(z));ZONES.push('Non classé');CKN.length=0;zz.slice(0,12).forEach(z=>CKN.push(z));REF.length=0;((WSC.ria&&WSC.ria.length)?WSC.ria:['Point de mesure 1']).forEach((n,i)=>REF.push({n,t:'RIA',k:String(i+1)}));ARD.length=0;C8NAMES.length=0}
function profApply(){UNM=(PROF.name||'').trim().split(' ')[0];if(PROF.name){FIC.emit=PROF.name;FIC.anim[0]=PROF.name}}profApply();
const EVT=['Incident','Presque accident','NC SST','Réclamation'];
const fd=s=>s?String(s).split('-').reverse().join('/'):'';
const imgOf=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
async function drawFiche(e){
const W=1240,M=70,CW=W-2*M,fi=e.fi||{},logo=await imgOf(LOGO);
const mkc=h=>{const c=document.createElement('canvas');c.width=W;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,h);x.fillStyle='#000';x.strokeStyle='#000';return [c,x]};
let [c,x]=mkc(3600);
const F=(sz,st)=>{x.font=(st?st+' ':'')+sz+'px Arial, Helvetica, sans-serif'};
const T=(s,px,py,al)=>{x.textAlign=al||'left';x.fillText(s,px,py)};
const U=(s,px,py,sz,st)=>{F(sz||26,st);T(s,px,py);const w=x.measureText(s).width;x.fillRect(px,py+5,w,2);return w};
const DL=(px,py,w)=>{x.save();x.setLineDash([3,5]);x.lineWidth=1.5;x.beginPath();x.moveTo(px,py);x.lineTo(px+w,py);x.stroke();x.restore()};
const wrap=(tx,w)=>{const out=[];String(tx||'').split('\n').forEach(p=>{let l='';p.split(/\s+/).filter(Boolean).forEach(wd=>{const t=l?l+' '+wd:wd;if(x.measureText(t).width>w&&l){out.push(l);l=wd}else l=t});out.push(l)});return out};
/* en-tête */
const hy=50,hh=170;x.lineWidth=2;x.strokeRect(M,hy,CW,hh);x.beginPath();x.moveTo(M+240,hy);x.lineTo(M+240,hy+hh);x.moveTo(M+CW-270,hy);x.lineTo(M+CW-270,hy+hh);x.stroke();
if(logo){const k=Math.min(205/logo.width,135/logo.height);x.drawImage(logo,M+17,hy+(hh-logo.height*k)/2,logo.width*k,logo.height*k)}
const mx=M+240,mw=CW-240-270;F(36,'bold');T('Fiche d’enquête SST',mx+mw/2,hy+55,'center');
const ev=e.evt||'NC SST';
EVT.forEach((n,i)=>{const bx=mx+30+(i%2)*(mw/2-10),by=hy+98+Math.floor(i/2)*42;x.lineWidth=2;x.strokeRect(bx,by-20,24,24);if(n===ev)x.fillRect(bx+4,by-16,16,16);F(23);T(n,bx+36,by)});
F(22);const rx=M+CW-270+16;T(FIC.ref,rx,hy+48);T('Version : '+FIC.ver,rx,hy+88);T('Date de màj :',rx,hy+128);T(FIC.maj,rx,hy+158);
let y=hy+hh+62;
/* date, émetteur, zone */
let w=U('Date :',M,y);F(26);T(fd(e.date),M+w+14,y);
F(26,'bold');T('Emetteur : '+FIC.emit,M+CW,y,'right');
y+=56;w=U('Service/ Zone/ Machine:',M,y);F(26);const sv=wrap(fi.svc||'',CW-w-30);sv.forEach((l,i)=>T(l,M+w+16,y+i*36));y+=Math.max(0,sv.length-1)*36;
/* description */
y+=58;U('Description:',M,y);F(26);const ds=wrap(e.desc,CW-10),dn=Math.max(5,ds.length);
for(let i=0;i<dn;i++){y+=40;DL(M,y+8,CW);if(ds[i])T(ds[i],M+8,y)}
/* réunion */
y+=62;U('Emetteur :',M,y,24,'italic');y+=34;U('Réunion d’information',M,y,26);y+=22;
const cw3=[400,350,350],rows=[FIC.resp,FIC.anim,...(fi.part||[]).map(p=>[p.n,p.q])];while(rows.length<6)rows.push(['','']);
const th=42,rh=58;x.lineWidth=2;const ty=y;
let cx=M;F(26);cw3.forEach((cwid,i)=>{T(['Nom','Qualité','Signature'][i],cx+cwid/2,ty+32,'center');cx+=cwid});
rows.slice(0,6).forEach((r,j)=>{const ry=ty+th+j*rh;F(25);T(r[0]||'',M+cw3[0]/2,ry+38,'center');T(r[1]||'',M+cw3[0]+cw3[1]/2,ry+38,'center')});
const tH=th+6*rh;x.strokeRect(M,ty,CW,tH);cx=M;cw3.slice(0,2).forEach(cwid=>{cx+=cwid;x.beginPath();x.moveTo(cx,ty);x.lineTo(cx,ty+tH);x.stroke()});
for(let j=0;j<=6;j++){x.beginPath();x.moveTo(M,ty+th+j*rh);x.lineTo(M+CW,ty+th+j*rh);x.stroke()}
y=ty+tH+56;
/* causes */
U('Analyse des causes :',M,y);F(26);const cs=[];(fi.causes||'').split('\n').filter(s=>s.trim()).forEach(s=>wrap(s,CW-80).forEach((l,i)=>cs.push([i?'':'-',l])));
const cn=Math.max(4,cs.length);for(let i=0;i<cn;i++){y+=40;DL(M+50,y+8,CW-50);if(cs[i]){if(cs[i][0])T('-',M+20,y);T(cs[i][1],M+58,y)}}
/* actions */
y+=42;const aw=[440,280,190,190],ay=y,ah=80;x.lineWidth=2;
F(25);cx=M;['Les actions correctives et/ou','Responsable','Date','Date de'].forEach((s,i)=>{T(s,cx+aw[i]/2,ay+34,'center');cx+=aw[i]});
cx=M;['préventives engagées','','prévue','réalisation'].forEach((s,i)=>{if(s)T(s,cx+aw[i]/2,ay+64,'center');cx+=aw[i]});
F(25);const al=wrap(e.act,aw[0]-30),bodyH=Math.max(190,al.length*38+40),by0=ay+ah;
al.forEach((l,i)=>T(l,M+16,by0+40+i*38));
T(e.resp||'',M+aw[0]+aw[1]/2,by0+40,'center');T(fd(e.ech),M+aw[0]+aw[1]+aw[2]/2,by0+40,'center');T(fd(e.dd),M+aw[0]+aw[1]+aw[2]+aw[3]/2,by0+40,'center');
x.strokeRect(M,ay,CW,ah+bodyH);cx=M;aw.slice(0,3).forEach(cwid=>{cx+=cwid;x.beginPath();x.moveTo(cx,ay);x.lineTo(cx,ay+ah+bodyH);x.stroke()});
x.beginPath();x.moveTo(M,ay+ah);x.lineTo(M+CW,ay+ah);x.stroke();
y=ay+ah+bodyH+80;
const H=Math.max(1754,y+110),fy=H-90;
U('Animateur sécurité de la filière',M+40,fy,24,'italic');U('Responsable Sécurité',M+CW-40-x.measureText('Responsable Sécurité').width,fy,24,'italic');
const out=document.createElement('canvas');out.width=W;out.height=H;const ox=out.getContext('2d');ox.fillStyle='#fff';ox.fillRect(0,0,W,H);ox.drawImage(c,0,0,W,H,0,0,W,H);
ox.fillStyle='#666';ox.font='20px Arial, Helvetica, sans-serif';ox.textAlign='center';ox.fillText('Fiche n° '+e.id+' · éditée le '+new Date().toLocaleDateString('fr-FR')+' par '+FIC.emit,W/2,H-30);ox.textAlign='left';ox.fillStyle='#000';
const pages=[out];
/* pages photos */
const ph=[['Photo avant',e.p1],['Photo après',e.p2]].filter(p=>p[1]);
if(ph.length){const [pc,px]=mkc(1754);x=px;F(30,'bold');T('Photos · '+e.id+' · '+fd(e.date),M,90);
let py=150;for(const [lb,src] of ph){const im=await imgOf(src);F(26,'bold');T(lb,M,py);if(im){const k=Math.min(CW/im.width,(ph.length===1?1400:700)/im.height),iw=im.width*k,ih=im.height*k;x.drawImage(im,M+(CW-iw)/2,py+20,iw,ih);py+=ih+90}}
pages.push(pc)}
return pages}
function mkPdf(pgs){
const enc=new TextEncoder(),parts=[],offs=[];let len=0;
const push=u=>{parts.push(u);len+=u.length},S=s=>push(enc.encode(s));
S('%PDF-1.4\n');const n=pgs.length;
const obj=(i,fn)=>{offs[i]=len;S(i+' 0 obj\n');fn();S('endobj\n')};
obj(1,()=>S('<</Type/Catalog/Pages 2 0 R>>\n'));
obj(2,()=>S('<</Type/Pages/Count '+n+'/Kids['+pgs.map((_,i)=>(3+3*i)+' 0 R').join(' ')+']>>\n'));
pgs.forEach((c,i)=>{const PW=c._ls?841.89:595.28,PH=c._ls?595.28:841.89,s=Math.min(PW/c.width,PH/c.height),iw=c.width*s,ih=c.height*s,w=String(PW),h=String(PH),b=atob(c.toDataURL('image/jpeg',.88).split(',')[1]),u=new Uint8Array(b.length);for(let j=0;j<b.length;j++)u[j]=b.charCodeAt(j);
obj(3+3*i,()=>S('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+w+' '+h+']/Resources<</XObject<</Im0 '+(5+3*i)+' 0 R>>>>/Contents '+(4+3*i)+' 0 R>>\n'));
const ct='q '+iw.toFixed(2)+' 0 0 '+ih.toFixed(2)+' '+((PW-iw)/2).toFixed(2)+' '+(PH-ih).toFixed(2)+' cm /Im0 Do Q';obj(4+3*i,()=>S('<</Length '+ct.length+'>>\nstream\n'+ct+'\nendstream\n'));
obj(5+3*i,()=>{S('<</Type/XObject/Subtype/Image/Width '+c.width+'/Height '+c.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+u.length+'>>\nstream\n');push(u);S('\nendstream\n')})});
const N=3+3*n,xr=len;S('xref\n0 '+N+'\n0000000000 65535 f \n');for(let i=1;i<N;i++)S(String(offs[i]).padStart(10,'0')+' 00000 n \n');
S('trailer\n<</Size '+N+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
return new Blob(parts,{type:'application/pdf'})}
function viewFi(m){
const e=db.ec.find(a=>a.id===(S.fi||{}).id);if(!e){view='ec';return viewTr(m)}
const fi=e.fi=e.fi||{};if(fi.svc==null)fi.svc=[e.z,e.mch,e.m||e.mo].filter(Boolean).join(' · ');fi.causes=fi.causes||'';fi.part=fi.part||[{n:'',q:''},{n:'',q:''},{n:'',q:''},{n:'',q:''}];
const tb=el('div','tabs'),bk=el('button','chip','← Écarts');bk.onclick=()=>{view='ec';render();scrollTo(0,0)};tb.appendChild(bk);m.append(tb,el('div','sub',e.id+' · '+(e.desc||'')));
const prev=el('div','fprev');let cur=null,tmr;
const redraw=()=>{clearTimeout(tmr);tmr=setTimeout(async()=>{cur=await drawFiche(e);prev.innerHTML='';cur.forEach(c=>{c.className='fpg';prev.appendChild(c)})},250)};
const chg=fn=>v=>{fn(v);save();redraw()};
const fld=(l,i)=>{const b=el('div');b.append(el('label',null,l),i);return b};
const form=el('div','fform');
const se=el('select');EVT.forEach(n=>{const o=el('option',null,n);o.value=n;se.appendChild(o)});se.value=e.evt||'NC SST';se.onchange=()=>{e.evt=se.value;save();redraw()};form.appendChild(fld('Type de fiche',se));
const zi=el('input');zi.value=fi.svc;zi.oninput=()=>chg(v=>{fi.svc=v})(zi.value);form.appendChild(fld('Service / Zone / Machine',zi));
const ca=el('textarea');ca.rows=4;ca.placeholder='Une cause par ligne';ca.value=fi.causes;ca.oninput=()=>chg(v=>{fi.causes=v})(ca.value);form.appendChild(fld('Analyse des causes (une cause par ligne)',ca));
form.appendChild(el('label',null,'Réunion d’information ('+(FIC.resp[0]?FIC.resp[0]+' et ':'')+FIC.emit+' sont déjà inclus)'));
fi.part.forEach(p=>{const r=el('div','pr2'),a=el('input'),b=el('input');a.placeholder='Nom';b.placeholder='Qualité';a.value=p.n;b.value=p.q;a.oninput=()=>chg(v=>{p.n=v})(a.value);b.oninput=()=>chg(v=>{p.q=v})(b.value);r.append(a,b);form.appendChild(r)});
form.appendChild(el('div','meta','La description, l’action, le responsable, les dates et les photos viennent de l’écart (modifiables dans l’écart).'));
const row=el('div','row'),nm='Fiche-SST-'+e.id+'.pdf';
const mkb=async()=>{if(!cur)cur=await drawFiche(e);return mkPdf(cur)};
const dl=el('button','btn pri','⬇ Télécharger PDF');dl.onclick=async()=>{const bl=await mkb(),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=nm;document.body.appendChild(a);a.click();a.remove()};row.appendChild(dl);
if(navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'a.pdf',{type:'application/pdf'})]})){const sh=el('button','btn','Partager');sh.onclick=async()=>{try{await navigator.share({files:[new File([await mkb()],nm,{type:'application/pdf'})]})}catch(_){}};row.appendChild(sh)}
m.append(row,form,el('div','sec','Aperçu'),prev);redraw()}

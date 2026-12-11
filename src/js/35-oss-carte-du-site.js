/* ===== v156 : موقع OSS (carte du site) ===== */
const gmDays=()=>{const g=db.gm||(db.gm={}),ac=g._ac||(g._ac={s:today()});return Math.max(0,Math.round((new Date(today())-new Date(ac.s))/864e5))};
const gmReset=()=>{const g=db.gm||(db.gm={});(g._ac||(g._ac={})).s=today()};
function gmEvent(w){
const body=gmShell(LX('🚨 حدث فالموقع','🚨 Alerte sur le site')),fr=acFr(),g=db.gm,ev=g._ev||(g._ev={ok:0,ko:0});
const all=gmBuild(w).flat(),q=all[Math.floor(Math.random()*all.length)],L=(fr&&q.f)?q.f:q.a;
const sh=[...Array(L.o.length).keys()].sort(()=>Math.random()-.5),cd=sh.indexOf(L.c);let done=false;
const card=el('div','gmq');card.append(el('div','gmqn',LX('⚡ جاوب بسرعة باش تنقذ الموقع','⚡ Répondez vite pour sauver le site')),el('div','gmqt',gmT(L.q)));const ob=el('div','gmops');
sh.forEach((pi,k)=>{const b=el('button','gmo');b.type='button';b.append(el('span','gml',String.fromCharCode(65+k)),el('span','gmv',gmT(L.o[pi])));
b.onclick=()=>{if(done)return;done=true;const good=k===cd;[...ob.children].forEach((x,j)=>{x.disabled=true;x.classList.add(j===cd?'ok':j===k?'ko':'dim')});gmVib(good?18:[40,40,40]);
if(good){ev.ok++;try{confetti()}catch(_){}}else{ev.ko++;gmReset()}save();
const ex=el('div','gmex'+(good?' g':' b'));ex.append(el('b',null,good?LX('✔ نقذتي الموقع! 🛡️ ','✔ Site sauvé ! 🛡️ '):LX('💥 الحادث وقع، والعداد رجع لصفر. ','💥 L’incident a eu lieu, le compteur repart à zéro. ')),document.createTextNode(gmT(L.e||'')));card.appendChild(ex);
const nx=el('button','btn pri gmnx',LX('🏭 رجع للموقع','🏭 Retour au site'));nx.type='button';nx.onclick=gmHub;card.appendChild(nx);try{nx.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}};ob.appendChild(b)});
card.appendChild(ob);body.appendChild(card)}
const gmSh=(h,a)=>{const n=parseInt(h.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(a<0?x*(1+a):x+(255-x)*a)));return '#'+((1<<24)+(f(n>>16)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1)};
const GMK={'FF':'school','M':'office','E':'clinic','K':'lab','P':'work','45':'office','14':'eco','9':'lab','A':'depot','R':'tower','T':'court','G':'fire','C':'ware','S':'clinic','N':'school','F':'site','_h':'work','_d':'board'};
function gmBld(o,night){
const c=o.c,k=GMK[o.id]||'office',L=o.lvl,F=Math.max(1,Math.min(3,L)),dk=gmSh(c,-.35),lt=gmSh(c,.35),id='g'+o.id.replace(/\W/g,'');
const win=night?'#fde68a':'#cfe8ff',wl=night?'#fbbf24':'#8ec5ff';
let s='<svg viewBox="0 0 120 128" width="112" height="120" aria-hidden="true"><defs><linearGradient id="'+id+'b" x1="0" x2="1"><stop offset="0" stop-color="'+lt+'"/><stop offset=".6" stop-color="'+c+'"/><stop offset="1" stop-color="'+dk+'"/><\/linearGradient><linearGradient id="'+id+'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+win+'"/><stop offset="1" stop-color="'+wl+'"/><\/linearGradient><linearGradient id="'+id+'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+gmSh(c,-.15)+'"/><stop offset="1" stop-color="'+dk+'"/><\/linearGradient><\/defs>';
s+='<ellipse cx="60" cy="116" rx="50" ry="8" fill="rgba(0,0,0,.28)"/>';
if(L===0){ // chantier
s+='<rect x="16" y="104" width="88" height="10" rx="3" fill="#9ca3af"/><rect x="16" y="104" width="88" height="3" fill="#d1d5db"/>';
for(let i=0;i<5;i++)s+='<rect x="'+(22+i*18)+'" y="64" width="3" height="42" fill="#f59e0b"/>';
s+='<rect x="20" y="64" width="80" height="3" fill="#f59e0b"/><rect x="20" y="84" width="80" height="3" fill="#f59e0b"/><path d="M22 66L40 86M40 66L58 86M58 66L76 86M76 66L94 86" stroke="#f59e0b" stroke-width="2"/>';
s+='<rect x="92" y="30" width="4" height="40" fill="#facc15"/><rect x="60" y="30" width="40" height="4" fill="#facc15"/><path d="M66 34v14" stroke="#374151" stroke-width="1.5"/><rect x="62" y="48" width="9" height="6" fill="#ef4444"/>';
return s+'<\/svg>'}
const bw=k==='tower'?44:k==='ware'||k==='depot'?84:k==='school'||k==='court'?80:66,x0=60-bw/2,fh=22,bh=F*fh+12,y0=112-bh;
// roofs behind
if(k==='eco'){s+='<g transform="translate(96 40)"><rect x="-1.5" y="0" width="3" height="52" fill="#e5e7eb"/><g class="gmtb"><path d="M0 0L-3 -22L3 -22Z" fill="#fff"/><path d="M0 0L20 6L18 11Z" fill="#fff"/><path d="M0 0L-18 8L-16 13Z" fill="#fff"/><\/g><circle r="3" fill="#9ca3af"/><\/g>'}
if(k==='tower'){s+='<rect x="58" y="'+(y0-34)+'" width="3" height="34" fill="#9ca3af"/><circle cx="59.5" cy="'+(y0-36)+'" r="4" fill="#ef4444" class="gmbl"/><path d="M70 '+(y0-14)+'q10 -12 20 0z" fill="#e5e7eb" stroke="#9ca3af"/>'}
if(k==='fire'){s+='<rect x="'+(x0+bw-6)+'" y="'+(y0-30)+'" width="18" height="'+(bh+30)+'" fill="'+dk+'"/><rect x="'+(x0+bw-4)+'" y="'+(y0-22)+'" width="14" height="8" fill="url(#'+id+'w)"/><circle cx="'+(x0+bw+3)+'" cy="'+(y0-34)+'" r="5" fill="#ef4444" class="gmbl"/>'}
if(k==='work'){s+='<rect x="'+(x0+8)+'" y="'+(y0-30)+'" width="9" height="34" fill="#6b7280"/><rect x="'+(x0+6)+'" y="'+(y0-33)+'" width="13" height="5" fill="#4b5563"/><circle cx="'+(x0+12)+'" cy="'+(y0-42)+'" r="5" fill="rgba(255,255,255,.7)" class="gmsmk"/>'}
// body
s+='<rect x="'+x0+'" y="'+y0+'" width="'+bw+'" height="'+bh+'" rx="3" fill="url(#'+id+'b)" stroke="'+dk+'" stroke-width="1.2"/>';
// roof
if(k==='court'||k==='school'||k==='clinic'&&F>1){s+='<path d="M'+(x0-5)+' '+y0+'L60 '+(y0-20)+'L'+(x0+bw+5)+' '+y0+'Z" fill="url(#'+id+'r)" stroke="'+dk+'"/>'}
else if(k==='lab'){s+='<path d="M'+(60-22)+' '+y0+'A22 22 0 0 1 '+(60+22)+' '+y0+'Z" fill="url(#'+id+'w)" stroke="'+dk+'"/><rect x="'+(x0-3)+'" y="'+(y0-4)+'" width="'+(bw+6)+'" height="6" rx="2" fill="'+dk+'"/>'}
else if(k==='work'||k==='ware'||k==='depot'){const n=k==='work'?4:3,w=bw/n;for(let i=0;i<n;i++)s+='<path d="M'+(x0+i*w)+' '+y0+'L'+(x0+i*w)+' '+(y0-14)+'L'+(x0+(i+1)*w)+' '+y0+'Z" fill="'+dk+'"/>';s+='<rect x="'+(x0-3)+'" y="'+(y0-3)+'" width="'+(bw+6)+'" height="5" rx="2" fill="'+dk+'"/>'}
else{s+='<rect x="'+(x0-4)+'" y="'+(y0-6)+'" width="'+(bw+8)+'" height="8" rx="2" fill="'+dk+'"/><rect x="'+(x0-4)+'" y="'+(y0-6)+'" width="'+(bw+8)+'" height="2.5" fill="'+lt+'"/>'}
if(k==='eco')s+='<ellipse cx="'+(x0+14)+'" cy="'+(y0-8)+'" rx="10" ry="6" fill="#22c55e"/><ellipse cx="'+(x0+bw-16)+'" cy="'+(y0-8)+'" rx="12" ry="7" fill="#16a34a"/>';
// windows
for(let f=0;f<F;f++){const wy=y0+8+f*fh,n=k==='tower'?2:k==='ware'||k==='depot'?5:k==='court'?4:3;
for(let i=0;i<n;i++){const ww=k==='tower'?12:10,gap=(bw-8-n*ww)/(n+1);if(f===F-1&&k!=='ware'&&k!=='depot'&&Math.abs(x0+4+gap+(ww+gap)*i+ww/2-60)<8)continue;s+='<rect x="'+(x0+4+gap+(ww+gap)*i)+'" y="'+wy+'" width="'+ww+'" height="11" rx="1.5" fill="url(#'+id+'w)" stroke="'+dk+'" stroke-width=".8"/>'}}
// ground floor door
const dy=112-18;
if(k==='fire'||k==='ware'||k==='depot'){const n=k==='ware'?2:2;for(let i=0;i<n;i++){const dw=bw/n-8,dx=x0+4+i*(bw/n);s+='<rect x="'+dx+'" y="'+(dy-6)+'" width="'+dw+'" height="24" rx="2" fill="#e5e7eb" stroke="'+dk+'"/>';for(let r=0;r<5;r++)s+='<line x1="'+dx+'" x2="'+(dx+dw)+'" y1="'+(dy-6+r*5)+'" y2="'+(dy-6+r*5)+'" stroke="#9ca3af" stroke-width=".8"/>'}}
else s+='<rect x="54" y="'+dy+'" width="12" height="18" rx="2" fill="#92400e" stroke="'+dk+'"/><circle cx="63" cy="'+(dy+10)+'" r="1.2" fill="#fbbf24"/>';
if(k==='court'){for(let i=0;i<4;i++)s+='<rect x="'+(x0+8+i*17)+'" y="'+(y0+4)+'" width="5" height="'+(bh-4)+'" fill="#f1f5f9" stroke="#cbd5e1" stroke-width=".6"/>';s+='<rect x="'+(x0-4)+'" y="108" width="'+(bw+8)+'" height="5" fill="#e2e8f0"/>'}
if(k==='school'){s+='<rect x="52" y="'+(y0-36)+'" width="16" height="22" fill="'+lt+'" stroke="'+dk+'"/><circle cx="60" cy="'+(y0-27)+'" r="5" fill="#fff" stroke="'+dk+'"/><path d="M60 '+(y0-27)+'v-3M60 '+(y0-27)+'l2 1.5" stroke="#374151" stroke-width="1"/><path d="M52 '+(y0-36)+'L60 '+(y0-46)+'L68 '+(y0-36)+'Z" fill="'+dk+'"/>'}
if(k==='clinic')s+='<rect x="52" y="'+(y0+4)+'" width="16" height="16" rx="3" fill="#fff"/><path d="M58 '+(y0+6)+'h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#ef4444"/>';
if(k==='site'){s+='<g transform="translate(94 0)"><rect x="0" y="'+(y0-30)+'" width="4" height="'+(bh+30)+'" fill="#facc15"/><rect x="-34" y="'+(y0-30)+'" width="42" height="4" fill="#facc15"/><path d="M-26 '+(y0-26)+'v12" stroke="#374151"/><rect x="-30" y="'+(y0-14)+'" width="9" height="7" fill="#ef4444"/><\/g>'}
if(k==='board'){s+='<rect x="30" y="40" width="60" height="38" rx="4" fill="#fff" stroke="'+dk+'" stroke-width="3"/><rect x="38" y="78" width="4" height="30" fill="#6b7280"/><rect x="78" y="78" width="4" height="30" fill="#6b7280"/>'}
// emblem
s+='<circle cx="60" cy="'+(k==='board'?60:Math.max(10,y0-14))+'" r="11" fill="#fff" stroke="'+c+'" stroke-width="2.5"/><text x="60" y="'+((k==='board'?60:Math.max(10,y0-14))+5)+'" text-anchor="middle" font-size="14">'+o.e+'<\/text>';
if(L>=4)s+='<text x="94" y="'+(y0-12)+'" font-size="18" class="gmsp">⭐<\/text><text x="22" y="'+(y0-6)+'" font-size="13" class="gmsp">✨<\/text><path d="M'+(x0-4)+' '+(y0-6)+'h'+(bw+8)+'" stroke="#fbbf24" stroke-width="3"/>';
return s+'<\/svg>'}
function gmTree(x,y,t){const g=t?'#15803d':'#22c55e';return '<g transform="translate('+x+' '+y+')"><ellipse cx="0" cy="26" rx="12" ry="3" fill="rgba(0,0,0,.2)"/><rect x="-2" y="14" width="4" height="12" fill="#78350f"/>'+(t?'<path d="M0 -6L-11 16H11Z" fill="'+g+'"/><path d="M0 -14L-9 6H9Z" fill="'+gmSh(g,.15)+'"/>':'<circle cx="0" cy="8" r="12" fill="'+g+'"/><circle cx="-4" cy="4" r="7" fill="'+gmSh(g,.25)+'"/>')+'<\/g>'}
function gmSite(body){
const g=db.gm||(db.gm={}),vis=g._v||(g._v={}),fr=acFr(),H=new Date().getHours(),night=H>=19||H<6;
const nodes=GMW.map(x=>{const w=x[0],st=gmStars(w),mx=3*gmN(w),r=mx?st/mx:0;return {id:w,e:x[3],n:x[1],c:x[4],lvl:r>=1?4:r>=.66?3:r>=.33?2:st>0?1:0,sub:'⭐ '+st+'/'+mx,pr:r,go:()=>gmMap(w)}});
nodes.push({id:'_h',e:'🔍',n:LX('الورشة','Atelier'),c:'#0e7490',lvl:Math.min(3,gmHazDone())+(gmHazDone()>=HZ.length?1:0),sub:gmHazDone()+'/'+HZ.length,pr:gmHazDone()/HZ.length,go:()=>gmHaz()});
nodes.push({id:'_d',e:'🎯',n:LX('اللوحة','Tableau'),c:'#be123c',lvl:Math.min(3,gmStrk()),sub:'🔥 '+gmStrk(),pr:Math.min(1,gmStrk()/7),go:()=>gmDaily()});
const RH=190,rows=Math.ceil(nodes.length/3),TOP=130,HT=TOP+rows*RH+60,X=[19,50,81];
nodes.forEach((o,i)=>{const row=Math.floor(i/3),c=row%2?2-(i%3):i%3;o.x=X[c];o.y=TOP+row*RH+(i%2?18:0)});
const site=el('div','gmsite'+(night?' night':'')),H2=HT;site.style.height=H2+'px';
// fond : ciel, collines, route, décor
let bg='<svg class="gmbg" viewBox="0 0 100 '+H2+'" preserveAspectRatio="none"><defs><linearGradient id="gsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(night?'#0b1230':'#7dd3fc')+'"/><stop offset="1" stop-color="'+(night?'#1e2b55':'#e0f2fe')+'"/><\/linearGradient><\/defs><rect width="100" height="'+TOP+'" fill="url(#gsk)"/>';
bg+='<path d="M0 '+TOP+'L0 '+(TOP-38)+'Q14 '+(TOP-66)+' 28 '+(TOP-40)+'T58 '+(TOP-46)+'T100 '+(TOP-34)+'L100 '+TOP+'Z" fill="'+(night?'#1e3a5f':'#86b7a8')+'" opacity=".85"/><path d="M0 '+TOP+'L0 '+(TOP-18)+'Q20 '+(TOP-40)+' 40 '+(TOP-18)+'T80 '+(TOP-22)+'T100 '+(TOP-12)+'L100 '+TOP+'Z" fill="'+(night?'#163251':'#6aa56f')+'"/>';
bg+='<\/svg>';
const pts=nodes.map(o=>[o.x,o.y+66]);let pd='M'+pts[0][0]+' '+pts[0][1];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],my=(a[1]+b[1])/2;pd+=' C'+a[0]+' '+my+' '+b[0]+' '+my+' '+b[0]+' '+b[1]}
const rd='<svg class="gmbg" viewBox="0 0 100 '+H2+'" preserveAspectRatio="none"><path d="'+pd+'" class="rdA"/><path d="'+pd+'" class="rdB"/><path d="'+pd+'" class="rdC"/><\/svg>';
site.insertAdjacentHTML('beforeend',bg);
site.appendChild(el('div','gmgr'));site.lastChild.style.top=TOP+'px';
site.insertAdjacentHTML('beforeend',rd);
// décor : arbres, nuages, étoiles
let dc='';for(let r=0;r<rows;r++){[[3,0],[94,1],[8,1],[90,0]].forEach((p,j)=>{dc+='<span class="gmdc" style="left:'+p[0]+'%;top:'+(TOP+r*RH+30+j*62)+'px">'+'<svg width="30" height="42" viewBox="-14 -16 28 44">'+gmTree(0,0,p[1])+'<\/svg><\/span>'})}
site.insertAdjacentHTML('beforeend',dc);
site.appendChild(el('div','gmsun',night?'🌙':'☀️'));if(night){let st='';for(let i=0;i<22;i++)st+='<i style="left:'+((i*47)%97)+'%;top:'+((i*23)%(TOP-30)+6)+'px;animation-delay:'+(i%5)*.4+'s"><\/i>';site.insertAdjacentHTML('beforeend','<div class="gmst">'+st+'<\/div>')}
else{site.insertAdjacentHTML('beforeend','<span class="gmcl" style="top:18px;animation-duration:70s">☁️<\/span><span class="gmcl" style="top:56px;animation-duration:95s;animation-delay:-30s;font-size:26px">☁️<\/span>')}
[['👷',0],['🚚',1],['🧑‍🔧',2]].forEach((w,i)=>{const k=el('span','gmwk',w[0]);k.style.top=(TOP+60+i*RH*1.5)+'px';k.style.animationDuration=(15+i*6)+'s';k.style.animationDelay=(-i*5)+'s';site.appendChild(k)});
const pi=Math.min(+g._p||0,nodes.length-1),os=el('div','gmos'),oi=el('img');oi.alt='';oi.src=OSI.ok?'base.webp':OS_FULL;os.appendChild(oi);
const place=(o,fl)=>{os.style.left='calc('+o.x+'% '+(o.x>50?'- 66px':'+ 66px')+')';os.style.top=(o.y+30)+'px';if(fl!=null)oi.style.transform=fl?'scaleX(-1)':''};place(nodes[pi]);
let busy=false,cur=pi;
const walk=(o,i,cb)=>{busy=true;g._p=i;place(o,o.x<nodes[cur].x);cur=i;gmVib(10);os.classList.add('mv');setTimeout(()=>{os.classList.remove('mv');if(OSI.ok)oi.src='cheer.webp';setTimeout(()=>{busy=false;cb()},260)},900)};
const evN=(Date.now()-(+g._evt||0)>6e5)&&Math.random()<.8?nodes[Math.floor(Math.random()*GMW.length)]:null;if(evN)g._evt=Date.now();
nodes.forEach((o,i)=>{const fog=o.lvl===0&&!vis[o.id]&&o.id[0]!=='_';o.fog=fog;
const b=el('button','gmbd'+(fog?' fog':'')+(o.lvl>=4?' max':''));b.type='button';b.style.left=o.x+'%';b.style.top=o.y+'px';b.style.setProperty('--c',o.c);b.setAttribute('aria-label',o.n);
const pl=el('div','gmpz');b.appendChild(pl);const art=el('div','gmart');art.innerHTML=gmBld({id:o.id,c:o.c,e:o.e,lvl:fog?0:Math.max(1,o.lvl)},night);b.appendChild(art);
if(fog)b.insertAdjacentHTML('beforeend','<svg class="gmfogs" viewBox="0 0 120 100" aria-hidden="true"><g fill="#fff"><ellipse cx="40" cy="62" rx="34" ry="22" opacity=".92"/><ellipse cx="78" cy="56" rx="36" ry="24" opacity=".95"/><ellipse cx="58" cy="40" rx="30" ry="22" opacity=".95"/><ellipse cx="96" cy="72" rx="22" ry="14" opacity=".9"/><\/g><\/svg>');
const pn=el('div','gmnp');pn.append(el('b',null,o.n));const pb=el('div','gmpb'),pf=el('i');pf.style.width=Math.round((fog?0:o.pr)*100)+'%';pb.appendChild(pf);pn.append(pb,el('small',null,fog?LX('؟ ضباب','? brouillard'):o.sub));b.appendChild(pn);
if(evN&&evN===o){const al=el('span','gmal');al.innerHTML='<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="17" fill="#ef4444"/><circle cx="20" cy="20" r="17" fill="none" stroke="#fff" stroke-width="2.5"/><rect x="18" y="9" width="4" height="14" rx="2" fill="#fff"/><circle cx="20" cy="29" r="2.6" fill="#fff"/><\/svg>';al.onclick=ev=>{ev.stopPropagation();if(busy)return;walk(o,i,()=>gmEvent(o.id))};b.appendChild(al)}
b.onclick=()=>{if(busy)return;walk(o,i,()=>{if(o.fog){vis[o.id]=1;save()}o.go()})};site.appendChild(b)});
site.appendChild(os);
const hd=el('div','gmsh'),ev=g._ev||{ok:0,ko:0};hd.append(el('span','gmacc','🟢 '+gmI(gmDays())+LX(' أيام بلا حادث',' j sans accident')),el('small',null,'🛡️ '+gmI(ev.ok)+' · 💥 '+gmI(ev.ko)));
body.appendChild(hd);body.appendChild(site);
body.appendChild(el('div','gmin',LX('ضغط على مبنى باش Ossy يمشي ليه. المباني كتبنى وتكبر بالنجوم، وكل ما تبان 🚨 جاوب بسرعة باش تنقذ الموقع. وأي نورم أو درس جديد كيتزاد، كيبان مبنى فيه ولا مرحلة جديدة فمبناه.','Touchez un bâtiment : Ossy s’y rend. Les bâtiments se construisent et grandissent avec vos étoiles ; quand une alerte apparaît, répondez vite pour sauver le site. Toute nouvelle norme ou leçon ajoutée apparaît ici.')));
}
function gmHub(){
const body=gmShell(LX('🏔️ مغامرة QHSE','🏔️ Aventure QHSE')),r=gmRank();
const rk=el('div','gmrk rk'+GMR.reduce((a,x,i)=>gmTotal()>=x[0]?i:a,0));rk.append(el('span','gmre',r.e),(()=>{const t=el('div','gmrt');t.append(el('b',null,r.n),el('small',null,gmI('⭐ '+r.t+' / '+gmMax())+(r.nx!=null?' · '+LX('الرتبة الجاية: ','Prochain rang : ')+r.nn+' '+gmI('('+r.nx+'⭐)'):LX(' · أعلى رتبة 🎉',' · Rang maximum 🎉'))));const bar=el('div','gmbar'),f=el('div');f.style.width=(r.nx!=null?Math.round((r.t-r.from)/(r.nx-r.from)*100):100)+'%';bar.appendChild(f);t.appendChild(bar);return t})());body.appendChild(rk);{const hr=el('div','gmhrow');hr.append(gmHBar(),el('small',null,(()=>{const n=gmHn(),nx=gmNxt();return n>=GMH?LX('القلوب: '+gmI(n+' / '+GMH)+' · كل غلطة كتنقص قلب','Cœurs : '+gmI(n+' / '+GMH)+' · chaque erreur en retire un'):LX('القلوب: '+gmI(n+' / '+GMH)+' · ❤️ جديد من بعد '+gmI(gmMin(nx))+' د','Cœurs : '+gmI(n+' / '+GMH)+' · ❤️ dans '+gmI(gmMin(nx)+' min'))})()));body.appendChild(hr)}
try{body.appendChild(gmGoCard())}catch(_){}try{body.appendChild(gmWorkCard())}catch(_){}
gmHubX(body);
gmSite(body)}
function gmNextStage(){const g=db.gm||(db.gm={}),lw=g._lw&&GMW.find(x=>x[0]===g._lw.w)?g._lw.w:null;
const left=w=>{const W=gmWd(w),n=gmN(w);for(let i=0;i<n;i++)if(!(W.s[i]>0))return i;return -1};
const order=lw?[lw,...GMW.map(x=>x[0]).filter(x=>x!==lw&&gmDone(x)>0),...GMW.map(x=>x[0]).filter(x=>gmDone(x)===0)]:[...GMW.map(x=>x[0]).filter(x=>gmDone(x)>0),...GMW.map(x=>x[0]).filter(x=>gmDone(x)===0)];
for(const w of order){const i=left(w);if(i>=0)return {w,si:i}}return null}
function gmGoCard(){const nx=gmNextStage(),c=el('button','gmgo');c.type='button';
if(!nx){c.append(el('span','gmgoe','🏆'),(()=>{const t=el('div','gmgot');t.append(el('b',null,LX('كملتي كاع العوالم!','Tous les mondes terminés !')),el('small',null,LX('دوز الامتحان النهائي ولا جيب 3 نجوم فكل مرحلة','Passez l’examen final ou visez 3 étoiles partout')));return t})());c.onclick=()=>gmExam();return c}
const ks=GMW.find(x=>x[0]===nx.w),n=gmN(nx.w),boss=nx.si===n-1,fresh=!gmTotal();c.style.setProperty('--c',ks[4]);
c.append(el('span','gmgoe',ks[3]),(()=>{const t=el('div','gmgot');t.append(el('b',null,(fresh?LX('▶ ابدا اللعب','▶ Commencer'):LX('▶ كمل','▶ Continuer'))),el('small',null,gmI(ks[1])+' · '+(boss?LX('الامتحان 👑','Examen 👑'):LX('المرحلة ','Étape ')+gmI((nx.si+1)+' / '+n))));const bar=el('div','gmgob'),f=el('i');f.style.width=Math.round(gmDone(nx.w)/n*100)+'%';bar.appendChild(f);t.appendChild(bar);return t})(),el('span','gmgoa','›'));
c.onclick=()=>{const g=db.gm||(db.gm={}),v=g._v||(g._v={});if(!v[nx.w]){v[nx.w]=1;save()}gmPlay(nx.w,nx.si)};return c}
function gmMap(w){
const ks=GMW.find(x=>x[0]===w),S_=gmBuild(w),n=S_.length,W=gmWd(w),done=gmDone(w);
const body=gmShell(ks[3]+' '+gmI(ks[1]));body.style.setProperty('--c',ks[4]);
const top=el('div','gmtop'),bk=el('button','btn sm',LX('‹ العوالم','‹ Mondes'));bk.type='button';bk.onclick=gmHub;top.append(bk,gmHBar(),el('span','gmts',gmI('⭐ '+gmStars(w)+' / '+3*n)+' · '+gmI(done+' / '+n)));body.appendChild(top);
const RH=82,H=n*RH+130,Wd=340,mp=el('div','gmmap');mp.style.aspectRatio=Wd+'/'+H;
const pts=S_.map((_,i)=>({x:Wd/2+Math.sin(i*1.15)*100*(i===n-1?0:1),y:H-78-i*RH}));
let sv='<svg viewBox="0 0 '+Wd+' '+H+'" aria-hidden="true">';
for(let i=0;i<n-1;i++){const a=pts[i],b=pts[i+1],my=(a.y+b.y)/2;sv+='<path d="M'+a.x+' '+a.y+' C'+a.x+' '+my+' '+b.x+' '+my+' '+b.x+' '+b.y+'" class="'+(W.s[i]>0?'dn':'')+'"/>'}
sv+='</svg>';const sc=el('div');sc.className='gmsvg';sc.innerHTML=sv;mp.appendChild(sc);
[['☁️',14,H*.12],['⛰️',88,H*.3],['🌲',10,H*.46],['☁️',80,H*.58],['🌲',90,H*.74],['⛰️',8,H*.88]].forEach(z=>{const s=el('span','gmdc',z[0]);s.style.left=z[1]+'%';s.style.top=(z[2]/H*100)+'%';mp.appendChild(s)});
let curEl=null;
S_.forEach((q,i)=>{const boss=i===n-1,st=W.s[i]||0,open=i===0||W.s[i-1]>0,cur=open&&!st&&(i===0||W.s[i-1]>0)&&!(W.s.slice(i+1).some(x=>x>0)&&false);
const b=el('button','gmn'+(boss?' boss':'')+(st?' dn':open?' cur':' lk'));b.type='button';b.style.left=(pts[i].x/Wd*100)+'%';b.style.top=(pts[i].y/H*100)+'%';
b.append(el('span','gmnn',boss?'👑':open?String(i+1):'🔒'));if(st)b.appendChild(el('span','gmst','★'.repeat(st)+'☆'.repeat(3-st)));
b.setAttribute('aria-label',(boss?LX('الامتحان','Examen'):LX('المرحلة ','Étape ')+(i+1)));
b.onclick=()=>{if(!open){gmVib(25);toast(LX('🔒 كمل المرحلة السابقة الأول.','🔒 Terminez d’abord l’étape précédente.'));return}gmPlay(w,i)};
mp.appendChild(b);if(open&&!st&&!curEl)curEl=b});
const fl=el('span','gmfl',LX('🚩 البداية','🚩 Départ'));fl.style.top=((H-30)/H*100)+'%';mp.appendChild(fl);
if(curEl){const av=el('span','gmme gmmo'),im=el('img');im.alt='';im.src=OSI.ok?'base.webp':OS_FULL;av.appendChild(im);const to=[parseFloat(curEl.style.left)+13,parseFloat(curEl.style.top)-3];const g=db.gm||(db.gm={}),mv=g._mv;let fromEl=null;if(mv&&mv.w===w&&mv.t&&Date.now()-mv.t<6e5){fromEl=mp.querySelectorAll('.gmn')[mv.si]||null}delete g._mv;
if(fromEl&&fromEl!==curEl){av.style.left=(parseFloat(fromEl.style.left)+13)+'%';av.style.top=(parseFloat(fromEl.style.top)-3)+'%';mp.appendChild(av);setTimeout(()=>{av.classList.add('walk');av.style.left=to[0]+'%';av.style.top=to[1]+'%';try{(curEl).scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}setTimeout(()=>{av.classList.remove('walk');if(OSI.ok)im.src='cheer.webp';curEl.classList.add('gmarr');gmSnd('step');setTimeout(()=>{if(OSI.ok)im.src='base.webp'},1400)},1300)},450)}
else{av.style.left=to[0]+'%';av.style.top=to[1]+'%';mp.appendChild(av)}}
{const bl=el('span','gmbl',LX('👑 الامتحان','👑 Examen'));bl.style.left=(pts[n-1].x/Wd*100)+'%';bl.style.top=((pts[n-1].y-46)/H*100)+'%';mp.appendChild(bl)}
body.appendChild(mp);setTimeout(()=>{try{(curEl||mp.lastChild).scrollIntoView({block:'center'})}catch(_){}},80)}
function gmPlay(w,si){
const ks=GMW.find(x=>x[0]===w),S_=gmBuild(w),Qs=S_[si].slice(),n=S_.length,boss=si===n-1,W=gmWd(w),fr=acFr();
const body=gmShell(ks[3]+' '+gmI(ks[1])+' · '+(boss?LX('الامتحان 👑','Examen 👑'):LX('المرحلة ','Étape ')+gmI(si+1)));body.style.setProperty('--c',ks[4]);
const dl=Qs.reduce((a,x)=>a+x.d,0)/Qs.length,dtx=boss?LX('👑 امتحان','👑 Examen'):dl<1.6?LX('🟢 سهل','🟢 Facile'):dl<2.5?LX('🟠 متوسط','🟠 Moyen'):LX('🔴 صعب','🔴 Difficile');
if(gmHn()<=0){gmOut(body,w,[]);return}
{const g0=db.gm||(db.gm={});g0._lw={w,si}}
let qi=0,miss=[],pips=[],streak=0,lost=false,tm=null,t0=0,spd=0;const TM=UI.get('gmtm')==='1';
const shuf=L=>{const a=[...Array(L).keys()];for(let i=L-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const top0=()=>body.querySelector('.gmhr');
const step=()=>{clearInterval(tm);body.innerHTML='';
const top=el('div','gmtop'),bk=el('button','btn sm',LX('‹ الخريطة','‹ Carte'));bk.type='button';bk.onclick=()=>gmMap(w);top.append(bk,gmHBar(lost),el('span','gmts',dtx));body.appendChild(top);lost=false;if(streak>=2){const cb=el('div','gmcb','🔥 '+gmI('×'+streak)+LX(' متتالية',' d’affilée'));body.appendChild(cb)}
const pp=el('div','gmpips');pips=Qs.map((_,i)=>{const p=el('i',i<qi?(miss.includes(i)?'ko':'ok'):i===qi?'cu':'');pp.appendChild(p);return p});body.appendChild(pp);try{body.appendChild(gmOz(qi,Qs.length,streak))}catch(_){}
const q=Qs[qi],L=(fr&&q.f)?q.f:q.a,perm=shuf(L.o.length),cd=perm.indexOf(L.c);
const card=el('div','gmq');card.appendChild(el('div','gmqn',LX('السؤال ','Question ')+gmI((qi+1)+' / '+Qs.length)));card.appendChild(el('div','gmqt',gmT(L.q)));
const ob=el('div','gmops');let done=false;
const settle=(good,k,et)=>{gmSnd(good?'ok':'ko');try{gmFx(body,card,good,good?streak+1:0,k>=0?ob.children[k]:null)}catch(_){}
if(!good){miss.push(qi);gmMxAdd(w,q);streak=0;const hh=gmHr();hh.n=Math.max(0,hh.n-1);hh.k=0;if(hh.n===0)gmReset();save();{const hb=top0();if(hb)hb.replaceWith(gmHBar(true))}gmVib([40,40,40])}else{streak++;gmVib(18);if(TM&&Date.now()-t0<8000){spd++;toast('⚡ '+LX('سريع!','Rapide !'))}{const h2=gmHr();h2.k=(h2.k||0)+1;if(h2.k>=5){h2.k=0;if(h2.n<GMH){h2.n++;toast('❤️ '+LX('5 صحاح متتالية = قلب جديد!','5 bonnes de suite = un cœur gagné !'));const hb=top0();if(hb)hb.replaceWith(gmHBar())}}save()}}pips[qi].className=good?'ok':'ko';try{if(good&&streak===3)ossyPop('cheer','🔥 '+LX('3 متتالية! كمل هكا','3 de suite ! Continuez'));else if(good&&streak===5)ossyPop('cheer','⚡ '+LX('5 متتالية، ما شاء الله!','5 de suite, bravo !'));else if(!good&&gmHn()===1)ossyPop('worried','💔 '+LX('بقى ليك قلب واحد، ركز!','Il ne reste qu’un cœur, concentrez-vous !'));else if(!good)ossyPop('think','💡 '+LX('ماشي مشكل، قرا الشرح وغادي تحفظها','Pas grave, lisez l’explication et vous la retiendrez'))}catch(_){}
const ex=el('div','gmex'+(good?' g':' b'));ex.append(el('b',null,good?LX('✔ صحيح! ','✔ Correct ! '):(k<0?LX('⏱ سالا الوقت. ','⏱ Temps écoulé. '):LX('✘ ماشي هكا. ','✘ Pas tout à fait. '))),document.createTextNode(gmT(et||'')));card.appendChild(ex);{const lb=gmLsnBox(w,q);if(lb)card.appendChild(lb)}
const empty=gmHn()<=0,nx=el('button','btn pri gmnx',empty?'💔 ›':qi+1>=Qs.length?LX('النتيجة ›','Résultat ›'):LX('السؤال التالي ›','Question suivante ›'));nx.type='button';nx.onclick=()=>{if(empty){gmOut(body,w,miss.map(i=>Qs[i]));return}qi++;qi>=Qs.length?fin():step()};card.appendChild(nx);try{nx.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}};
if(q.st||q.sc){done=true;gmSpec(card,q,L,fr,settle,()=>{clearInterval(tm)});body.appendChild(card);return}
perm.forEach((pi,k)=>{const b=el('button','gmo');b.type='button';b.append(el('span','gml',String.fromCharCode(65+k)),el('span','gmv',gmT(L.o[pi])));
b.onclick=()=>pick(k);ob.appendChild(b)});
const extra=()=>{
if(TM){const tb=el('div','gmtm'),fl=el('div');tb.appendChild(fl);card.insertBefore(tb,card.children[1]);t0=Date.now();const T=20000;tm=setInterval(()=>{const r=1-(Date.now()-t0)/T;fl.style.width=Math.max(0,r*100)+'%';if(r<.3)tb.classList.add('lo');if(r<=0){clearInterval(tm);pick(-1)}},100)}
const J=gmJk(),jr=el('div','gmjk');
[['f','½',LX('50/50','50/50')],['s','🔄',LX('بدل السؤال','Changer')],['h','💡',LX('تلميح','Indice')]].forEach(([id,ic,lb])=>{const b=el('button','gmj'+(J[id]?' off':''));b.type='button';b.append(el('span',null,ic),el('small',null,lb));b.disabled=!!J[id];
b.onclick=()=>{if(done||J[id])return;J[id]=1;save();gmVib(15);const wr=[...ob.children].map((_,j)=>j).filter(j=>j!==cd&&!ob.children[j].disabled);
if(id==='f'){wr.sort(()=>Math.random()-.5).slice(0,Math.min(2,wr.length-1)).forEach(j=>{ob.children[j].disabled=true;ob.children[j].classList.add('dim')})}
else if(id==='h'){const e1=gmLsn(w,q),ks=e1?String(eL(e1).s&&eL(e1).s[0]||''):'';if(ks){const hb=el('div','gmex gmhint');hb.textContent='💡 '+gmT(ks);card.insertBefore(hb,ob)}else{const w1=String(L.o[L.c]).replace(/[\u2066-\u2069]/g,'').trim().split(/\s+/)[0];try{ossyPop('think','💡 '+LX('الجواب الصحيح كيبدا بـ «'+w1+'»','La bonne réponse commence par « '+w1+' »'))}catch(_){}toast('💡 '+LX('الجواب كيبدا بـ «'+w1+'»','Commence par « '+w1+' »'))}}
else{const pool=S_.flatMap((s2,i2)=>i2===si?[]:s2).filter(z=>!Qs.includes(z));if(pool.length){Qs[qi]=pool[Math.floor(Math.random()*pool.length)];step();return}}
b.disabled=true;b.classList.add('off')};jr.appendChild(b)});card.appendChild(jr)};
const pick=k=>{if(done)return;done=true;clearInterval(tm);{const j0=card.querySelector('.gmjk');if(j0)j0.remove();const tb0=card.querySelector('.gmtm');if(tb0)tb0.remove()}const good=k===cd;[...ob.children].forEach((x,j)=>{x.disabled=true;if(j===cd)x.classList.add('ok');else if(j===k)x.classList.add('ko');else x.classList.add('dim')});settle(good,k,L.e||'')};
card.appendChild(ob);body.appendChild(card);extra()};
const rk0=gmRank();const fin=()=>{body.innerHTML='';const pass=miss.length<=1,need=Qs.length-1,fails=(W.f[si]||0)+(pass?0:1);gmSnd(pass?'win':'lose');
let stars=0;if(pass){stars=miss.length?1:(W.f[si]||0)?2:3;W.s[si]=Math.max(W.s[si]||0,stars)}else W.f[si]=fails;
let gain=false;if(pass){W.f[si]=W.f[si]||0;if(boss){const h=gmHr();if(h.n<GMH){h.n++;gain=true}}}save();if(pass){g_mv(w,si);try{badgeCheck()}catch(_){}gmWkAdd('stg');if(stars===3)gmWkAdd('s3')}
const rs=el('div','gmres'+(pass?' win':' lose'));
rs.appendChild(el('div','gmrb',pass?(boss?'🏆':'🎉'):'💪'));
rs.appendChild(el('h3',null,pass?(boss?LX('كملتي العالم! 👑','Monde terminé ! 👑'):LX('برافو! المرحلة دازت','Bravo ! Étape réussie')):(miss.length<=2?LX('قريب! خاصك '+gmI(need+' / '+Qs.length),'Presque ! Il faut '+need+' / '+Qs.length):LX('ماشي هاد المرة 💪 خاصك '+gmI(need+' / '+Qs.length),'Pas cette fois 💪 Il faut '+need+' / '+Qs.length))));
if(pass){const sr=el('div','gmsr');for(let i=0;i<3;i++){const s=el('span',i<stars?'on':'','⭐');s.style.animationDelay=(i*.18+.15)+'s';sr.appendChild(s)}rs.appendChild(sr);rs.appendChild(el('p',null,LX('جاوبتي صح على ','Vous avez répondu juste à ')+gmI((Qs.length-miss.length)+' / '+Qs.length)+(stars<3?(miss.length?LX(' · بلا حتى غلطة = 3 نجوم. عاود باش تجيبهم.',' · Sans faute = 3 étoiles. Rejouez pour les avoir.'):LX(' · عاود المرحلة باش تجيب 3 نجوم.',' · Refaites l’étape pour viser 3 étoiles.')):LX(' · 3 نجوم من أول مرة! 🌟',' · 3 étoiles du premier coup ! 🌟'))));
if(gain)rs.appendChild(el('p',null,LX('🎁 هدية الامتحان: +1 قلب ❤️','🎁 Cadeau de l’examen : +1 cœur ❤️')));if(spd>0)rs.appendChild(el('p',null,'⚡ '+LX('أجوبة سريعة: ','Réponses rapides : ')+gmI(spd)));rs.appendChild(gmRkBar(rk0,gmRank()));try{confetti()}catch(_){}try{ossyPop('cheer',boss?LX('👑 كملتي عالم '+ks[1]+'!','👑 Monde '+ks[1]+' terminé !'):LX('⭐ مرحلة '+(si+1)+' دازت!','⭐ Étape '+(si+1)+' réussie !'))}catch(_){}}
else{rs.appendChild(el('p',null,LX('جاوبتي صح على ','Bonnes réponses : ')+gmI((Qs.length-miss.length)+' / '+Qs.length)+LX('. راجع الشروحات وعاود، السبق ما كيضيعش.','. Relisez les explications et réessayez.')));
const ls=el('div','gmls');miss.forEach(i=>{const q=Qs[i],L=(fr&&q.f)?q.f:q.a;const it=el('div','gmli');it.append(el('b',null,gmT((q.ti?(fr&&q.ti.f?q.ti.f:q.ti.a):L.q))),el('span',null,'✔ '+gmT(q.st?((fr&&q.st.f)?q.st.f:q.st.a).join(' ← '):L.o[L.c])));ls.appendChild(it)});rs.appendChild(ls)}
if(pass&&miss.length){const ls=el('div','gmls');miss.forEach(i=>{const q=Qs[i],L=(fr&&q.f)?q.f:q.a;const it=el('div','gmli');it.append(el('b',null,gmT((q.ti?(fr&&q.ti.f?q.ti.f:q.ti.a):L.q))),el('span',null,'✔ '+gmT(q.st?((fr&&q.st.f)?q.st.f:q.st.a).join(' ← '):L.o[L.c])));ls.appendChild(it)});rs.appendChild(ls)}
const bt=el('div','gmbt2');
if(pass&&si<n-1){const b=el('button','btn pri',LX('▶ المرحلة التالية','▶ Étape suivante'));b.type='button';b.onclick=()=>gmPlay(w,si+1);bt.appendChild(b)}
const rp=el('button','btn'+(pass?'':' pri'),pass?LX('↺ عاود','↺ Rejouer'):LX('↺ عاود المرحلة','↺ Réessayer'));rp.type='button';rp.onclick=()=>gmPlay(w,si);bt.appendChild(rp);
const mb=el('button','btn',LX('🗺 الخريطة','🗺 Carte'));mb.type='button';mb.onclick=()=>gmMap(w);bt.appendChild(mb);rs.appendChild(bt);body.appendChild(rs)};
step()}

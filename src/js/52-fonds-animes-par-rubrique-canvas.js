/* ===== v120 : fonds animés par rubrique (canvas) ===== */
(function(){
const cv=document.createElement('canvas');cv.id='bgc';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none';document.body.prepend(cv);
const cx=cv.getContext('2d');let W=0,H=0,scene=null,key='',fade=0,last=0,dark=false,fr_=0,T=0,sy=scrollY,sv=0,rip=[];const P={x:-999,y:-999,on:0};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0],rg=(c,a)=>'rgba('+c+','+Math.max(0,a).toFixed(3)+')';
function size(){const D=Math.min(1.5,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;cx.setTransform(D,0,0,D,0,0);if(scene)scene.init()}
const A=()=>dark?1:1.2;
const WS={dh:[[59,110,165,.12],[76,194,160,.26]],sst:[[23,113,90,.1],[23,170,120,.28]],mh:[[255,150,40,.08],[230,50,40,.26]],dsh:[[35,131,227,.1],[90,80,220,.26]],iso:[[110,80,200,.12],[35,131,227,.26]]};
function wash(k){const w=WS[k],f=dark?1.15:1,g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,rg(w[0].slice(0,3),w[0][3]*f));g.addColorStop(1,rg(w[1].slice(0,3),w[1][3]*f));cx.globalCompositeOperation='source-over';cx.fillStyle=g;cx.fillRect(0,0,W,H)}
const SC={
dh(){let o=[];const C=[[23,113,90],[59,110,165],[240,180,60],[76,194,160],[120,150,230]];
return{init(){o=[...Array(14)].map(()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(70,170),vx:rnd(-.18,.18),vy:rnd(-.15,.15),c:pick(C),p:rnd(0,6.28)}))},
draw(dt){cx.globalCompositeOperation=dark?'lighter':'source-over';o.forEach(b=>{b.x+=b.vx*dt*.06;b.y+=b.vy*dt*.06;b.y-=sv*.04*(b.r/100);
if(P.on){const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy);if(d<260&&d>1){b.x+=dx/d*.35;b.y+=dy/d*.35}}
if(b.x<-b.r)b.x=W+b.r;if(b.x>W+b.r)b.x=-b.r;if(b.y<-b.r)b.y=H+b.r;if(b.y>H+b.r)b.y=-b.r;
const a=(.26+.07*Math.sin(T/1400+b.p))*A(),g=cx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);g.addColorStop(0,rg(b.c,a));g.addColorStop(1,rg(b.c,0));cx.fillStyle=g;cx.beginPath();cx.arc(b.x,b.y,b.r,0,6.3);cx.fill()});
rip.forEach(r=>{cx.strokeStyle=rg('255,255,255',r.a*.5*A());if(!dark)cx.strokeStyle=rg('23,113,90',r.a*.4);cx.lineWidth=2;cx.beginPath();cx.arc(r.x,r.y,r.r,0,6.3);cx.stroke()})}}},
sst(){const R=30,dx=R*1.732,dy=R*1.5;let h=[],cols=0,rows=0;const hex=(x,y,r)=>{cx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;cx[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}cx.closePath()};
return{init(){cols=Math.ceil(W/dx)+2;rows=Math.ceil(H/dy)+3;h=new Float32Array(cols*rows)},
draw(dt){cx.globalCompositeOperation='source-over';const off=((sy*.2)%(dy*2)+dy*2)%(dy*2)-dy*2;
if(Math.random()<dt/500)h[(Math.random()*h.length)|0]=.9;
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c,x=c*dx+(r%2?dx/2:0)-dx,y=r*dy+off;let v=h[i];
if(P.on){const d=Math.hypot(x-P.x,y-P.y);if(d<130)v=Math.max(v,1-d/130)}
rip.forEach(q=>{const d=Math.abs(Math.hypot(x-q.x,y-q.y)-q.r);if(d<26)v=Math.max(v,q.a)});
h[i]=v*.93;const al=(.1+v*.55)*A();
if(v>.03){cx.fillStyle=rg(v>.55?'224,138,30':'23,170,120',v*.28*A());hex(x,y,R-2);cx.fill()}
cx.strokeStyle=rg(dark?'76,194,160':'23,113,90',al);cx.lineWidth=1;hex(x,y,R-2);cx.stroke()}}}},
mh(){let p=[];const sp=(y)=>({x:rnd(0,W),y:y==null?H+10:y,r:rnd(1.2,3.6),vy:rnd(.25,.9),vx:rnd(-.2,.2),l:rnd(.5,1),h:pick([[255,90,30],[255,140,30],[255,200,60],[230,50,40]]),ph:rnd(0,6)});
return{init(){p=[...Array(48)].map(()=>sp(rnd(0,H)))},
draw(dt){cx.globalCompositeOperation='source-over';const g=cx.createLinearGradient(0,H,0,H*.45);g.addColorStop(0,rg('255,90,30',(dark?.26:.2)));g.addColorStop(1,rg('255,90,30',0));cx.fillStyle=g;cx.fillRect(0,H*.45,W,H*.55);
cx.globalCompositeOperation=dark?'lighter':'source-over';
p.forEach((q,i)=>{q.y-=q.vy*dt*.06*(1+Math.abs(sv)*.05);q.x+=q.vx+Math.sin(T/700+q.ph)*.35;q.l-=dt*.00018;
if(P.on){const dx=q.x-P.x,dy=q.y-P.y,d=Math.hypot(dx,dy);if(d<150&&d>1){q.x+=dx/d*2.2;q.y+=dy/d*1.2}}
if(q.l<=0||q.y<-10){p[i]=sp()}
const a=Math.min(1,q.l*1.5)*(.55+.35*Math.sin(T/120+q.ph))*(dark?1:1),gr=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r*4);gr.addColorStop(0,rg(q.h,a));gr.addColorStop(1,rg(q.h,0));cx.fillStyle=gr;cx.beginPath();cx.arc(q.x,q.y,q.r*4,0,6.3);cx.fill()})},
tap(x,y){for(let i=0;i<14;i++){const q=sp(y);q.x=x+rnd(-14,14);q.vy=rnd(.8,2);q.vx=rnd(-1.4,1.4);q.l=rnd(.4,.8);p.push(q)}if(p.length>110)p.splice(0,p.length-110)}}},
dsh(){const S=[{b:.3,a:34,f:.012,s:.0006,c:[35,131,227],ph:0},{b:.52,a:44,f:.009,s:-.0005,c:[23,170,120],ph:2},{b:.74,a:30,f:.015,s:.0007,c:[224,138,30],ph:4}];
const yv=(s,x)=>H*s.b+Math.sin(x*s.f+T*s.s+s.ph+sy*.004)*s.a+Math.sin(x*s.f*2.3+T*s.s*1.7)*s.a*.4;
return{init(){},draw(dt){cx.globalCompositeOperation='source-over';cx.strokeStyle=rg(dark?'255,255,255':'23,40,60',.05);cx.lineWidth=1;const go=((sy*.3)%40+40)%40;
for(let x=0;x<W;x+=40){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,H);cx.stroke()}for(let y=-40;y<H;y+=40){cx.beginPath();cx.moveTo(0,y+go);cx.lineTo(W,y+go);cx.stroke()}
S.forEach(s=>{cx.beginPath();for(let x=0;x<=W+8;x+=8){const y=yv(s,x);cx[x?'lineTo':'moveTo'](x,y)}cx.strokeStyle=rg(s.c,.55*A()+.1);cx.lineWidth=2.4;cx.stroke();
cx.lineTo(W,H);cx.lineTo(0,H);cx.closePath();const g=cx.createLinearGradient(0,H*s.b-s.a,0,H);g.addColorStop(0,rg(s.c,.12*A()));g.addColorStop(1,rg(s.c,0));cx.fillStyle=g;cx.fill()});
const px=P.on?P.x:((T*.05)%(W+60)-30);cx.strokeStyle=rg(dark?'255,255,255':'23,40,60',P.on?.22:.08);cx.lineWidth=1;cx.beginPath();cx.moveTo(px,0);cx.lineTo(px,H);cx.stroke();
S.forEach(s=>{const y=yv(s,px),g=cx.createRadialGradient(px,y,0,px,y,16);g.addColorStop(0,rg(s.c,.8));g.addColorStop(1,rg(s.c,0));cx.fillStyle=g;cx.beginPath();cx.arc(px,y,16,0,6.3);cx.fill();cx.fillStyle=rg(s.c,1);cx.beginPath();cx.arc(px,y,3.5,0,6.3);cx.fill()})}}},
iso(){let n=[];const G=['A','أ','ISO','?','✓','45001','R4','PDCA'];
return{init(){n=[...Array(40)].map((_,i)=>({x:rnd(0,W),y:rnd(0,H),vx:rnd(-.12,.12),vy:rnd(-.12,.12),z:rnd(.4,1.2),g:i%6===0?pick(G):null}))},
draw(dt){cx.globalCompositeOperation='source-over';const col=dark?'150,200,255':'40,90,170';
n.forEach(a=>{a.x+=a.vx*dt*.05;a.y+=a.vy*dt*.05-sv*.06*a.z;if(a.x<-20)a.x=W+20;if(a.x>W+20)a.x=-20;if(a.y<-20)a.y=H+20;if(a.y>H+20)a.y=-20});
cx.lineWidth=1;for(let i=0;i<n.length;i++){const a=n[i];for(let j=i+1;j<n.length;j++){const b=n[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<115){cx.strokeStyle=rg(col,(1-d/115)*.3*A());cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
if(P.on){const d=Math.hypot(a.x-P.x,a.y-P.y);if(d<160){cx.strokeStyle=rg('240,180,60',(1-d/160)*.55);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(P.x,P.y);cx.stroke()}}}
n.forEach(a=>{const d=P.on?Math.hypot(a.x-P.x,a.y-P.y):999,near=d<160;
if(a.g){cx.font='600 '+(13+a.z*4)+'px system-ui,sans-serif';cx.fillStyle=rg(near?'240,180,60':col,(near?.8:.3)*A()+.1);cx.fillText(a.g,a.x,a.y)}
else{cx.fillStyle=rg(near?'240,180,60':col,(near?.9:.45)*A()+.1);cx.beginPath();cx.arc(a.x,a.y,(near?3.2:2)*a.z,0,6.3);cx.fill()}});
rip.forEach(r=>{cx.strokeStyle=rg('240,180,60',r.a*.5);cx.lineWidth=2;cx.beginPath();cx.arc(r.x,r.y,r.r,0,6.3);cx.stroke();n.forEach(a=>{const d=Math.hypot(a.x-r.x,a.y-r.y);if(Math.abs(d-r.r)<14&&d>1){a.x+=(a.x-r.x)/d*3;a.y+=(a.y-r.y)/d*3}})})}}}
};
function keyNow(){const D=document.documentElement,v=D.dataset.view;return v==='dsh'?'dsh':v==='iso'?'iso':D.dataset.sec==='mh'?'mh':D.dataset.sec==='sst'?'sst':'dh'}
function off(){return UI.get('bg')==='0'||document.documentElement.dataset.theme==='sun'}
function frame(ts){requestAnimationFrame(frame);
if(document.hidden)return;
if(off()){cv.style.display='none';return}cv.style.display='';
const dt=Math.min(60,ts-last||16);const live=animOn();if(live&&dt<30)return;last=ts;T=ts;
const k=keyNow();if(!live&&k===key&&scene&&!window._bgR)return;window._bgR=0;if(k!==key||!scene){key=k;scene=SC[k]();scene.init();fade=live?0:1;rip=[]}
if(++fr_%40===1){const m=(getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255,255,255]).map(Number);dark=m[0]+m[1]+m[2]<330}
sv+=(scrollY-sy);sy=scrollY;
if(live)fade=Math.min(1,fade+dt/450);
cx.setTransform(Math.min(1.5,devicePixelRatio||1),0,0,Math.min(1.5,devicePixelRatio||1),0,0);cx.clearRect(0,0,W,H);cx.globalAlpha=fade;
wash(k);scene.draw(live?dt:0);cx.globalAlpha=1;
rip.forEach(r=>{r.r+=dt*.22;r.a-=dt*.0014});rip=rip.filter(r=>r.a>0);sv*=.88;if(P.on&&ts-(P.t||0)>2500)P.on=0}
function pt(e){const t=(e.touches&&e.touches[0])||e;P.x=t.clientX;P.y=t.clientY;P.on=1;P.t=performance.now()}
addEventListener('pointermove',pt,{passive:true});addEventListener('touchmove',pt,{passive:true});
addEventListener('pointerdown',e=>{pt(e);rip.push({x:e.clientX,y:e.clientY,r:6,a:1});if(scene&&scene.tap)scene.tap(e.clientX,e.clientY)},{passive:true});
addEventListener('pointerup',()=>{setTimeout(()=>{P.on=0},900)},{passive:true});
addEventListener('resize',size);size();requestAnimationFrame(frame);
window.bgOff=off;
})();

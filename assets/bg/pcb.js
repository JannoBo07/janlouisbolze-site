/* Circuit-board generator: routed buses with 45° bends, ICs, small parts, a graph of connected lanes,
   plus the live layers (current flood after power, probe glow, pulses, packets, LEDs). Page coordinates. */
window.makePCB=function(F,opt={}){
const DIRS=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],CS=5,R=F.rnd;
const P={lanes:[],comps:[],leds:[],nodes:new Map(),pulses:[],packets:[],base:document.createElement('canvas'),W:0,H:0};
let occ,cols,rows,CH=[],CO={x:0,y:0};
const hex=P.hex=(c,a)=>{const[r,g,b]=F.rgb(c);return`rgba(${r},${g},${b},${a})`};
const cell=(x,y)=>{const i=Math.floor(x/CS),j=Math.floor(y/CS);if(i<0||j<0||i>=cols||j>=rows)return-1;return j*cols+i};
const free=(x,y)=>{const c=cell(x,y);return c>=0&&!occ[c]};
function mark(x,y,r=1){const i0=Math.floor(x/CS),j0=Math.floor(y/CS);for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++)if(i>=0&&j>=0&&i<cols&&j<rows)occ[j*cols+i]=1}
function markRect(x0,y0,x1,y1){for(let y=y0;y<=y1;y+=CS)for(let x=x0;x<=x1;x+=CS){const c=cell(x,y);if(c>=0)occ[c]=1}}
function offsetPoly(p,o){const out=[];for(let i=0;i<p.length;i++){let n1,n2;
  if(i>0){const dx=p[i][0]-p[i-1][0],dy=p[i][1]-p[i-1][1],l=Math.hypot(dx,dy);n1=[-dy/l,dx/l]}
  if(i<p.length-1){const dx=p[i+1][0]-p[i][0],dy=p[i+1][1]-p[i][1],l=Math.hypot(dx,dy);n2=[-dy/l,dx/l]}
  n1=n1||n2;n2=n2||n1;let nx=n1[0]+n2[0],ny=n1[1]+n2[1];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const c=nx*n1[0]+ny*n1[1]||1;out.push([p[i][0]+nx*o/c,p[i][1]+ny*o/c])}return out}
const plen=P.plen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
function samp(p,step=3){const s=[[p[0][0],p[0][1],0]];let acc=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=step;d<=l;d+=step)s.push([a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,acc+d]);acc+=l}return s}
function cut(p,L){if(L<=0)return[p[0],p[0]];const o=[p[0]];let acc=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(acc+l>=L){const t=(L-acc)/l;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);return o}o.push(b);acc+=l}return o}
const pat=P.pat=(p,d)=>{if(d<=0)return p[0];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l){const t=d/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}d-=l}return p[p.length-1]};
const sub=P.sub=(p,a,b)=>{a=Math.max(0,a);const o=[pat(p,a)];let c=0;for(let i=1;i<p.length;i++){c+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(c>a&&c<b)o.push(p[i])}o.push(pat(p,b));return o};
function centre(x,y,d0,steps,g){const pts=[[x,y]];let d=d0,run=0;for(let s=0;s<steps;s++){if(run>3&&R()<.14){const nd=(d+(R()<.5?1:7))%8;if(Math.min((nd-d0+8)%8,(d0-nd+8)%8)<=2){d=nd;run=0;pts.push([x,y])}}x+=DIRS[d][0]*g;y+=DIRS[d][1]*g;run++}pts.push([x,y]);
  const o=[pts[0]];for(let i=1;i<pts.length;i++){const a=o[o.length-1],b=pts[i];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.5)o.push(b)}return o}
const colourAt=P.colourAt=(x,y)=>{let best=null,bd=1e9;for(const c of CH){const a1=Math.atan2(y-CO.y,x-CO.x),a2=Math.atan2(c.y-CO.y,c.x-CO.x);let d=Math.abs(a1-a2);d=Math.min(d,Math.PI*2-d);if(d<bd){bd=d;best=c}}return best?F.resolve(best.c):F.colors.vi};
function bus(x,y,d,n,sp,steps,src){const c=centre(x,y,d,steps,10);const ls=[];for(let k=0;k<n;k++)ls.push(offsetPoly(c,(k-(n-1)/2)*sp));
  let f=1;for(const l of ls){const L=plen(l);for(const s of samp(l)){if(s[2]<(src?8:2))continue;if(!free(s[0],s[1])){f=Math.min(f,Math.max(0,(s[2]-7)/L));break}}}
  const out=[];for(const l of ls){const L=plen(l)*f;if(L<36)return[];out.push(cut(l,L))}
  for(const l of out)for(const s of samp(l,3))mark(s[0],s[1],1);
  const ids=out.map(p=>{const L=plen(p),a=p[0],b=p[p.length-1];const da=Math.hypot(a[0]-CO.x,a[1]-CO.y),db=Math.hypot(b[0]-CO.x,b[1]-CO.y);
    const lane={p,L,S:samp(p,6),near:da<db?0:1,dist:Math.min(da,db),col:colourAt((a[0]+b[0])/2,(a[1]+b[1])/2),lit:-1,src,end:R()<.55?'via':'pad'};P.lanes.push(lane);return lane});
  if(src)src.lanes.push(...ids);return ids}
function regions(){const out=[],pad=(r,p)=>({x0:r.left-p,y0:r.top-p,x1:r.right+p,y1:r.bottom+p});
  ['.hey','.line','.ctas','nav.top','.power','.tap'].forEach(s=>{const e=document.querySelector(s);if(e)out.push(pad(F.rect(e),s==='nav.top'?0:26))});
  out.push({x0:CO.x-CO.w/2-46,y0:CO.y-CO.h/2-58,x1:CO.x+CO.w/2+46,y1:CO.y+CO.h/2+46});
  for(const c of CH){out.push({x0:c.x-c.w/2-24,y0:c.y-c.h/2-24,x1:c.x+c.w/2+24,y1:c.y+c.h/2+24});for(let i=0;i<=24;i++){const t=i/24,x=CO.x+(c.x-CO.x)*t,y=CO.y+(c.y-CO.y)*t;out.push({x0:x-34,y0:y-30,x1:x+34,y1:y+30})}}
  return out}
P.build=()=>{F.seed(opt.seed||42);P.W=F.W;P.H=F.H;cols=Math.ceil(F.W/CS);rows=Math.ceil(F.H/CS);occ=new Uint8Array(cols*rows);P.lanes=[];P.comps=[];P.leds=[];P.pulses=[];P.packets=[];
  CH=F.chips();CO=F.core();P.core=CO;P.chips=CH;for(const b of regions())markRect(b.x0,b.y0,b.x1,b.y1);
  const mob=F.mob,area=F.W*F.H,dens=opt.density||1;
  const nIC=Math.round(area/(mob?150000:95000)*dens);
  for(let t=0,made=0;t<400&&made<nIC;t++){const s=Math.round(34+R()*34),x=Math.round(30+R()*(F.W-60-s)),y=Math.round(90+R()*(F.H-120-s));let ok=true;
    for(let yy=y-22;yy<=y+s+22&&ok;yy+=CS)for(let xx=x-22;xx<=x+s+22;xx+=CS)if(!free(xx,yy)){ok=false;break}if(!ok)continue;
    const pins=Math.max(3,Math.floor((s-10)/7)),c={k:'ic',x,y,s,pins,lanes:[],lab:'U'+(made+1),boot:-1};P.comps.push(c);markRect(x-8,y-8,x+s+8,y+s+8);made++;
    for(const sd of [0,1,2,3].sort(()=>R()-.5).slice(0,1+(R()<.6?1:0)+(R()<.3?1:0))){const n=Math.min(pins,2+Math.floor(R()*pins)),mid=(s-(n-1)*7)/2+((n-1)*7)/2;
      const Q=[[x+s+8,y+mid,0],[x+mid,y+s+8,2],[x-8,y+mid,4],[x+mid,y-8,6]][sd];bus(Q[0],Q[1],Q[2],n,7,10+Math.floor(R()*40),c)}}
  const nS=Math.round(area/(mob?26000:15000)*dens);
  for(let t=0,made=0;t<900&&made<nS;t++){const v=R()<.5,w=v?6:13,h=v?13:6,x=Math.round(14+R()*(F.W-28)),y=Math.round(84+R()*(F.H-100));let ok=true;
    for(let yy=y-8;yy<=y+h+8&&ok;yy+=CS)for(let xx=x-8;xx<=x+w+8;xx+=CS)if(!free(xx,yy)){ok=false;break}if(!ok)continue;
    const kind=R()<.12?'D':R()<.5?'R':'C',p={k:'smd',x,y,w,h,v,kind,lab:R()<.45?kind+(10+made):''};P.comps.push(p);markRect(x-3,y-3,x+w+3,y+h+3);made++;if(kind==='D')P.leds.push({p,ph:R()*6,col:colourAt(x,y)})}
  for(let i=0;i<(mob?6:16);i++){const side=i%4,n=2+Math.floor(R()*5);let x,y,d;
    if(side===0){x=-4;y=90+R()*(F.H-120);d=0}else if(side===1){x=F.W+4;y=90+R()*(F.H-120);d=4}else if(side===2){x=40+R()*(F.W-80);y=F.H+4;d=6}else{x=40+R()*(F.W-80);y=76;d=2}bus(x,y,d,n,7,20+Math.floor(R()*60),null)}
  for(let t=0;t<(mob?60:180);t++){const x=R()*F.W,y=80+R()*(F.H-80);if(!free(x,y))continue;bus(x,y,Math.floor(R()*8),1+(R()<.4?1:0),7,6+Math.floor(R()*24),null)}
  P.nodes=new Map();const key=p=>Math.round(p[0]/6)+','+Math.round(p[1]/6);
  P.lanes.forEach((l,i)=>{l.i=i;for(const e of [0,1]){const k=key(e?l.p[l.p.length-1]:l.p[0]);if(!P.nodes.has(k))P.nodes.set(k,[]);P.nodes.get(k).push([i,e])}});
  for(const c of P.comps)if(c.k==='ic')c.dist=Math.hypot(c.x+c.s/2-CO.x,c.y+c.s/2-CO.y);
  if(F.st.powered)for(const l of P.lanes)l.lit=0;
  P.drawBase()};
P.drawBase=(ctx,scale=F.D)=>{const b=P.base;b.width=Math.round(F.W*scale);b.height=Math.round(F.H*scale);const x=ctx||b.getContext('2d');x.setTransform(scale,0,0,scale,0,0);x.clearRect(0,0,F.W,F.H);
  x.lineCap='round';x.lineJoin='round';
  const path=l=>{x.beginPath();x.moveTo(l.p[0][0],l.p[0][1]);for(const q of l.p)x.lineTo(q[0],q[1]);x.stroke()};
  x.strokeStyle='rgba(11,13,18,.11)';x.lineWidth=3.2;P.lanes.forEach(path);x.strokeStyle='#fff';x.lineWidth=1.3;P.lanes.forEach(path);
  for(const l of P.lanes){const e=l.p[l.p.length-1];x.beginPath();x.arc(e[0],e[1],l.end==='via'?3.2:2.6,0,7);x.fillStyle='#fff';x.fill();x.strokeStyle='rgba(11,13,18,.22)';x.lineWidth=1;x.stroke();if(l.end==='via'){x.beginPath();x.arc(e[0],e[1],1,0,7);x.fillStyle='rgba(11,13,18,.25)';x.fill()}}
  x.font='500 7px "IBM Plex Mono",monospace';x.textBaseline='bottom';
  for(const c of P.comps){if(c.k==='ic'){const{x:cx0,y:cy0,s,pins}=c,off=(s-(pins-1)*7)/2;x.fillStyle='rgba(11,13,18,.13)';
      for(let i=0;i<pins;i++){const t=off+i*7;x.fillRect(cx0+t-1.2,cy0-7,2.4,6);x.fillRect(cx0+t-1.2,cy0+s+1,2.4,6);x.fillRect(cx0-7,cy0+t-1.2,6,2.4);x.fillRect(cx0+s+1,cy0+t-1.2,6,2.4)}
      x.fillStyle='#fbfbfc';x.strokeStyle='rgba(11,13,18,.2)';x.lineWidth=1;x.beginPath();if(x.roundRect)x.roundRect(cx0,cy0,s,s,3);else x.rect(cx0,cy0,s,s);x.fill();x.stroke();x.beginPath();x.arc(cx0+6,cy0+6,1.6,0,7);x.fillStyle='rgba(11,13,18,.25)';x.fill();x.fillStyle='rgba(11,13,18,.32)';x.fillText(c.lab,cx0,cy0-9)}
    else{const{x:sx,y:sy,w,h,v}=c;x.fillStyle='rgba(11,13,18,.14)';if(v){x.fillRect(sx,sy,w,3.6);x.fillRect(sx,sy+h-3.6,w,3.6)}else{x.fillRect(sx,sy,3.6,h);x.fillRect(sx+w-3.6,sy,3.6,h)}
      x.strokeStyle='rgba(11,13,18,.16)';x.lineWidth=.8;x.strokeRect(sx+.5,sy+.5,w-1,h-1);if(c.lab){x.fillStyle='rgba(11,13,18,.24)';x.fillText(c.lab,sx+w+2,sy+h)}}}
  for(const [hx,hy] of [[28,100],[F.W-28,100],[28,F.H-28],[F.W-28,F.H-28]]){x.beginPath();x.arc(hx,hy,9,0,7);x.strokeStyle='rgba(11,13,18,.16)';x.lineWidth=2.2;x.stroke()}};
const stroke=P.stroke=(cx,p)=>{cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)cx.lineTo(p[i][0],p[i][1]);cx.stroke()};
P.pulseAt=(x,y,col,reach=70)=>{const Q={seen:new Set(),heads:[],t:0};
  for(const l of P.lanes){let bi=-1,bd=reach;for(let i=0;i<l.S.length;i++){const d=Math.hypot(l.S[i][0]-x,l.S[i][1]-y);if(d<bd){bd=d;bi=i}}if(bi>=0){Q.seen.add(l.i);const s=l.S[bi][2];Q.heads.push({l,a:s,b:s,da:-1,db:1,col:col||l.col})}}
  if(Q.heads.length)P.pulses.push(Q);return Q.heads.length};
function spread(Q,l,end,col){const k=(end?l.p[l.p.length-1]:l.p[0]),key=Math.round(k[0]/6)+','+Math.round(k[1]/6);const list=(P.nodes.get(key)||[]).slice();if(l.src&&!end){for(const o of l.src.lanes)list.push([o.i,0]);if(l.src.boot<0)l.src.boot=performance.now()}
  for(const[i,e]of list){if(Q.seen.has(i))continue;Q.seen.add(i);const o=P.lanes[i];Q.heads.push(e?{l:o,a:o.L,b:o.L,da:-1,db:0,col}:{l:o,a:0,b:0,da:0,db:1,col})}}
/* power: the flood runs along the network with a little jitter so it branches instead of forming a ring */
P.power=(delay=700)=>{const t=performance.now()+delay;for(const l of P.lanes)l.lit=t+l.dist*1.05+Math.pow(R(),2)*700;for(const c of P.comps)if(c.k==='ic')c.boot=t+c.dist*1.05+300};
P.drawLive=(cx,dt,t,o={})=>{const now=performance.now(),on=F.st.lit;cx.lineCap='round';cx.lineJoin='round';
  for(const l of P.lanes){if(l.lit<0)continue;const k=Math.min(1,(now-l.lit)/650);if(k<=0)continue;const p=l.near?[...l.p].reverse():l.p,d=l.L*k;
    cx.strokeStyle=hex(l.col,k<1?.85:.34);cx.lineWidth=1.4;stroke(cx,k<1?sub(p,0,d):p);
    if(k<1){const h=pat(p,d);cx.fillStyle='#fff';cx.shadowColor=l.col;cx.shadowBlur=12;cx.beginPath();cx.arc(h[0],h[1],2,0,7);cx.fill();cx.shadowBlur=0}}
  if(o.probe&&F.m.in&&!F.RM){const mx=F.m.px,my=F.m.py,R0=o.probe;for(const l of P.lanes){let bi=-1,bd=R0;for(let i=0;i<l.S.length;i++){const s=l.S[i],d=Math.hypot(s[0]-mx,s[1]-my);if(d<bd){bd=d;bi=i}}
    if(bi<0)continue;const s=l.S[bi][2],a=1-bd/R0;cx.strokeStyle=hex(l.col,.9*a);cx.lineWidth=1.8;cx.shadowColor=hex(l.col,a);cx.shadowBlur=10*a;stroke(cx,sub(l.p,s-70*a-10,s+70*a+10));cx.shadowBlur=0}}
  for(const Q of P.pulses){Q.t+=dt;const v=560*dt,next=[];
    for(const h of Q.heads){if(h.da)h.a=Math.max(0,h.a-v);if(h.db)h.b=Math.min(h.l.L,h.b+v);cx.strokeStyle=hex(h.col,.95);cx.lineWidth=1.9;cx.shadowColor=h.col;cx.shadowBlur=12;
      if(h.db)stroke(cx,sub(h.l.p,Math.max(0,h.b-70),h.b));if(h.da)stroke(cx,sub(h.l.p,h.a,Math.min(h.l.L,h.a+70)));cx.shadowBlur=0;
      if(h.db&&h.b>=h.l.L&&!h.eb){h.eb=1;next.push([h.l,1,h.col])}if(h.da&&h.a<=0&&!h.ea){h.ea=1;next.push([h.l,0,h.col])}}
    for(const[l,e,c]of next)spread(Q,l,e,c);Q.heads=Q.heads.filter(h=>!((!h.db||h.eb)&&(!h.da||h.ea)))}
  P.pulses=P.pulses.filter(Q=>Q.heads.length&&Q.t<8);
  if(R()<dt*(on?16:2.4)&&P.lanes.length){const l=P.lanes[Math.floor(R()*P.lanes.length)];if(l.L>60)P.packets.push({l,d:0,v:(on?170:70)+R()*130,rev:on?l.near===0:R()<.5})}
  P.packets=P.packets.filter(q=>(q.d+=q.v*dt)<q.l.L+34);
  for(const q of P.packets){const p=q.rev?[...q.l.p].reverse():q.l.p,h=pat(p,Math.min(q.d,q.l.L)),c=on?q.l.col:'#0b0d12';cx.strokeStyle=hex(c,on?.9:.3);cx.lineWidth=1.8;if(on){cx.shadowColor=c;cx.shadowBlur=10}stroke(cx,sub(p,q.d-34,Math.min(q.d,q.l.L)));cx.shadowBlur=0;cx.fillStyle=on?'#fff':'rgba(11,13,18,.45)';cx.beginPath();cx.arc(h[0],h[1],1.6,0,7);cx.fill()}
  // ICs boot one after another: pins light up in sequence, then a status LED stays on
  for(const c of P.comps){if(c.k!=='ic'||c.boot<0)continue;const k=(now-c.boot)/500;if(k<0)continue;const col=colourAt(c.x,c.y);
    if(k<1){const n=c.pins*4,m=Math.floor(k*n),off=(c.s-(c.pins-1)*7)/2;cx.fillStyle=hex(col,.85);for(let i=0;i<m;i++){const side=i%4,t=off+Math.floor(i/4)*7;if(side===0)cx.fillRect(c.x+t-1.2,c.y-7,2.4,6);else if(side===1)cx.fillRect(c.x+c.s+1,c.y+t-1.2,6,2.4);else if(side===2)cx.fillRect(c.x+t-1.2,c.y+c.s+1,2.4,6);else cx.fillRect(c.x-7,c.y+t-1.2,6,2.4)}
      if(!c.snd&&o.onBoot){c.snd=1;o.onBoot(c)}}
    const a=.35+.3*Math.sin(t*2+c.x*.01);cx.fillStyle=hex(col,a);cx.beginPath();cx.arc(c.x+c.s-6,c.y+c.s-6,1.9,0,7);cx.fill()}
  if(on)for(const L of P.leds){const a=Math.max(0,Math.sin(t*3+L.ph));cx.fillStyle=hex(L.col,.25+.7*a);cx.shadowColor=L.col;cx.shadowBlur=10*a;const p=L.p;cx.fillRect(p.x+1,p.y+1,p.w-2,p.h-2);cx.shadowBlur=0}};
return P};

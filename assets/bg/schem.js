/* Schematic generator: parts with symbols, values and net names, orthogonal wires. Page coordinates.
   draw(cx,{k,a,on,hov,t}) draws everything; k(item) returns the draw-on progress per item. */
window.makeSchem=function(F,opt={}){
const G=24,R=F.rnd;const S={parts:[],wires:[]};let calm=[],core,chips;
const hex=(c,a)=>{const[r,g,b]=F.rgb(c);return`rgba(${r},${g},${b},${a})`};
const NETS=['VIEWS','LEADS','REVENUE+','UGC_OUT','IG_TX','WEB_CLK','VCC_5V','REACH','FOCUS','SLEEP_EN','BUILD','SHIP_IT','CASH_IN','SYNC'];
const VAL={R:['10k','4k7','220R','1M','47k','100R'],C:['100n','10u','22p','1u','470n'],L:['10uH','4u7'],D:['LED','1N4148'],Q:['BC547','2N2222'],U:['NE555','LM358','ATMEGA','ESP32','74HC595']};
const blocked=(x0,y0,x1,y1)=>{for(const b of calm)if(x1>b[0]&&x0<b[2]&&y1>b[1]&&y0<b[3])return true;return x0<8||y0<80||x1>F.W-8||y1>F.H-8};
const taken=[];const overlaps=(x0,y0,x1,y1)=>taken.some(t=>x1>t[0]&&x0<t[2]&&y1>t[1]&&y0<t[3]);
const colourAt=(x,y)=>{let best=null,bd=1e9;for(const c of chips){const a1=Math.atan2(y-core.y,x-core.x),a2=Math.atan2(c.y-core.y,c.x-core.x);let d=Math.abs(a1-a2);d=Math.min(d,Math.PI*2-d);if(d<bd){bd=d;best=c}}return best?F.resolve(best.c):F.colors.vi};
S.build=()=>{F.seed(opt.seed||5);S.parts=[];S.wires=[];taken.length=0;core=F.core();chips=F.chips();
  calm=opt.free?[]:['.hey','.line','.ctas','.power','.tap','.core'].map(s=>document.querySelector(s)).filter(Boolean).map(e=>{const r=F.rect(e);return[r.left-30,r.top-24,r.right+30,r.bottom+24]});
  if(!opt.free){for(const c of chips)calm.push([c.x-c.w/2-24,c.y-c.h/2-24,c.x+c.w/2+24,c.y+c.h/2+24]);for(const c of chips)for(let i=0;i<=20;i++){const t=i/20,x=core.x+(c.x-core.x)*t,y=core.y+(c.y-core.y)*t;calm.push([x-40,y-34,x+40,y+34])}}
  const want=Math.round(F.W*F.H/(F.mob?26000:17000)*(opt.density||1)),kinds=['R','R','R','C','C','L','D','Q','U','A'];
  for(let t=0;t<3000&&S.parts.length<want;t++){const k=kinds[Math.floor(R()*kinds.length)],vert=R()<.45;let w,h;
    if(k==='U'){w=4;h=2+Math.floor(R()*3)}else if(k==='A'){w=3;h=3}else if(k==='Q'){w=2;h=2}else{w=vert?1:3;h=vert?3:1}
    const x=Math.round((G+R()*(F.W-2*G))/G)*G,y=Math.round((96+R()*(F.H-120))/G)*G,x1=x+w*G,y1=y+h*G;
    if(blocked(x-G,y-G,x1+G,y1+G)||overlaps(x-G,y-G,x1+G,y1+G))continue;taken.push([x,y,x1,y1]);
    const p={k,x,y,w,h,vert,pins:[],lab:k==='A'?'U'+(S.parts.length+1):k+(S.parts.length+1),val:k==='A'?'LM358':VAL[k][Math.floor(R()*VAL[k].length)]};
    if(k==='U'){for(let i=0;i<h;i++){p.pins.push([x,y+G/2+i*G,-1,0]);p.pins.push([x1,y+G/2+i*G,1,0])}}else if(k==='A'){p.pins.push([x,y+G*.75,-1,0],[x,y+G*2.25,-1,0],[x1,y+G*1.5,1,0])}
    else if(k==='Q'){p.pins.push([x,y+G,-1,0],[x1,y,0,-1],[x1,y1,0,1])}else if(vert){p.pins.push([x+G/2,y,0,-1],[x+G/2,y1,0,1])}else{p.pins.push([x,y+G/2,-1,0],[x1,y+G/2,1,0])}
    p.cx=x+w*G/2;p.cy=y+h*G/2;p.d=Math.hypot(p.cx-core.x,p.cy-core.y);p.col=colourAt(x,y);S.parts.push(p)}
  const pins=[];S.parts.forEach((p,i)=>p.pins.forEach(q=>pins.push({p:i,x:q[0],y:q[1],dx:q[2],dy:q[3],used:false})));
  for(const a of pins){if(a.used)continue;let best=null,bd=G*9;for(const b of pins){if(b.used||b.p===a.p)continue;const d=Math.abs(a.x-b.x)+Math.abs(a.y-b.y);if(d<bd){bd=d;best=b}}
    const s=[a.x+a.dx*G*.5,a.y+a.dy*G*.5];
    if(best){const e=[best.x+best.dx*G*.5,best.y+best.dy*G*.5],mid=R()<.5?[e[0],s[1]]:[s[0],e[1]],path=[[a.x,a.y],s,mid,e,[best.x,best.y]];
      if(!path.some(q=>blocked(q[0]-2,q[1]-2,q[0]+2,q[1]+2))){a.used=best.used=true;S.wires.push({p:path,d:Math.hypot(s[0]-core.x,s[1]-core.y),col:colourAt(s[0],s[1]),net:R()<.3?NETS[Math.floor(R()*NETS.length)]:null});continue}}
    a.used=true;const e=[a.x+a.dx*G,a.y+a.dy*G+(a.dx?G:0)],path=[[a.x,a.y],[e[0],a.y],e];if(!path.some(q=>blocked(q[0]-8,q[1]-8,q[0]+8,q[1]+8)))S.wires.push({p:path,d:Math.hypot(a.x-core.x,a.y-core.y),col:colourAt(a.x,a.y),end:R()<.6?'gnd':'vcc'})}
  S.wires.forEach(w=>{let L=0;for(let i=1;i<w.p.length;i++)L+=Math.abs(w.p[i][0]-w.p[i-1][0])+Math.abs(w.p[i][1]-w.p[i-1][1]);w.L=L})};
const len=pts=>{let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return L};
function poly(cx,pts,k){if(k>=1){cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.stroke();return}
  const L=len(pts);cx.setLineDash([L*k,L+1]);cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.stroke();cx.setLineDash([])}
S.pat=(p,d)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l){const t=d/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}d-=l}return p[p.length-1]};
function sym(cx,p,k){const{x,y,w,h,vert}=p,X1=x+w*G,Y1=y+h*G,H=a=>vert?[x+G/2,a]:[a,y+G/2],seq=[];
  if(p.k==='R'){const a=vert?y:x,b=vert?Y1:X1,m0=a+G*.9,m1=b-G*.9,pts=[H(a),H(m0)];for(let i=0;i<=6;i++){const t=m0+(m1-m0)*i/6,o=i===0||i===6?0:(i%2?5:-5);pts.push(vert?[x+G/2+o,t]:[t,y+G/2+o])}pts.push(H(m1),H(b));seq.push(pts)}
  else if(p.k==='C'){const a=vert?y:x,b=vert?Y1:X1,m=(a+b)/2;seq.push([H(a),H(m-3)],[H(b),H(m+3)]);seq.push(vert?[[x+G/2-8,m-3],[x+G/2+8,m-3]]:[[m-3,y+G/2-8],[m-3,y+G/2+8]],vert?[[x+G/2-8,m+3],[x+G/2+8,m+3]]:[[m+3,y+G/2-8],[m+3,y+G/2+8]])}
  else if(p.k==='L'){const a=vert?y:x,b=vert?Y1:X1,m0=a+G*.7,m1=b-G*.7,pts=[H(a),H(m0)];for(let i=0;i<=24;i++){const t=m0+(m1-m0)*i/24,o=-Math.abs(Math.sin(i/24*Math.PI*4))*6;pts.push(vert?[x+G/2+o,t]:[t,y+G/2+o])}pts.push(H(b));seq.push(pts)}
  else if(p.k==='D'){const a=vert?y:x,b=vert?Y1:X1,m=(a+b)/2;seq.push([H(a),H(m-6)],[H(m+6),H(b)]);if(vert)seq.push([[x+G/2-7,m-6],[x+G/2+7,m-6],[x+G/2,m+6],[x+G/2-7,m-6]],[[x+G/2-7,m+6],[x+G/2+7,m+6]]);else seq.push([[m-6,y+G/2-7],[m-6,y+G/2+7],[m+6,y+G/2],[m-6,y+G/2-7]],[[m+6,y+G/2-7],[m+6,y+G/2+7]])}
  else if(p.k==='Q'){const cxp=x+G,cyp=y+G,pts=[];for(let i=0;i<=28;i++){const a=i/28*Math.PI*2;pts.push([cxp+Math.cos(a)*11,cyp+Math.sin(a)*11])}seq.push(pts,[[x,cyp],[cxp-4,cyp]],[[cxp-4,cyp-7],[cxp-4,cyp+7]],[[cxp-4,cyp-3],[X1,y]],[[cxp-4,cyp+3],[X1,Y1]])}
  else if(p.k==='A'){seq.push([[x+6,y+4],[X1-6,y+h*G/2],[x+6,Y1-4],[x+6,y+4]],[[x,y+G*.75],[x+6,y+G*.75]],[[x,y+G*2.25],[x+6,y+G*2.25]],[[X1-6,y+G*1.5],[X1,y+G*1.5]],[[x+10,y+G*.75],[x+16,y+G*.75]],[[x+13,y+G*.75-3],[x+13,y+G*.75+3]],[[x+10,y+G*2.25],[x+16,y+G*2.25]])}
  else if(p.k==='U'){seq.push([[x+6,y],[X1-6,y],[X1-6,Y1],[x+6,Y1],[x+6,y]]);for(const q of p.pins)seq.push([[q[0],q[1]],[q[0]+(q[2]<0?6:-6),q[1]]])}
  for(const s of seq)poly(cx,s,k)}
function endSym(cx,w){const e=w.p[w.p.length-1];cx.beginPath();if(w.end==='gnd'){cx.moveTo(e[0]-8,e[1]);cx.lineTo(e[0]+8,e[1]);cx.moveTo(e[0]-5,e[1]+3);cx.lineTo(e[0]+5,e[1]+3);cx.moveTo(e[0]-2,e[1]+6);cx.lineTo(e[0]+2,e[1]+6)}else{cx.moveTo(e[0]-6,e[1]+5);cx.lineTo(e[0],e[1]-1);cx.lineTo(e[0]+6,e[1]+5)}cx.stroke()}
/* o.k(item)->progress, o.a = ink alpha, o.on = coloured, o.hov(part)->0..1 */
S.draw=(cx,o={})=>{const K=o.k||(()=>1),a=o.a??.3,on=o.on;cx.lineCap='round';cx.lineJoin='round';cx.font='500 8.5px "IBM Plex Mono",monospace';
  for(const w of S.wires){const k=K(w);if(k<=0)continue;cx.strokeStyle=on?hex(w.col,a*1.4):`rgba(11,13,18,${a*.85})`;cx.lineWidth=1;poly(cx,w.p,k);if(k>=1){if(w.end)endSym(cx,w);
    if(w.net){const m=w.p[2];cx.fillStyle=on?hex(w.col,Math.min(1,a*2.4)):`rgba(11,13,18,${a*1.2})`;cx.fillText(w.net,m[0]+4,m[1]-4)}
    for(const q of [w.p[0],w.end?null:w.p[w.p.length-1]]){if(!q)continue;cx.fillStyle=on?hex(w.col,a*2):`rgba(11,13,18,${a*1.3})`;cx.beginPath();cx.arc(q[0],q[1],1.8,0,7);cx.fill()}}}
  for(const p of S.parts){const k=K(p);if(k<=0)continue;const hov=o.hov?o.hov(p):0,al=a+hov*.6;
    cx.strokeStyle=hov>.05||on?hex(p.col,Math.min(1,al*(on?1.5:1.2))):`rgba(11,13,18,${al})`;cx.lineWidth=1.1+hov;if(hov>.05){cx.shadowColor=hex(p.col,hov);cx.shadowBlur=12*hov}sym(cx,p,k);cx.shadowBlur=0;
    if(k>=1){const lx=p.vert?p.x+G:p.x,ly=p.vert?p.y+G*.6:p.y-4;cx.fillStyle=`rgba(11,13,18,${Math.min(1,a*1.4+hov*.5)})`;cx.fillText(p.lab,lx,ly);cx.fillStyle=hov>.05?hex(p.col,.5+hov*.5):`rgba(11,13,18,${a})`;cx.fillText(p.val,lx,ly+(p.vert?10:-10))}
    if(on&&p.k==='D'&&o.t!=null){const b=.5+.5*Math.sin(o.t*3+p.x*.03),g=cx.createRadialGradient(p.cx,p.cy,0,p.cx,p.cy,22);g.addColorStop(0,hex(p.col,.35*b));g.addColorStop(1,hex(p.col,0));cx.fillStyle=g;cx.fillRect(p.cx-22,p.cy-22,44,44)}}};
return S};

/* janlouisbolze.com background · "Silizium unter der Platine".
   Idle: a schematic draws itself on grid paper, parts light up under the cursor.
   Power: the drawing flies past, the paper dissolves, and the board's traces land on the silicon die, which
   shimmers through everywhere; current branches out through the network and the chips boot.
   Afterwards: packets keep flowing, the cursor probes traces, a click sends a pulse along them. */
(()=>{
const F=window.FX;if(!F)return;
const [cv,cx]=F.canvas('fx'),SIL=window.makeSil?makeSil(F,document.getElementById('fx2')):null;
const P=makePCB(F,{seed:42}),S=makeSchem(F,{seed:5});
const sch=document.createElement('canvas'),halo=document.createElement('canvas'),comp=document.createElement('canvas');
let built=false,baked=false,compd=false,t0=0,T0=0,on=false,flooded=false,lastPart=null,frame=0;
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,cl=x=>Math.max(0,Math.min(1,x)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const kick=()=>F.kick&&F.kick();
function build(){P.build();S.build();baked=false;compd=false;if(!built)t0=F.t;
  // a relayout in the middle of the power-on keeps the animation where it is instead of jumping to the end
  if(on&&!flooded)for(const l of P.lanes)l.lit=-1;
  for(const c of [sch,halo,comp]){c.width=Math.round(F.W*F.D);c.height=Math.round(F.H*F.D)}
  // a soft white halo under every trace keeps the board legible on the die (pre-baked, no canvas filters)
  const h=halo.getContext('2d');h.setTransform(F.D,0,0,F.D,0,0);h.clearRect(0,0,F.W,F.H);h.lineCap='round';h.lineJoin='round';h.strokeStyle='rgba(255,255,255,.9)';
  for(const w of [9,6]){h.lineWidth=w;h.globalAlpha=w===9?.45:.8;for(const l of P.lanes){h.beginPath();h.moveTo(l.p[0][0],l.p[0][1]);for(const q of l.p)h.lineTo(q[0],q[1]);h.stroke()}}
  h.globalAlpha=1;h.fillStyle='rgba(255,255,255,.85)';for(const c of P.comps){if(c.k==='ic')h.fillRect(c.x-10,c.y-10,c.s+20,c.s+20);else h.fillRect(c.x-3,c.y-3,c.w+6,c.h+6)}
  if(F.st.powered&&!on){on=true;T0=F.t-5;flooded=true}
  kick()}
F.on('resize',()=>{clearTimeout(build.t);build.t=setTimeout(build,60)});
// the background answers the power switch on the same frame, so the boot has no dead moment
F.on('power',()=>{on=true;T0=F.t;SND.whoosh();kick()});
F.on('lit',kick);
F.on('down',e=>{if(e.el&&e.el.closest&&e.el.closest('a,button,.chip,.pop,nav,input,label'))return;if(on&&P.pulseAt(e.x,e.y))SND.zap();kick()});
F.on('chip',id=>{if(!on)return;const c=F.chips().find(c=>c.id===id);if(c){P.pulseAt(c.x,c.y,F.resolve(c.c),90);SND.zap()}});
F.loop((dt,t)=>{
  if(!built){build();built=true}
  const c=F.core(),age=t-t0,s=!on?-1:t-T0,mx=F.m.in?F.m.px/F.W-.5:0,my=F.m.in?(F.m.py-scrollY)/F.VH-.5:0;
  // silicon under everything, pale so the traces read on top of it; sized to the first screen
  const z=s<0?.95:.95+.07*ease(cl((s-.4)/1.6));
  // phones redraw the die every other frame: it barely moves there and it saves battery
  if(SIL&&(!F.mob||frame++%2===0||s>=0&&s<2.2))SIL.draw(t,dt,{s:SIL.cover()*1.08*z,x:F.W/2-mx*20,y:F.VH/2-my*14,fade:.12,flow:0,base:.22,film:F.mob?0:1});
  cx.setTransform(F.D,0,0,F.D,0,0);cx.clearRect(0,0,F.W,F.H);
  const zoomAt=(k,px=0,py=0)=>{cx.translate(c.x+px,c.y+py);cx.scale(k,k);cx.translate(-c.x,-c.y)};
  // grid paper over the die until the drawing has flown past
  const paper=s<0?1:1-sm(.35,1.3,s);
  if(paper>0){cx.fillStyle=`rgba(255,255,255,${paper})`;cx.fillRect(0,0,F.W,F.H);cx.strokeStyle=`rgba(11,13,18,${.065*paper})`;cx.lineWidth=1;cx.beginPath();
    for(let gx=0;gx<F.W;gx+=64){cx.moveTo(gx+.5,0);cx.lineTo(gx+.5,F.H)}for(let gy=0;gy<F.H;gy+=64){cx.moveTo(0,gy+.5);cx.lineTo(F.W,gy+.5)}cx.stroke()}
  if(s>=0){const aP=sm(.25,1,s),kP=.8+.2*ease(cl((s-.2)/1.4));
    if(!flooded&&s>1){P.power(0);flooded=true;SND.surge()}
    cx.save();zoomAt(kP,mx*6,my*5);
    // once the board has landed, its halo and copper are composited once and drawn as a single image
    if(s>1.7){if(!compd){const x=comp.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,comp.width,comp.height);x.globalAlpha=.75;x.drawImage(halo,0,0);x.globalAlpha=1;x.drawImage(P.base,0,0);compd=true}cx.drawImage(comp,0,0,F.W,F.H)}
    else{cx.globalAlpha=aP*.75;cx.drawImage(halo,0,0,F.W,F.H);cx.globalAlpha=aP;cx.drawImage(P.base,0,0,F.W,F.H)}P.drawLive(cx,dt,t,{probe:s>2&&!F.mob?110:0,onBoot:()=>SND.boot()});cx.restore()}
  // the schematic: draws itself on load, flies past the camera on power
  const aS=s<0?1:1-sm(.15,1.05,s);
  if(aS>0){const kS=s<0?1:1+1.9*ease(cl(s/1.5));
    if(!baked&&age>3.2){const x=sch.getContext('2d');x.setTransform(F.D,0,0,F.D,0,0);x.clearRect(0,0,F.W,F.H);S.draw(x,{a:.32});baked=true}
    cx.save();cx.globalAlpha=aS;zoomAt(kS,-mx*10,-my*8);
    if(baked&&s>=0){cx.drawImage(sch,0,0,F.W,F.H);if(s<1){cx.globalAlpha=aS*.35;zoomAt(1.04);cx.drawImage(sch,0,0,F.W,F.H)}}
    else{const hov=p=>F.m.in&&!F.mob?Math.max(0,1-Math.hypot(F.m.px-p.cx,F.m.py-p.cy)/110):0;S.draw(cx,{a:.32,k:it=>cl((age*700-it.d)/300),hov});
      let near=null;for(const p of S.parts)if(hov(p)>.6){near=p;break}if(near&&near!==lastPart)SND.tick();lastPart=near}
    cx.restore()}
});
})();

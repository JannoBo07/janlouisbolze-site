/* janlouisbolze.com background · "Silizium unter der Platine", light version.
   Idle: a schematic draws itself on grid paper. Power: the drawing glides past, the paper dissolves and the
   board lands on the silicon die; current branches out and the chips boot. Afterwards packets keep flowing.
   The heavy parts are drawn once into layers and moved by CSS (transform/opacity), so the boot runs on the
   compositor and stays smooth on old devices; per frame only the current itself is drawn. */
(()=>{
const F=window.FX,wrap=document.getElementById('fxw');if(!F||!wrap)return;
const SIL=window.makeSil?makeSil(F,document.getElementById('fx2')):null;
const [bv,bx]=F.layer('fxb'),[cv,cx]=F.layer('fx'),[sv,sx]=F.layer('fxs');
const P=makePCB(F,{seed:42}),S=makeSchem(F,{seed:5});
let built=false,drawn=false,t0=0,T0=0,on=false,flooded=false,gone=false,dirty=false,silAt=-1;
const cl=x=>Math.max(0,Math.min(1,x));
/* board layer: white halo under every trace, copper and parts on top */
function board(){bx.setTransform(F.D,0,0,F.D,0,0);bx.clearRect(0,0,F.W,F.H);bx.lineCap='round';bx.lineJoin='round';bx.strokeStyle='rgba(255,255,255,.72)';bx.lineWidth=7;
  bx.beginPath();for(const l of P.lanes){bx.moveTo(l.p[0][0],l.p[0][1]);for(const q of l.p)bx.lineTo(q[0],q[1])}bx.stroke();
  bx.fillStyle='rgba(255,255,255,.7)';for(const c of P.comps){if(c.k==='ic')bx.fillRect(c.x-10,c.y-10,c.s+20,c.s+20);else bx.fillRect(c.x-3,c.y-3,c.w+6,c.h+6)}
  P.drawBase(bx);if(flooded)P.bakeLit(bx)}
function schem(k){sx.setTransform(F.D,0,0,F.D,0,0);sx.clearRect(0,0,F.W,F.H);S.draw(sx,{a:.3,k})}
function build(){P.build();S.build();const c=F.core();for(const v of [bv,sv])v.style.transformOrigin=`${c.x}px ${c.y}px`;
  // a relayout during or after the power-on keeps the board lit instead of replaying the boot
  if(on||F.st.powered){on=true;flooded=true;wrap.classList.add('go','still')}
  board();if(!on){if(!built)t0=F.t;drawn=false}cx.clearRect(0,0,F.W,F.H);F.kick&&F.kick()}
F.on('resize',()=>{clearTimeout(build.t);build.t=setTimeout(build,60)});
F.on('power',()=>{if(on)return;if(built&&!drawn){schem();drawn=true}on=true;T0=F.t;wrap.classList.add('go');F.kick&&F.kick()});
F.on('down',e=>{if(e.el&&e.el.closest&&e.el.closest('a,button,.chip,.pop,nav,input,label,dialog'))return;if(on&&F.tier<2){P.pulseAt(e.x,e.y);F.kick&&F.kick()}});
F.on('chip',id=>{if(!on||F.tier>1)return;const c=F.chips().find(c=>c.id===id);if(c)P.pulseAt(c.x,c.y,F.resolve(c.c),90)});
F.loop((dt,t)=>{
  if(!built){build();built=true}
  if(!on){if(!drawn){const age=t-t0,k=it=>cl((age*760-it.d)/300);schem(k);if(age>2.6)drawn=true}return}
  const s=t-T0;
  if(SIL&&(silAt<0||F.tier<2&&t-silAt>(F.tier?.1:.05))){if(SIL.draw(t))silAt=t}
  if(!flooded&&s>.7){P.power(0);flooded=true}
  if(!gone&&s>1.6){gone=true;sv.width=sv.height=1}// the schematic is out of sight: free its memory
  if(dirty)cx.clearRect(0,0,F.W,F.H);
  dirty=P.drawLive(cx,bx,dt,t,{quiet:F.tier>1,few:F.tier>0});
});
})();

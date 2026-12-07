/* Background plumbing for janlouisbolze.com. Everything lives in page coordinates: the canvases cover the
   whole document and scroll with it, so the drawing always lines up with the board above it.
   Provides pointer state, board state (power, lit, done), positions of the core and the chips, and a render
   loop that pauses in hidden tabs and draws single frames for reduced motion. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const board=document.getElementById('board'),de=document.documentElement;
const docH=()=>Math.max(de.scrollHeight,document.body?document.body.scrollHeight:0,innerHeight);
const FX={RM,W:de.clientWidth,H:docH(),VH:innerHeight,D:1,mob:de.clientWidth<760,
  m:{x:de.clientWidth/2,y:innerHeight*.45,px:de.clientWidth/2,py:innerHeight*.45,vx:0,vy:0,in:false,cx:0,cy:0},
  st:{powered:false,lit:false,done:false},hs:{},t:0};
// pixel density: sharp, but within a budget so big or dense screens stay smooth
FX.dpr=()=>{let d=Math.min(devicePixelRatio||1,FX.mob?1.5:2);const px=FX.W*FX.H*d*d,cap=FX.mob?3.2e6:7e6;if(px>cap)d=Math.max(1,Math.sqrt(cap/(FX.W*FX.H)));return d};
FX.D=FX.dpr();
FX.on=(e,f)=>{(FX.hs[e]=FX.hs[e]||[]).push(f)};
FX.emit=(e,a)=>{(FX.hs[e]||[]).forEach(f=>f(a))};
const col=v=>getComputedStyle(de).getPropertyValue(v).trim();
FX.colors={cy:col('--cy'),pk:col('--pk'),am:col('--am'),vi:col('--vi'),te:col('--te'),li:col('--li'),ink:col('--ink')};
FX.rgb=h=>{h=(h||'#6a55f5').replace('#','');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
FX.resolve=v=>{const m=/var\((--[a-z]+)\)/.exec(v||'');return m?col(m[1]):v};
FX.rect=el=>{const r=el.getBoundingClientRect(),x=scrollX,y=scrollY;return{left:r.left+x,top:r.top+y,right:r.right+x,bottom:r.bottom+y,width:r.width,height:r.height}};
FX.core=()=>{const c=document.querySelector('.core');if(!c)return{x:FX.W/2,y:FX.VH/2,w:0,h:0};const r=FX.rect(c);return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
FX.chips=()=>[...document.querySelectorAll('.chip')].map(c=>{const r=FX.rect(c);return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,on:c.classList.contains('on'),c:getComputedStyle(c).getPropertyValue('--c').trim()||col('--ink'),id:c.dataset.id}});
const toPage=()=>{const m=FX.m;m.x=m.cx+scrollX;m.y=m.cy+scrollY};
addEventListener('pointermove',e=>{const m=FX.m,ox=m.x,oy=m.y;m.cx=e.clientX;m.cy=e.clientY;toPage();m.vx=m.x-ox;m.vy=m.y-oy;m.in=true},{passive:true});
addEventListener('scroll',()=>{if(FX.m.in)toPage()},{passive:true});
addEventListener('pointerdown',e=>FX.emit('down',{x:e.clientX+scrollX,y:e.clientY+scrollY,el:e.target}),{passive:true});
document.addEventListener('pointerleave',()=>{FX.m.in=false});
addEventListener('pointerup',e=>{if(e.pointerType==='touch')FX.m.in=false},{passive:true});
// rebuild only when the layout really changes: width, or the document height (not the mobile URL bar)
let lw=FX.W,lh=FX.H,rt=0;
const relayout=()=>{const w=de.clientWidth,h=docH();if(w===lw&&Math.abs(h-lh)<60)return;lw=w;lh=h;FX.W=w;FX.H=h;FX.VH=innerHeight;FX.mob=w<760;FX.D=FX.dpr();FX.emit('resize')};
addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(relayout,120)});
if('ResizeObserver' in window&&document.body)new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(relayout,200)}).observe(document.body);
if(board){const read=()=>{const c=board.classList,s=FX.st;
  if(c.contains('powered')&&!s.powered){s.powered=true;FX.emit('power')}
  if(c.contains('lit')&&!s.lit){s.lit=true;FX.emit('lit')}
  if(c.contains('done')&&!s.done){s.done=true;FX.emit('done')}};
  new MutationObserver(read).observe(board,{attributes:true,attributeFilter:['class']});
  board.addEventListener('click',e=>{const ch=e.target.closest&&e.target.closest('.chip');if(ch)FX.emit('chip',ch.dataset.id)});
  read()}
/* render loop: dt in seconds; pauses while the tab is hidden; with reduced motion it only draws on kick() */
FX.loop=f=>{let prev=performance.now(),raf=0;
  const step=now=>{raf=0;if(document.hidden)return;const dt=Math.min(.05,Math.max(0,(now-prev)/1000));prev=now;FX.t+=dt;const m=FX.m;m.px+=(m.x-m.px)*Math.min(1,dt*6);m.py+=(m.y-m.py)*Math.min(1,dt*6);
    try{f(dt,FX.t)}catch(e){console.error(e)}if(!RM)raf=requestAnimationFrame(step)};
  FX.kick=()=>{if(!raf){prev=performance.now();raf=requestAnimationFrame(step)}};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)FX.kick()});
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>FX.kick())};
FX.canvas=(id='fx',type='2d',opts)=>{const cv=document.getElementById(id),c=cv.getContext(type,opts);
  const size=()=>{cv.width=Math.round(FX.W*FX.D);cv.height=Math.round(FX.H*FX.D);cv.style.width=FX.W+'px';cv.style.height=FX.H+'px';if(type==='2d'&&c)c.setTransform(FX.D,0,0,FX.D,0,0)};
  size();FX.on('resize',size);return[cv,c]};
let s=1;FX.rnd=()=>(s=(s*16807)%2147483647)/2147483647;FX.seed=v=>{s=v};
window.FX=FX;
})();

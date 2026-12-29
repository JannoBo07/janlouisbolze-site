/* Background plumbing for janlouisbolze.com. Everything lives in page coordinates: the layers cover the
   whole page and scroll with it, so the drawing always lines up with the board above it.
   Provides pointer state, board state (power, lit, done), positions of the core and the chips, a render loop
   that pauses in hidden tabs and behind the contact dialog, and a quality tier that adapts to the device:
   0 = full, 1 = light (30 fps, fewer packets), 2 = still (the boot plays, afterwards the picture rests).
   The animation plays for everyone, also with "reduce motion" switched on. */
(()=>{
const board=document.getElementById('board'),de=document.documentElement,body=document.body;
const docH=()=>Math.max(body?body.offsetHeight:0,innerHeight);
const nav=navigator,weak=(nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4);
const FX={W:de.clientWidth,H:docH(),VH:innerHeight,D:1,mob:de.clientWidth<760,tier:0,
  m:{x:de.clientWidth/2,y:innerHeight*.45,cx:0,cy:0,in:false,at:-1e9},
  st:{powered:false,lit:false,done:false},hs:{},t:0,paused:false};
FX.tier=weak||FX.mob?1:0;
FX.gap=()=>FX.tier?1000/30:1000/60;
// pixel density: sharp enough for fine lines, but within a budget so old or big screens stay smooth
FX.dpr=()=>{let d=Math.min(devicePixelRatio||1,1.5);const px=FX.W*FX.H*d*d,cap=FX.mob?1.6e6:FX.tier?2.2e6:3.6e6;if(px>cap)d=Math.max(1,Math.sqrt(cap/(FX.W*FX.H)));return d};
FX.D=FX.dpr();
FX.on=(e,f)=>{(FX.hs[e]=FX.hs[e]||[]).push(f)};
FX.emit=(e,a)=>{(FX.hs[e]||[]).forEach(f=>f(a))};
const cs=getComputedStyle(de),col=v=>cs.getPropertyValue(v).trim();
FX.colors={cy:col('--cy'),pk:col('--pk'),am:col('--am'),vi:col('--vi'),te:col('--te'),li:col('--li'),ink:col('--ink')};
FX.rgb=h=>{h=(h||'#6a55f5').replace('#','');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
FX.resolve=v=>{const m=/var\((--[a-z]+)\)/.exec(v||'');return m?col(m[1]):v};
FX.rect=el=>{const r=el.getBoundingClientRect(),x=scrollX,y=scrollY;return{left:r.left+x,top:r.top+y,right:r.right+x,bottom:r.bottom+y,width:r.width,height:r.height}};
FX.core=()=>{const c=document.querySelector('.core');if(!c)return{x:FX.W/2,y:FX.VH/2,w:0,h:0};const r=FX.rect(c);return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
FX.chips=()=>[...document.querySelectorAll('.chip')].map(c=>{const r=FX.rect(c);return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,on:c.classList.contains('on'),c:getComputedStyle(c).getPropertyValue('--c').trim()||col('--ink'),id:c.dataset.id}});
// points along the board's own traces, in page coordinates
FX.corridors=()=>{const out=[];if(!board||!board._routes)return out;const o=FX.rect(board);for(const r of board._routes)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/16));for(let k=0;k<=n;k++)out.push([o.left+a[0]+(b[0]-a[0])*k/n,o.top+a[1]+(b[1]-a[1])*k/n])}return out};
addEventListener('pointermove',e=>{const m=FX.m;m.cx=e.clientX;m.cy=e.clientY;m.x=m.cx+scrollX;m.y=m.cy+scrollY;m.in=e.pointerType!=='touch';m.at=performance.now()},{passive:true});
addEventListener('pointerdown',e=>FX.emit('down',{x:e.clientX+scrollX,y:e.clientY+scrollY,el:e.target}),{passive:true});
document.addEventListener('pointerleave',()=>{FX.m.in=false});
// rebuild only when the layout really changes: width, or the page height (not the mobile URL bar)
let lw=FX.W,lh=FX.H,rt=0;
const relayout=()=>{const w=de.clientWidth,h=docH();if(w===lw&&Math.abs(h-lh)<60)return;lw=w;lh=h;FX.W=w;FX.H=h;FX.VH=innerHeight;FX.mob=w<760;FX.D=FX.dpr();FX.emit('resize')};
addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(relayout,120)});
if('ResizeObserver' in window&&body)new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(relayout,200)}).observe(body);
if(board){const read=()=>{const c=board.classList,s=FX.st;
  if(c.contains('powered')&&!s.powered){s.powered=true;FX.emit('power')}
  if(c.contains('lit')&&!s.lit){s.lit=true;FX.emit('lit')}
  if(c.contains('done')&&!s.done){s.done=true;FX.emit('done')}};
  new MutationObserver(read).observe(board,{attributes:true,attributeFilter:['class']});
  board.addEventListener('click',e=>{const ch=e.target.closest&&e.target.closest('.chip');if(ch)FX.emit('chip',ch.dataset.id)});
  read()}
/* render loop: dt in seconds; capped at 60 or 30 fps; watches how long frames take and steps the tier down on slow devices */
FX.loop=f=>{let prev=performance.now(),raw=prev,raf=0,win=[],skip=30;
  const judge=d=>{if(FX.tier>1)return;if(skip>0){skip--;return}win.push(d);if(win.length<36)return;const m=win.sort((a,b)=>a-b)[18];win=[];
    if(m>(FX.tier?55:26)){FX.tier++;skip=30;FX.emit('tier',FX.tier)}};
  const step=now=>{raf=0;if(document.hidden||FX.paused)return;raf=requestAnimationFrame(step);const d=now-raw;raw=now;if(d<400)judge(d);
    if(now-prev<FX.gap()-2)return;const dt=Math.min(.1,Math.max(0,(now-prev)/1000));prev=now;FX.t+=dt;
    try{f(dt,FX.t)}catch(e){console.error(e)}};
  FX.kick=()=>{if(!raf&&!FX.paused){prev=raw=performance.now();skip=Math.max(skip,10);raf=requestAnimationFrame(step)}};
  FX.pause=v=>{FX.paused=v;if(!v)FX.kick()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)FX.kick()});
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>FX.kick())};
/* a 2D layer the size of the page */
FX.layer=id=>{const cv=document.getElementById(id),c=cv.getContext('2d');
  const size=()=>{cv.width=Math.round(FX.W*FX.D);cv.height=Math.round(FX.H*FX.D);cv.style.width=FX.W+'px';cv.style.height=FX.H+'px';c.setTransform(FX.D,0,0,FX.D,0,0)};
  size();FX.on('resize',size);return[cv,c]};
let s=1;FX.rnd=()=>(s=(s*16807)%2147483647)/2147483647;FX.seed=v=>{s=v};
window.FX=FX;
})();

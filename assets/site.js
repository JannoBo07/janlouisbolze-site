{
/* ---------- content ---------- */
/* the line next to the name: types itself, holds, deletes, next one */
const LINES=["Ich baue Dinge.","Tüftle wahrscheinlich gerade an was.","Algorithmus & Roboter arbeiten für mich.","+8.814 % Umsatz in einem Monat."];
const LOG=["Kern startet…","Scan läuft…","Kern ok"],ONLINE="System online";
/* two cards: the main one leads to the main site (what he builds), the small one to YouTube.
   c = colour, lanes = traces to the card (desktop, phone), d = place on desktop [x, y in parts of the board, side, pin offset],
   m = place on phones [x in parts, y in px] */
const CARDS=[
 {id:"build",cls:"lg",n:"Schau, was ich baue",c:"--te",href:"https://app.janlouisbolze.com/",lanes:[3,2],d:[.17,.5,-1,0],p:[.5,316]},
 {id:"yt",cls:"sm",n:"Scheck mein YouTube",m:"@janlouis_business",c:"--cy",href:"https://www.youtube.com/@janlouis_business",lanes:[2,1],d:[.85,.5,1,0],p:[.5,418]}
];
const shot=location.search.includes('shot');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rootCS=getComputedStyle(document.documentElement);
const rgbOf=v=>{const n=parseInt(rootCS.getPropertyValue(v).trim().replace('#',''),16);return `${n>>16&255},${n>>8&255},${n&255}`};
CARDS.forEach(c=>{c.rgb=rgbOf(c.c)});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- rotating line ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function rotate(){
  const el=$('#tw'),line=$('#line');
  if(shot){el.textContent=LINES[0];return}
  await sleep(500);
  for(let i=0;;i++){
    const s=LINES[i%LINES.length];line.classList.add('typing');
    for(let k=1;k<=s.length;k++){el.textContent=s.slice(0,k);await sleep(38+Math.random()*42+(/[ .,]/.test(s[k-1])?60:0))}
    line.classList.remove('typing');await sleep(3200);
    line.classList.add('typing');
    for(let k=s.length;k>=0;k--){el.textContent=s.slice(0,k);await sleep(20)}
    line.classList.remove('typing');await sleep(380);
  }
}

/* ---------- circuit board ----------
   Every card hangs on a bus of parallel PCB traces. Traces leave the core through pins on its edge
   (left/right on desktop, bottom on phones), never through the logo, bend at 45° like a routed board,
   drop vias at the bends and end in a connector on the card. Data packets run along each lane. */
let powered=false,powerT=0,routes=[],deco=[],BW=0,BH=0,narrowB=false;
const litSet=new Set(),LOAD=1250;
function renderChips(){
  $('#chips').innerHTML=CARDS.map(v=>{const on=litSet.has(v.id)?' on':'',inner=`<span class="hl" aria-hidden="true"></span><span class="pin"></span><span class="n">${esc(v.n)}</span>${v.m?`<span class="m">${esc(v.m)}</span>`:''}<span class="ar" aria-hidden="true">→</span><i class="cb a"></i><i class="cb b"></i>`;
    return `<a class="chip ${v.cls}${on}" style="--c:var(${v.c})" data-id="${v.id}" href="${v.href}" target="_blank" rel="noopener">${inner}</a>`}).join('');
  if(matchMedia('(hover:hover)').matches)$$('.chip').forEach(c=>{
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',(x*8).toFixed(2)+'deg');c.style.setProperty('--rx',(-y*8).toFixed(2)+'deg')});
    c.addEventListener('pointerleave',()=>{c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')})});
}
/* parallel copy of a polyline, d px to its left, with mitred corners so lanes stay evenly spaced through bends */
function offsetPoly(pts,d){return pts.map((p,i)=>{const a=pts[i-1],b=pts[i+1];let n1=null,n2=null;
  if(a){const dx=p[0]-a[0],dy=p[1]-a[1],l=Math.hypot(dx,dy)||1;n1=[-dy/l,dx/l]}if(b){const dx=b[0]-p[0],dy=b[1]-p[1],l=Math.hypot(dx,dy)||1;n2=[-dy/l,dx/l]}
  n1=n1||n2;n2=n2||n1;let mx=n1[0]+n2[0],my=n1[1]+n2[1];const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;const k=d/(mx*n1[0]+my*n1[1]);return [p[0]+mx*k,p[1]+my*k]})}
function plen(r){let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return L}
/* phones: the main card sits straight under the core; the trace to the small card turns behind the power switch
   and runs down beside the main card */
function routePhone(i,cx,cy,p,hw,hh,lead){
  if(i===0)return [[cx-8,cy+66],[cx-8,p.y-hh]];
  const x=cx+lead+13,y=cy+148,sx=cx+24;return [[sx,cy+66],[sx,y],[x-26,y],[x,y+26],[x,p.y-12],[x-12,p.y],[p.x+hw,p.y]];
}
function routeDesk(p,cx,cy,hw){
  const s=p.side,sx=cx+s*66,sy=cy+p.o,ex=p.x-s*(hw+3),ey=p.y,dy=ey-sy,ady=Math.abs(dy),sg=Math.sign(dy)||1,span=Math.abs(ex-sx);
  if(ady<4){/* a small detour so the bus reads as routed, not drawn with a ruler */
    const j=12,x1=sx+s*Math.min(70,span*.22),x2=ex-s*Math.min(70,span*.22);return [[sx,sy],[x1,sy],[x1+s*j,sy-j],[x2-s*j,sy-j],[x2,sy],[ex,ey]]}
  const d1=Math.round(ady*.64),d2=ady-d1,x1=sx+s*26,x2=x1+s*d1,x4=ex-s*34,x3=x4-s*d2;
  if(s*(x3-x2)>8)return [[sx,sy],[x1,sy],[x2,sy+sg*d1],[x3,sy+sg*d1],[x4,ey],[ex,ey]];
  const b=sx+s*20;return [[sx,sy],[b,sy],[b+s*ady,ey],[ex,ey]];
}
function layout(){
  const b=$('#board'),w=b.clientWidth,narrow=w<760;b.classList.toggle('narrow',narrow);narrowB=narrow;document.documentElement.classList.toggle('bn',narrow);const h=b.clientHeight;BW=w;BH=h;
  const core=$('.core'),pw=$('#power'),cy=narrow?70:190,cx=w/2;
  b.style.setProperty('--corey',cy+'px');
  core.style.top=cy+'px';pw.style.top=narrow?'198px':cy+170+'px';
  const chips=$$('.chip');
  const pos=CARDS.map((v,i)=>{const q=narrow?{x:w*v.p[0],y:v.p[1],side:1,o:0}:{x:w*v.d[0],y:cy+h*(v.d[1]-.5),side:v.d[2],o:v.d[3]};q.hw=chips[i].offsetWidth/2;q.hh=chips[i].offsetHeight/2;q.x=Math.max(q.hw+2,Math.min(w-q.hw-2,q.x));chips[i].style.left=q.x+'px';chips[i].style.top=q.y+'px';return q});
  const gap=narrow?5:6;
  routes=pos.map((p,i)=>{const c=narrow?routePhone(i,cx,cy,p,p.hw,p.hh,pos[0].hw):routeDesk(p,cx,cy,p.hw),n=CARDS[i].lanes[narrow?1:0],lanes=[];
    for(let j=0;j<n;j++){const l=offsetPoly(c,(j-(n-1)/2)*gap);l.L=plen(l);lanes.push(l)}
    const a=c[c.length-2],e=c[c.length-1];return{c,lanes,pos:p,L:plen(c),end:Math.abs(e[0]-a[0])<1?'v':e[0]>a[0]?'r':'l'}});
  b._routes=routes.map(r=>r.c);
  /* decoration: short dead-end traces around the core so it reads as a populated board */
  deco=[];const D=pts=>{pts.L=plen(pts);deco.push(pts)};
  if(!narrow){[-46,-30,-14,14,30,46].forEach((x0,k)=>{const x=cx+x0,y=cy-66,len=18+((k*7)%3)*10,t=k<3?-1:1;D([[x,y],[x,y-len],[x+t*10,y-len-10],[x+t*10,y-len-22]])});
    [-40,40].forEach(x0=>{D([[cx+x0,cy+66],[cx+x0,cy+78],[cx+x0+Math.sign(x0)*12,cy+90]])})}
  else{[-1,1].forEach(s=>[-26,0,26].forEach((y0,k)=>{const x=cx+s*66,y=cy+y0;D([[x,y],[x+s*(14+k*6),y],[x+s*(24+k*6),y-10],[x+s*(46+k*4),y-10]])}))}
  /* canvas: resized here only, never per frame */
  const cv=$('#cD'),d=Math.min(1.5,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv._d=d;stat.width=cv.width;stat.height=cv.height;statKey='';
  buildDie(cx,cy,narrow);
}
function along(r,d){for(let i=1;i<r.length;i++){const s=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);if(d<=s){const t=s?d/s:0;return [r[i-1][0]+(r[i][0]-r[i-1][0])*t,r[i-1][1]+(r[i][1]-r[i-1][1])*t]}d-=s}return r[r.length-1]}
function path(x,r,upto){x.beginPath();x.moveTo(r[0][0],r[0][1]);if(upto==null){for(let k=1;k<r.length;k++)x.lineTo(r[k][0],r[k][1]);return}
  let acc=0;for(let k=1;k<r.length;k++){const s=Math.hypot(r[k][0]-r[k-1][0],r[k][1]-r[k-1][1]);if(acc+s<=upto){x.lineTo(r[k][0],r[k][1]);acc+=s}else{const q=along(r,upto);x.lineTo(q[0],q[1]);break}}}
function via(x,q,col){x.beginPath();x.arc(q[0],q[1],2.7,0,7);x.fillStyle='#0d0708';x.fill();x.lineWidth=1.3;x.strokeStyle=col;x.stroke()}
/* everything that doesn't move is drawn once into an offscreen picture and redrawn only when its state changes */
const stat=document.createElement('canvas');let statKey='';
function bake(on,full){
  const x=stat.getContext('2d'),d=$('#cD')._d,lw=narrowB?1.3:1.5;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,BW,BH);x.lineJoin='round';x.lineCap='round';
  x.fillStyle='rgba(255,214,168,.09)';for(let gx=12;gx<BW;gx+=24)for(let gy=12;gy<BH;gy+=24)x.fillRect(gx,gy,1,1);
  deco.forEach(p=>{x.lineWidth=1.2;x.strokeStyle=on?'rgba(255,214,168,.2)':'rgba(255,214,168,.1)';path(x,p);x.stroke();via(x,p[p.length-1],on?'rgba(255,214,168,.32)':'rgba(255,214,168,.16)')});
  routes.forEach((r,i)=>{const v=CARDS[i],done=full[i],k=v.cls==='sm'?.7:1;
    r.lanes.forEach((l,j)=>{x.lineWidth=lw;x.strokeStyle=done?`rgba(${v.rgb},${(j===1||r.lanes.length<3?1:.72)*k})`:'rgba(255,214,168,.11)';path(x,l);x.stroke()});
    r.lanes.forEach((l,j)=>via(x,along(l,Math.min(l.L*.999,(r.lanes.length>2?18:12)+j*7)),done?`rgba(${v.rgb},${.85*k})`:'rgba(255,214,168,.2)'));
    /* connector pads where the bus meets the card */
    if(done)r.lanes.forEach(l=>{const e=l[l.length-1];x.fillStyle=`rgba(${v.rgb},${k})`;r.end==='v'?x.fillRect(e[0]-1.6,e[1]-4,3.2,4):x.fillRect(e[0]-(r.end==='l'?0:4),e[1]-1.6,4,3.2)})});
}
function drawBoard(t){
  const cv=$('#cD'),x=cv.getContext('2d'),d=cv._d,lw=narrowB?1.3:1.5,on=powered&&t-powerT>LOAD;
  const lit=routes.map((r,i)=>powered?Math.max(0,(t-powerT-LOAD-i*170)*.55):0),full=routes.map((r,i)=>lit[i]>=r.L+44);
  const key=`${on}|${full}`;if(key!==statKey){bake(on,full);statKey=key;full.forEach((f,i)=>f&&lightChip(i))}
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(stat,0,0);x.setTransform(d,0,0,d,0,0);x.lineJoin='round';x.lineCap='round';
  const still=window.FX&&FX.tier>1;
  if(on&&!still)deco.forEach((p,k)=>{const ph=((t*.05+k*37)%(p.L*3));if(ph<p.L){const q=along(p,ph);x.fillStyle='rgba(255,214,168,.45)';x.fillRect(q[0]-1.2,q[1]-1.2,2.4,2.4)}});
  routes.forEach((r,i)=>{const v=CARDS[i],c=a=>`rgba(${v.rgb},${a})`;
    if(!full[i]){if(lit[i]<=0)return;
      r.lanes.forEach((l,j)=>{const lj=lit[i]-j*22;if(lj<=0)return;x.lineWidth=lw;x.strokeStyle=c(j===1||r.lanes.length<3?1:.72);path(x,l,Math.min(lj,l.L));x.stroke();
        if(lj<l.L){const q=along(l,lj);x.fillStyle=c(.16);x.beginPath();x.arc(q[0],q[1],7,0,7);x.fill();x.fillStyle=c(1);x.beginPath();x.arc(q[0],q[1],2.6,0,7);x.fill()}});return}
    if(still)return;
    /* data packets: short dashes that run lane by lane at different speeds */
    const per=v.cls==='sm'?1:2;r.lanes.forEach((l,j)=>{for(let m=0;m<per;m++){const sp=.08*(1+((i+j)%3)*.22),q=((t*sp+m*l.L/per+i*53+j*29)%l.L),a=along(l,Math.max(0,q-9)),b=along(l,q);
      x.strokeStyle=c(.22);x.lineWidth=lw+4;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
      x.strokeStyle=c(1);x.lineWidth=lw+1.4;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}});
  });
}
/* ---------- boot: the core loads like a CPU (pins, scan line, loading bar, boot log), then current runs out to the cards ---------- */
function buildDie(cx,cy,narrow){
  let s='';
  /* package pins on all four edges */
  for(let k=18;k<=114;k+=8)s+=`<path class="pn" d="M${k} 4v3M${k} 125v3M4 ${k}h3M125 ${k}h3"/>`;
  s+='<path class="tx" d="M14 26h9l6 6v9M118 26h-9l-6 6v9M14 106h9l6-6v-9M118 106h-9l-6-6v-9M38 14v8M94 14v8M38 118v-8M94 118v-8"/>';
  /* lit bond pads where each bus leaves the package; short stubs stay well clear of the logo */
  routes.forEach((r,i)=>r.lanes.forEach((l,j)=>{const px=+(l[0][0]-(cx-66)).toFixed(1),py=+(l[0][1]-(cy-66)).toFixed(1),col=CARDS[i].c,dl=`transition-delay:${360+i*90+j*30}ms`;let d,pad;
    if(!narrow){const L=px<66,x0=L?0:132,x1=L?13:119;pad=`<rect class="pd" x="${L?0:127}" y="${py-1.4}" width="5" height="2.8" style="fill:var(${col});${dl}"/>`;d=`M${x1} ${py}H${x0}`}
    else{pad=`<rect class="pd" x="${px-1.4}" y="127" width="2.8" height="5" style="fill:var(${col});${dl}"/>`;d=`M${px} 120V132`}
    s+=`<path class="dt" d="${d}"/><path class="dl" pathLength="1" style="stroke:var(${col});${dl}" d="${d}"/>${pad}`}));
  $('#die').innerHTML=s;
}
function bootLog(s){const h=$('#power .hint');h.textContent=s;h.classList.remove('flash');void h.offsetWidth;h.classList.add('flash')}
function lightChip(i){const id=CARDS[i].id;if(litSet.has(id))return;litSet.add(id);
  const c=$(`.chip[data-id="${id}"]`);if(c)c.classList.add('on');
  if(litSet.size===CARDS.length){$('#board').classList.add('done');bootLog(ONLINE)}}
/* the card flickers once after 5 s on the page, but never before it is lit */
let flicked=false;
function flicker(){const c=$('.chip.lg.on');if(flicked)return;if(!c||document.hidden){setTimeout(flicker,700);return}flicked=true;c.classList.add('flick');c.addEventListener('animationend',e=>{if(e.animationName==='flick')c.classList.remove('flick')})}
if(!shot)setTimeout(flicker,5000);
function powerOn(){if(powered)return;powered=true;powerT=performance.now();const b=$('#board');b.classList.add('powered','cpu');$('#power').setAttribute('aria-pressed','true');
  const sc=$('.core .scan'),ld=$('.core .load');
  if(sc.animate){sc.animate([{transform:'translateY(-34px)',opacity:0},{opacity:.8,offset:.15},{opacity:.8,offset:.85},{transform:'translateY(132px)',opacity:0}],{duration:LOAD-60,easing:'cubic-bezier(.45,0,.55,1)'});
    ld.classList.add('on');ld.firstElementChild.animate([{transform:'scaleX(0)'},{transform:'scaleX(.28)',offset:.25},{transform:'scaleX(.46)',offset:.5},{transform:'scaleX(.88)',offset:.8},{transform:'scaleX(1)'}],{duration:LOAD-40,easing:'linear',fill:'forwards'})}
  bootLog(LOG[0]);setTimeout(()=>bootLog(LOG[1]),300);
  setTimeout(()=>{b.classList.add('lit');ld.classList.remove('on');bootLog(LOG[2])},LOAD)}
$('#power').addEventListener('click',powerOn);

/* ---------- contact dialog: opened by the mail button in the footer and by /#contact ---------- */
const dlg=$('#contact'),rest=v=>window.FX&&FX.pause&&FX.pause(v);
const openDlg=()=>{if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');rest(true)};
const closeDlg=()=>{if(dlg.close)dlg.close();else{dlg.removeAttribute('open');rest(false)}};
$('#openContact').addEventListener('click',()=>{openDlg();if(matchMedia('(hover:hover)').matches)setTimeout(()=>$('#f-name').focus(),50)});
$('#closeContact').addEventListener('click',closeDlg);
dlg.addEventListener('close',()=>rest(false));
dlg.addEventListener('click',e=>{if(e.target===dlg)closeDlg()});
if(location.hash==='#contact')setTimeout(openDlg,400);

/* ---------- start ---------- */
$('#yr').textContent=new Date().getFullYear();
renderChips();layout();rotate();
let visible=true,last=0;
new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;if(e.isIntersecting&&!powered)setTimeout(powerOn,2300)}),{threshold:.2}).observe($('#board'));
function loop(t){requestAnimationFrame(loop);const F=window.FX;if(!visible||F&&F.paused||t-last<(F?F.gap():16)-2)return;last=t;drawBoard(t)}
let lw=BW;new ResizeObserver(()=>{const w=$('#board').clientWidth;if(w!==lw){lw=w;layout()}}).observe($('#board'));
if(shot){powered=true;powerT=-1e6;$('#board').classList.add('powered','cpu','lit');$('#power .hint').textContent=ONLINE}
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{layout();requestAnimationFrame(loop)});
}

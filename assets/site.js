{
const T={
 en:{skip:"Skip to content",cta_work:"Work with me",cta_ventures:"See what I build",im:"I'm",power:"Power it",powered:"System online",tap:"Tap a chip",log:["booting core…","scanning…","core ok"],link:"link",
  lines:["I build things.","4.2M views in 90 days.","Making the algorithm and robots work for me.","First $10K month at 19.","+8,814% revenue in one month.","Probably building something right now."],
  open:"Open",close:"Close",
  con_title:'Let\'s build <span class="s">something</span>.',con_sub:"Brands, collabs, projects, ideas. Every serious message gets read.",
  f_name:"Name",f_mail:"Email",f_msg:"What do you have in mind?",f_send:"Send message",ormail:"or email",
  consent:'Your details are only used to answer your message. <a href="/datenschutz">Privacy</a>',
  imprint:"Imprint",privacy:"Privacy",snd:"Sound on/off",
  s1:"views in 90 days",s2:"views in one month (record)",s3:"earned in 30 days",s4:"revenue vs. month before",earn:"Earnings · 30 days",d1:"Day 1",d30:"Day 30",pay:"Payouts",bon:"Bonuses"},
 de:{skip:"Zum Inhalt springen",cta_work:"Zusammenarbeiten",cta_ventures:"Meine Projekte",im:"Ich bin",power:"Strom an",powered:"System online",tap:"Tipp auf einen Chip",log:["Kern startet…","Scan läuft…","Kern ok"],link:"verbinde",
  lines:["Ich baue Dinge.","4,2 Mio. Views in 90 Tagen.","Algorithmus und Roboter arbeiten für mich.","Erster 10.000-$-Monat mit 19.","+8.814 % Umsatz in einem Monat.","Baue wahrscheinlich gerade an was."],
  open:"Öffnen",close:"Schließen",
  con_title:'Lass uns was <span class="s">bauen</span>.',con_sub:"Brands, Collabs, Projekte, Ideen. Jede ernsthafte Nachricht wird gelesen.",
  f_name:"Name",f_mail:"E-Mail",f_msg:"Was hast du vor?",f_send:"Nachricht senden",ormail:"oder per Mail",
  consent:'Deine Angaben werden nur genutzt, um deine Nachricht zu beantworten. <a href="/datenschutz">Datenschutz</a>',
  imprint:"Impressum",privacy:"Datenschutz",snd:"Ton an/aus",
  s1:"Views in 90 Tagen",s2:"Views in einem Monat (Rekord)",s3:"in 30 Tagen verdient",s4:"Umsatz zum Vormonat",earn:"Einnahmen · 30 Tage",d1:"Tag 1",d30:"Tag 30",pay:"Auszahlungen",bon:"Boni"}
};
/* left column: Glowframe, Growth OS, Nexus · right column: UGC, Instagram, Websites */
const VENT=[
 {id:"glowframe",n:"Glowframe",c:"--pk",role:{en:"CEO",de:"CEO"},m:{en:"CEO",de:"CEO"},
  d:{en:"Faceless reel systems that run on Claude. Content on autopilot.",de:"Faceless-Reel-Systeme, die auf Claude laufen. Content auf Autopilot."},
  links:[["glowframe.dev","https://glowframe.dev/"]]},
 {id:"growthos",n:"Growth OS",c:"--vi",role:{en:"Software",de:"Software"},m:{en:"Client software",de:"Client-Software"},
  d:{en:"The system my 1:1 clients run their business on. Numbers, tasks and funnels in one place.",de:"Das System, mit dem meine 1:1-Clients ihr Business steuern. Zahlen, Aufgaben und Funnel an einem Ort."},
  links:[["app.janlouisbolze.com","https://app.janlouisbolze.com/"]]},
 {id:"nexus",n:"Nexus",c:"--li",role:{en:"Game",de:"Spiel"},m:{en:"My game",de:"Mein Spiel"},
  d:{en:"My own game. Built because I love tech.",de:"Mein eigenes Spiel. Gebaut, weil ich Tech liebe."},
  links:[["nexus.glowframe.dev","https://nexus.glowframe.dev/?key=5fau-bara-sg7r"]]},
 {id:"ugc",n:"UGC",c:"--cy",role:{en:"Creator",de:"Creator"},m:{en:"4.2M views",de:"4,2 Mio. Views"},
  d:{en:"I make short-form videos for AI brands and get paid for the reach they bring. Started from zero, now on five platforms.",de:"Ich mache Short-Form-Videos für AI-Brands und werde für die Reichweite bezahlt, die sie bringen. Von null gestartet, heute auf fünf Plattformen."},links:[],stats:true},
 {id:"instagram",n:"Instagram",c:"--am",role:{en:"Journey",de:"Journey"},m:{en:"@raw_jano",de:"@raw_jano"},
  d:{en:"My journey, unfiltered. Body, business and everything in between.",de:"Meine Journey, ungefiltert. Körper, Business und alles dazwischen."},
  links:[["@raw_jano","https://www.instagram.com/raw_jano/"]]},
 {id:"websites",n:"Websites",c:"--te",role:{en:"Web design",de:"Webdesign"},m:{en:"6 sites",de:"6 Seiten"},
  d:{en:"Sites I design and build. One live brand, five concepts with 3D and real interaction.",de:"Seiten, die ich designe und baue. Eine echte Marke, fünf Konzepte mit 3D und echter Interaktion."},
  links:[],sites:true}
];
/* the Websites popover lists every site; Lätücht joins once it is live */
const SITES=[["Glowframe","https://glowframe.dev/",{en:"Live",de:"Live"}],["NERO","/work/nero/",{en:"Concept",de:"Konzept"}],["Aurelian","/work/aurelian/",{en:"Concept",de:"Konzept"}],["FORMWERK","/work/formwerk/",{en:"Concept",de:"Konzept"}],["Fluxboard","/work/fluxboard/",{en:"Concept",de:"Konzept"}],["Elias Hart","/work/elias-hart/",{en:"Concept",de:"Konzept"}]];
/* cumulative UGC earnings over 30 days (USD), read off the payout app: payouts + bonuses per day */
const PAY=[0,0,0,0,4220].concat(Array(18).fill(4220),Array(7).fill(12361));
const BON=[0,0,0,0,0].concat(Array(18).fill(860),Array(7).fill(950));
function earnSVG(){
  const W=264,H=92,top=8,bot=6,n=PAY.length,max=13311*1.06;
  const X=i=>+(i/n*W).toFixed(1),Y=v=>+(H-bot-v/max*(H-top-bot)).toFixed(1);
  const step=a=>{let d=`M0 ${Y(a[0])}`;for(let i=1;i<n;i++)d+=`H${X(i)}V${Y(a[i])}`;return d+`H${W}`};
  const tot=PAY.map((v,i)=>v+BON[i]),lp=step(PAY),lt=step(tot);
  /* bonus band: total line forward, payouts line backward */
  const back=[];for(let i=n-1;i>=1;i--){back.push(`H${X(i)}V${Y(PAY[i-1])}`)}
  const bandPath=lt+`V${Y(PAY[n-1])}`+back.join('')+`H0Z`;
  const grid=[.25,.5,.75].map(f=>`<line x1="0" x2="${W}" y1="${(top+(H-top-bot)*f).toFixed(1)}" y2="${(top+(H-top-bot)*f).toFixed(1)}" stroke="rgba(11,13,18,.09)" stroke-dasharray="2 4"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="egf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cy)" stop-opacity=".22"/><stop offset="1" stop-color="var(--cy)" stop-opacity="0"/></linearGradient></defs>${grid}
   <g class="eg-draw"><path d="${lp}V${H}H0Z" fill="url(#egf)"/><path d="${bandPath}" fill="var(--am)" fill-opacity=".75"/><path d="${lp}" fill="none" stroke="var(--cy)" stroke-width="1.6" stroke-linejoin="round"/><path d="${lt}" fill="none" stroke="var(--am)" stroke-width="1.2" stroke-linejoin="round"/></g>
   <circle class="eg-dot" cx="${W-3}" cy="${Y(tot[n-1])}" r="3" fill="var(--am)"/></svg>`;
}
const shot=location.search.includes('shot');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cssv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const hexA=(h,a)=>{h=h.replace('#','');const n=parseInt(h,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- ultra subtle UI sounds: synthesized with Web Audio, no files ---------- */
const SFX=(()=>{
  let ctx=null,out=null,on=true;
  try{on=localStorage.getItem('snd')!=='0'}catch(e){}
  function unlock(){
    try{
      if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();out=ctx.createGain();out.gain.value=.8;
        const comp=ctx.createDynamicsCompressor();out.connect(comp);comp.connect(ctx.destination)}
      if(ctx.state==='suspended')ctx.resume();
    }catch(e){}
  }
  ['pointerdown','touchstart','keydown'].forEach(e=>addEventListener(e,unlock,{capture:true,passive:true}));
  function tone(f,t0,dur,vol,f2){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur*.7);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.004);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(out);o.start(t0);o.stop(t0+dur+.03)}
  function tick(t0,vol){const n=Math.floor(ctx.sampleRate*.012),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=buf;f.type='highpass';f.frequency.value=3200;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(out);s.start(t0)}
  const S={
    click:t=>{tick(t,.045);tone(2350,t,.05,.03)},
    open:t=>{tick(t,.03);tone(1318.5,t,.18,.026);tone(1760,t+.05,.24,.024);tone(3530,t+.05,.12,.006)},
    close:t=>{tone(1760,t,.12,.02);tone(1318.5,t+.045,.18,.018)},
    boot:t=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(880,t+.86);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.01,t+.12);g.gain.linearRampToValueAtTime(.016,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(out);o.start(t);o.stop(t+.95);
      const c=t+.92;tick(c,.03);tone(110,c,.6,.03,220);[1046.5,1318.5,1568,2093].forEach((f,i)=>{tone(f,c+.04+i*.07,.6,.024);tone(f*2.01,c+.04+i*.07,.28,.006)})},
    tick:t=>{tone(2637,t,.05,.013);tone(5274,t,.03,.004)}
  };
  return{
    get on(){return on},
    set(v){on=v;try{localStorage.setItem('snd',v?'1':'0')}catch(e){}},
    play(n){if(!on||!ctx||ctx.state==='closed')return;try{S[n](ctx.currentTime+.01)}catch(e){}}
  };
})();
let lang='en';
try{const q=new URLSearchParams(location.search).get('lang');lang=q==='de'||q==='en'?q:(localStorage.getItem('lang')||'en')}catch(e){}
const nf=n=>n.toLocaleString(lang==='en'?'en-US':'de-DE');

/* ---------- rotating line: types, holds, deletes, types the next ---------- */
let twRun=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function rotate(){
  const run=++twRun,el=$('#tw'),line=$('#line');let i=0;
  if(shot){el.textContent=T[lang].lines[0];return}
  el.textContent='';await sleep(500);
  while(run===twRun){
    const s=T[lang].lines[i%T[lang].lines.length];line.classList.add('typing');
    for(let k=1;k<=s.length;k++){if(run!==twRun)return;el.textContent=s.slice(0,k);await sleep(38+Math.random()*42+(/[ .,]/.test(s[k-1])?60:0))}
    line.classList.remove('typing');await sleep(3200);if(run!==twRun)return;
    line.classList.add('typing');
    for(let k=s.length;k>=0;k--){if(run!==twRun)return;el.textContent=s.slice(0,k);await sleep(20)}
    line.classList.remove('typing');await sleep(380);i++;
  }
}

function applyText(){
  const t=T[lang];document.documentElement.lang=lang;
  $$('[data-i]').forEach(el=>{const v=t[el.dataset.i];if(v==null)return;el.dataset.html?el.innerHTML=v:el.textContent=v});
  $('#im').textContent=t.im;
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  $('#snd').setAttribute('aria-label',t.snd);
  if(powered)$('#power .hint').textContent=t.powered;
  renderChips();if(openId)openPop(openId,false);rotate();
}

function fit(c){const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return [x,r.width,r.height]}

/* ---------- circuit board ----------
   Every venture hangs on a bus of parallel PCB traces. Traces leave the core through pins on its edge
   (left/right on desktop, bottom on mobile), never through the logo, bend at 45° like a routed board,
   drop vias at the bends and end in a connector on the card. Data packets run along each lane. */
let powered=false,powerT=0,routes=[],deco=[],lastW=0,lastH=0,narrowB=false;
function chipPos(w,h){
  /* 3 chips left, 3 right; o = vertical offset where the bus leaves the core */
  if(w>=700){const L=[.17,.5,.83],O=[-34,0,34];
    return VENT.map((v,i)=>i<3?{x:w*.13,y:h*L[i],side:-1,k:i,o:O[i]}:{x:w*.87,y:h*L[i-3],side:1,k:i-3,o:O[i-3]})}
  /* mobile: three rows of pairs below the core */
  const ys=[290,380,470];return VENT.map((v,i)=>({x:w*(i<3?.2:.8),y:ys[i%3],side:i<3?-1:1,k:i%3}));
}
function renderChips(){
  $('#chips').innerHTML=VENT.map((v,i)=>`<button type="button" class="chip${litSet.has(v.id)?' on':''}" style="--c:var(${v.c})" data-id="${v.id}" aria-expanded="${openId===v.id}" aria-controls="pop"><span class="hl" aria-hidden="true"></span><span class="id" aria-hidden="true">N/0${i+1}</span><span class="pin"></span><span class="n">${esc(v.n)}</span><span class="m">${esc(v.m[lang])}</span><i class="cb a"></i><i class="cb b"></i></button>`).join('');
  $$('.chip').forEach(c=>{c.addEventListener('click',e=>{e.stopPropagation();const id=c.dataset.id;if(openId===id)closePop();else{SFX.play('open');openPop(id,true)}});
    if(matchMedia('(hover:hover)').matches){c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',(x*14).toFixed(2)+'deg');c.style.setProperty('--rx',(-y*14).toFixed(2)+'deg');c.style.setProperty('--gx',(x*100+50).toFixed(1)+'%')});
      c.addEventListener('pointerleave',()=>{c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')})}});
  layoutD(true);
}
/* parallel copy of a polyline, d px to its left, with mitred corners so lanes stay evenly spaced through bends */
function offsetPoly(pts,d){return pts.map((p,i)=>{const a=pts[i-1],b=pts[i+1];let n1=null,n2=null;
  if(a){const dx=p[0]-a[0],dy=p[1]-a[1],l=Math.hypot(dx,dy)||1;n1=[-dy/l,dx/l]}if(b){const dx=b[0]-p[0],dy=b[1]-p[1],l=Math.hypot(dx,dy)||1;n2=[-dy/l,dx/l]}
  n1=n1||n2;n2=n2||n1;let mx=n1[0]+n2[0],my=n1[1]+n2[1];const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;const k=d/(mx*n1[0]+my*n1[1]);return [p[0]+mx*k,p[1]+my*k]})}
function plen(r){let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return L}
function centreRoute(p,cx,cy,w,narrow){
  if(narrow){const off=30-p.k*12,sx=cx+p.side*off,sy=cy+66,ex=p.x-p.side*w*.18-p.side*3,ey=p.y,j=10;
    /* down from the bottom edge, a 45° step outwards, down again, then across into the card */
    return [[sx,sy],[sx,sy+66+p.k*8],[sx+p.side*j,sy+76+p.k*8],[sx+p.side*j,ey],[ex,ey]]}
  const s=p.side,sx=cx+s*66,sy=cy+p.o,ex=p.x-s*88,ey=p.y,dy=ey-sy,ady=Math.abs(dy),sg=Math.sign(dy)||1,span=Math.abs(ex-sx);
  if(ady<4){/* middle card: a small detour so the bus reads as routed, not drawn with a ruler */
    const j=12,x1=sx+s*Math.min(70,span*.22),x2=ex-s*Math.min(70,span*.22);return [[sx,sy],[x1,sy],[x1+s*j,sy-j],[x2-s*j,sy-j],[x2,sy],[ex,ey]]}
  const d1=Math.round(ady*.64),d2=ady-d1,x1=sx+s*26,x2=x1+s*d1,x4=ex-s*34,x3=x4-s*d2;
  if(s*(x3-x2)>8)return [[sx,sy],[x1,sy],[x2,sy+sg*d1],[x3,sy+sg*d1],[x4,ey],[ex,ey]];
  const b=sx+s*20;return [[sx,sy],[b,sy],[b+s*ady,ey],[ex,ey]];
}
function layoutD(force){
  const b=$('#board'),w=b.clientWidth,narrow=w<700;b.classList.toggle('narrow',narrow);narrowB=narrow;const h=b.clientHeight;if(!force&&w===lastW&&h===lastH&&routes.length)return;lastW=w;lastH=h;
  const core=$('.core'),pw=$('#power');
  core.style.top=narrow?'70px':'50%';pw.style.top=narrow?'146px':'calc(50% + 96px)';
  const cy=narrow?70:h/2,cx=w/2,P=chipPos(w,h),n=narrow?2:3,gap=narrow?4:6;
  $$('.chip').forEach((c,i)=>{c.style.left=P[i].x+'px';c.style.top=P[i].y+'px'});
  routes=P.map((p,i)=>{const c=centreRoute(p,cx,cy,w,narrow),lanes=[];for(let j=0;j<n;j++){const d=(j-(n-1)/2)*gap,l=offsetPoly(c,d);l.L=plen(l);lanes.push(l)}
    const r={c,lanes,side:p.side};r.L=plen(c);return r});
  /* decoration: short dead-end traces around the core so it reads as a populated board */
  deco=[];const D=(pts)=>{deco.push(pts)};
  if(!narrow){[-46,-30,-14,14,30,46].forEach((x0,k)=>{const x=cx+x0,y=cy-66,len=18+((k*7)%3)*10,t=k<3?-1:1;D([[x,y],[x,y-len],[x+t*10,y-len-10],[x+t*10,y-len-22]])});
    [-40,40].forEach(x0=>{D([[cx+x0,cy+66],[cx+x0,cy+78],[cx+x0+Math.sign(x0)*12,cy+90]])})}
  else{[-1,1].forEach(s=>[-26,0,26].forEach((y0,k)=>{const x=cx+s*66,y=cy+y0;D([[x,y],[x+s*(14+k*6),y],[x+s*(24+k*6),y-10],[x+s*(46+k*4),y-10]])}))}
  buildDie(cx,cy,narrow);
  if(openId)placePop();
}
function along(r,d){for(let i=1;i<r.length;i++){const s=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);if(d<=s){const t=s?d/s:0;return [r[i-1][0]+(r[i][0]-r[i-1][0])*t,r[i-1][1]+(r[i][1]-r[i-1][1])*t]}d-=s}return r[r.length-1]}
function path(x,r,upto){x.beginPath();x.moveTo(r[0][0],r[0][1]);if(upto==null){for(let k=1;k<r.length;k++)x.lineTo(r[k][0],r[k][1]);return}
  let acc=0;for(let k=1;k<r.length;k++){const s=Math.hypot(r[k][0]-r[k-1][0],r[k][1]-r[k-1][1]);if(acc+s<=upto){x.lineTo(r[k][0],r[k][1]);acc+=s}else{const q=along(r,upto);x.lineTo(q[0],q[1]);break}}}
function via(x,q,col,fill){x.beginPath();x.arc(q[0],q[1],2.7,0,7);x.fillStyle=fill||'#fff';x.fill();x.lineWidth=1.3;x.strokeStyle=col;x.stroke()}
function drawBoard(t){
  layoutD();const [x,w,h]=fit($('#cD'));x.clearRect(0,0,w,h);
  x.fillStyle='rgba(11,13,18,.09)';for(let gx=12;gx<w;gx+=24)for(let gy=12;gy<h;gy+=24)x.fillRect(gx,gy,1,1);
  x.lineJoin='round';x.lineCap='round';
  /* dead-end traces */
  const on=powered&&t-powerT>LOAD;
  deco.forEach((d,k)=>{x.lineWidth=1.2;x.strokeStyle=on?'rgba(11,13,18,.2)':'rgba(11,13,18,.1)';path(x,d);x.stroke();via(x,d[d.length-1],on?'rgba(11,13,18,.32)':'rgba(11,13,18,.16)');
    if(on){const L=plen(d),ph=((t*.05+k*37)%(L*3));if(ph<L){const q=along(d,ph);x.fillStyle='rgba(11,13,18,.45)';x.fillRect(q[0]-1.2,q[1]-1.2,2.4,2.4)}}});
  routes.forEach((r,i)=>{const col=cssv(VENT[i].c),hot=openId===VENT[i].id,lit=powered?Math.max(0,(t-powerT-LOAD-i*170)*.55):0,lw=narrowB?1.3:1.5;
    r.lanes.forEach((l,j)=>{x.lineWidth=lw;x.strokeStyle='rgba(11,13,18,.11)';path(x,l);x.stroke()});
    /* vias at the second bend, staggered so they don't touch */
    const vk=Math.min(2,r.c.length-2);
    r.lanes.forEach((l,j)=>{const q=along(l,Math.min(l.L*.999,(r.lanes.length>2?18:12)+j*7));via(x,q,lit>0?hexA(col,.85):'rgba(11,13,18,.2)')});
    if(lit<=0)return;
    r.lanes.forEach((l,j)=>{const lj=lit-j*22;if(lj<=0)return;x.lineWidth=hot?lw+.9:lw;x.strokeStyle=hexA(col,j===1||r.lanes.length<3?1:.72);path(x,l,Math.min(lj,l.L));x.stroke();
      if(lj<l.L){const q=along(l,lj);x.fillStyle=col;x.beginPath();x.arc(q[0],q[1],2.6,0,7);x.fill();x.fillStyle=hexA(col,.16);x.beginPath();x.arc(q[0],q[1],7,0,7);x.fill()}});
    if(lit<r.L)return;
    lightChip(i);
    /* connector pads where the bus meets the card */
    r.lanes.forEach(l=>{const e=l[l.length-1];x.fillStyle=col;x.fillRect(e[0]-(r.side<0?0:4),e[1]-1.6,4,3.2)});
    /* data packets: short dashes that run lane by lane at different speeds */
    const per=hot?4:2;r.lanes.forEach((l,j)=>{for(let m=0;m<per;m++){const sp=(hot?.16:.09)*(1+((i+j)%3)*.22),d=((t*sp+m*l.L/per+i*53+j*29)%l.L),a=along(l,Math.max(0,d-9)),b=along(l,d);
      x.strokeStyle=hexA(col,.25);x.lineWidth=lw+4;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
      x.strokeStyle=col;x.lineWidth=lw+1.4;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}});
  });
}
/* ---------- boot: the core loads like a CPU (pins, scan line, loading bar, boot log), then current runs out to every card ---------- */
const LOAD=920,litSet=new Set();
function buildDie(cx,cy,narrow){
  let s='';
  /* package pins on all four edges */
  for(let k=18;k<=114;k+=8)s+=`<path class="pn" d="M${k} 4v3M${k} 125v3M4 ${k}h3M125 ${k}h3"/>`;
  s+='<path class="tx" d="M14 26h9l6 6v9M118 26h-9l-6 6v9M14 106h9l6-6v-9M118 106h-9l-6-6v-9M38 14v8M94 14v8M38 118v-8M94 118v-8"/>';
  /* lit bond pads where each bus leaves the package; short stubs stay well clear of the logo */
  routes.forEach((r,i)=>r.lanes.forEach((l,j)=>{const px=+(l[0][0]-(cx-66)).toFixed(1),py=+(l[0][1]-(cy-66)).toFixed(1),dl=`transition-delay:${360+i*90+j*30}ms`;let d,pad;
    if(!narrow){const L=px<66,x0=L?0:132,x1=L?13:119;pad=`<rect class="pd" x="${L?0:127}" y="${py-1.4}" width="5" height="2.8" style="fill:var(${VENT[i].c});${dl}"/>`;d=`M${x1} ${py}H${x0}`}
    else{pad=`<rect class="pd" x="${px-1.4}" y="127" width="2.8" height="5" style="fill:var(${VENT[i].c});${dl}"/>`;d=`M${px} 120V132`}
    s+=`<path class="dt" d="${d}"/><path class="dl" pathLength="1" style="stroke:var(${VENT[i].c});${dl}" d="${d}"/>${pad}`}));
  $('#die').innerHTML=s;
}
function bootLog(s){const h=$('#power .hint');h.textContent=s;h.classList.remove('flash');void h.offsetWidth;h.classList.add('flash')}
function lightChip(i){const id=VENT[i].id;if(litSet.has(id))return;litSet.add(id);
  const c=$(`.chip[data-id="${id}"]`);if(c){c.classList.add('on');c.classList.remove('ping');void c.offsetWidth;c.classList.add('ping')}
  SFX.play('tick');
  if(litSet.size===VENT.length){$('#board').classList.add('done');bootLog(T[lang].powered)}else bootLog(`${T[lang].link} ${VENT[i].n.toLowerCase()} ✓`)}
function powerOn(){if(powered)return;powered=true;powerT=performance.now();const b=$('#board');b.classList.add('powered','cpu');$('#power').setAttribute('aria-pressed','true');SFX.play('boot');
  const sc=$('.core .scan'),ld=$('.core .load');
  if(sc.animate){sc.animate([{transform:'translateY(-34px)',opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.85},{transform:'translateY(132px)',opacity:0}],{duration:LOAD-60,easing:'cubic-bezier(.45,0,.55,1)'});
    ld.classList.add('on');ld.firstElementChild.animate([{width:'0%'},{width:'28%',offset:.25},{width:'46%',offset:.5},{width:'88%',offset:.8},{width:'100%'}],{duration:LOAD-40,easing:'linear',fill:'forwards'})}
  const L=T[lang].log;bootLog(L[0]);setTimeout(()=>bootLog(L[1]),300);
  setTimeout(()=>{b.classList.add('lit');ld.classList.remove('on');bootLog(L[2]);const j=$('.core .jbm');j.animate&&j.animate([{transform:'scale(1.14)',filter:'drop-shadow(0 0 14px rgba(11,13,18,.35))'},{transform:'scale(1)',filter:'drop-shadow(0 0 0 rgba(11,13,18,0))'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})},LOAD)}
$('#power').addEventListener('click',()=>{if(powered)SFX.play('click');powerOn()});

/* ---------- chip detail popover ---------- */
let openId=null;
function popHTML(v){
  const t=T[lang];let extra='';
  if(v.stats){
    extra=`<div class="st"><div><b style="color:var(--cy)">${lang==='en'?'4.2M+':'4,2 Mio.+'}</b><span>${t.s1}</span></div><div><b style="color:var(--pk)">${lang==='en'?'2.9M':'2,9 Mio.'}</b><span>${t.s2}</span></div><div><b style="color:var(--am)">${lang==='en'?'$13K+':'13K $+'}</b><span>${t.s3}</span></div><div><b style="color:var(--vi)">+${nf(8814)}%</b><span>${t.s4}</span></div></div>
    <div class="eg" role="img" aria-label="${t.earn}: ${lang==='en'?'$13,311':'13.311 $'}"><div class="eh"><span>${t.earn}</span><b>${lang==='en'?'$13,311':'13.311 $'}</b></div>${earnSVG()}
    <div class="ex"><span>${t.d1}</span><span>${t.d30}</span></div>
    <div class="el"><span><i style="background:var(--cy)"></i>${t.pay} ${lang==='en'?'$12.4K':'12,4K $'}</span><span><i style="background:var(--am)"></i>${t.bon} ${lang==='en'?'$950':'950 $'}</span></div></div>`}
  if(v.sites)extra=`<ul class="sl">${SITES.map(s=>`<li><a href="${s[1]}"${s[1][0]==='/'?'':' target="_blank" rel="noopener"'}><span>${esc(s[0])}</span><em class="${s[2].en==='Live'?'lv':''}">${esc(s[2][lang])}</em></a></li>`).join('')}</ul><a class="go" href="/work/">${lang==='en'?'See all websites':'Alle Websites ansehen'} →</a>`;
  const links=v.links.map(l=>`<a class="go" href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])} ↗</a>`).join('');
  return `<div class="ph"><span class="role"><i></i>${esc(v.role[lang])}</span><button type="button" class="x" aria-label="${t.close}"><svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg></button></div>
   <h3 id="popTitle">${esc(v.n)}</h3><p>${esc(v.d[lang])}</p>${extra}${links?`<div>${links}</div>`:''}`;
}
function openPop(id,focus){
  const v=VENT.find(x=>x.id===id);openId=id;powerOn();const pop=$('#pop');
  pop.style.setProperty('--c',`var(${v.c})`);pop.innerHTML=popHTML(v);pop.classList.add('open');
  pop.querySelector('.x').addEventListener('click',closePop);
  $$('.chip').forEach(c=>c.setAttribute('aria-expanded',c.dataset.id===id));
  placePop();if(focus)pop.querySelector('.x').focus({preventScroll:true});
  const eg=pop.querySelector('.eg svg');if(eg&&eg.animate){eg.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:1300,easing:'cubic-bezier(.3,.7,.2,1)'});const d=eg.querySelector('.eg-dot');d&&d.animate([{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:1500})}
}
function placePop(){
  const pop=$('#pop'),b=$('#board'),w=b.clientWidth,h=b.clientHeight;if(!openId||w<900){pop.style.left='';pop.style.top='';return}
  const i=VENT.findIndex(x=>x.id===openId),chip=$$('.chip')[i];if(!chip)return;
  const cx=parseFloat(chip.style.left),cy=parseFloat(chip.style.top),pw=pop.offsetWidth,ph=pop.offsetHeight,left=i<3;
  let x=left?cx+84+16:cx-84-16-pw,y=Math.max(-20,Math.min(h-ph+20,cy-36));
  pop.style.left=x+'px';pop.style.top=y+'px';
}
function closePop(){if(!openId)return;SFX.play('close');const id=openId;openId=null;$('#pop').classList.remove('open');$$('.chip').forEach(c=>c.setAttribute('aria-expanded','false'));const c=$(`.chip[data-id="${id}"]`);if(c)c.focus({preventScroll:true})}
document.addEventListener('click',e=>{if(openId&&!e.target.closest('#pop')&&!e.target.closest('.chip'))closePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openId)closePop()});

/* ---------- see what I build: power on and ping every chip ---------- */
$('#seeBuild').addEventListener('click',()=>{
  SFX.play('click');
  $('#board').scrollIntoView({behavior:'smooth',block:'center'});
  if(!powered){powerOn();return}
  $$('.chip').forEach((c,i)=>setTimeout(()=>{c.classList.remove('ping');void c.offsetWidth;c.classList.add('ping')},300+i*140));
});

/* ---------- contact dialog ---------- */
const dlg=$('#contact');
$('#openContact').addEventListener('click',()=>{SFX.play('click');if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');setTimeout(()=>$('#f-name').focus(),50)});
$('#closeContact').addEventListener('click',()=>{SFX.play('close');dlg.close?dlg.close():dlg.removeAttribute('open')});
dlg.querySelector('form').addEventListener('submit',()=>SFX.play('click'));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
/* /#contact (used by the subpages and /work) opens the contact dialog */
if(location.hash==='#contact')setTimeout(()=>{if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','')},400);

let boardVisible=true;
new IntersectionObserver(es=>es.forEach(e=>{boardVisible=e.isIntersecting;if(e.isIntersecting&&!powered)setTimeout(powerOn,3500)}),{threshold:.2}).observe($('#board'));
function loop(t){if(boardVisible)drawBoard(t);requestAnimationFrame(loop)}
addEventListener('resize',()=>{layoutD(true)});

$$('.lang button').forEach(b=>b.onclick=()=>{SFX.play('click');lang=b.dataset.lang;try{localStorage.setItem('lang',lang)}catch(e){}applyText()});
$('#yr').textContent=new Date().getFullYear();
const sndBtn=$('#snd');sndBtn.setAttribute('aria-pressed',SFX.on);
sndBtn.addEventListener('click',()=>{SFX.set(!SFX.on);sndBtn.setAttribute('aria-pressed',SFX.on);SFX.play('click')});
applyText();
if(shot){powered=true;powerT=-1e6;$('#board').classList.add('powered','cpu','lit');$('#power .hint').textContent=T[lang].powered;const o=new URLSearchParams(location.search).get('open');if(o)openPop(o,false)}
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(loop));
}

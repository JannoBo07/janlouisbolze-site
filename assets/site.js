{
const T={
 en:{skip:"Skip to content",nav_numbers:"Numbers",nav_ventures:"Ventures",nav_contact:"Contact",cta_work:"Work with me",cta_ventures:"See what I build",
  im:"I'm",ibuild:"I build",word:"things",power:"Power it",powered:"System online",
  num_title:'Numbers, <span class="s">not</span> promises.',num_sub:"Short-form across five platforms, built from zero.",
  s1k:"Reach",s1l:"views in 90 days",s2k:"Peak",record:"Record",s2l:"views in a single month",s2f:"best 30 days so far",
  s3k:"Revenue",s3l:"earned in 30 days",s3f:"UGC for AI brands",s4k:"Growth",s4l:"revenue vs. the month before",s4f:"month over month",
  chart1:"Cumulative views · first 90 days",chart2:"Views by platform · 90 days",
  ven_title:'What I\'m <span class="s">building</span>.',ven_sub:"Brands, software and audiences. Each one built from scratch.",
  con_title:'Let\'s build <span class="s">something</span>.',con_sub:"Brands, collabs, projects, ideas. Every serious message gets read.",
  f_name:"Name",f_mail:"Email",f_msg:"What do you have in mind?",f_send:"Send message",
  consent:'Your details are only used to answer your message. <a href="/datenschutz">Privacy</a>',
  imprint:"Imprint",privacy:"Privacy",week:"Week",views:"views"},
 de:{skip:"Zum Inhalt springen",nav_numbers:"Zahlen",nav_ventures:"Projekte",nav_contact:"Kontakt",cta_work:"Zusammenarbeiten",cta_ventures:"Meine Projekte",
  im:"Ich bin",ibuild:"Ich baue",word:"Dinge",power:"Strom an",powered:"System online",
  num_title:'Zahlen <span class="s">statt</span> Versprechen.',num_sub:"Short-Form auf fünf Plattformen, von null aufgebaut.",
  s1k:"Reichweite",s1l:"Views in 90 Tagen",s2k:"Peak",record:"Rekord",s2l:"Views in einem einzigen Monat",s2f:"beste 30 Tage bisher",
  s3k:"Umsatz",s3l:"in 30 Tagen verdient",s3f:"UGC für AI-Brands",s4k:"Wachstum",s4l:"Umsatz zum Vormonat",s4f:"Monat zu Monat",
  chart1:"Views kumuliert · erste 90 Tage",chart2:"Views nach Plattform · 90 Tage",
  ven_title:'Woran ich <span class="s">baue</span>.',ven_sub:"Brands, Software und Reichweite. Alles von null gebaut.",
  con_title:'Lass uns was <span class="s">bauen</span>.',con_sub:"Brands, Collabs, Projekte, Ideen. Jede ernsthafte Nachricht wird gelesen.",
  f_name:"Name",f_mail:"E-Mail",f_msg:"Was hast du vor?",f_send:"Nachricht senden",
  consent:'Deine Angaben werden nur genutzt, um deine Nachricht zu beantworten. <a href="/datenschutz">Datenschutz</a>',
  imprint:"Impressum",privacy:"Datenschutz",week:"Woche",views:"Views"}
};
const VENT=[
 {n:"Glowframe",c:"--pk",role:{en:"CEO",de:"CEO"},m:{en:"CEO",de:"CEO"},href:"https://glowframe.dev/",meta:"glowframe.dev",d:{en:"Faceless reel systems that run on Claude. Content on autopilot.",de:"Faceless-Reel-Systeme, die auf Claude laufen. Content auf Autopilot."}},
 {n:"Growth OS",c:"--vi",role:{en:"Software",de:"Software"},m:{en:"Client software",de:"Client-Software"},href:"https://app.janlouisbolze.com/",meta:"app.janlouisbolze.com",d:{en:"The system my 1:1 clients run their business on.",de:"Das System, mit dem meine 1:1-Clients ihr Business steuern."}},
 {n:"Nexus",c:"--li",role:{en:"Game",de:"Spiel"},m:{en:"Coming soon",de:"Bald live"},href:"",meta:{en:"coming soon",de:"bald live"},d:{en:"My own game. Launching soon.",de:"Mein eigenes Spiel. Bald live."}},
 {n:"UGC",c:"--cy",role:{en:"Creator",de:"Creator"},m:{en:"4.2M views",de:"4,2 Mio. Views"},href:"#numbers",meta:{en:"4.2M+ views · 90 days",de:"4,2 Mio.+ Views · 90 Tage"},d:{en:"Short-form for AI brands. Millions of views within months.",de:"Short-Form für AI-Brands. Millionen Views in wenigen Monaten."}},
 {n:"JB Skool",c:"--am",role:{en:"Community",de:"Community"},m:{en:"Community",de:"Community"},href:"https://www.skool.com/jb-skool-3293",meta:"skool.com",d:{en:"Business and body, both at the max level. Free community.",de:"Business und Körper, beides aufs Maximum. Kostenlose Community."}},
 {n:"YouTube",c:"--si",role:{en:"Media",de:"Media"},m:{en:"2 channels",de:"2 Kanäle"},href:"https://www.youtube.com/@janlouis_business",meta:"@janlouis_business · @raw_jano",d:{en:"Funnel breakdowns, systems and the journey, unfiltered.",de:"Funnel-Breakdowns, Systeme und die Journey, ungefiltert."}}
];
const PLAT=[["TikTok",3700000,"--cy"],["Instagram",262408,"--pk"],["Facebook",129249,"--vi"],["Snapchat",62261,"--am"],["YouTube",26715,"--li"]];
const CURVE=[0,2,10,15,167,302,362,505,610,641,652,659,662,662].map(v=>v/662*4220480);
const shot=location.search.includes('shot');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cssv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const hexA=(h,a)=>{h=h.replace('#','');const n=parseInt(h,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang='en';
try{const q=new URLSearchParams(location.search).get('lang');lang=q==='de'||q==='en'?q:(localStorage.getItem('lang')||'en')}catch(e){}
const nf=n=>n.toLocaleString(lang==='en'?'en-US':'de-DE');
const short=n=>n>=1e6?(lang==='en'?(n/1e6).toFixed(1)+'M':(n/1e6).toFixed(1).replace('.',',')+' Mio.'):n>=1e3?Math.round(n/1e3)+'K':String(n);
const pick=v=>typeof v==='object'?v[lang]:v;
const ext=h=>h.startsWith('http')?' target="_blank" rel="noopener"':'';

/* typewriter: types the word once, caret keeps blinking */
let twTimer;
function typeWord(){clearInterval(twTimer);const w=T[lang].word,el=$('#tw');if(shot||reduce){el.textContent=w;return}let i=0;el.textContent='';
  setTimeout(()=>{twTimer=setInterval(()=>{el.textContent=w.slice(0,++i);if(i>=w.length)clearInterval(twTimer)},110)},500)}

function applyText(){
  const t=T[lang];document.documentElement.lang=lang;
  $$('[data-i]').forEach(el=>{const v=t[el.dataset.i];if(v==null)return;el.dataset.html?el.innerHTML=v:el.textContent=v});
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  if(powered)$('#power .hint').textContent=t.powered;
  typeWord();renderVentures();renderBars();renderChips();fmtStats(statsStarted||shot?1:0);
}
function renderVentures(){
  $('#vgrid').innerHTML=VENT.map(v=>{const tag=v.href?'a':'div';return `<${tag} class="card reveal in" style="--c:var(${v.c})"${v.href?` href="${v.href}"${ext(v.href)}`:''}>
   <div class="top"><span class="role"><i></i>${esc(v.role[lang])}</span>${v.href?'<span class="arrow"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M6 3h7v7"/></svg></span>':''}</div>
   <h3>${esc(v.n)}</h3><p>${esc(v.d[lang])}</p><div class="meta">${esc(pick(v.meta))}</div></${tag}>`}).join('');
}
let barsShown=false;
function renderBars(){const max=PLAT[0][1];$('#bars').innerHTML=PLAT.map(p=>{const w=Math.max(2,p[1]/max*100);return `<div class="bar"><div class="row"><span>${p[0]}</span><span>${nf(p[1])}</span></div><div class="tr"><div class="fill" data-w="${w}" style="background:var(${p[2]});${barsShown?`width:${w}%`:''}"></div></div></div>`}).join('')}
function showBars(){barsShown=true;$$('#bars .fill').forEach(f=>f.style.width=f.dataset.w+'%')}

let statsStarted=false;
const ease=p=>1-Math.pow(1-p,3);
function fmtStats(p){$$('.stat .v').forEach(el=>{const v=parseFloat(el.dataset.count),f=el.dataset.fmt,x=v*ease(p);let s;
  if(f==='M+'||f==='M'){s=lang==='en'?x.toFixed(1)+'M':x.toFixed(1).replace('.',',')+' Mio.';if(f==='M+')s+='+'}
  else if(f==='$K+')s=lang==='en'?'$'+Math.round(x)+'K+':Math.round(x)+'K $+';else s='+'+nf(Math.round(x))+'%';el.textContent=s})}
function runStats(){if(statsStarted)return;statsStarted=true;if(reduce){fmtStats(1);return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1600);fmtStats(p);if(p<1)requestAnimationFrame(f)})(t0)}

function fit(c){const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return [x,r.width,r.height]}

/* ---------- circuit board ---------- */
let powered=false,powerT=0,routes=[];
function chipPos(w,h){
  if(w>=700){const xs=[.13,.87],ys=[.17,.5,.83];return VENT.map((v,i)=>({x:w*xs[i<3?0:1],y:h*ys[i%3],side:i<3?-1:1,k:i%3}))}
  const ys=[.62,.78,.94];return VENT.map((v,i)=>({x:w*(i<3?.26:.74),y:h*ys[i%3],side:i<3?-1:1,k:i%3}));
}
function renderChips(){$('#chips').innerHTML=VENT.map(v=>{const tag=v.href?'a':'div';return `<${tag} class="chip" style="--c:var(${v.c})"${v.href?` href="${v.href}"${ext(v.href)}`:''}><span class="pin"></span><div class="n">${esc(v.n)}</div><div class="m">${esc(v.m[lang])}</div></${tag}>`}).join('');layoutD()}
let lastW=0,lastH=0;
function layoutD(force){
  const b=$('#board'),w=b.clientWidth,h=b.clientHeight;if(!force&&w===lastW&&h===lastH&&routes.length)return;lastW=w;lastH=h;
  const narrow=w<700,core=$('.core'),pw=$('#power');
  core.style.top=narrow?'70px':'50%';pw.style.top=narrow?'146px':'calc(50% + 96px)';
  const cy=narrow?70:h/2,cx=w/2,P=chipPos(w,h);
  $$('.chip').forEach((c,i)=>{c.style.left=P[i].x+'px';c.style.top=P[i].y+'px'});
  routes=P.map(p=>{
    if(!narrow){const sx=cx+p.side*66,sy=cy+(p.k-1)*30,ex=p.x-p.side*84,ey=p.y,b1=[sx+p.side*30,sy],dy=Math.abs(ey-sy);return [[sx,sy],b1,[b1[0]+p.side*dy,ey],[ex,ey]]}
    const sx=cx+p.side*(4+p.k*5),sy=cy+66,ex=p.x-p.side*w*.2;return [[sx,sy],[sx,p.y],[ex,p.y]]});
  routes.forEach(r=>{let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);r.L=L});
}
function along(r,d){for(let i=1;i<r.length;i++){const s=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);if(d<=s){const t=d/s;return [r[i-1][0]+(r[i][0]-r[i-1][0])*t,r[i-1][1]+(r[i][1]-r[i-1][1])*t]}d-=s}return r[r.length-1]}
function drawBoard(t){
  layoutD();const [x,w,h]=fit($('#cD'));x.clearRect(0,0,w,h);
  x.fillStyle='rgba(255,255,255,.05)';for(let gx=12;gx<w;gx+=24)for(let gy=12;gy<h;gy+=24)x.fillRect(gx,gy,1,1);
  const p=powered?Math.min(1,(t-powerT)/1400):0;
  routes.forEach((r,i)=>{const col=cssv(VENT[i].c);
    x.lineWidth=2;x.lineJoin='round';x.lineCap='round';
    x.strokeStyle='rgba(255,255,255,.10)';x.beginPath();r.forEach((q,k)=>k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke();
    x.fillStyle='rgba(255,255,255,.18)';r.slice(1,-1).forEach(q=>{x.beginPath();x.arc(q[0],q[1],3,0,7);x.fill()});
    if(p<=0)return;
    const lit=Math.min(r.L,p*r.L*1.15);x.strokeStyle=col;x.beginPath();x.moveTo(r[0][0],r[0][1]);let acc=0;
    for(let k=1;k<r.length;k++){const s=Math.hypot(r[k][0]-r[k-1][0],r[k][1]-r[k-1][1]);if(acc+s<=lit){x.lineTo(r[k][0],r[k][1]);acc+=s}else{const q=along(r,lit);x.lineTo(q[0],q[1]);break}}x.stroke();
    if(p>=1&&!reduce){for(let n=0;n<3;n++){const d=((t*.12+n*r.L/3+i*40)%r.L),q=along(r,d);x.fillStyle=col;x.beginPath();x.arc(q[0],q[1],2.6,0,7);x.fill();
      for(let k=1;k<7;k++){const q2=along(r,Math.max(0,d-k*5));x.fillStyle=hexA(col,.35-k*.05);x.beginPath();x.arc(q2[0],q2[1],2.2,0,7);x.fill()}}}
  });
}
function powerOn(){if(powered)return;powered=true;powerT=performance.now();$('#board').classList.add('powered');$('#power').setAttribute('aria-pressed','true');$('#power .hint').textContent=T[lang].powered;if(!reduce)burst()}
$('#power').addEventListener('click',powerOn);

let sparks=[];
function burst(){const r=$('.core').getBoundingClientRect();for(let i=0;i<18;i++){const a=Math.random()*6.28,s=1+Math.random()*3;sparks.push({x:r.left+r.width/2,y:r.top+r.height/2,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:['--cy','--pk','--li','--am','--vi'][i%5],sz:4+Math.random()*7})}}
function star(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy-r);x.quadraticCurveTo(cx+r*.12,cy-r*.12,cx+r,cy);x.quadraticCurveTo(cx+r*.12,cy+r*.12,cx,cy+r);x.quadraticCurveTo(cx-r*.12,cy+r*.12,cx-r,cy);x.quadraticCurveTo(cx-r*.12,cy-r*.12,cx,cy-r);x.fill()}
function drawFX(){if(!sparks.length)return;const [x,w,h]=fit($('#fx'));x.clearRect(0,0,w,h);sparks=sparks.filter(s=>s.life>0);sparks.forEach(s=>{s.x+=s.vx;s.y+=s.vy;s.vx*=.97;s.vy*=.97;s.life-=.012;x.globalAlpha=Math.max(0,s.life);x.fillStyle=cssv(s.c);star(x,s.x,s.y,s.sz*s.life)});x.globalAlpha=1;if(!sparks.length)x.clearRect(0,0,w,h)}

/* ---------- growth chart ---------- */
let growthP=0,growthStarted=false,hoverI=-1;
function drawGrowth(){
  const [x,w,h]=fit($('#growth'));x.clearRect(0,0,w,h);
  const cy=cssv('--cy'),vi=cssv('--vi'),mute=cssv('--mute');
  const pl=44,pr=10,pt=10,pb=26,W=w-pl-pr,H=h-pt-pb,max=4500000,n=CURVE.length-1,X=i=>pl+i/n*W,Y=v=>pt+H-v/max*H;
  x.font='400 10px "IBM Plex Mono"';x.fillStyle=mute;x.strokeStyle='rgba(255,255,255,.07)';
  [0,1e6,2e6,3e6,4e6].forEach(v=>{const y=Y(v);x.beginPath();x.moveTo(pl,y);x.lineTo(w-pr,y);x.stroke();x.fillText(v?short(v):'0',4,y+3)});
  [1,4,8,13].forEach(i=>x.fillText((lang==='en'?'W':'W')+i,X(i)-8,h-8));
  const upto=growthP*n;x.beginPath();
  for(let i=0;i<=Math.min(n,Math.ceil(upto));i++){const f=Math.min(1,upto-i+1),xi=i?X(i-1)+(X(i)-X(i-1))*f:X(0),v=i?CURVE[i-1]+(CURVE[i]-CURVE[i-1])*f:CURVE[0];i?x.lineTo(xi,Y(v)):x.moveTo(xi,Y(v))}
  x.lineWidth=2.2;x.strokeStyle=cy;x.stroke();
  x.lineTo(X(Math.min(n,upto)),pt+H);x.lineTo(X(0),pt+H);x.closePath();const g=x.createLinearGradient(0,pt,0,pt+H);g.addColorStop(0,hexA(cy,.22));g.addColorStop(1,hexA(vi,0));x.fillStyle=g;x.fill();
  if(hoverI>=0&&growthP>=1){const xx=X(hoverI),yy=Y(CURVE[hoverI]);x.strokeStyle=hexA(cy,.5);x.setLineDash([3,3]);x.beginPath();x.moveTo(xx,pt);x.lineTo(xx,pt+H);x.stroke();x.setLineDash([]);x.fillStyle=cy;x.beginPath();x.arc(xx,yy,4,0,7);x.fill()}
}
const gc=$('#growth');
gc.addEventListener('pointermove',e=>{const r=gc.getBoundingClientRect(),n=CURVE.length-1;hoverI=Math.max(0,Math.min(n,Math.round((e.clientX-r.left-44)/(r.width-54)*n)));
  const tip=$('#tip');tip.style.opacity=1;tip.textContent=`${T[lang].week} ${hoverI||1}: ${nf(Math.round(CURVE[hoverI]))} ${T[lang].views}`;tip.style.left=Math.min(r.width-170,Math.max(10,e.clientX-r.left))+'px';tip.style.top=(e.clientY-r.top+20)+'px'});
gc.addEventListener('pointerleave',()=>{hoverI=-1;$('#tip').style.opacity=0});

let boardVisible=true;
function loop(t){if(boardVisible)drawBoard(t);drawFX();if(growthVisible)drawGrowth();requestAnimationFrame(loop)}
let growthVisible=false;
new IntersectionObserver(es=>es.forEach(e=>{boardVisible=e.isIntersecting})).observe($('#board'));
new IntersectionObserver(es=>es.forEach(e=>{growthVisible=e.isIntersecting})).observe(gc);

const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
  if(e.target.classList.contains('stats'))runStats();
  if(e.target.classList.contains('charts')){showBars();if(!growthStarted){growthStarted=true;if(reduce){growthP=1;return}const t0=performance.now();(function f(tt){growthP=Math.min(1,(tt-t0)/1800);if(growthP<1)requestAnimationFrame(f)})(t0)}}
  if(e.target.id==='board'&&!powered)setTimeout(powerOn,3500)}),{threshold:.2});

$$('.lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('lang',lang)}catch(e){}applyText()});
$('#yr').textContent=new Date().getFullYear();
applyText();
$$('.reveal').forEach(el=>io.observe(el));io.observe($('#board'));
if(shot){$$('.reveal').forEach(e=>e.classList.add('in'));statsStarted=true;fmtStats(1);showBars();growthStarted=true;growthP=1;powered=true;powerT=-1e6;$('#board').classList.add('powered');$('#power .hint').textContent=T[lang].powered}
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(loop));
}

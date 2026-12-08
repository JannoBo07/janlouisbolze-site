/* motion.js: the shared motion layer for the concept sites.
   Lenis smooth scroll synced to GSAP ScrollTrigger, a preloader that waits for fonts and page assets,
   masked split-text reveals, image reveals, parallax, magnetic buttons, a custom cursor and
   scroll-reactive marquees. Pages talk to it through window.M:
     M.wait(promise)  keep the preloader up until this resolves (3D models, textures)
     M.onIntro(fn)    run fn(timeline) when the preloader leaves
     M.lenis          the smooth-scroll instance
   Motion plays for everyone, also with "reduce motion" switched on in the OS or browser.
   Only when GSAP is missing does the page fall back to a static, readable version. */
(function(){
  var html=document.documentElement;
  var reduce=false;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var g=window.gsap;
  var waits=[],intros=[],splits=[];
  var M=window.M={reduce:reduce,fine:fine,lenis:null,wait:function(p){waits.push(p)},onIntro:function(f){intros.push(f)},started:false};
  if(!g||!window.ScrollTrigger){html.classList.add('m-off');document.addEventListener('DOMContentLoaded',function(){var p=document.getElementById('pre');if(p)p.remove()});return}
  html.classList.add('m-on');if(reduce)html.classList.add('m-reduce');if(fine)html.classList.add('m-fine');
  g.registerPlugin(ScrollTrigger);if(window.SplitText)g.registerPlugin(SplitText);
  g.defaults({ease:'expo.out'});

  /* smooth scroll */
  if(!reduce&&window.Lenis){
    var lenis=new Lenis({lerp:.085,wheelMultiplier:.95});M.lenis=lenis;
    lenis.on('scroll',ScrollTrigger.update);
    g.ticker.add(function(t){lenis.raf(t*1000)});g.ticker.lagSmoothing(0);
    lenis.stop();
  }
  document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href');if(id.length<2)return;var el=document.querySelector(id);if(!el)return;e.preventDefault();
    if(M.lenis)M.lenis.scrollTo(el,{offset:-60,duration:1.8,easing:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}});else el.scrollIntoView({behavior:reduce?'auto':'smooth'})});

  /* split text: lines slide up out of a mask */
  function targetsOf(s,type){return type==='chars'?s.chars:type==='words'?s.words:s.lines}
  /* gradient text: Safari stops painting a parent's background-clip:text once the split pieces move on
     their own layers, so the gradient moves onto every piece, sized and offset to look like one */
  var clips=[];
  function clipText(el,t){
    if(!el._clipBg){var cs=getComputedStyle(el);if(!/text/.test(cs.backgroundClip+' '+cs.webkitBackgroundClip))return;
      if(!cs.backgroundImage||cs.backgroundImage==='none')return;el._clipBg=cs.backgroundImage}
    el.classList.add('m-clip');clips.push([el,t]);placeClip(el,t)}
  function placeClip(el,t){var R=el.getBoundingClientRect();
    t.forEach(function(n){var r=n.getBoundingClientRect(),st=n.style;st.backgroundImage=el._clipBg;st.backgroundRepeat='no-repeat';
      st.backgroundSize=R.width+'px '+R.height+'px';st.backgroundPosition=(R.left-r.left)+'px '+(R.top-r.top)+'px';
      st.webkitBackgroundClip='text';st.backgroundClip='text';st.color='transparent';st.webkitTextFillColor='transparent'})}
  var clipT=0;addEventListener('resize',function(){clearTimeout(clipT);clipT=setTimeout(function(){clips.forEach(function(c){if(c[0].isConnected)placeClip(c[0],c[1])})},150)});
  function makeSplits(animate){
    if(!window.SplitText)return;
    document.querySelectorAll('[data-split]').forEach(function(el){
      var type=el.getAttribute('data-split')||'lines';
      var s=SplitText.create(el,{type:type==='chars'?'lines,chars':type==='words'?'lines,words':'lines',mask:'lines',linesClass:'sl'});
      splits.push(s);var t=targetsOf(s,type);el._mt=t;clipText(el,t);
      if(!animate||reduce)return;
      g.set(t,{yPercent:115});
      if(el.hasAttribute('data-intro'))return;
      ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:function(){g.to(t,{yPercent:0,duration:1.25,stagger:type==='chars'?.016:type==='words'?.03:.08,delay:+(el.getAttribute('data-delay')||0)})}});
    });
  }
  document.addEventListener('beforelangchange',function(){splits.forEach(function(s){s.revert()});splits.length=0;clips.length=0});
  document.addEventListener('langchange',function(){if(M.started){makeSplits(false);ScrollTrigger.refresh()}});

  /* generic reveals */
  function reveals(){
    if(reduce)return;
    g.utils.toArray('[data-reveal]').forEach(function(el){
      g.from(el,{y:+(el.getAttribute('data-reveal')||48),opacity:0,duration:1.4,delay:+(el.getAttribute('data-delay')||0),scrollTrigger:{trigger:el,start:'top 92%',once:true}})});
    g.utils.toArray('[data-img]').forEach(function(w){
      var im=w.querySelector('img,video,canvas');
      var tl=g.timeline({scrollTrigger:{trigger:w,start:'top 88%',once:true}});
      tl.fromTo(w,{clipPath:'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'expo.inOut'});
      if(im)tl.fromTo(im,{scale:1.35},{scale:1,duration:2,ease:'expo.out'},0);
    });
    g.utils.toArray('[data-parallax]').forEach(function(el){
      var v=+el.getAttribute('data-parallax')||.15;
      g.fromTo(el,{yPercent:-v*50},{yPercent:v*50,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}})});
    g.utils.toArray('[data-stagger]').forEach(function(box){
      g.from(box.children,{y:60,opacity:0,duration:1.3,stagger:.09,scrollTrigger:{trigger:box,start:'top 88%',once:true}})});
    g.utils.toArray('[data-line]').forEach(function(el){
      g.fromTo(el,{scaleX:0},{scaleX:1,duration:1.6,ease:'expo.inOut',scrollTrigger:{trigger:el,start:'top 92%',once:true}})});
  }

  /* magnetic buttons */
  function magnetic(){
    if(!fine||reduce)return;
    document.querySelectorAll('[data-magnetic]').forEach(function(el){
      var s=+(el.getAttribute('data-magnetic')||.35),inner=el.querySelector('[data-magnetic-inner]');
      var qx=g.quickTo(el,'x',{duration:.8,ease:'expo.out'}),qy=g.quickTo(el,'y',{duration:.8,ease:'expo.out'});
      var ix=inner&&g.quickTo(inner,'x',{duration:.8,ease:'expo.out'}),iy=inner&&g.quickTo(inner,'y',{duration:.8,ease:'expo.out'});
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;qx(x*s);qy(y*s);if(inner){ix(x*s*.5);iy(y*s*.5)}});
      el.addEventListener('pointerleave',function(){g.to(el,{x:0,y:0,duration:1.1,ease:'elastic.out(1,.4)'});if(inner)g.to(inner,{x:0,y:0,duration:1.1,ease:'elastic.out(1,.4)'})});
    });
  }

  /* custom cursor: a dot and a ring that grows over interactive things and can carry a label */
  function cursor(){
    if(!fine||reduce)return;
    var dot=document.createElement('div'),ring=document.createElement('div'),lab=document.createElement('span');
    dot.className='cur-dot';ring.className='cur-ring';ring.appendChild(lab);document.body.append(dot,ring);
    var dx=g.quickTo(dot,'x',{duration:.12,ease:'power3'}),dy=g.quickTo(dot,'y',{duration:.12,ease:'power3'});
    var rx=g.quickTo(ring,'x',{duration:.55,ease:'expo.out'}),ry=g.quickTo(ring,'y',{duration:.55,ease:'expo.out'});
    var shown=false;
    addEventListener('pointermove',function(e){if(!shown){shown=true;g.to([dot,ring],{opacity:1,duration:.4});g.set([dot,ring],{x:e.clientX,y:e.clientY})}dx(e.clientX);dy(e.clientY);rx(e.clientX);ry(e.clientY)},{passive:true});
    document.addEventListener('pointerleave',function(){shown=false;g.to([dot,ring],{opacity:0,duration:.3})});
    document.addEventListener('pointerover',function(e){
      var c=e.target.closest('[data-cursor]'),a=e.target.closest('a,button,input,select,label,[role="button"]');
      if(c){lab.textContent=c.getAttribute('data-cursor');ring.classList.add('lab');ring.classList.remove('hov')}
      else if(a){lab.textContent='';ring.classList.remove('lab');ring.classList.add('hov')}
      else{lab.textContent='';ring.classList.remove('lab','hov')}
    });
    addEventListener('pointerdown',function(){ring.classList.add('down')});addEventListener('pointerup',function(){ring.classList.remove('down')});
  }

  /* marquees that speed up and flip with the scroll direction */
  function marquees(){
    document.querySelectorAll('[data-marquee]').forEach(function(m){
      var track=m.firstElementChild;if(!track)return;
      track.innerHTML+=track.innerHTML;
      var speed=+(m.getAttribute('data-marquee')||60),x=0,dir=1;
      g.ticker.add(function(t,dt){if(reduce)return;var v=M.lenis?M.lenis.velocity:0;if(Math.abs(v)>.5)dir=v>0?1:-1;
        x-=(speed+Math.abs(v)*18)*dir*dt/1000;var w=track.scrollWidth/2;if(w){x=((x%w)-w)%w}track.style.transform='translate3d('+x+'px,0,0)'});
    });
  }

  /* preloader, then the intro */
  function start(){
    makeSplits(true);reveals();magnetic();cursor();marquees();
    var pre=document.getElementById('pre');
    var finish=function(){
      M.started=true;html.classList.add('m-ready');
      if(M.lenis){M.lenis.start();M.lenis.scrollTo(0,{immediate:true})}
      var tl=g.timeline();
      var heads=g.utils.toArray('[data-intro]');
      heads.forEach(function(el,i){var t=el._mt;if(t)tl.to(t,{yPercent:0,duration:1.4,stagger:el.getAttribute('data-split')==='chars'?.02:.09},.15+i*.12);else tl.from(el,{y:40,opacity:0,duration:1.3},.25+i*.1)});
      intros.forEach(function(f){try{f(tl)}catch(e){console.error(e)}});
      ScrollTrigger.refresh();
    };
    if(!pre||reduce){if(pre)pre.remove();finish();return}
    var cnt=pre.querySelector('[data-pre-count]'),bar=pre.querySelector('[data-pre-bar]'),o={v:0},t0=performance.now();
    var all=Promise.all(waits.map(function(p){return Promise.resolve(p).catch(function(){})}));
    var crawl=g.to(o,{v:86,duration:2.2,ease:'power2.out',onUpdate:paint});
    function paint(){if(cnt)cnt.textContent=String(Math.round(o.v)).padStart(3,'0');if(bar)bar.style.transform='scaleX('+(o.v/100)+')'}
    Promise.race([all,new Promise(function(r){setTimeout(r,9000)})]).then(function(){
      var wait=Math.max(0,1300-(performance.now()-t0));
      setTimeout(function(){crawl.kill();g.to(o,{v:100,duration:.7,ease:'power3.inOut',onUpdate:paint,onComplete:function(){
        var out=pre.getAttribute('data-out')||'up';var tl=g.timeline({onComplete:function(){pre.remove()}});
        tl.to(pre.querySelectorAll('[data-pre-fade]'),{opacity:0,y:-20,duration:.5,ease:'power2.in'});
        if(out==='fade')tl.to(pre,{opacity:0,duration:.9,ease:'power2.inOut'},'-=.1');
        else tl.to(pre,{clipPath:'inset(0% 0% 100% 0%)',duration:1.2,ease:'expo.inOut'},'-=.1');
        tl.add(finish,'-=.75');
      }})},wait);
    });
  }
  var fontsReady=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
  M.wait(fontsReady);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){fontsReady.then(start)});else fontsReady.then(start);
})();

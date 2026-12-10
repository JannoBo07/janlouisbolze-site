/* award.js: the cinematic layer on top of motion.js. Opt-in through data attributes:
     html[data-aw-grain]        animated film grain over everything
     html[data-aw-letterbox]    black cinema bars that open when the preloader leaves
     [data-chapter="Name"]      sections become chapters in a small HUD (number, name, page progress)
     [data-skew]                skews with scroll speed
     [data-vmarq]               giant marquee whose speed and direction follow the scroll
     [data-wipe]                section opens from a rounded inset as it scrolls in
     [data-zoomin]              element pulls into focus (scale + radius) while scrolling in
     [data-scramble]            text decodes from random glyphs on entry
     [data-spot]                cursor spotlight + 3D tilt (mouse only); [data-tilt] tilt only
     [data-odo]                 number rolls in like an odometer
     [data-wordlight]           words light up one by one with the scroll
     [data-giant]               word fills the full width, letters rise at the end of the page
   Everything animates transform, opacity or clip-path only, and stops when off-screen. */
(function(){
  var g=window.gsap,ST=window.ScrollTrigger;
  if(!g||!ST)return;
  var html=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var M=window.M||{};
  html.classList.add('aw');
  var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

  /* scroll speed, smoothed, shared by skew and marquees */
  var vel=0,dir=1;
  ST.create({start:0,end:'max',onUpdate:function(s){vel=s.getVelocity();if(vel)dir=vel>0?1:-1}});

  function boot(){
    /* film grain: one noise tile drawn once, moved in steps (no per-frame drawing) */
    if(html.hasAttribute('data-aw-grain')){
      var c=document.createElement('canvas');c.width=c.height=180;var x=c.getContext('2d'),d=x.createImageData(180,180);
      for(var i=0;i<d.data.length;i+=4){var v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
      x.putImageData(d,0,0);
      var gr=document.createElement('div');gr.className='aw-grain';gr.setAttribute('aria-hidden','true');gr.style.backgroundImage='url('+c.toDataURL('image/png')+')';document.body.appendChild(gr);
    }

    /* letterbox */
    if(html.hasAttribute('data-aw-letterbox')){
      var lb=document.createElement('div');lb.className='aw-lb';lb.setAttribute('aria-hidden','true');lb.innerHTML='<i></i><i></i>';document.body.appendChild(lb);
      var open=function(){g.to(lb.children,{scaleY:0,duration:1.6,ease:'expo.inOut',delay:.25,onComplete:function(){lb.remove()}})};
      if(M.onIntro&&!M.started)M.onIntro(open);else open();
    }

    /* chapter HUD */
    var ch=$('[data-chapter]');
    if(ch.length>1){
      var hud=document.createElement('div');hud.className='aw-hud';hud.setAttribute('aria-hidden','true');
      hud.innerHTML='<span class="aw-n"><b>01</b></span><span class="aw-of">/'+String(ch.length).padStart(2,'0')+'</span><span class="aw-nm"><em></em></span><i><s></s></i>';
      document.body.appendChild(hud);
      var nb=hud.querySelector('b'),nm=hud.querySelector('em'),bar=hud.querySelector('s'),cur=-1;
      var name=function(i){return (html.lang==='en'&&ch[i].getAttribute('data-chapter-en'))||ch[i].getAttribute('data-chapter')};
      var set=function(i){if(i===cur)return;var up=i>cur;cur=i;
        g.fromTo([nb,nm],{xPercent:up?-100:100,opacity:0},{xPercent:0,opacity:1,duration:.6,ease:'expo.out',stagger:.04,onStart:function(){nb.textContent=String(i+1).padStart(2,'0');nm.textContent=name(i)}})};
      document.addEventListener('langchange',function(){if(cur>=0)nm.textContent=name(cur)});
      /* chapter = last section whose top passed 55 % of the screen; offsets measured on refresh, not per frame */
      var tops=[];var measure=function(){var y=scrollY;tops=ch.map(function(s){return s.getBoundingClientRect().top+y})};
      var pick=function(y){var line=y+innerHeight*.55,k=0;for(var i=0;i<tops.length;i++)if(tops[i]<=line)k=i;set(k)};
      ST.addEventListener('refresh',measure);measure();pick(scrollY);
      ST.create({start:0,end:'max',onUpdate:function(s){bar.style.transform='scaleY('+s.progress.toFixed(4)+')';pick(s.scroll());
        hud.classList.toggle('end',s.progress>.985)}});
      ST.create({trigger:ch[0],start:'top 70%',onEnter:function(){hud.classList.add('on')},onLeaveBack:function(){hud.classList.remove('on')}});
    }

    /* skew with scroll speed */
    var sk=$('[data-skew]');
    if(sk.length){var setS=g.quickTo(sk,'skewY',{duration:.6,ease:'power3'});
      g.ticker.add(function(){setS(clamp(vel/-900,-2.6,2.6))})}

    /* velocity marquees */
    $('[data-vmarq]').forEach(function(el){
      var tr=el.firstElementChild;if(!tr)return;tr.innerHTML+=tr.innerHTML;tr.setAttribute('aria-hidden','false');
      var xx=0,w=0,base=parseFloat(el.getAttribute('data-vmarq'))||60,live=false,boost=0;
      var measure=function(){w=tr.scrollWidth/2};measure();addEventListener('resize',measure);
      ST.create({trigger:el,start:'top bottom',end:'bottom top',onToggle:function(t){live=t.isActive}});
      g.ticker.add(function(_,dt){if(!live||!w)return;boost+=(Math.min(Math.abs(vel)/12,700)-boost)*.08;
        xx-=(base+boost)*dir*dt/1000;xx=((xx%w)-w)%w;tr.style.transform='translate3d('+xx.toFixed(2)+'px,0,0)'});
    });

    /* wipes and focus pulls */
    $('[data-wipe]').forEach(function(el){
      g.fromTo(el,{clipPath:'inset(10% 6% 10% 6% round 36px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 20%',scrub:.6}});
    });
    $('[data-zoomin]').forEach(function(el){
      g.fromTo(el,{scale:.86,borderRadius:28},{scale:1,borderRadius:6,ease:'none',scrollTrigger:{trigger:el,start:'top 92%',end:'top 22%',scrub:.6}});
    });

    /* scramble */
    var GL='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/+';
    $('[data-scramble]').forEach(function(el){
      ST.create({trigger:el,start:'top 88%',once:true,onEnter:function(){
        var to=el.textContent,n=to.length,f=0,tot=Math.min(26,10+n);
        var tick=function(){f++;var out='';for(var i=0;i<n;i++){var ch=to[i];out+=(ch===' '||i<n*(f/tot))?ch:GL[Math.random()*GL.length|0]}
          el.textContent=out;if(f<tot)requestAnimationFrame(tick);else el.textContent=to};
        tick();
      }});
    });

    /* spotlight + tilt */
    if(fine)$('[data-spot],[data-tilt]').forEach(function(el){
      if(el.hasAttribute('data-spot'))el.classList.add('aw-spot');else el.classList.add('aw-tilt');
      var rx=g.quickTo(el,'rotationX',{duration:.6,ease:'power3'}),ry=g.quickTo(el,'rotationY',{duration:.6,ease:'power3'});
      g.set(el,{transformPerspective:900});
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
        el.style.setProperty('--mx',(px*100).toFixed(1)+'%');el.style.setProperty('--my',(py*100).toFixed(1)+'%');
        var t=parseFloat(el.getAttribute('data-spot')||el.getAttribute('data-tilt'))||5;rx((.5-py)*t);ry((px-.5)*t)});
      el.addEventListener('pointerleave',function(){rx(0);ry(0)});
    });

    /* odometer */
    $('[data-odo]').forEach(function(el){
      var txt=el.textContent;el.setAttribute('aria-label',txt);el.textContent='';el.classList.add('aw-odo');
      /* inline styles so page rules like ".stats span" can't restyle the pieces */
      var mk=function(tag,parent){var n=document.createElement(tag);n.style.cssText='font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;margin:0;padding:0;border:0;background:none';(parent||el).appendChild(n);return n};
      var cols=[];
      for(var i=0;i<txt.length;i++){var c=txt[i];
        if(/\d/.test(c)){var s=mk('span');s.className='aw-d';s.setAttribute('aria-hidden','true');
          /* the hidden sizer keeps each slot exactly as wide as its final digit (no gaps around a narrow 1) */
          var sz=mk('i',s);sz.textContent=c;sz.style.visibility='hidden';sz.style.fontStyle='normal';sz.style.lineHeight='1.25';var col=mk('span',s);
          for(var k=0;k<20;k++){var dd=mk('span',col);dd.textContent=k%10;dd.style.display='block';dd.style.height='1.25em';dd.style.lineHeight='1.25'}
          cols.push([col,+c+10])}
        else{var o=mk('span');o.setAttribute('aria-hidden','true');o.textContent=c===' '?'\u00a0':c}}
      g.set(cols.map(function(c){return c[0]}),{yPercent:0});
      ST.create({trigger:el,start:'top 90%',once:true,onEnter:function(){
        cols.forEach(function(c,j){g.to(c[0],{yPercent:-c[1]*5,duration:1.8+j*.12,ease:'expo.out'})});
        setTimeout(function(){el.classList.add('aw-done')},1400+cols.length*120)}});
    });

    /* words light up one after another while scrolling (rebuilt after a language switch) */
    $('[data-wordlight]').forEach(function(el){
      var tw=null;
      var build=function(){
        if(tw){tw.scrollTrigger&&tw.scrollTrigger.kill();tw.kill()}
        var walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[],n;while((n=walk.nextNode()))nodes.push(n);
        nodes.forEach(function(t){if(!t.nodeValue.trim())return;var f=document.createDocumentFragment();
          t.nodeValue.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
            var s=document.createElement('span');s.className='aw-w';s.textContent=w;f.appendChild(s)});
          t.parentNode.replaceChild(f,t)});
        tw=g.fromTo(el.querySelectorAll('.aw-w'),{opacity:.13},{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:el,start:'top 82%',end:'bottom 42%',scrub:.5}});
      };
      build();document.addEventListener('langchange',function(){setTimeout(function(){build();ST.refresh()},0)});
    });

    /* giant wordmark */
    $('[data-giant]').forEach(function(el){
      var word=el.textContent.trim();el.setAttribute('aria-label',word);el.textContent='';
      var inner=document.createElement('span');inner.className='aw-gi';inner.setAttribute('aria-hidden','true');
      word.split('').forEach(function(c){var s=document.createElement('span');s.textContent=c;inner.appendChild(s)});el.appendChild(inner);
      var fit=function(){el.style.fontSize='100px';var cs=getComputedStyle(el),room=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),w=inner.getBoundingClientRect().width;if(w)el.style.fontSize=(100*room/w*.995)+'px'};
      fit();addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(function(){fit();ST.refresh()});
      g.fromTo(inner.children,{yPercent:105},{yPercent:0,ease:'none',stagger:.06,scrollTrigger:{trigger:el,start:'top bottom',end:'bottom bottom',scrub:.8}});
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

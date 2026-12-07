/* Background sounds: quiet, technical, synthesised. Follows the site's sound button (aria-pressed / localStorage 'snd'). */
window.SND=(()=>{let ctx=null,out=null,last={};
  const on=()=>{const b=document.getElementById('snd');if(b)return b.getAttribute('aria-pressed')!=='false';try{return localStorage.getItem('snd')!=='0'}catch(e){return true}};
  const unlock=()=>{try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();out=ctx.createGain();out.gain.value=.7;const c=ctx.createDynamicsCompressor();out.connect(c);c.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume()}catch(e){}};
  ['pointerdown','touchstart','keydown'].forEach(e=>addEventListener(e,unlock,{capture:true,passive:true}));
  const ok=(n,gap)=>{if(!ctx||!on())return false;const t=performance.now();if(gap&&last[n]&&t-last[n]<gap)return false;last[n]=t;return true};
  const tone=(f,t0,d,v,f2,type='sine')=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d*.8);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.005);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(out);o.start(t0);o.stop(t0+d+.05)};
  const noise=(t0,d,v,f0,f1,q=6,type='bandpass')=>{const n=Math.floor(ctx.sampleRate*d),b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+d);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+d*.15);g.gain.exponentialRampToValueAtTime(.0001,t0+d);s.connect(f);f.connect(g);g.connect(out);s.start(t0)};
  const T=()=>ctx.currentTime+.01;
  return{
    tick(){if(!ok('tick',70))return;const t=T();tone(3150+Math.random()*400,t,.035,.006)},
    zap(){if(!ok('zap',90))return;const t=T();noise(t,.22,.05,5200,700,4);tone(1500,t,.16,.012,260,'triangle');tone(3800,t,.05,.006)},
    crackle(){if(!ok('crackle',45))return;const t=T();noise(t,.05,.03,4200+Math.random()*2500,2500,9)},
    boot(){if(!ok('boot',60))return;const t=T();tone(1760+Math.random()*900,t,.06,.007);tone(3520,t+.02,.03,.003)},
    surge(){if(!ok('surge'))return;const t=T();tone(55,t,1.5,.05,140);tone(110,t+.05,1.3,.02,330,'triangle');noise(t,1.4,.035,200,3800,1.2,'lowpass');
      [880,1174.7,1760].forEach((f,i)=>tone(f,t+1+i*.07,.5,.012))},
    whoosh(){if(!ok('whoosh'))return;const t=T();noise(t,1.5,.06,300,2600,1.4);noise(t+.6,1.1,.04,2600,500,1.4);tone(70,t+1.25,.4,.06,38)},
    layer(i=0){if(!ok('layer'+i,40))return;const t=T();tone(220*(1+i*.5),t,.18,.02,110*(1+i*.5),'triangle');noise(t,.08,.03,1800,600,3)},
    sweep(){if(!ok('sweep'))return;const t=T();noise(t,1.3,.035,7000,1800,3);[1568,2093,2637,3136].forEach((f,i)=>tone(f,t+.1+i*.11,.9,.01));tone(784,t,1.2,.012)},
    hum(){if(!ok('hum'))return;const t=T();tone(60,t,2.2,.03,62);tone(120,t,2,.012,121)}
  }})();

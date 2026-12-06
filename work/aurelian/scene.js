/* Aurelian particle story: ~9,000 points that morph between five forms as you scroll:
   cell (sphere) → DNA helix → heart → sleep wave → score ring. Ink-coloured points on a pearl background,
   tinted per chapter, gently breathing, pushed aside by the cursor. setMorph(0..4) drives it. */
import * as THREE from '/work/vendor/three/three.module.min.js';

function sphere(n){const a=new Float32Array(n*3),ga=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-(i/(n-1))*2,r=Math.sqrt(1-y*y),t=ga*i,k=1.62*(.94+Math.random()*.08);a.set([Math.cos(t)*r*k,y*k,Math.sin(t)*r*k],i*3)}return a}
function helix(n){const a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=Math.random(),y=(t-.5)*4.4,ang=t*Math.PI*5.2,R=.78;let x,z;
  if(Math.random()<.68){const s=Math.random()<.5?0:Math.PI;x=Math.cos(ang+s)*R;z=Math.sin(ang+s)*R;const j=.05;x+=(Math.random()-.5)*j;z+=(Math.random()-.5)*j}
  else{const tt=Math.round(t*44)/44,ya=tt*Math.PI*5.2,u=Math.random()*2-1;x=Math.cos(ya)*R*u;z=Math.sin(ya)*R*u;a.set([x,(tt-.5)*4.4,z],i*3);continue}
  a.set([x,y,z],i*3)}return a}
function heart(n){const a=new Float32Array(n*3);let i=0;while(i<n){const x=(Math.random()*2-1)*1.3,y=(Math.random()*2-1)*1.3,z=(Math.random()*2-1)*1.3;
  const q=x*x+(9/4)*z*z+y*y-1;if(q*q*q-x*x*y*y*y-(9/80)*z*z*y*y*y<=0){const shell=Math.random()<.75;if(shell){const q2=(x*1.03)*(x*1.03)+(9/4)*(z*1.03)*(z*1.03)+(y*1.03)*(y*1.03)-1;if(q2*q2*q2-(x*1.03)*(x*1.03)*Math.pow(y*1.03,3)-(9/80)*(z*1.03)*(z*1.03)*Math.pow(y*1.03,3)<=0)continue}
  a.set([x*1.5,y*1.5+.15,z*.85],i*3);i++}}return a}
function wave(n){const a=new Float32Array(n*3);for(let i=0;i<n;i++){const x=(Math.random()*2-1)*2.6,z=(Math.random()*2-1)*1.5;a.set([x,Math.sin(x*2.1+z*1.3)*.22+Math.cos(z*2.4)*.08,z],i*3)}return a}
function ring(n){const a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=Math.random()*Math.PI*2;let R=1.55,tube=.05;if(Math.random()<.18){R=1.55+(Math.random()-.5)*.9;tube=.25}
  const p=Math.random()*Math.PI*2,rr=tube*Math.sqrt(Math.random());a.set([Math.cos(t)*(R+Math.cos(p)*rr),Math.sin(t)*(R+Math.cos(p)*rr),Math.sin(p)*rr],i*3)}return a}

const VS=`attribute vec3 p1;attribute vec3 p2;attribute vec3 p3;attribute vec3 p4;attribute float rnd;
uniform float uMorph;uniform float uTime;uniform vec2 uMouse;uniform float uPix;uniform float uIntro;
varying float vA;varying float vW;varying float vR;
void main(){
 float m=clamp(uMorph+(rnd-.5)*.35,0.,4.);
 float w0=max(0.,1.-abs(m)),w1=max(0.,1.-abs(m-1.)),w2=max(0.,1.-abs(m-2.)),w3=max(0.,1.-abs(m-3.)),w4=max(0.,1.-abs(m-4.));
 float s=w0+w1+w2+w3+w4;w0/=s;w1/=s;w2/=s;w3/=s;w4/=s;
 vec3 p=position*w0+p1*w1+p2*w2+p3*w3+p4*w4;
 p*=1.+.035*sin(uTime*1.4)*w0+.05*sin(uTime*1.9)*w2*step(.3,w2);
 p.y+=w3*sin(p.x*2.2+uTime*1.5)*.16;
 p+=.028*vec3(sin(uTime*1.1+rnd*40.),cos(uTime*.9+rnd*30.),sin(uTime*1.3+rnd*20.));
 p*=mix(2.6,1.,uIntro);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 vec4 cl=projectionMatrix*mv;vec2 nd=cl.xy/cl.w;vec2 dm=nd-uMouse;float dl=length(dm*vec2(1.6,1.));
 float push=smoothstep(.32,0.,dl)*.45;mv.xy+=normalize(dm+1e-4)*push;
 gl_Position=projectionMatrix*mv;
 gl_PointSize=uPix*(.7+rnd*1.5)/-mv.z;
 vA=(.45+rnd*.5)*uIntro;vW=w1*1.+w2*2.+w3*3.+w4*4.;vR=rnd;}`;
const FS=`precision highp float;varying float vA;varying float vW;varying float vR;uniform vec3 uC0;uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;uniform vec3 uC4;uniform vec3 uInk;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,.15,d)*vA;
 vec3 tint=vW<1.?mix(uC0,uC1,vW):vW<2.?mix(uC1,uC2,vW-1.):vW<3.?mix(uC2,uC3,vW-2.):mix(uC3,uC4,vW-3.);
 vec3 col=mix(uInk,tint,step(.72,vR));gl_FragColor=vec4(col,a);}`;

export function createScene(canvas){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,premultipliedAlpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,50);cam.position.set(0,0,7.2);
  const N=innerWidth<760?7000:15000;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(sphere(N),3));
  geo.setAttribute('p1',new THREE.BufferAttribute(helix(N),3));
  geo.setAttribute('p2',new THREE.BufferAttribute(heart(N),3));
  geo.setAttribute('p3',new THREE.BufferAttribute(wave(N),3));
  geo.setAttribute('p4',new THREE.BufferAttribute(ring(N),3));
  const r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=Math.random();geo.setAttribute('rnd',new THREE.BufferAttribute(r,1));
  const C=h=>new THREE.Color(h);
  const u={uMorph:{value:0},uTime:{value:0},uMouse:{value:new THREE.Vector2(9,9)},uPix:{value:15*renderer.getPixelRatio()},uIntro:{value:0},
    uC0:{value:C('#8f86d9')},uC1:{value:C('#6f7fe0')},uC2:{value:C('#e9826b')},uC3:{value:C('#4fae93')},uC4:{value:C('#b48a4e')},uInk:{value:C('#1a1b18')}};
  const pts=new THREE.Points(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false}));
  const grp=new THREE.Group();grp.add(pts);scene.add(grp);
  let morph=0,cur=0,vis=true,mx=9,my=9,cmx=0,cmy=0,offX=0;
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w/h<1?10.5:7.2;cam.updateProjectionMatrix();u.uPix.value=(w<760?13:16)*renderer.getPixelRatio()}
  new ResizeObserver(size).observe(canvas);size();
  addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*2-1;my=-((e.clientY-r.top)/r.height*2-1)},{passive:true});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(canvas);
  const t0=performance.now();
  function frame(){
    if(vis){const t=(performance.now()-t0)/1000;cur+=(morph-cur)*.06;u.uMorph.value=cur;u.uTime.value=t;
      u.uMouse.value.x+=(mx-u.uMouse.value.x)*.15;u.uMouse.value.y+=(my-u.uMouse.value.y)*.15;
      cmx+=(mx-cmx)*.03;cmy+=(my-cmy)*.03;
      grp.rotation.y=Math.sin(t*.3)*.35+cur*Math.PI+cmx*.25;grp.rotation.x=Math.sin(t*.2)*.08-cmy*.12+(cur>2.5&&cur<3.5?.5*(1-Math.abs(cur-3)*2):0);
      grp.rotation.z=cur>1.5&&cur<2.5?-.08:0;grp.position.x+=(offX-grp.position.x)*.06;
      renderer.render(scene,cam)}
    requestAnimationFrame(frame)}
  frame();
  return{setMorph(v){morph=v},setOffset(x){offX=x},intro(d=2.2){if(window.gsap)gsap.to(u.uIntro,{value:1,duration:d,ease:'expo.out'});else u.uIntro.value=1},show(){u.uIntro.value=1}};
}

/* FORMWERK 3D: a bumper plate for the hero and a scroll story where plates drop onto six stacks,
   one per month, growing from 10K to 30K. Rubber, steel hub, signal-orange rim, studio strips. */
import * as THREE from '/work/vendor/three/three.module.min.js';

const ORANGE=0xff4a1c;
function studio(renderer){
  const env=new THREE.Scene();env.background=new THREE.Color(0);
  const s=(w,h,p,r,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(...p);m.rotation.set(...r);env.add(m)};
  s(12,3,[0,6,0],[Math.PI/2,0,0],'#ffffff',2.2);s(.4,6,[-7,2,2],[0,Math.PI/2,0],'#ffffff',2.4);s(.4,6,[7,2,-2],[0,-Math.PI/2,0],'#ffffff',1.6);
  s(8,2,[0,1,-8],[0,0,0],'#ff6a3d',1.4);s(10,2,[0,1,8],[0,Math.PI,0],'#ffffff',.5);
  return new THREE.PMREMGenerator(renderer).fromScene(env,.03).texture;
}
function plateGeo(){
  const V=a=>a.map(p=>new THREE.Vector2(p[0],p[1]));
  const body=new THREE.LatheGeometry(V([[.3,-.26],[.62,-.26],[.68,-.19],[1.62,-.19],[1.8,-.25],[1.94,-.23],[2,-.15],[2,.15],[1.94,.23],[1.8,.25],[1.62,.19],[.68,.19],[.62,.26],[.3,.26]]),96);
  const hub=new THREE.LatheGeometry(V([[.26,-.3],[.42,-.3],[.44,-.28],[.44,.28],[.42,.3],[.26,.3]]),64);
  const band=new THREE.CylinderGeometry(2.004,2.004,.07,96,1,true);
  return{body,hub,band};
}
const rubber=()=>new THREE.MeshStandardMaterial({color:0x111111,roughness:.62,metalness:.05});
const steel=()=>new THREE.MeshStandardMaterial({color:0xdadada,metalness:1,roughness:.2});
const orange=()=>new THREE.MeshStandardMaterial({color:ORANGE,emissive:ORANGE,emissiveIntensity:.55,roughness:.4});

/* hero plate: drag to spin, tilts toward the mouse, rolls with the scroll */
export function createPlate(canvas){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,premultipliedAlpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);
  const scene=new THREE.Scene();scene.environment=studio(renderer);
  const cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(0,0,11);
  const key=new THREE.DirectionalLight(0xffffff,1.8);key.position.set(-4,5,6);scene.add(key);
  const rim=new THREE.PointLight(ORANGE,70,18,1.6);rim.position.set(4,-2,3);scene.add(rim);
  const G=plateGeo(),plate=new THREE.Group(),spin=new THREE.Group();spin.add(plate);scene.add(spin);
  const b=new THREE.Mesh(G.body,rubber());b.rotation.x=Math.PI/2;plate.add(b);
  const h=new THREE.Mesh(G.hub,steel());h.rotation.x=Math.PI/2;plate.add(h);
  const bd=new THREE.Mesh(G.band,orange());bd.rotation.x=Math.PI/2;plate.add(bd);
  const tc=document.createElement('canvas');tc.width=tc.height=1024;const x=tc.getContext('2d');
  const txt='FORMWERK  ·  20 KG  ·  FORMWERK  ·  44 LB  ·  '.split(''),step=Math.PI*2/txt.length;
  function paint(font){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1024,1024);x.translate(512,512);x.strokeStyle='#ff4a1c';x.lineWidth=5;
    x.beginPath();x.arc(0,0,488,0,7);x.stroke();x.beginPath();x.arc(0,0,300,0,7);x.stroke();x.fillStyle='#ece9e2';x.font=font;x.textAlign='center';x.textBaseline='middle';
    txt.forEach((c,i)=>{x.save();x.rotate(i*step);x.translate(0,-395);x.fillText(c,0,0);x.restore()})}
  paint('800 70px Impact, sans-serif');
  const tex=new THREE.CanvasTexture(tc);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const lab=new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.5,depthWrite:false});
  const f1=new THREE.Mesh(new THREE.RingGeometry(.69,1.62,96),lab);f1.position.z=.192;plate.add(f1);const f2=f1.clone();f2.rotation.y=Math.PI;f2.position.z=-.192;plate.add(f2);
  if(document.fonts)document.fonts.load('800 92px "Big Shoulders Display"').then(()=>{paint('800 96px "Big Shoulders Display", Impact, sans-serif');tex.needsUpdate=true});
  spin.rotation.set(.32,-.62,0);
  function size(){const w=canvas.clientWidth,hh=canvas.clientHeight;if(!w)return;renderer.setSize(w,hh,false);cam.aspect=w/hh;cam.position.z=w<560?13:11;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();
  let tx=0,ty=0,cx=0,cy=0,drag=false,lx=0,vy=0,yy=0,roll=0,vis=true,t0=performance.now(),ls=scrollY,intro=0;
  canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(drag){vy+=(e.clientX-lx)*.0025;lx=e.clientX}},{passive:true});
  addEventListener('scroll',()=>{roll+=(scrollY-ls)*.004;ls=scrollY},{passive:true});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(canvas);
  (function frame(now){requestAnimationFrame(frame);if(!vis){t0=now;return}const dt=Math.min(50,now-t0);t0=now;
    cx+=(tx-cx)*.05;cy+=(ty-cy)*.05;vy*=.94;yy+=vy;
    spin.rotation.y=-.62+cx*.35+yy;spin.rotation.x=.32+cy*.22;plate.rotation.z+=dt*.00025+roll*.2;roll*=.9;
    spin.position.y=Math.sin(now*.0011)*.12;spin.scale.setScalar(.6+.4*intro);renderer.render(scene,cam)})(performance.now());
  return{intro(){if(window.gsap)gsap.to({v:0},{v:1,duration:2,ease:'expo.out',onUpdate(){intro=this.targets()[0].v}});else intro=1},show(){intro=1}};
}

/* revenue stacks: six months, plates drop in as you scroll */
export const MONTHS=[10000,12800,16400,20900,25700,30200];
export function createStacks(canvas){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,premultipliedAlpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.5:2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);
  const scene=new THREE.Scene();scene.environment=studio(renderer);scene.fog=new THREE.Fog(0x0c0c0c,14,34);
  const cam=new THREE.PerspectiveCamera(32,1,.1,100);
  const key=new THREE.DirectionalLight(0xffffff,1.4);key.position.set(-6,10,8);scene.add(key);
  const rim=new THREE.PointLight(ORANGE,90,30,1.5);rim.position.set(8,3,-4);scene.add(rim);
  /* floor grid */
  const gc=document.createElement('canvas');gc.width=gc.height=512;const gx=gc.getContext('2d');gx.fillStyle='#0c0c0c';gx.fillRect(0,0,512,512);gx.strokeStyle='rgba(237,235,230,.09)';gx.lineWidth=2;
  for(let i=0;i<=8;i++){gx.beginPath();gx.moveTo(i*64,0);gx.lineTo(i*64,512);gx.stroke();gx.beginPath();gx.moveTo(0,i*64);gx.lineTo(512,i*64);gx.stroke()}
  const gt=new THREE.CanvasTexture(gc);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(12,12);gt.anisotropy=8;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({map:gt,roughness:.8,metalness:.1}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const G=plateGeo(),R=rubber(),S=steel(),O=orange();
  const SC=.55,TH=.52*SC,GAP=2.75,cols=[];
  MONTHS.forEach((v,c)=>{const n=Math.round(v/10000*4);const col=[];for(let k=0;k<n;k++){const g=new THREE.Group();
    const b=new THREE.Mesh(G.body,R);const h=new THREE.Mesh(G.hub,S);const bd=new THREE.Mesh(G.band,k===n-1?O:R);g.add(b,h,bd);g.scale.setScalar(SC);
    g.position.set((c-2.5)*GAP,TH*(k+.5)+.001,0);g.rotation.y=Math.random()*6;g.userData={y:g.position.y,k,n,ry:g.rotation.y};g.visible=false;scene.add(g);col.push(g)}cols.push(col)});
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?48:32;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();
  let prog=0,cur=0,vis=true;new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(canvas);
  const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
  (function frame(now){requestAnimationFrame(frame);if(!vis)return;cur+=(prog-cur)*.08;
    const tot=cols.length;cols.forEach((col,c)=>{const a=c/tot*.92,b=(c+1)/tot*.92;col.forEach(g=>{const d=g.userData;const s=a+(b-a)*(d.k/d.n)*.8;const t=ease((cur-s)/((b-a)*.35));
      g.visible=t>0;g.position.y=d.y+(1-t)*7;g.rotation.y=d.ry+(1-t)*2.5;g.rotation.z=(1-t)*.6})});
    const e=Math.min(1,cur/.95),k=e*e*(3-2*e),nar=cam.aspect<1?1.7:1;
    cam.position.set((-5.2+5.2*k)*(nar>1?.4:1),2.4+4.4*k,(7.5+9*k)*nar);cam.lookAt((-5.6+5.6*k)*(nar>1?.4:1),1.1+1.1*k,0);rim.position.x=-2+6*k;
    renderer.render(scene,cam)})(performance.now());
  return{setProgress(p){prog=p}};
}

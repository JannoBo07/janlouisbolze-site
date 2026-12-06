/* NERO showroom: the concept car on a black mirror floor, lit by soft light strips.
   setProgress(0..1) flies the camera along five stations (front, 3/4, profile, top, rear);
   setPaint(hex) changes the clearcoat paint; intro() fades the lights up.
   Model: "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0 (Khronos logos removed). */
import * as THREE from '/work/vendor/three/three.module.min.js';
import {GLTFLoader} from '/work/vendor/three/GLTFLoader.js';
import {MeshoptDecoder} from '/work/vendor/three/meshopt_decoder.module.js';
import {Reflector} from '/work/vendor/three/Reflector.js';

export function createCar(canvas,{url='model/nero.glb',paint='#0b0b0c'}={}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,premultipliedAlpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.5:2));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.5;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0x000000,0);
  const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x030303,12,30);

  /* studio environment built from glowing strips, so the paint shows long crisp reflections */
  const env=new THREE.Scene();env.background=new THREE.Color(0x000000);
  const strip=(w,h,pos,rot,col,int)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(int),side:THREE.DoubleSide}));m.position.set(...pos);m.rotation.set(...rot);env.add(m);return m};
  strip(16,5,[0,6.5,0],[Math.PI/2,0,0],'#ffffff',1.5);
  strip(16,.35,[0,5.2,3.4],[Math.PI/2,0,0],'#ffffff',4);
  strip(16,.35,[0,5.2,-3.4],[Math.PI/2,0,0],'#ffffff',4);
  strip(.35,5,[-8,2.2,2],[0,Math.PI/2,0],'#ffffff',3);
  strip(.35,5,[8,2.2,-2],[0,-Math.PI/2,0],'#ffffff',3);
  strip(14,3.5,[0,1.2,9],[0,Math.PI,0],'#e9e4da',.55);
  strip(14,2,[0,1,-9],[0,0,0],'#d8b98a',.45);
  strip(30,.5,[0,1.15,9.5],[0,Math.PI,0],'#ffffff',2.2);
  strip(.5,30,[9.5,1.15,0],[0,-Math.PI/2,Math.PI/2],'#ffffff',1.6);
  strip(.5,30,[-9.5,1.15,0],[0,Math.PI/2,Math.PI/2],'#ffffff',1.2);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.02).texture;
  scene.environmentIntensity=0;

  /* mirror floor, faded into the dark with an overlay and a soft contact shadow */
  const mirror=new Reflector(new THREE.CircleGeometry(12.5,64),{textureWidth:Math.min(1024,innerWidth),textureHeight:Math.min(1024,innerWidth),color:0x8a8a8a,clipBias:.003});
  mirror.rotation.x=-Math.PI/2;scene.add(mirror);
  const rc=document.createElement('canvas');rc.width=rc.height=512;const rx=rc.getContext('2d');
  const rg=rx.createRadialGradient(256,256,30,256,256,256);rg.addColorStop(0,'rgba(3,3,3,.25)');rg.addColorStop(.12,'rgba(3,3,3,.55)');rg.addColorStop(.3,'rgba(3,3,3,.93)');rg.addColorStop(.45,'rgba(3,3,3,1)');rg.addColorStop(1,'rgba(3,3,3,1)');rx.fillStyle=rg;rx.fillRect(0,0,512,512);
  const veil=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rc),transparent:true,depthWrite:false,fog:false}));
  veil.rotation.x=-Math.PI/2;veil.position.y=.012;scene.add(veil);
  const sc=document.createElement('canvas');sc.width=sc.height=256;const sx=sc.getContext('2d');
  const sg=sx.createRadialGradient(128,128,0,128,128,128);sg.addColorStop(0,'rgba(0,0,0,.95)');sg.addColorStop(.6,'rgba(0,0,0,.6)');sg.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=sg;sx.fillRect(0,0,256,256);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.016;scene.add(shadow);

  const paintMat=new THREE.MeshPhysicalMaterial({color:new THREE.Color(paint),metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.025,envMapIntensity:1.35});
  const lights=[];const car=new THREE.Group();scene.add(car);
  const cam=new THREE.PerspectiveCamera(30,1,.3,60);
  const ready=new Promise((res,rej)=>{
    const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(url,g=>{
      const m=g.scene;
      m.traverse(o=>{if(!o.isMesh)return;const n=(o.material&&o.material.name)||'';
        if(/^Paint/.test(n))o.material=paintMat;
        else if(/light/i.test(n)){o.material=o.material.clone();lights.push(o.material);o.material.userData.base=o.material.emissiveIntensity||1}
        else if(o.material&&o.material.transmission>0){const gm=o.material.clone();gm.transmission=0;gm.transparent=true;gm.opacity=.42;gm.color=new THREE.Color(0x0a0a0a);gm.roughness=.04;gm.metalness=0;gm.envMapIntensity=1.6;gm.depthWrite=false;o.material=gm}
        else if(o.material&&o.material.envMapIntensity!==undefined)o.material.envMapIntensity=1.1;});
      const b=new THREE.Box3().setFromObject(m),s=new THREE.Vector3();b.getSize(s);
      const k=4.5/Math.max(s.x,s.z);m.scale.setScalar(k);
      const b2=new THREE.Box3().setFromObject(m),c=new THREE.Vector3();b2.getCenter(c);
      m.position.sub(new THREE.Vector3(c.x,b2.min.y,c.z));
      /* face +x so the "front" station sees the nose */
      if(s.z>s.x)car.rotation.y=Math.PI/2;
      car.add(m);
      const sz=new THREE.Vector3();new THREE.Box3().setFromObject(car).getSize(sz);
      shadow.scale.set(sz.x*1.25,sz.z*1.35,1);
      res();
    },undefined,rej);
  });

  /* camera stations: position, look-at target */
  const ST=[
    [[7.4,.55,3.6],[0,.55,0]],
    [[5.6,1.35,5.4],[0,.5,0]],
    [[0,1.05,9.2],[0,.55,0]],
    [[.01,10.5,1.2],[0,0,0]],
    [[-5.8,.95,-4.6],[0,.6,0]]];
  const pc=new THREE.CatmullRomCurve3(ST.map(s=>new THREE.Vector3(...s[0])),false,'centripetal');
  const tc=new THREE.CatmullRomCurve3(ST.map(s=>new THREE.Vector3(...s[1])),false,'centripetal');
  let prog=0,cur=0,mx=0,my=0,cmx=0,cmy=0,lightAmt=.35,vis=true,narrow=false;
  const P=new THREE.Vector3(),T=new THREE.Vector3();
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;narrow=w/h<1;cam.fov=narrow?46:30;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(canvas);
  function render(){
    cur+=(prog-cur)*.075;cmx+=(mx-cmx)*.05;cmy+=(my-cmy)*.05;
    const t=Math.min(.999,Math.max(0,cur));pc.getPoint(t,P);tc.getPoint(t,T);
    if(narrow)P.multiplyScalar(1.18);
    P.x+=cmx*.6;P.y+=-cmy*.25;cam.position.copy(P);cam.lookAt(T);
    const rear=Math.max(0,(t-.78)/.22);
    for(const l of lights)l.emissiveIntensity=l.userData.base*(lightAmt+rear*2.2);
    renderer.render(scene,cam);
  }
  function loop(){if(vis)render();requestAnimationFrame(loop)}
  ready.then(()=>{render();requestAnimationFrame(loop)});
  return{
    ready,
    setProgress(p){prog=p},
    jump(p){prog=cur=p},
    setPaint(hex){const c=new THREE.Color(hex);if(window.gsap)gsap.to(paintMat.color,{r:c.r,g:c.g,b:c.b,duration:1.1,ease:'power2.inOut'});else paintMat.color.copy(c)},
    intro(d=2.4){if(window.gsap){gsap.to(scene,{environmentIntensity:1,duration:d,ease:'power2.inOut'});0}else scene.environmentIntensity=1},
    lightsOn(v){lightAmt=v},
    set env(v){scene.environmentIntensity=v},
    render
  };
}

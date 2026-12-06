/* glfx.js: WebGL twins for page images. Every <img data-gl> gets a plane on one fixed canvas that
   tracks the image's box. The shader adds a wavy reveal on entry, a zoom + ripple under the cursor,
   RGB split and a slight bend from scroll speed. Only on desktop with a fine pointer; everywhere else
   the plain <img> stays as it is. Options: data-gl-radius (px corner radius), data-gl-rgb (0..2). */
import * as THREE from '/work/vendor/three/three.module.min.js';

const VS=`uniform float uVel;varying vec2 vUv;
void main(){vUv=uv;vec3 p=position;p.y+=sin(uv.x*3.14159)*uVel*.045;p.x+=sin(uv.y*3.14159)*uVel*.01;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FS=`precision highp float;uniform sampler2D uTex;uniform vec2 uSize;uniform vec2 uImg;uniform float uHover;uniform vec2 uMouse;
uniform float uVel;uniform float uTime;uniform float uReveal;uniform float uRadius;uniform float uRgb;uniform float uGray;varying vec2 vUv;
vec2 cover(vec2 uv){float pa=uSize.x/uSize.y,ia=uImg.x/uImg.y;vec2 s=pa>ia?vec2(1.,ia/pa):vec2(pa/ia,1.);return (uv-.5)*s+.5;}
float sdRound(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 uv=vUv;vec2 c=cover(uv);
 float z=1.-.07*uHover-(1.-uReveal)*.18;c=(c-.5)*z+.5;
 vec2 dm=uv-uMouse;dm.x*=uSize.x/uSize.y;float d=length(dm);
 c+=normalize(dm+1e-5)*sin(d*22.-uTime*3.2)*.0055*uHover*smoothstep(.6,0.,d);
 float edge=uReveal*1.25-.12+sin(uv.x*7.+uTime*1.3)*.035*(1.-uReveal);
 if(uv.y>edge)discard;
 float sh=uRgb*(abs(uVel)*.9+uHover*.18)*.012;
 vec3 col=vec3(texture2D(uTex,c+vec2(sh,sh*.3)).r,texture2D(uTex,c).g,texture2D(uTex,c-vec2(sh,sh*.3)).b);
 col=mix(col,vec3(dot(col,vec3(.299,.587,.114))),uGray*(1.-uHover));
 vec2 px=(uv-.5)*uSize;float a=1.-smoothstep(-1.,1.,sdRound(px,uSize*.5,uRadius));
 gl_FragColor=vec4(col,a);}`;

export function glImages(opts={}){
  const imgs=[...document.querySelectorAll(opts.selector||'img[data-gl]')];
  if(!imgs.length)return null;
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||innerWidth<900||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:false})}catch(e){return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  const cv=renderer.domElement;cv.className='glfx';if(opts.z!=null)cv.style.zIndex=opts.z;document.body.appendChild(cv);
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(0,innerWidth,0,-innerHeight,-10,10);
  const geo=new THREE.PlaneGeometry(1,1,24,24);
  const items=[];let mx=-1e4,my=-1e4,vel=0,last=scrollY;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.right=innerWidth;cam.bottom=-innerHeight;cam.updateProjectionMatrix()});
  function add(img){
    const tex=new THREE.Texture(img);tex.colorSpace=THREE.SRGBColorSpace;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
    const u={uTex:{value:tex},uSize:{value:new THREE.Vector2(1,1)},uImg:{value:new THREE.Vector2(img.naturalWidth,img.naturalHeight)},uHover:{value:0},uMouse:{value:new THREE.Vector2(.5,.5)},
      uVel:{value:0},uTime:{value:0},uReveal:{value:0},uRadius:{value:+(img.dataset.glRadius||0)},uRgb:{value:+(img.dataset.glRgb||1)},uGray:{value:+(img.dataset.glGray||0)}};
    const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true}));
    scene.add(mesh);img.classList.add('gl-ready');
    const it={img,mesh,u,hover:0,shown:false};items.push(it);
    const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!it.shown){it.shown=true;io.disconnect();
      if(window.gsap)gsap.to(u.uReveal,{value:1,duration:1.8,ease:'expo.out',delay:+(img.dataset.glDelay||0)});else u.uReveal.value=1}},{threshold:.15});
    io.observe(img);
  }
  imgs.forEach(img=>{if(img.complete&&img.naturalWidth)add(img);else img.addEventListener('load',()=>add(img),{once:true})});
  let t0=performance.now();
  function frame(){
    const now=performance.now(),t=(now-t0)/1000;
    const v=window.M&&M.lenis?M.lenis.velocity:(scrollY-last);last=scrollY;
    vel+=(Math.max(-1,Math.min(1,v/28))-vel)*.12;
    let any=false;const H=innerHeight;
    for(const it of items){
      const r=it.img.getBoundingClientRect();
      const vis=r.bottom>-50&&r.top<H+50&&r.width>0&&getComputedStyle(it.img).visibility!=='hidden';
      it.mesh.visible=vis;if(!vis)continue;any=true;
      it.mesh.scale.set(r.width,r.height,1);it.mesh.position.set(r.left+r.width/2,-(r.top+r.height/2),0);
      const inside=mx>=r.left&&mx<=r.right&&my>=r.top&&my<=r.bottom;
      it.hover+=((inside?1:0)-it.hover)*.08;
      const u=it.u;u.uSize.value.set(r.width,r.height);u.uHover.value=it.hover;u.uTime.value=t;u.uVel.value=vel;
      if(inside)u.uMouse.value.set((mx-r.left)/r.width,1-(my-r.top)/r.height);
    }
    if(any||frame.wasAny)renderer.render(scene,cam);frame.wasAny=any;
  }
  if(window.gsap)gsap.ticker.add(frame);else(function loop(){frame();requestAnimationFrame(loop)})();
  return {renderer,items};
}

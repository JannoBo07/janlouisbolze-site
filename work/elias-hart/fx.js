/* ELIAS HART: WebGL pieces.
   monitor(): the "Protokoll" screen. Scene images cross-dissolve with a film-burn displacement, a touch of
   chromatic split and gate weave, driven by scroll progress (0..n-1).
   wall(): the video library as a curved wall of thumbnails in 3D; scroll turns it, the cursor tilts it,
   hovered tiles step forward. Thumbnails are drawn on a canvas (photo + title), so titles follow the language. */
import * as THREE from '/work/vendor/three/three.module.min.js';

const load=src=>new Promise((res,rej)=>{const i=new Image();i.decoding='async';i.onload=()=>res(i);i.onerror=rej;i.src=src});

export async function monitor(canvas,srcs){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false});
  if(!gl)return null;
  const imgs=await Promise.all(srcs.map(load));
  const vs=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;
  const fs=`precision highp float;varying vec2 v;uniform sampler2D a,b;uniform float k,t,ar,ia,ib;uniform vec2 m;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
  vec2 cover(vec2 uv,float ir){vec2 s=ar>ir?vec2(1.,ir/ar):vec2(ar/ir,1.);return (uv-.5)*s+.5;}
  vec3 tex(sampler2D s,vec2 uv,float ir,float d){vec2 c=cover(uv,ir);return vec3(texture2D(s,c+vec2(d,0.)).r,texture2D(s,c).g,texture2D(s,c-vec2(d,0.)).b);}
  void main(){vec2 uv=v;float z=1.04-.03*k;uv=(uv-.5)/z+.5+m*.012;uv.y+=sin(t*1.7)*.0008;
    float nn=n(uv*vec2(5.,3.)+t*.15)*.6+n(uv*18.)*.4;float e=smoothstep(.0,1.,k*1.35-nn*.35);
    float burn=smoothstep(.0,.25,e)*smoothstep(1.,.75,e);
    vec2 d=vec2(nn-.5,n(uv*4.+7.)-.5)*.08*burn;
    vec3 ca=tex(a,uv+d*(1.-k),ia,.002+burn*.01),cb=tex(b,uv-d*k,ib,.002+burn*.01);
    vec3 c=mix(ca,cb,e);c+=vec3(1.,.42,.18)*burn*.55;
    float vg=smoothstep(1.15,.35,length((v-.5)*vec2(1.,.8)));c*=mix(.55,1.,vg);
    c+=(h(v*900.+t)-.5)*.06;gl_FragColor=vec4(c,1.);}`;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const texs=imgs.map(im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
    [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(w=>gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t});
  const U={};['a','b','k','t','ar','ia','ib','m'].forEach(x=>U[x]=gl.getUniformLocation(pr,x));gl.uniform1i(U.a,0);gl.uniform1i(U.b,1);
  let pos=0,cur=0,mx=0,my=0,cmx=0,cmy=0,vis=true;const t0=performance.now();
  function size(){const r=Math.min(devicePixelRatio,1.5),w=canvas.clientWidth*r|0,h=canvas.clientHeight*r|0;if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}}
  new ResizeObserver(size).observe(canvas);size();
  new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(canvas);
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  (function f(){requestAnimationFrame(f);if(!vis)return;cur+=(pos-cur)*.12;cmx+=(mx-cmx)*.05;cmy+=(my-cmy)*.05;
    const i=Math.max(0,Math.min(imgs.length-2,Math.floor(cur))),k=Math.max(0,Math.min(1,cur-i));
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texs[i]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texs[i+1]);
    gl.uniform1f(U.k,k);gl.uniform1f(U.t,(performance.now()-t0)/1000);gl.uniform1f(U.ar,canvas.width/canvas.height);
    gl.uniform1f(U.ia,imgs[i].width/imgs[i].height);gl.uniform1f(U.ib,imgs[i+1].width/imgs[i+1].height);gl.uniform2f(U.m,cmx,cmy);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)})();
  return{set(v){pos=v},jump(v){pos=cur=v}};
}

export async function wall(canvas,items,opts={}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,100);cam.position.set(0,0,9.4);
  const grp=new THREE.Group();scene.add(grp);
  const R=7.2,W=2.8,H=1.575,COLS=items.length,ROWS=2,step=(W+.22)/R;
  const imgs=await Promise.all([...new Set(items.map(i=>i.img))].map(async s=>[s,await load(s)]));const IM=Object.fromEntries(imgs);
  const tiles=[];
  const draw=(it,cv)=>{const c=cv.getContext('2d'),w=cv.width,h=cv.height,im=IM[it.img];const s=Math.max(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;
    c.drawImage(im,(w-iw)*(it.fx??.5),(h-ih)*(it.fy??.5),iw,ih);
    const g=c.createLinearGradient(0,h*.35,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.86)');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#ece6da';c.font='700 46px "Inter Tight", sans-serif';c.textBaseline='bottom';
    const words=it.t.split(' '),lines=[];let ln='';words.forEach(wd=>{const tt=ln?ln+' '+wd:wd;if(c.measureText(tt).width>w-80){lines.push(ln);ln=wd}else ln=tt});lines.push(ln);
    lines.slice(-3).forEach((l,k,a)=>c.fillText(l,40,h-40-(a.length-1-k)*54));
    c.fillStyle='rgba(0,0,0,.78)';c.fillRect(w-150,24,126,44);c.fillStyle='#fff';c.font='600 26px "Geist Mono", monospace';c.textBaseline='middle';c.fillText(it.d,w-138,47);
    if(it.n){c.fillStyle='#e5322d';c.fillRect(24,24,88,44);c.fillStyle='#fff';c.font='700 24px "Inter Tight", sans-serif';c.fillText(it.n,40,47)}};
  const geo=new THREE.PlaneGeometry(W,H,1,1);
  for(let r=0;r<ROWS;r++)for(let i=0;i<COLS;i++){const it=items[(i+r*3)%COLS];const cv=document.createElement('canvas');cv.width=960;cv.height=540;draw(it,cv);
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:1,side:THREE.DoubleSide});const m=new THREE.Mesh(geo,mat);
    const a=(i+r*.5)*step;m.userData={a,y:(r-.5)*(H+.26),it,cv,tex,hover:0};m.position.set(Math.sin(a)*R,m.userData.y,Math.cos(a)*R);m.rotation.y=a;grp.add(m);tiles.push(m)}
  grp.position.z=-R;grp.position.y=-.55;
  const ray=new THREE.Raycaster(),ptr=new THREE.Vector2(9,9);let hov=null,rot=1,rcur=1,mx=0,my=0,cmx=0,cmy=0,vis=true,last=performance.now();
  canvas.addEventListener('pointermove',e=>{const b=canvas.getBoundingClientRect();ptr.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);mx=ptr.x;my=ptr.y});
  canvas.addEventListener('pointerleave',()=>{ptr.set(9,9);mx=my=0});
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w/h<1?15:9.4;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();
  new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(canvas);
  (function f(){requestAnimationFrame(f);if(!vis)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
    rcur+=(rot-rcur)*.08;cmx+=(mx-cmx)*.05;cmy+=(my-cmy)*.05;
    grp.rotation.y=-rcur;grp.rotation.x=cmy*.05;cam.position.x=cmx*.5;cam.lookAt(cam.position.x*.6,-.1,-1);
    ray.setFromCamera(ptr,cam);const hit=ray.intersectObjects(tiles)[0];const h=hit?hit.object:null;if(h!==hov){hov=h;canvas.style.cursor=h?'pointer':'';opts.onHover&&opts.onHover(h?h.userData.it:null)}
    tiles.forEach(m=>{const u=m.userData;u.hover+=((m===hov?1:0)-u.hover)*.12;const rr=R+u.hover*.55;m.position.set(Math.sin(u.a)*rr,u.y,Math.cos(u.a)*rr);m.scale.setScalar(1+u.hover*.06);
      const wa=u.a+grp.rotation.y,face=Math.cos(wa);m.material.opacity=Math.max(.08,Math.min(1,face*1.6-.35))});
    renderer.render(scene,cam)})();
  return{setProgress(p){rot=1+p*(COLS*step-2)},redraw(list){tiles.forEach((m,k)=>{const it=list[(k%COLS+Math.floor(k/COLS)*3)%COLS];m.userData.it=it;draw(it,m.userData.cv);m.userData.tex.needsUpdate=true})}};
}

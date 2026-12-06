/* Fluxboard background: flowing ribbons of light (sunset to violet) on near-black, rendered at half
   resolution in a single fragment shader. The ribbons lean toward the cursor and speed up with scroll. */
export function flux(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
  if(!gl)return null;
  const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs=`precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float v;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
  vec3 pal(float x){vec3 a=vec3(1.,.48,.27),b=vec3(1.,.24,.5),c=vec3(.48,.36,1.);return x<.5?mix(a,b,x*2.):mix(b,c,x*2.-1.);}
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
    vec3 col=vec3(0.);float tt=t*.18+v*.4;
    for(int i=0;i<5;i++){float fi=float(i);
      float y=.18*sin(p.x*1.6+tt*1.3+fi*1.7)+.12*sin(p.x*3.1-tt*.9+fi)+.06*noise(vec2(p.x*2.+tt,fi))+(m.y-.5)*.25*(1.-abs(p.x-m.x+.5));
      y+= -.28+fi*.13;
      float d=abs(p.y-y);float w=.0025+.012*fi/4.;
      float glow=w/(d+.002);glow=pow(glow,1.25);
      col+=pal(fi/4.)*glow*.22;
    }
    col*=smoothstep(1.25,.1,length(p*vec2(.7,1.15)));
    col+= (hash(gl_FragCoord.xy+t)-.5)*.02;
    gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));}`;
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const U={r:gl.getUniformLocation(pr,'r'),t:gl.getUniformLocation(pr,'t'),m:gl.getUniformLocation(pr,'m'),v:gl.getUniformLocation(pr,'v')};
  let mx=.5,my=.5,cmx=.5,cmy=.5,vel=0,ly=scrollY,vis=true,acc=0;const t0=performance.now();
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth;my=1-e.clientY/innerHeight},{passive:true});
  addEventListener('scroll',()=>{vel+=Math.abs(scrollY-ly)*.002;ly=scrollY},{passive:true});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(canvas);
  function size(){const s=.5,w=canvas.clientWidth*s,h=canvas.clientHeight*s;canvas.width=Math.max(1,w|0);canvas.height=Math.max(1,h|0);gl.viewport(0,0,canvas.width,canvas.height)}
  new ResizeObserver(size).observe(canvas);size();
  (function f(){requestAnimationFrame(f);if(!vis)return;cmx+=(mx-cmx)*.04;cmy+=(my-cmy)*.04;vel*=.95;acc+=vel*.02;
    gl.uniform2f(U.r,canvas.width,canvas.height);gl.uniform1f(U.t,(performance.now()-t0)/1000);gl.uniform2f(U.m,cmx,cmy);gl.uniform1f(U.v,acc);gl.drawArrays(gl.TRIANGLES,0,3)})();
  return true;
}

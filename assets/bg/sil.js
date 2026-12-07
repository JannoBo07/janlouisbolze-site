/* Silicon layer: a die shot drawn by a WebGL2 shader. Pale die, thin-film rainbow under the cursor, a slow
   light sweep, current along the die's own edges near the core and the cards. Placement is free (scale in
   page px per image px, and a centre), so it can zoom. Returns null without WebGL2; the page then stays paper. */
window.makeSil=function(F,cv){
const gl=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});if(!gl)return null;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform sampler2D tx;uniform vec2 uR,uI,uM,uZc,uC,uFp;uniform float uVH,uD,uT,uS,uMi,uFade,uFlow,uSw,uShade,uBase,uGrid,uFt;uniform vec3 uCh[3];uniform vec3 uCc[3];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 pal(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.67)));}
float L(vec2 uv){return dot(texture(tx,uv).rgb,vec3(.299,.587,.114));}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uD;vec2 vw=uR/uD;
  vec2 dm=px-uM;float lm=exp(-dot(dm,dm)/(170.*170.))*uMi;
  vec2 q=(px-uZc+dm*lm*.12)/uS+uI*.5;vec2 uv=q/uI;
  // outside the die: paper with a faint grid and the die's soft shadow
  vec2 out2=max(max(-q,q-uI),0.)*uS;float od=length(out2);
  vec2 gg=abs(fract(px/64.-.5)-.5)*64.;float grid=(1.-smoothstep(0.,1.1,min(gg.x,gg.y)))*.06*uGrid;
  vec3 paper=vec3(1.)-grid-exp(-od/22.)*.16*uShade*step(.01,od);
  vec3 c=texture(tx,clamp(uv,0.,1.)).rgb;float l=dot(c,vec3(.299,.587,.114));
  vec2 e2=1.6/uI;float gx=L(uv+vec2(e2.x,0))-L(uv-vec2(e2.x,0)),gy=L(uv+vec2(0,e2.y))-L(uv-vec2(0,e2.y));float edge=clamp(length(vec2(gx,gy))*5.,0.,1.);
  vec2 cc=(px/vec2(vw.x,uVH)-vec2(.5,.25))*vec2(1.,1.5);float calm=smoothstep(.08,.5,length(cc));
  vec3 col=mix(vec3(1.),c,uBase+.16*calm);
  // thin-film rainbow under the cursor and where something was clicked
  vec2 df=px-uFp;float fl=exp(-dot(df,df)/(240.*240.))*exp(-max(uT-uFt,0.)*2.2)*step(0.,uFt);
  float irid=exp(-dot(dm,dm)/(320.*320.))*uMi+fl*1.6;
  vec3 film=pal(l*2.2+atan(dm.y,dm.x)*.16+uT*.05);
  col=mix(col,col*(.85+.3*film),clamp(irid,0.,1.)*.55*smoothstep(.55,.95,l));
  // light sweeps: a slow ambient one, and a strong one when uSw is set
  vec2 sd=normalize(vec2(1.,.45));vec2 pv=px/vec2(vw.x,uVH);float a1=fract(uT/9.)*1.8-.4;float b1=exp(-pow((dot(pv,sd)-a1)/.06,2.))*.5;
  float age=uT-uSw;float a2=age/1.5*2.-.5;float b2=uSw>=0.&&age<1.6?exp(-pow((dot(pv,sd)-a2)/.09,2.))*1.2:0.;
  col=mix(col,mix(col,pal(l*1.6+.2),.3)+.08,(b1+b2)*smoothstep(.4,.9,l));
  col+=vec3(b2*.06);
  // current along the die's circuitry near the core and the cards
  vec3 tint=vec3(.42,.33,.96);float tw=1.;vec2 dc=px-uC;float zone=exp(-dot(dc,dc)/(300.*300.));
  for(int i=0;i<3;i++){vec2 d=px-uCh[i].xy;float k=exp(-dot(d,d)/(300.*300.))*uCh[i].z;tint+=uCc[i]*k*3.;tw+=k*3.;zone=max(zone,k);}tint/=tw;
  float flow=smoothstep(.55,.9,vn(uv*vec2(420.,240.)-uT*vec2(1.3,.7)));
  col=mix(col,tint,clamp(edge*(.05+.6*flow*zone)*uFlow,0.,1.)*(.35+.45*calm));
  float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
  col=mix(paper,col,inside);
  col=mix(col,vec3(1.),uFade);
  o=vec4(col,1.);
}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U={};['uVH','tx','uR','uI','uM','uZc','uC','uFp','uD','uT','uS','uMi','uFade','uFlow','uSw','uShade','uBase','uGrid','uFt','uCh','uCc'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
const S={iw:2400,ih:1339,ready:false,D:1};
const tex=gl.createTexture(),img=new Image();img.onload=()=>{S.iw=img.naturalWidth;S.ih=img.naturalHeight;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);S.ready=true;F.kick&&F.kick()};
img.src=F.mob?'/assets/bg/die-s.webp':'/assets/bg/die.webp';
const size=()=>{S.D=Math.min(F.D,F.mob?1.25:1.6);cv.width=Math.round(F.W*S.D);cv.height=Math.round(F.H*S.D);cv.style.width=F.W+'px';cv.style.height=F.H+'px';gl.viewport(0,0,cv.width,cv.height)};size();F.on('resize',size);
S.cover=()=>Math.max(F.W/S.iw,F.VH/S.ih);S.fit=()=>Math.min(F.W/S.iw,F.VH/S.ih);
let mi=0;
/* o: {s, x, y, fade, flow, sw, shade, base, grid, fp:[x,y], ft} */
S.draw=(t,dt,o)=>{if(!S.ready)return false;mi+=((F.m.in?1:0)-mi)*Math.min(1,dt*4);const c=F.core(),ch=F.chips();
  gl.uniform1i(U.tx,0);gl.uniform1f(U.uVH,F.VH);gl.uniform2f(U.uR,cv.width,cv.height);gl.uniform2f(U.uI,S.iw,S.ih);gl.uniform2f(U.uM,F.m.px,F.m.py);gl.uniform2f(U.uZc,o.x,o.y);gl.uniform2f(U.uC,c.x,c.y);
  gl.uniform2f(U.uFp,(o.fp||[0,0])[0],(o.fp||[0,0])[1]);gl.uniform1f(U.uFt,o.ft??-1);
  gl.uniform1f(U.uD,S.D);gl.uniform1f(U.uT,t);gl.uniform1f(U.uS,o.s);gl.uniform1f(U.uMi,mi*(o.film??1));gl.uniform1f(U.uFade,o.fade||0);gl.uniform1f(U.uFlow,o.flow||0);gl.uniform1f(U.uSw,o.sw??-1);
  gl.uniform1f(U.uShade,o.shade||0);gl.uniform1f(U.uBase,o.base??.2);gl.uniform1f(U.uGrid,o.grid??1);
  const a=new Float32Array(9),cc=new Float32Array(9);for(let i=0;i<3;i++){const k=ch[i];if(!k)continue;a.set([k.x,k.y,k.on?1:0],i*3);cc.set(F.rgb(F.resolve(k.c)).map(v=>v/255),i*3)}
  gl.uniform3fv(U.uCh,a);gl.uniform3fv(U.uCc,cc);gl.drawArrays(gl.TRIANGLES,0,3);return true};
return S};

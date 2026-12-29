/* Silicon layer: a pale die shot with a slow light sweep, drawn by a small WebGL2 shader (one texture read per
   pixel, reduced resolution, about 20 fps). Nothing is drawn while the paper still covers it.
   Returns null without WebGL2; the page then stays paper. */
window.makeSil=function(F,cv){
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)return null;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision mediump float;out vec4 o;
uniform sampler2D tx;uniform highp vec2 uR,uI,uZc;uniform highp float uVH,uD,uT,uS;
void main(){
  highp vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uD;vec2 pv=px/vec2(uR.x/uD,uVH);
  highp vec2 uv=((px-uZc)/uS+uI*.5)/uI;
  vec3 c=texture(tx,clamp(uv,0.,1.)).rgb;float l=dot(c,vec3(.299,.587,.114));
  // calmer behind the greeting, a little clearer towards the edges
  float calm=smoothstep(.08,.5,length((pv-vec2(.5,.25))*vec2(1.,1.5)));
  vec3 col=mix(vec3(1.),c,.2+.12*calm);
  // one slow, soft light sweep in thin-film colours
  float a=fract(uT/11.)*1.8-.4,d=(dot(pv,vec2(.912,.41))-a)/.075;
  float b=exp(-d*d)*.42*smoothstep(.4,.9,l);
  vec3 film=.5+.5*cos(6.2831*(l*1.6+.2+vec3(0.,.33,.67)));
  col=mix(col,mix(col,film,.28)+.06,b);
  float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
  col=mix(vec3(1.),col,inside);
  o=vec4(mix(col,vec3(1.),.14),1.);
}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U={};['tx','uR','uI','uZc','uVH','uD','uT','uS'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
const S={iw:2400,ih:1339,ready:false,D:1};
const tex=gl.createTexture(),img=new Image();img.decoding='async';img.onload=()=>{S.iw=img.naturalWidth;S.ih=img.naturalHeight;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);S.ready=true;S.draw(0);F.kick&&F.kick()};
img.src=F.tier?'/assets/bg/die-s.webp':'/assets/bg/die.webp';
const size=()=>{S.D=F.tier?.75:1;cv.width=Math.round(F.W*S.D);cv.height=Math.round(F.H*S.D);cv.style.width=F.W+'px';cv.style.height=F.H+'px';gl.viewport(0,0,cv.width,cv.height);S.draw(S.t||0)};
S.draw=t=>{if(!S.ready)return false;S.t=t;
  gl.uniform1i(U.tx,0);gl.uniform1f(U.uVH,F.VH);gl.uniform2f(U.uR,cv.width,cv.height);gl.uniform2f(U.uI,S.iw,S.ih);gl.uniform2f(U.uZc,F.W/2,F.VH/2);
  gl.uniform1f(U.uD,S.D);gl.uniform1f(U.uT,t);gl.uniform1f(U.uS,Math.max(F.W/S.iw,F.VH/S.ih)*1.1);gl.drawArrays(gl.TRIANGLES,0,3);return true};
size();F.on('resize',size);F.on('tier',size);
return S};

/* draws the stepped light edges to the page width, so the 45° slopes never stretch.
   On desktop the black also cuts into the white, bottom left and top right, as a mirrored pair */
(()=>{
const f=document.querySelector('footer'),s=document.getElementById('edge'),t=document.getElementById('edgeTop'),nav=document.querySelector('nav.top');if(!f||!s)return;
const root=document.documentElement,$=id=>document.getElementById(id);
// where the lower slant leaves the old line (0 = no slant); the upper one mirrors it
const cutAt=(n,w)=>n?0:Math.max(0,Math.round(Math.min(w*.3,(w-290)/2-64-40)));
const draw=()=>{const n=root.classList.contains('bn'),w=f.clientWidth,d=n?28:64,flat=n?170:290,a=(w-flat)/2,b=a+flat,c=cutAt(n,w),
  h=c?d+f.offsetHeight:d+1,mid=`H${a-d}L${a} ${d}H${b}L${b+d} 0H${w+30}`,
  line=(c?`M${c-h-2} ${h+2}L${c} 0`:'M-30 0')+mid;
  root.dataset.cut=c;f.classList.toggle('cut',!!c);
  s.style.setProperty('--d',d+'px');s.setAttribute('width',w);s.setAttribute('height',h);
  document.querySelectorAll('.eg').forEach(g=>g.setAttribute('x2',w));
  // the blur only needs to cover what is drawn
  for(const id of ['eb1','eb2']){const e=$(id);e.setAttribute('x',-(h+60));e.setAttribute('width',w+2*h+120);e.setAttribute('height',Math.max(h,120)+160)}
  const fade=s.querySelector('.d');fade.setAttribute('d',`M${c||-30} 0`+mid+`V-60H${c||-30}Z`);
  if(c){$('edmg').setAttribute('x1',c-20);$('edmg').setAttribute('x2',c+140);fade.setAttribute('mask','url(#edm)')}else fade.removeAttribute('mask');
  s.querySelector('.w').setAttribute('d',line+(c?`V${h+2}Z`:`V${d+1.5}H-30Z`));s.querySelectorAll('.l').forEach(p=>p.setAttribute('d',line))};
// the header gets the same line, a little shallower, so the white tab holds the logo
const drawTop=()=>{if(!t)return;const n=root.classList.contains('bn'),w=f.clientWidth,d=n?14:18,flat=n?120:170,a=(w-flat)/2,b=a+flat,c=cutAt(n,w);
  nav.classList.toggle('cut',!!c);
  const y=c?nav.offsetHeight-1:0,line=`M-30 ${y}H${a-d}L${a} ${y+d}H${b}L${b+d} ${y}H`+(c?`${w-c}L${w-c+y+2} -2`:w+30);
  t.setAttribute('width',w);t.setAttribute('height',y+d+1);
  t.querySelector('.w').setAttribute('d',line+(c?'H-30Z':'V-2H-30Z'));t.querySelectorAll('.l').forEach(p=>p.setAttribute('d',line))};
const both=()=>{draw();drawTop()};
new ResizeObserver(both).observe(f);new MutationObserver(both).observe(root,{attributes:true,attributeFilter:['class']});both();
})();

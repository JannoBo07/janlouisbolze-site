/* draws the stepped light edge to the footer's width, so the 45° slopes never stretch */
(()=>{
const f=document.querySelector('footer'),s=document.getElementById('edge');if(!f||!s)return;
const draw=()=>{const n=document.documentElement.classList.contains('bn'),w=f.clientWidth,d=n?28:40,flat=n?170:300,a=(w-flat)/2,b=a+flat,
  line=`M-30 0H${a-d}L${a} ${d}H${b}L${b+d} 0H${w+30}`;
  s.style.setProperty('--d',d+'px');s.setAttribute('width',w);s.setAttribute('height',d+1);
  s.querySelector('.d').setAttribute('d',line+`V-60H-30Z`);s.querySelector('.w').setAttribute('d',line+`V${d+1.5}H-30Z`);s.querySelectorAll('.l').forEach(p=>p.setAttribute('d',line))};
new ResizeObserver(draw).observe(f);new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['class']});draw();
})();

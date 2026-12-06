/* Concept sites: DE/EN switch (fires beforelangchange / langchange so motion.js can re-split text). Each page sets window.I18N = {de:{key:"…"}, en:{key:"…"}}.
   [data-i] gets textContent, [data-ih] gets innerHTML (only our own strings), [data-ia="attr:key"] sets an attribute. */
document.documentElement.classList.add('js');
(function(){
  var KEY='clang',lang='de';
  try{var s=localStorage.getItem(KEY);if(s==='en'||s==='de')lang=s}catch(e){}
  function apply(){
    document.dispatchEvent(new Event('beforelangchange'));
    var d=(window.I18N||{})[lang]||{};
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-i]').forEach(function(el){var k=el.getAttribute('data-i');if(d[k]!=null)el.textContent=d[k]});
    document.querySelectorAll('[data-ih]').forEach(function(el){var k=el.getAttribute('data-ih');if(d[k]!=null)el.innerHTML=d[k]});
    document.querySelectorAll('[data-ia]').forEach(function(el){el.getAttribute('data-ia').split(';').forEach(function(p){var a=p.split(':');if(d[a[1]]!=null)el.setAttribute(a[0],d[a[1]])})});
    document.querySelectorAll('.lsw button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lang')===lang)});
    if(d._title)document.title=d._title;
    document.dispatchEvent(new CustomEvent('langchange',{detail:lang}));
  }
  document.addEventListener('click',function(e){var b=e.target.closest('.lsw button');if(!b)return;lang=b.getAttribute('data-lang');try{localStorage.setItem(KEY,lang)}catch(_){}apply()});
  /* concept pages never collect data: forms only show a note */
  document.addEventListener('submit',function(e){var f=e.target;if(!f.hasAttribute('data-concept'))return;e.preventDefault();var n=f.querySelector('.cnote');if(n){n.hidden=false}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
})();
/* Scroll reveal ([data-rv] gets .in), count-up ([data-count]) and simple accordions ([data-acc]) for every concept page */
(function(){
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;el.classList.add('in');io.unobserve(el);
    if(el.hasAttribute('data-count')){var to=parseFloat(el.getAttribute('data-count')),dec=(el.getAttribute('data-count').split('.')[1]||'').length,t0=performance.now(),loc=document.documentElement.lang==='en'?'en-US':'de-DE';
      (function step(t){var p=Math.min(1,(t-t0)/1200),v=to*(1-Math.pow(1-p,3));el.textContent=v.toLocaleString(loc,{minimumFractionDigits:dec,maximumFractionDigits:dec});if(p<1)requestAnimationFrame(step)})(t0)}})},{threshold:.18}):null;
  function init(){document.querySelectorAll('[data-rv],[data-count]').forEach(function(el){if(io)io.observe(el);else el.classList.add('in')});
    document.querySelectorAll('[data-acc] button').forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!o)})})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

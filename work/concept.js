/* Concept sites: DE/EN switch. Each page sets window.I18N = {de:{key:"…"}, en:{key:"…"}}.
   [data-i] gets textContent, [data-ih] gets innerHTML (only our own strings), [data-ia="attr:key"] sets an attribute. */
(function(){
  var KEY='clang',lang='de';
  try{var s=localStorage.getItem(KEY);if(s==='en'||s==='de')lang=s}catch(e){}
  function apply(){
    var d=(window.I18N||{})[lang]||{};
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-i]').forEach(function(el){var k=el.getAttribute('data-i');if(d[k]!=null)el.textContent=d[k]});
    document.querySelectorAll('[data-ih]').forEach(function(el){var k=el.getAttribute('data-ih');if(d[k]!=null)el.innerHTML=d[k]});
    document.querySelectorAll('[data-ia]').forEach(function(el){el.getAttribute('data-ia').split(';').forEach(function(p){var a=p.split(':');if(d[a[1]]!=null)el.setAttribute(a[0],d[a[1]])})});
    document.querySelectorAll('.lsw button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lang')===lang)});
    if(d._title)document.title=d._title;
  }
  document.addEventListener('click',function(e){var b=e.target.closest('.lsw button');if(!b)return;lang=b.getAttribute('data-lang');try{localStorage.setItem(KEY,lang)}catch(_){}apply()});
  /* concept pages never collect data: forms only show a note */
  document.addEventListener('submit',function(e){var f=e.target;if(!f.hasAttribute('data-concept'))return;e.preventDefault();var n=f.querySelector('.cnote');if(n){n.hidden=false}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
})();

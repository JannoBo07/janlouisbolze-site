/* (c) Jan-Louis Bolze · janlouisbolze.com · jlb-7f3a9c */
(function(){var c=String.fromCharCode,o=c(106,97,110,45,108,111,117,105,115),b=c(98,111,108,122,101,46,100,101),D=c(106,97,110,108,111,117,105,115,98,111,108,122,101,46,99,111,109),h=location.hostname,d=document,r=d.documentElement;
/* Kontakt: Adresse wird erst im Browser zusammengesetzt (Bots lesen sie nicht aus dem HTML) */
function m(){d.querySelectorAll('a.em').forEach(function(a){var e=o+c(64)+b;a.href='mailto:'+e;if(!a.querySelector('svg'))a.textContent=e});
d.querySelectorAll('form[data-fs]').forEach(function(f){var t=Date.now();f.addEventListener('submit',function(ev){var x=f.querySelector('[name=message]'),s=x?x.value:'';if(Date.now()-t<3000||(s.match(/https?:\/\//g)||[]).length>2||(f._honey&&f._honey.value)){ev.preventDefault();location.href='/danke';return}f.action='https://formsubmit.co/'+o+c(64)+b},true)})}
d.readyState!=='loading'?m():d.addEventListener('DOMContentLoaded',m);
/* Rechtsklick: kein Kontextmenü mit der Maus, außer in Feldern, in die man schreibt (Einfügen). Langes Drücken am Handy bleibt, wie es ist. */
var P='mouse';d.addEventListener('pointerdown',function(e){P=e.pointerType||'mouse'},true);
d.addEventListener('contextmenu',function(e){var t=e.target;if(P==='mouse'&&!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]')))e.preventDefault()},true);
var k=h===D||h==='www.'+D||h==='localhost'||h==='127.0.0.1'||/^([a-z0-9-]+--)?janlouis[a-z0-9-]*\.netlify\.app$/.test(h);if(k)return;
/* Kopie auf fremder Domain: Suchmaschinen auf das Original verweisen, Herkunft zeigen, Effekte nach kurzer Zeit abschalten */
r.classList.add('jlb-c');var L=function(n,a){var e=d.createElement(n);for(var i in a)e.setAttribute(i,a[i]);d.head.appendChild(e)};
L('meta',{name:'robots',content:'noindex, nofollow'});L('link',{rel:'canonical',href:'https://'+D+location.pathname});
var s=d.createElement('style');s.textContent='.jlb-b{position:fixed;left:12px;bottom:12px;z-index:2147483647;font:500 12px/1 system-ui,sans-serif;background:#111;color:#fff;padding:9px 12px;border-radius:999px;opacity:.92;text-decoration:none}html.jlb-x *{animation:none!important;transition:none!important}html.jlb-x canvas{opacity:.15!important}';d.head.appendChild(s);
function B(){if(d.querySelector('.jlb-b'))return;var a=d.createElement('a');a.className='jlb-b';a.href='https://'+D;a.textContent='Design © Jan-Louis Bolze · '+D;d.body.appendChild(a)}
d.body?B():d.addEventListener('DOMContentLoaded',B);setTimeout(function(){r.classList.add('jlb-x')},20000+Math.random()*25000);})();

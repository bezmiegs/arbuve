(function(){
var d=document.getElementById('jautajumi'),hero=document.querySelector('.vakars'),nav=document.getElementById('site-nav'),q=0;
var $=function(a){return document.querySelectorAll('[data-a="'+a+'"]')};
function on(a,f,t){$(a).forEach(function(e){e.addEventListener(t||'click',f)})}
function go(n){q=n;d.querySelectorAll('.jaut__solis').forEach(function(s,i){s.classList.toggle('ir-tagad',i===n)});
d.querySelector('.jaut__josla').className='jaut__josla j'+n;d.querySelector('.jaut__nr').textContent=n<4?(n+1)+'. no 4':'';
$('backQ')[0].classList.toggle('nav-redzams',!(n>0&&n<4));var t=d.querySelector('.ir-tagad h2');if(d.open&&t)t.focus()}
function menu(o){var b=$('toggleMenu')[0];nav.classList.toggle('is-open',o);b.setAttribute('aria-expanded',o);b.lastElementChild.textContent=o?'Aizvērt':'Izvēlne'}
on('toggleMenu',function(){menu(!nav.classList.contains('is-open'))});
on('openQ',function(e){e.preventDefault();menu(false);if(!d.open)d.showModal();go(q===4?0:q)});
on('closeQ',function(){d.close()});on('backQ',function(){go(Math.max(0,q-1))});
on('sendQ',function(e){e.preventDefault();if(q===3)go(4)},'submit');
d.querySelectorAll('[data-c]').forEach(function(b){b.addEventListener('click',function(){var s=b.closest('.jaut__solis');
s.querySelectorAll('[data-c]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});s.querySelector('input').value=b.textContent;go(+b.dataset.c+1)})});
on('toggleDay',function(e){var day=!hero.classList.contains('is-day');hero.classList.add('pieskarts');hero.classList.toggle('is-day',day);e.currentTarget.textContent=day?'Rādīt vakarā':'Rādīt dienā'});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);e.target.animate([{'--t':0},{'--t':1}],{duration:1200,delay:120,easing:'cubic-bezier(.4,0,.2,1)',fill:'backwards'})})});
document.querySelectorAll('.v2 div.deli').forEach(function(e){if(e.getBoundingClientRect().top>innerHeight)io.observe(e)})}
})();
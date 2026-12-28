/* Pagaidām forma nekur neko nesūta: pārbauda laukus un atver Paldies lapu.
   Kad forma ir pieslēgta, vietā liek forms.js, un Paldies lapu atver tikai pēc veiksmīgas nosūtīšanas. */
(function(){
function kluda(f){var v=f.value.trim();
if(f.name==='name'&&v.length<2)return 'Ierakstiet savu vārdu.';
if(f.name==='phone'){if(!v)return 'Ierakstiet tālruņa numuru.';if(!/^[+\d\s()-]+$/.test(v)||v.replace(/\D/g,'').length<8)return 'Pārbaudiet numuru, tajā jābūt vismaz 8 cipariem.'}
if(f.name==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return 'Pārbaudiet e-pasta adresi.';
return ''}
function radi(f,t){var id=f.id+'-kluda',p=document.getElementById(id);
if(t&&!p){p=document.createElement('p');p.id=id;p.className='field-error';f.insertAdjacentElement('afterend',p);f.setAttribute('aria-describedby',((f.getAttribute('aria-describedby')||'')+' '+id).trim())}
if(p){p.textContent=t;p.hidden=!t}
if(t)f.setAttribute('aria-invalid','true');else f.removeAttribute('aria-invalid')}
document.querySelectorAll('form').forEach(function(w){var l=w.querySelectorAll('[name=name],[name=phone],[name=email]');if(!l.length)return;w.noValidate=true;
l.forEach(function(f){f.addEventListener('input',function(){if(f.getAttribute('aria-invalid'))radi(f,kluda(f))})});
w.addEventListener('submit',function(e){e.preventDefault();
if(w.hasAttribute('data-solis')&&!w.querySelector('#jq-name').offsetParent)return;
var pirmais=null;l.forEach(function(f){var t=kluda(f);radi(f,t);if(t&&!pirmais)pirmais=f});
if(pirmais){pirmais.focus();return}
location.href='/arbuve/thank-you/'})})
})();
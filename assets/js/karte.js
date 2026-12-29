/* Google karti ielādē tikai pēc klikšķa, lai bez atļaujas netiktu ieliktas Google sīkdatnes */
(function(){
var b=document.querySelector('[data-karte]');if(!b)return;
var r=document.getElementById('karte-rams');b.hidden=false;
b.addEventListener('click',function(){
if(!r.firstChild){var f=document.createElement('iframe');f.title='Karte: Struktoru iela 6, Rīga';f.referrerPolicy='no-referrer-when-downgrade';
f.src='https://www.google.com/maps?q=Struktoru+iela+6,+R%C4%ABga,+LV-1039&hl=lv&z=15&output=embed';r.appendChild(f);r.hidden=true}
r.hidden=!r.hidden;b.setAttribute('aria-expanded',String(!r.hidden));b.textContent=r.hidden?'Rādīt karti':'Paslēpt karti'})
})();

/* WhatsApp poga: ritinot uz leju pazūd, uz augšu vai lapas apakšā ir atpakaļ (izskats: labojumi.css) */
(function(){
var w=document.querySelector('.wa-float'),last=scrollY;if(!w)return;
addEventListener('scroll',function(){
var y=scrollY,end=y+innerHeight>=document.documentElement.scrollHeight-160;
if(end||y<40)w.classList.remove('wa-prom');
else if(Math.abs(y-last)<8)return;
else w.classList.toggle('wa-prom',y>last);
last=y},{passive:true})
})();

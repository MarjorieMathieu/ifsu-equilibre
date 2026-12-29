(function(){
 var root=document.documentElement;root.classList.add('js');
 var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 /* Révélation au défilement : seuls les éléments sous la première vue sont masqués au départ */
 var els=[].slice.call(document.querySelectorAll('.rv'));
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pre');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 els.forEach(function(el){if(el.getBoundingClientRect().top>innerHeight*.92){el.classList.add('pre');io.observe(el)}});
 /* Barre de progression, en-tête, parallaxe */
 var bar=document.getElementById('bar'),hd=document.getElementById('top'),px=[].slice.call(document.querySelectorAll('[data-s]')),tick=false;
 function onScroll(){var y=scrollY,h=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(y/h,1):0)+')';hd.classList.toggle('on',y>24);px.forEach(function(el){el.style.setProperty('--py',(y*parseFloat(el.dataset.s))+'px')});tick=false}
 addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
 var pp=[].slice.call(document.querySelectorAll('[data-p]'));
 function deco(){pp.forEach(function(el){var r=el.parentNode.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;el.style.setProperty('--py',((r.top+r.height/2-innerHeight/2)*parseFloat(el.dataset.p)*-1)+'px')})}
 addEventListener('scroll',deco,{passive:true});deco();
 /* Menu mobile */
 var bg=document.getElementById('burger');
 if(bg){bg.addEventListener('click',function(){var o=hd.classList.toggle('open');bg.setAttribute('aria-expanded',o?'true':'false')});
  [].forEach.call(document.querySelectorAll('#menu a'),function(a){a.addEventListener('click',function(){hd.classList.remove('open');bg.setAttribute('aria-expanded','false')})})}
 /* Chiffres : compteur à l'arrivée dans la vue */
 if(!reduce){[].forEach.call(document.querySelectorAll('.facts'),function(fa){new IntersectionObserver(function(es,o){if(!es[0].isIntersecting)return;o.disconnect();
  [].forEach.call(fa.querySelectorAll('[data-count]'),function(b){var n=+b.dataset.count,from=n>100?n-45:0,t0=null;
   (function f(t){if(!t0)t0=t;var k=Math.min((t-t0)/1400,1),e=1-Math.pow(1-k,3);b.textContent=Math.round(from+(n-from)*e);if(k<1)requestAnimationFrame(f);else b.textContent=n})(performance.now())})
 },{threshold:.5}).observe(fa)})}
})();

/* Bouton de contact qui se divise en trois */
document.addEventListener('click',function(e){
  var box=e.target.closest('.choix');
  document.querySelectorAll('.choix').forEach(function(c){
    if(c!==box){c.classList.remove('open');c.querySelector('button').setAttribute('aria-expanded','false');}
  });
  var btn=e.target.closest('.choix>button');
  if(btn){box.classList.add('open');btn.setAttribute('aria-expanded','true');
    if(e.detail===0){setTimeout(function(){box.querySelector('a').focus();},250);}}
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  document.querySelectorAll('.choix').forEach(function(c){c.classList.remove('open');c.querySelector('button').setAttribute('aria-expanded','false');});
  if(document.activeElement&&document.activeElement.closest('.choix'))document.activeElement.blur();
});

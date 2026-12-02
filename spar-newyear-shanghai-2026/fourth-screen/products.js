(()=>{
 const root=document.getElementById('ny27-products');
 if(!root||root.dataset.ready)return;
 root.dataset.ready='true';
 const viewport=root.querySelector('.nc-window');
 const cards=Array.from(root.querySelectorAll('.nc-card'));
 const previous=root.querySelector('.nc-prev');
 const next=root.querySelector('.nc-next');
 const status=root.querySelector('.nc-status');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const step=()=>cards[1].offsetLeft-cards[0].offsetLeft;
 const visibleCount=()=>Math.max(1,Math.round((viewport.clientWidth+step()-cards[0].offsetWidth)/step()));
 const maxIndex=()=>Math.max(0,cards.length-visibleCount());
 const currentIndex=()=>Math.min(maxIndex(),Math.max(0,Math.round(viewport.scrollLeft/step())));
 function go(index){viewport.scrollTo({left:Math.max(0,Math.min(maxIndex(),index))*step(),behavior:reduced.matches?'auto':'smooth'});}
 function move(direction){const current=currentIndex();go(direction>0?(current>=maxIndex()?0:current+1):(current<=0?maxIndex():current-1));}
 function announce(){const first=currentIndex()+1;status.textContent=`Показаны товары ${first}–${Math.min(cards.length,first+visibleCount()-1)} из ${cards.length}`;}
 previous.addEventListener('click',()=>move(-1));
 next.addEventListener('click',()=>move(1));
 viewport.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  if(event.key==='Home')go(0);else if(event.key==='End')go(maxIndex());else move(event.key==='ArrowRight'?1:-1);
 });
 let timer;
 viewport.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(announce,130);},{passive:true});
 new ResizeObserver(()=>{viewport.scrollTo({left:currentIndex()*step(),behavior:'instant'});announce();}).observe(viewport);
 announce();
})();
'use strict';
const $=s=>document.querySelector(s);
const player=$('#trailer'), screenArea=$('#screen');
for(const trigger of document.querySelectorAll('button[data-pv]')){
  trigger.addEventListener('click',()=>{
    const {pv,title,summary}=trigger.dataset;
    const v=document.createElement('video');
    v.controls=true;v.playsInline=true;v.muted=true;
    v.setAttribute('aria-label',title+' 紹介PV');
    v.poster='media/'+pv+'-poster.jpg';
    v.src='media/'+pv+'-pv.mp4';
    $('#trailer-name').textContent=title+'　紹介PV';
    $('.film-caption').textContent=summary+(pv==='nox'?'（第1章の戦闘映像を含みます）':'（イメージイラスト）');
    screenArea.replaceChildren(v);
    player.showModal();
    v.play().catch(()=>{});
  });
}
player?.querySelector('button').addEventListener('click',()=>player.close());
player?.addEventListener('click',e=>{if(e.target===player)player.close()});
const viewer=$('#viewer');
if(viewer){
  const frames=[...document.querySelectorAll('.stills figure')];
  let index=0;
  function display(i){
    index=(i+frames.length)%frames.length;
    const frame=frames[index], img=frame.querySelector('img').cloneNode();
    img.loading='eager';
    viewer.querySelector('.still-view').replaceChildren(img);
    enlarge(false);
    viewer.querySelector('p').textContent=`${index+1} / ${frames.length}　${frame.querySelector('figcaption').lastChild.textContent}`;
  }
  frames.forEach((frame,i)=>frame.querySelector('button').addEventListener('click',()=>{
    display(i);viewer.showModal();
  }));
  const [zoom,close,prev,next]=viewer.querySelectorAll('button');
  function enlarge(large){
    const area=viewer.querySelector('.still-view');
    area.classList.toggle('zoomed',large);
    zoom.setAttribute('aria-pressed',String(large));
    zoom.textContent=large?'全体表示':'拡大';
    area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;
    area.scrollTop=(area.scrollHeight-area.clientHeight)/2;
  }
  zoom.onclick=()=>enlarge(zoom.getAttribute('aria-pressed')!=='true');
  close.onclick=()=>viewer.close();
  prev.onclick=()=>display(index-1);
  next.onclick=()=>display(index+1);
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();display(index+(e.key==='ArrowLeft'?-1:1));
    }
  });
}
player?.addEventListener('close',()=>{
  const v=screenArea.querySelector('video');
  if(v){v.pause();v.removeAttribute('src');v.load();screenArea.replaceChildren()}
});
const menu=$('#menu'), toggle=$('#menu-toggle');
function openMenu(isOpen){
  menu.classList.toggle('open',isOpen);
  toggle.setAttribute('aria-expanded',String(isOpen));
}
toggle.addEventListener('click',()=>openMenu(!menu.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))openMenu(false)});
document.addEventListener('focusin',e=>{if(e.target!==toggle&&!menu.contains(e.target))openMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){openMenu(false);toggle.focus()}
});
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const hero=$('.hero');
if(hero){
  const slides=[...hero.querySelectorAll('.slide')], marks=[...hero.querySelectorAll('[data-index]')];
  let current=0, touch=null;
  function show(index){
    const next=(index+slides.length)%slides.length;
    if(next===current)return;
    slides[current].hidden=true;
    marks[current].setAttribute('aria-pressed','false');
    slides[next].hidden=false;
    marks[next].setAttribute('aria-pressed','true');
    hero.querySelector('.current').textContent=String(next+1).padStart(2,'0');
    current=next;
  }
  $('.prev').addEventListener('click',()=>show(current-1));
  $('.next').addEventListener('click',()=>show(current+1));
  marks.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  hero.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));
    if(!e.target.closest('.turns'))marks[current].focus({preventScroll:true});
  });
  hero.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)show(current+(dx<0?1:-1));
    touch=null;
  },{passive:true});
}
for(const panel of document.querySelectorAll('.compare')){
  const keys=[...panel.querySelectorAll('button')],out=[...panel.querySelectorAll('.outcome')];
  function choose(i){
    keys.forEach((k,n)=>k.setAttribute('aria-pressed',String(n===i)));
    out.forEach((line,n)=>line.hidden=n!==i);
    panel.dataset.state=i;
  }
  keys.forEach((k,i)=>k.addEventListener('click',()=>choose(i)));
  choose(keys.findIndex(k=>k.getAttribute('aria-pressed')==='true'));
  panel.classList.add('ready');
}
const surface=$('.hero,.detail');
if(surface&&!motion.matches&&matchMedia('(pointer:fine)').matches){
  surface.addEventListener('pointermove',e=>{
    const b=surface.getBoundingClientRect();
    surface.style.setProperty('--offset',`${((e.clientX-b.left)/b.width-.5)*14}px`);
  });
  surface.addEventListener('pointerleave',()=>surface.style.setProperty('--offset','0px'));
}
if($('.post')){
  const progress=document.createElement('div');
  progress.setAttribute('aria-hidden','true');
  progress.className='progress';
  document.body.append(progress);
  const refresh=()=>progress.style.transform=`scaleX(${Math.min(1,scrollY/Math.max(1,$('.post').offsetHeight-innerHeight))})`;
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  refresh();
}

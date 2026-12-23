'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const toggle = $('#menu-toggle');
function openMenu(open) {
  toggle.setAttribute('aria-expanded',String(open));
  menu.classList.toggle('open',open);
}
toggle.addEventListener('click',()=>openMenu(!menu.classList.contains('open')));
document.addEventListener('click',e=>{ if(!toggle.contains(e.target)) openMenu(false); });
document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&e.target!==toggle) openMenu(false);});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){openMenu(false);toggle.focus();}
});

const hero=$('.hero');
if(hero){
  const slides=[...hero.querySelectorAll('.slide')];
  const marks=[...hero.querySelectorAll('[data-index]')];
  let current=0;
  function show(index){
    index=(index+slides.length)%slides.length;
    if(index===current) return;
    slides[current].hidden=true;
    marks[current].setAttribute('aria-pressed','false');
    slides[index].hidden=false;
    marks[index].setAttribute('aria-pressed','true');
    hero.querySelector('.current').textContent=String(index+1).padStart(2,'0');
    current=index;
  }
  $('.prev').addEventListener('click',()=>show(current-1));
  $('.next').addEventListener('click',()=>show(current+1));
  marks.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  hero.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(current+(e.key==='ArrowLeft'?-1:1));
    if(!e.target.closest('.arrows')) marks[current].focus({preventScroll:true});
  });
  let touch;
  hero.addEventListener('touchstart',e=>{
    touch=e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5) show(current+(dx<0?1:-1));
    touch=null;
  },{passive:true});
}

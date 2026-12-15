'use strict';
/* Capa de movimiento: solo anima la interfaz; nunca toca los datos. */
(()=>{
  const ease='cubic-bezier(.22,.68,0,1)',still=matchMedia('(prefers-reduced-motion: reduce)');
  const tabs=['home','bets','stats'],view=document.querySelector('#view'),nav=document.querySelector('nav'),sheet=document.querySelector('#sheet');
  const canAnimate=el=>!still.matches&&el&&el.isConnected&&typeof el.animate==='function';
  const play=(el,frames,options={})=>{
    if(!canAnimate(el))return;
    return el.animate(frames,{duration:options.duration||420,delay:options.delay||0,easing:options.easing||ease,fill:'both'});
  };
  const enterItems=(selector,limit=9)=>{
    [...view.querySelectorAll(selector)].slice(0,limit).forEach((el,i)=>play(el,[
      {opacity:0,transform:'translate3d(0,12px,0) scale(.99)'},
      {opacity:1,transform:'translate3d(0,0,0) scale(1)'}
    ],{duration:390,delay:Math.min(i,7)*32}));
  };
  const pill=()=>nav.style.setProperty('--i',Math.max(0,tabs.indexOf(tab)));
  let lastTab=tab,lastFilter=filter,first=true;
  const baseRender=render;
  render=function(){
    baseRender();
    pill();
    if(still.matches){lastTab=tab;lastFilter=filter;first=false;return}
    if(first){enterItems('.hero,.grid .card,.bet,.chart,.group',10);first=false}
    else if(tab!==lastTab){
      play(view,[{opacity:0,transform:`translate3d(${tabs.indexOf(tab)>tabs.indexOf(lastTab)?16:-16}px,0,0)`},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:300});
      enterItems('.hero,.grid .card,.bet,.chart,.group',9);
    }else if(filter!==lastFilter){
      enterItems('.bet',8);
      const active=view.querySelector('.chips .on');
      if(active)play(active,[{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:260});
    }
    lastTab=tab;lastFilter=filter;
  };
  pill();
  if(!still.matches){
    play(view,[{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:460});
    enterItems('.hero,.grid .card,.bet,.chart,.group',10);
  }
  first=false;

  /* Entrada/salida de la hoja modal y gesto nativo de arrastre. */
  const nativeClose=sheet.close.bind(sheet);
  let closing=false;
  sheet.close=(from=0)=>{
    if(closing)return;
    if(still.matches){sheet.style.transform='';nativeClose();return}
    closing=true;
    sheet.classList.add('closing');
    const animation=play(sheet,[
      {transform:`translate3d(0,${Math.max(0,from)}px,0)`,opacity:1},
      {transform:'translate3d(0,100%,0)',opacity:.92}
    ],{duration:280});
    if(!animation){sheet.classList.remove('closing');closing=false;nativeClose();return}
    animation.onfinish=()=>{
      nativeClose();animation.cancel();sheet.style.transform='';sheet.classList.remove('closing');closing=false;
    };
  };
  sheet.addEventListener('cancel',e=>{e.preventDefault();sheet.close()});
  let startY=null,deltaY=0,startTime=0;
  sheet.addEventListener('touchstart',e=>{
    startY=e.target.closest('.top')&&!e.target.closest('button')?e.touches[0].clientY:null;
    deltaY=0;startTime=e.timeStamp;
  },{passive:true});
  sheet.addEventListener('touchmove',e=>{
    if(startY===null)return;
    e.preventDefault();deltaY=Math.max(0,e.touches[0].clientY-startY);
    sheet.style.transform=`translate3d(0,${deltaY}px,0)`;
  },{passive:false});
  const finishDrag=e=>{
    if(startY===null)return;
    startY=null;
    const elapsed=Math.max(1,e.timeStamp-startTime),velocity=deltaY/elapsed;
    if(deltaY>120||(deltaY>40&&velocity>.5)){sheet.close(deltaY);return}
    play(sheet,[{transform:`translate3d(0,${deltaY}px,0)`},{transform:'translate3d(0,0,0)'}],{duration:260});
    sheet.style.transform='';
  };
  sheet.addEventListener('touchend',finishDrag);
  sheet.addEventListener('touchcancel',finishDrag);

  /* Selector de estado: permite deslizar entre los cuatro resultados. */
  let segment=null,index=-1;
  sheet.addEventListener('touchstart',e=>{segment=e.target.closest('.status');index=-1},{passive:true});
  sheet.addEventListener('touchmove',e=>{
    if(!segment)return;
    e.preventDefault();
    const rect=segment.getBoundingClientRect();
    index=Math.max(0,Math.min(3,Math.floor((e.touches[0].clientX-rect.left)/rect.width*4)));
    segment.style.setProperty('--i',index);
    if(segment.children[index])segment.style.setProperty('--c',COLORS[segment.children[index].dataset.status]);
  },{passive:false});
  sheet.addEventListener('touchend',e=>{
    if(segment&&index>=0){e.preventDefault();segment.children[index]?.click()}
    segment=null;index=-1;
  },{passive:false});
  document.addEventListener('touchstart',()=>{},{passive:true});
})();

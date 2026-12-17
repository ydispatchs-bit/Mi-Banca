'use strict';
/* Solo presentación: no lee ni modifica datos. */
(()=>{
const ease='cubic-bezier(.32,.72,0,1)',still=matchMedia('(prefers-reduced-motion: reduce)');
const tabs=['home','bets','stats','cuts'],view=document.querySelector('#view'),nav=document.querySelector('nav'),d=document.querySelector('#sheet');
const play=(el,from,ms=450,delay=0)=>{if(!still.matches)el.animate([from,{opacity:1,transform:'none'}],{duration:ms,delay,easing:ease,fill:'backwards'})};
const pill=()=>nav.style.setProperty('--i',tabs.indexOf(tab));
let lastTab=tab,lastFilter=filter;
const base=MiBanca.ui.render;
MiBanca.ui.render=function(){
  base();pill();
  if(tab!==lastTab)play(view,{opacity:0,transform:`translateX(${tabs.indexOf(tab)>tabs.indexOf(lastTab)?28:-28}px)`});
  else if(filter!==lastFilter){
    view.querySelectorAll('.r3,.panel,p.card').forEach((el,i)=>play(el,{opacity:0,transform:'translateY(10px) scale(.98)'},420,Math.min(i,6)*35));
    const on=view.querySelector('.chips .on');if(on)play(on,{transform:'scale(.9)'},350);
  }
  lastTab=tab;lastFilter=filter;
};
pill();play(view,{opacity:0,transform:'translateY(12px)'},550);

/* Cierre suave de las hojas y gesto de arrastrar hacia abajo */
const close=d.close.bind(d);let closing=false;
d.close=(from=0)=>{
  if(closing)return;if(still.matches){d.style.transform='';return close()}
  closing=true;d.classList.add('closing');
  const a=d.animate([{transform:`translateY(${from}px)`},{transform:'translateY(100%)'}],{duration:300,easing:ease,fill:'forwards'});
  a.onfinish=()=>{close();a.cancel();d.style.transform='';d.classList.remove('closing');closing=false};
};
d.addEventListener('cancel',e=>{e.preventDefault();d.close()});
let y0=null,x0=0,dy=0,t0=0,drag=false;
d.addEventListener('touchstart',e=>{const t=e.touches[0];y0=e.target.closest('.status,input,select,textarea')?null:t.clientY;x0=t.clientX;dy=0;drag=false;t0=e.timeStamp},{passive:true});
d.addEventListener('touchmove',e=>{if(y0===null)return;const t=e.touches[0],ay=t.clientY-y0,ax=t.clientX-x0;
  if(!drag){if(d.scrollTop>0||ay<0){y0=null;return}if(ay<=6&&Math.abs(ax)<=6)return;if(Math.abs(ax)>ay){y0=null;return}drag=true}
  e.preventDefault();dy=Math.max(0,ay);d.style.transform=`translateY(${dy}px)`},{passive:false});
const end=e=>{if(y0===null||!drag){y0=null;return}y0=null;drag=false;
  if(dy>120||(dy>40&&dy/(e.timeStamp-t0)>.5))return d.close(dy);
  play(d,{transform:`translateY(${dy}px)`},350);d.style.transform=''};
d.addEventListener('touchend',end);d.addEventListener('touchcancel',end);
/* iOS solo aplica :active si existe un listener táctil */
document.addEventListener('touchstart',()=>{},{passive:true});
/* Deslizar el dedo sobre el selector de resultado */
let seg=null,at=0;
d.addEventListener('touchstart',e=>{seg=e.target.closest('.status');at=-1},{passive:true});
d.addEventListener('touchmove',e=>{if(!seg)return;e.preventDefault();const r=seg.getBoundingClientRect();at=Math.max(0,Math.min(3,Math.floor((e.touches[0].clientX-r.left)/r.width*4)));seg.style.setProperty('--i',at);seg.style.setProperty('--c',COLORS[seg.children[at].dataset.status])},{passive:false});
d.addEventListener('touchend',e=>{if(seg&&at>=0){e.preventDefault();seg.children[at].click()}seg=null},{passive:false});
/* Háptica: vibrate (Android) + interruptor nativo oculto (iOS 17.4+; no garantizado) */
const hap=document.createElement('label');hap.setAttribute('aria-hidden','true');hap.style.cssText='position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';hap.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.append(hap);
const tap=()=>{try{navigator.vibrate?.([15])}catch(e){}try{hap.click()}catch(e){}};
document.addEventListener('click',e=>{if(e.target.closest('button'))tap()},true);
document.addEventListener('change',e=>{if(e.target.matches('input[type=radio]'))tap()});
/* Actualización en segundo plano: recarga solo cuando no hay hoja abierta */
if('serviceWorker'in navigator){
  const had=!!navigator.serviceWorker.controller;let pend=false;const go=()=>{if(pend&&!d.open)location.reload()};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){pend=true;go()}});
  d.addEventListener('close',()=>setTimeout(go,50));
  navigator.serviceWorker.getRegistration().then(r=>r&&document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update()}));
}
})();

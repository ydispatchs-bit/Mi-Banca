'use strict';
/* Interfaz 3.0 (fase 1): Inicio, Apuestas y detalle. No toca cálculos ni datos. */
(()=>{
let sportF='';
const LOC=(()=>{try{return localStorage.getItem('miBancaLang')==='en'?'en-US':'es-US'}catch(e){return'es-US'}})();
const ago=n=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4-n*864e5).toISOString().slice(0,10);
const dayName=s=>s===today()?'Hoy':s===ago(1)?'Ayer':new Date(s+'T12:00:00').toLocaleDateString(LOC,{weekday:'short',month:'short',day:'numeric'});
const row=b=>`<button class="r3" data-id="${b.id}">${icons(b)}<div class="l"><strong>${esc(title(b))}</strong><small>${esc(b.legs.map(sel).join(' · '))}</small></div><div class="m"><b>${american(odds(b))}</b><small>${money(b.stake)}</small></div><div class="e"><small>${STATUS[b.status]}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></button>`;
const grouped=(list,key,head)=>{const g=new Map();list.forEach(b=>{const k=key(b);g.has(k)||g.set(k,[]);g.get(k).push(b)});return[...g].map(([k,a])=>`<section class="panel">${head(k)}${a.map(row).join('')}</section>`).join('')};
const bySport=k=>`<button class="gh" data-sport="${esc(k)}">${ico(k,'mini')}<span>${esc(k)}</span><i class="chev">›</i></button>`;
const byDay=k=>`<div class="gh"><span>${dayName(k)}</span></div>`;
const empty='<p class="card dim">No hay apuestas aquí. Toca «Nueva apuesta» para registrar una.</p>';
document.addEventListener('click',e=>{const t=e.target.closest('[data-sport],[data-sportclear]');if(!t)return;sportF=t.dataset.sport||'';tab='bets';render()});

window.render=function(){
  if(tab!=='bets')sportF='';
  const root=document.documentElement,n=sum(D.bets,net),s=stats(D.bets),k=streaks();
  root.dataset.theme=D.theme;root.style.setProperty('--tint',n>0?'#1f9d55':n<0?'#c8102e':'#3a4160');
  $('meta[name=theme-color]').content=D.theme==='dark'?'#000000':'#f2f2f7';
  $('#title').textContent={home:'Mi Banca',bets:'Apuestas',stats:'Estadísticas'}[tab];
  const m=cell('ROI',pct(s.roi))+cell('Aciertos',pct(s.hit))+cell('Apuestas',s.total)+cell('Ganadas',s.w)+cell('Perdidas',s.l)+cell('Pendientes',s.p);
  const list=recent().filter(b=>(filter==='all'||b.status===filter)&&(!sportF||b.sport===sportF));
  $('#view').innerHTML=(locked?'<p class="card loss">No se pudieron leer los datos. No se han sobrescrito.</p>':'')+(
  tab==='home'?`<section class="card hero"><small>Banca actual</small><div class="big">${money(bank())}</div><div class="${tone(s.n)}">${s.n<0?'▼':s.n>0?'▲':''} ${signed(s.n)} de balance neto</div><small>Aportado ${money(invested())}. En juego ${money(sum(D.bets.filter(b=>b.status==='pending'),b=>b.stake))}</small>${D.initial||D.moves.length?'':'<p><button data-setup class="link">Configurar banca inicial</button></p>'}</section><div class="grid">${m}</div><div class="row"><h2>Últimas apuestas</h2><button class="link" data-tab="bets">Ver todas</button></div>${D.bets.length?grouped(recent().slice(0,8),b=>b.sport,bySport):empty}`:
  tab==='bets'?`<div class="chips">${Object.entries({all:'Todas',pending:'Pendientes',won:'Ganadas',lost:'Perdidas',void:'Nulas'}).map(([f,x])=>`<button data-filter="${f}" class="${f===filter?'on':''}">${x}</button>`).join('')}</div>${sportF?`<button class="pill" data-sportclear>${ico(sportF,'mini')}<span>${esc(sportF)}</span><span aria-hidden="true">✕</span></button>`:''}${list.length?grouped(list,b=>b.date,byDay):empty}`:
  `<section class="card hero"><small>Ganancias y pérdidas netas</small><div class="big ${tone(s.n)}">${signed(s.n)}</div></section><div class="grid">${cell('ROI',pct(s.roi))}${cell('Mejor racha',k.best)}${cell('Racha actual',k.now)}</div><br>${chart2()}${ring(s)}${perf(b=>b.sport,'Por deporte',1)}${perf(b=>TYPES[b.type],'Por tipo de apuesta')}`);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  $('#add').hidden=tab==='stats';
};

const _sheet=window.sheet;
window.sheet=function(name,html){
  const d=$('#sheet');if(!d.open||d.dataset.n!==name){d.classList.remove('tinted');d.style.removeProperty('--ga')}
  _sheet(name,html);const x=d.querySelector('[data-close]');
  x.className='x';x.setAttribute('aria-label','Cerrar');x.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
};

window.detail=function(id,prev){
  const b=D.bets.find(x=>x.id===id),from=prev||b.status,sp=[...new Set(b.type==='parlay'?b.legs.map(l=>l.sport||b.sport):[b.sport])];
  const kv=([k,v])=>v?`<div class="line"><span>${k}</span><b class="u">${esc(v)}</b></div>`:'';
  sheet(esc(title(b)),`<div class="hd">${icons(b)}<div class="mid"><b>${american(odds(b))}</b><small>${money(b.stake)}</small></div><div class="e"><small>${b.status==='pending'?'Ganancia neta posible':'Resultado neto'}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></div>
  <div class="chips status" style="--i:${pos(from)};--c:${COLORS[from]}">${Object.entries(STATUS).map(([v,x])=>`<button data-status="${v}" data-bet="${id}" class="${v===b.status?'on':''}">${x}</button>`).join('')}</div>
  <div class="group"><p class="gt">Pago</p><div class="t4">${[['Cuota',american(odds(b))],['Apostado',money(b.stake)],['Pago total',money(payout(b))],['Ganancia neta',money(payout(b)-b.stake)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div></div>
  <div class="group"><p class="gt">Selecciones</p>${b.legs.map(l=>`<div class="line"><span>${ico(l.sport||b.sport,'mini')}<span class="u">${esc(sel(l))}</span>${l.event?`<br><small class="u">${esc(l.event)}</small>`:''}</span><b>${american(dec(l.odds))}</b></div>`).join('')}</div>
  <div class="group">${[['Tipo',TYPES[b.type]],['Deporte',b.sport],['Casa',b.book],['Fecha',b.date]].map(kv).join('')}</div>
  <div class="group"><button class="line go" data-editbet="${id}">Editar</button><button class="line go loss" data-remove="${id}">Eliminar</button></div>`);
  const d=$('#sheet'),cs=sp.map(x=>(ICON[x]||ICON.Varios)[0]);d.classList.add('tinted');d.dataset.id=id;d.style.setProperty('--ga',cs[0]);d.style.setProperty('--gb',cs[1]||'#05070a');
  if(from!==b.status){const c=$('.status');c.offsetWidth;c.style.setProperty('--i',pos(b.status));c.style.setProperty('--c',COLORS[b.status])}
};

/* Fase 2: estadísticas */
let ser=[];
const series=()=>{let t=0;return[{v:0,d:''},...chrono().filter(b=>b.status==='won'||b.status==='lost').map(b=>({v:t+=net(b),d:b.date}))]};
const yOf=(v,lo,hi)=>110-(v-lo)/(hi-lo||1)*100;
function chart2(){
  ser=series();if(ser.length<2)return'';const n=ser.length,vs=ser.map(x=>x.v),lo=Math.min(...vs),hi=Math.max(...vs),t=vs[n-1],c=t<0?'var(--loss)':'var(--win)',X=i=>i/(n-1)*300,Y=v=>yOf(v,lo,hi);
  const p=ser.map((x,i)=>i?`C${X(i-.5)},${Y(ser[i-1].v)} ${X(i-.5)},${Y(x.v)} ${X(i)},${Y(x.v)}`:`M0,${Y(x.v)}`).join('');
  return`<div class="card chart"><div class="row"><small id="sd">Resultado neto acumulado</small><b id="sv" class="${tone(t)}">${signed(t)}</b></div><div class="plot"><svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${p}V120H0Z" fill="url(#g)"/><path d="${p}" fill="none" stroke="${c}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><i class="vl"></i><i class="dot"></i></div></div>`}
let act=null;
const scrub=e=>{const r=act.getBoundingClientRect(),n=ser.length,i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left)/r.width*(n-1)))),vs=ser.map(x=>x.v),lo=Math.min(...vs),hi=Math.max(...vs);
  act.classList.add('on');act.querySelector('.vl').style.left=act.querySelector('.dot').style.left=i/(n-1)*100+'%';act.querySelector('.dot').style.top=yOf(ser[i].v,lo,hi)/120*100+'%';
  $('#sv').textContent=signed(ser[i].v);$('#sd').textContent=ser[i].d?dayName(ser[i].d):'Inicio'};
document.addEventListener('pointerdown',e=>{act=e.target.closest('.plot');if(act)scrub(e)});
document.addEventListener('pointermove',e=>{if(act)scrub(e)});
for(const t of['pointerup','pointercancel'])document.addEventListener(t,()=>{if(!act)return;act.classList.remove('on');$('#sv').textContent=signed(ser[ser.length-1].v);$('#sd').textContent='Resultado neto acumulado';act=null});
function ring(s){
  const seg=[[s.w,'var(--win)','Ganadas'],[s.l,'var(--loss)','Perdidas'],[s.v,'#8e8e93','Nulas'],[s.p,'#48484a','Pendientes']],C=263.9,T=s.total||1;let o=0;
  const arcs=seg.filter(x=>x[0]).map(([n,c])=>{const L=n/T*C,a=`<circle cx="50" cy="50" r="42" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${Math.max(L-2,.1)} ${C}" stroke-dashoffset="${-o}" transform="rotate(-90 50 50)"/>`;o+=L;return a}).join('');
  return`<section class="panel ringp"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--fill)" stroke-width="10"/>${arcs}</svg><div class="c"><b>${pct(s.hit)}</b><small>Aciertos</small></div></div><div class="lg"><div><span>Apuestas</span><b>${s.total}</b></div>${seg.map(([n,c,l])=>`<div><i style="background:${c}"></i><span>${l}</span><b>${n}</b></div>`).join('')}</div></section>`}
function perf(key,name,sp){
  const g={};D.bets.forEach(b=>(g[key(b)]??=[]).push(b));const e=Object.entries(g);
  return`<h2>${name}</h2>`+(e.length?`<section class="panel">${e.map(([k,a])=>{const x=stats(a);return`<div class="r2">${sp?ico(k,'mini'):''}<div class="info"><strong>${esc(k)}</strong><small>${x.total} apuestas · ${x.w}-${x.l} · ROI ${pct(x.roi)}</small></div><b class="${tone(x.n)}">${signed(x.n)}</b></div>`}).join('')}</section>`:'<p class="dim">Sin datos todavía.</p>')}

/* Fase 2: nueva apuesta con cuadrícula de deportes */
const _form=window.form;
window.form=function(b){
  _form(b);const f=$('#bet'),old=$('#sp'),sl=f.sport,box=document.createElement('div');box.id='sp';sl.hidden=true;
  const g=document.createElement('div');g.className='sports';
  g.innerHTML=[...sl.options].map(o=>`<button type="button" class="sp${o.value===sl.value?' on':''}" data-sp="${esc(o.value)}">${ico(o.value)}<span>${esc(o.value)}</span></button>`).join('');
  const l=document.createElement('p');l.className='lbl';l.textContent='Deporte';box.append(l,sl,g);old.replaceWith(box);const pair=document.createElement('div');pair.className='pair';const sk=f.stake.closest('label');sk.before(pair);pair.append(sk,$('#calc'));
  const st=f.status,so=[...st.options],rs=document.createElement('div');rs.innerHTML='<p class="lbl">Resultado</p><div class="seg eq">'+so.map(o=>`<label><input type="radio" name="status" value="${o.value}" ${o.selected?'checked':''}><span>${o.textContent}</span></label>`).join('')+'</div>';st.closest('label').replaceWith(rs);const sv=f.querySelector('.primary'),bar=document.createElement('div');bar.className='savebar';sv.replaceWith(bar);bar.append(sv);
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-sp]');if(!t)return;$('#bet').sport.value=t.dataset.sp;t.parentNode.querySelectorAll('.sp').forEach(x=>x.classList.toggle('on',x===t))});

/* Ganancia estimada junto al importe */
const _calc=window.calc;
window.calc=function(){_calc();const c=$('#calc'),f=$('#bet'),legs=readLegs(),stake=cents(f.stake.value),ok=stake>0&&legs.every(l=>Math.abs(l.odds)>=100);
  c.innerHTML=`<span class="lb">Ganancia estimada</span><div class="val ${ok?'win':'zero'}">${ok?money(payout({legs,stake})-stake):'—'}</div>`};

/* Fase 3: deslizar entre apuestas */
const dlg=$('#sheet');let st=null;
dlg.addEventListener('touchstart',e=>{const t=e.touches[0];st=dlg.classList.contains('tinted')&&!e.target.closest('.status,.top')?[t.clientX,t.clientY]:null},{passive:true});
dlg.addEventListener('touchend',e=>{
  if(!st)return;const t=e.changedTouches[0],dx=t.clientX-st[0],dy=t.clientY-st[1];st=null;
  if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;
  const ids=[...document.querySelectorAll('#view .r3')].map(x=>x.dataset.id),nx=ids[ids.indexOf(dlg.dataset.id)+(dx<0?1:-1)];if(!nx)return;
  const o=dx<0?-1:1,a=dlg.animate([{transform:'none'},{transform:`translateX(${o*100}%)`,opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
  a.onfinish=()=>{detail(nx);a.cancel();dlg.animate([{transform:`translateX(${-o*60}%)`,opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.32,.72,0,1)'})}});
render();
})();

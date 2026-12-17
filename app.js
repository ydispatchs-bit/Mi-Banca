'use strict';
/* Espacio de nombres: la interfaz se engancha en MiBanca.ui y los avisos en MiBanca.alert/confirm; nada se sobrescribe en window. */
const MiBanca=globalThis.MiBanca={alert:m=>window.alert(m),confirm:m=>window.confirm(m),ui:{render,sheet,detail,form,calc}};
const themeMode=()=>{try{return localStorage.getItem('miBancaTheme')||'auto'}catch(e){return'auto'}},appTheme=()=>{const m=themeMode();return m==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m};
const markBackup=()=>{try{localStorage.setItem('miBancaBackup',today())}catch(e){}},lastBackup=()=>{try{return localStorage.getItem('miBancaBackup')}catch(e){return null}},daysBackup=()=>{const b=lastBackup();return b?Math.floor((Date.parse(today())-Date.parse(b))/864e5):Infinity};
const KEY='miBanca',$=s=>document.querySelector(s),STATUS={pending:'Pendiente',won:'Ganada',lost:'Perdida',void:'Nula'},TYPES={single:'Sencilla',parlay:'Parlay',prop:'Player Prop'};
const blank=()=>({version:1,initial:0,moves:[],bets:[],theme:'dark'});
const F='fill="currentColor" stroke="none"',BALL='<circle cx="12" cy="12" r="9"/>';
const ICON={
'Fútbol':['#1f9d55',BALL+`<path ${F} d="m12 8 3.800 2.800-1.450 4.400h-4.700L8.200 10.800z"/><path d="M12 8V3M15.800 10.800l4.700-1.600M14.350 15.200l2.900 4M9.650 15.200l-2.900 4M8.200 10.800 3.500 9.200"/>`],
'Baloncesto':['#ee6c1a',BALL+'<path d="M12 3v18M3 12h18M5.600 5.600c3.800 3.200 3.800 9.600 0 12.800M18.400 5.600c-3.800 3.200-3.800 9.600 0 12.800"/>'],
'Béisbol':['#c8102e',BALL+'<path d="M6 5.300c3.600 3.700 3.600 9.700 0 13.400M18 5.300c-3.600 3.700-3.600 9.700 0 13.400M7.400 9.200l2-.7M7.400 14.800l2 .7M16.600 9.200l-2-.7M16.600 14.800l-2 .7"/>'],
'Fútbol americano':['#8b4a24','<path d="M4 20C2.500 11 11 2.500 20 4c1.500 9-7 17.500-16 16zM9 15l6-6M9.500 11.500l3 3M11.500 9.500l3 3"/>'],
'Hockey':['#1c8ed6',`<path d="m6 3 7.500 13.500c.5.9 1.3 1.500 2.500 1.500h4v-3h-3.500L9.500 3z"/><ellipse ${F} cx="6" cy="19" rx="4" ry="2"/>`],
'Tenis':['#9bb800',BALL+'<path d="M5.500 5.800c5 2.700 5 9.700 0 12.400M18.500 5.800c-5 2.700-5 9.700 0 12.400"/>'],
'MMA/Boxeo':['#d11f2f','<path d="M7 15C4.500 12 4 5.500 9 4h5c4 0 6 2.500 5.500 6L18 15zM7 15h11v5H7zM8 9c0 3 3 3.500 6 2.500"/>'],
'Varios':['#7a62d3',`<path ${F} d="m12 3 2.300 6.700L21 12l-6.700 2.300L12 21l-2.300-6.700L3 12l6.700-2.300z"/>`]};
const ico=(n,cls='')=>{const[c,p]=ICON[n]||ICON.Varios;return`<i class="${cls}" style="--c:${c}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg></i>`};
let D=blank(),locked=false,tab='home',filter='all';

/* Cálculos: el dinero se guarda en centavos y la banca nunca se guarda, se deriva. */
const dec=o=>o>0?1+o/100:1+100/-o;
const odds=b=>b.legs.reduce((a,l)=>a*dec(l.odds),1);
const american=d=>d>=2?'+'+Math.round((d-1)*100):String(Math.round(-100/(d-1)));
const payout=b=>Math.round(b.stake*odds(b));
const net=b=>b.status==='won'?payout(b)-b.stake:b.status==='lost'?-b.stake:0;
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const chrono=()=>[...D.bets].sort((a,b)=>a.date.localeCompare(b.date)||a.created-b.created);
function stats(list){
  const w=list.filter(b=>b.status==='won').length,l=list.filter(b=>b.status==='lost').length;
  const staked=sum(list.filter(b=>b.status==='won'||b.status==='lost'),b=>b.stake),n=sum(list,net);
  return{n,w,l,p:list.filter(b=>b.status==='pending').length,v:list.filter(b=>b.status==='void').length,total:list.length,roi:staked?n/staked*100:0,hit:w+l?w/(w+l)*100:0};
}
function streaks(){let best=0,run=0,last='';for(const b of chrono()){if(b.status!=='won'&&b.status!=='lost')continue;run=b.status===last?run+1:1;last=b.status;if(last==='won')best=Math.max(best,run)}return{best,now:run?run+(last==='won'?' ganadas':' perdidas'):'Sin racha'}}
const invested=()=>D.initial+sum(D.moves,m=>m.amount);
const bank=()=>invested()+sum(D.bets,net);

/* Datos */
const str=s=>typeof s==='string',int=Number.isSafeInteger,isDate=s=>str(s)&&/^\d{4}-\d\d-\d\d$/.test(s);
function valid(d){
  const ids=new Set();
  return d&&d.version===1&&int(d.initial)&&d.initial>=0&&['dark','light'].includes(d.theme)&&Array.isArray(d.moves)&&Array.isArray(d.bets)
  &&d.moves.every(m=>m&&int(m.amount)&&isDate(m.date))&&(d.cuts===undefined||Array.isArray(d.cuts)&&d.cuts.every(c=>c&&int(c.amount)&&int(c.base)&&int(c.net)&&isDate(c.date)&&Array.isArray(c.ids)&&c.ids.every(str)))
  &&d.bets.every(b=>b&&str(b.id)&&/^[\w-]+$/.test(b.id)&&!ids.has(b.id)&&ids.add(b.id)&&b.type in TYPES&&b.status in STATUS&&int(b.stake)&&b.stake>0&&isDate(b.date)&&int(b.created)
    &&['sport','event','player','book'].every(k=>str(b[k]))&&Array.isArray(b.legs)&&b.legs.length>=(b.type==='parlay'?2:1)&&b.legs.every(l=>l&&str(l.pick)&&str(l.event)&&(l.player===undefined||str(l.player))&&(l.sport===undefined||str(l.sport))&&int(l.odds)&&Math.abs(l.odds)>=100));
}
function commit(change){
  if(locked)return MiBanca.alert('Los datos guardados no se pueden leer. Importa una copia o restablece desde Ajustes.'),false;
  const next=JSON.parse(JSON.stringify(D));change(next);
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch(e){MiBanca.alert('No se pudo guardar. Revisa el espacio o el modo privado de Safari.');return false}
  D=next;MiBanca.ui.render();return true;
}
function replace(data){const was=locked;locked=false;if(!commit(d=>Object.assign(d,data)))locked=was}

/* Vista */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=c=>(c/100).toLocaleString('es-US',{style:'currency',currency:'USD'});
const signed=c=>(c>0?'+':'')+money(c),tone=c=>c>0?'win':c<0?'loss':'zero';
const pct=n=>n.toFixed(1)+'%';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const title=b=>b.type==='parlay'?`Parlay de ${b.legs.length}`:b.type==='prop'?b.player:b.event;
const cell=(k,v)=>`<div class="card"><small>${k}</small><b>${v}</b></div>`;
function icons(b){let a=[...new Set(b.type==='parlay'?b.legs.map(l=>l.sport||b.sport):[b.sport])];const names=a.join(', ');if(b.type==='parlay'&&a.length<2)a=[a[0],a[0]];
  return`<span class="icons" role="img" aria-label="${esc(names)}">${a.slice(0,3).map(x=>ico(x)).join('')}${a.length>3?`<small>+${a.length-3}</small>`:''}</span>`}
const col=n=>(ICON[n]||ICON.Varios)[0];
const tint=b=>{const a=[...new Set(b.type==='parlay'?b.legs.map(l=>l.sport||b.sport):[b.sport])];return`--a:${col(a[0])};--b:${a[1]?col(a[1]):'transparent'}`};
const sel=l=>[l.player,l.pick].filter(Boolean).join(': ');
const card=b=>`<button class="bet ${b.status}" style="${tint(b)}" data-id="${b.id}">${icons(b)}<div class="info"><strong>${esc(title(b))}</strong><div class="bp">${esc(b.legs.map(sel).join(' · '))}</div><small>${american(odds(b))} · ${money(b.stake)}</small></div><div class="res"><small>${STATUS[b.status]}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></button>`;
const list=a=>a.length?a.map(card).join(''):'<p class="card dim">No hay apuestas aquí. Toca «Nueva apuesta» para registrar una.</p>';
const recent=()=>chrono().reverse();
function chart(){let t=0;const p=[0,...chrono().filter(b=>b.status==='won'||b.status==='lost').map(b=>t+=net(b))];if(p.length<2)return'';const lo=Math.min(...p),hi=Math.max(...p),y=v=>110-(v-lo)/(hi-lo||1)*100,x=i=>i/(p.length-1)*300;
  const d=p.map((v,i)=>i?`C${x(i-.5)},${y(p[i-1])} ${x(i-.5)},${y(v)} ${x(i)},${y(v)}`:`M0,${y(v)}`).join(''),c=t<0?'var(--loss)':'var(--win)';
  return`<div class="card chart"><div class="row"><small>Resultado neto acumulado</small><b class="${tone(t)}">${signed(t)}</b></div><svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}V120H0Z" fill="url(#g)"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div>`}
function groups(key,name){const g={};D.bets.forEach(b=>(g[key(b)]??=[]).push(b));return`<h2>${name}</h2>`+(Object.entries(g).map(([k,a])=>{const s=stats(a);return`<div class="card row perf"><div class="info"><strong>${ICON[k]?ico(k,'mini'):''}${esc(k)}</strong><small>${s.total} apuestas · ${s.w}-${s.l} · ROI ${pct(s.roi)}</small></div><b class="${tone(s.n)}">${signed(s.n)}</b></div>`}).join('')||'<p class="dim">Sin datos todavía.</p>')}
function render(){
  document.documentElement.dataset.theme=D.theme;
  $('meta[name=theme-color]').content=D.theme==='dark'?'#000000':'#f2f2f7';
  const s=stats(D.bets),k=streaks();
  $('#title').textContent={home:'Mi Banca',bets:'Apuestas',stats:'Estadísticas'}[tab];
  const metrics=cell('ROI',pct(s.roi))+cell('Aciertos',pct(s.hit))+cell('Apuestas',s.total)+cell('Ganadas',s.w)+cell('Perdidas',s.l)+cell('Pendientes',s.p);
  $('#view').innerHTML=(locked?'<p class="card loss">No se pudieron leer los datos. No se han sobrescrito.</p>':'')+(
  tab==='home'?`<section class="card hero"><small>Banca actual</small><div class="big">${money(bank())}</div><div class="${tone(s.n)}">${s.n<0?'▼':s.n>0?'▲':''} ${signed(s.n)} de balance neto</div><small>Aportado ${money(invested())}. En juego ${money(sum(D.bets.filter(b=>b.status==='pending'),b=>b.stake))}</small>${D.initial||D.moves.length?'':'<p><button data-setup class="link">Configurar banca inicial</button></p>'}</section><div class="grid">${metrics}</div><div class="row"><h2>Últimas apuestas</h2><button class="link" data-tab="bets">Ver todas</button></div>${list(recent().slice(0,4))}`:
  tab==='bets'?`<div class="chips">${Object.entries({all:'Todas',pending:'Pendientes',won:'Ganadas',lost:'Perdidas',void:'Nulas'}).map(([f,n])=>`<button data-filter="${f}" class="${f===filter?'on':''}">${n}</button>`).join('')}</div>${list(recent().filter(b=>filter==='all'||b.status===filter))}`:
  `<section class="card hero"><small>Ganancias y pérdidas netas</small><div class="big ${tone(s.n)}">${signed(s.n)}</div></section><div class="grid">${metrics}${cell('Nulas',s.v)}${cell('Mejor racha',k.best)}${cell('Racha actual',k.now)}</div><br>${chart()}${groups(b=>b.sport,'Por deporte')}${groups(b=>TYPES[b.type],'Por tipo de apuesta')}`);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  $('#add').hidden=tab==='stats';
}

/* Hojas */
function sheet(name,html){const d=$('#sheet'),y=d.open&&d.dataset.n===name?d.scrollTop:0;d.dataset.n=name;d.innerHTML=`<div class="row top"><h2 tabindex="-1" autofocus>${name}</h2><button type="button" data-close>Cerrar</button></div>${html}`;if(!d.open)d.showModal();d.scrollTop=y}
const cents=v=>Math.round(Number(String(v).trim().replace(',','.'))*100);
const field=(name,label,value='',extra='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
const options=(sel)=>[...new Set([...Object.keys(ICON),sel])].filter(Boolean).map(v=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(v)}</option>`).join('');
const leg=(l={},par)=>`<div class="leg ${par?'par':''}">${par?`<select class="full lsp" aria-label="Deporte">${options(l.sport)}</select><input class="full lp" placeholder="Jugador (player prop, opcional)" value="${esc(l.player||'')}"><input class="full ev" placeholder="Partido (opcional)" value="${esc(l.event||'')}">`:''}<input class="full pick" placeholder="Selección" aria-label="Selección" required value="${esc(l.pick||'')}"><button type="button" class="sg" aria-label="Cambiar signo de la cuota">${l.odds<0?'−':'+'}</button><input class="od" inputmode="numeric" pattern="[0-9]{3,6}" placeholder="Cuota, ej. 120" aria-label="Cuota americana" required value="${l.odds?Math.abs(l.odds):''}">${par?'<button type="button" data-del aria-label="Quitar selección">✕</button>':''}</div>`;
function form(b){
  const e=b||{type:'single',sport:'Fútbol',date:today(),legs:[{}],status:'pending'};
  let book=e.book||'';if(!b){try{book=localStorage.getItem('miBancaBook')??recent()[0]?.book??''}catch(x){}}
  MiBanca.ui.sheet(b?'Editar apuesta':'Nueva apuesta',`<form id="bet" data-edit="${b?b.id:''}"><div class="seg">${Object.entries(TYPES).map(([v,n])=>`<label><input type="radio" name="type" value="${v}" ${v===e.type?'checked':''}><span>${n}</span></label>`).join('')}</div>
  <label id="sp">Deporte<select name="sport">${options(e.sport)}</select></label>
  <div id="one">${field('event','Evento o partido',e.event)}</div><div id="who">${field('player','Jugador',e.player)}</div><label>Selecciones y cuota</label><div id="legs"></div><button type="button" id="more" class="wide">+ Añadir selección</button>
  ${field('stake','Importe apostado',e.stake?e.stake/100:'','inputmode="decimal" required')}<p class="card" id="calc"></p>
  <label>Resultado<select name="status">${Object.entries(STATUS).map(([v,n])=>`<option value="${v}" ${v===e.status?'selected':''}>${n}</option>`).join('')}</select></label><p class="lbl">Casa de apuestas (opcional)</p><div class="seg">${[...new Set(['','HardRockbet','Casino',book])].map(x=>`<label><input type="radio" name="book" value="${esc(x)}" ${x===book?'checked':''}><span>${esc(x)||'Ninguna'}</span></label>`).join('')}</div>${field('date','Fecha',e.date,'type="date" required')}<p></p><button class="primary wide">Guardar apuesta</button></form>`);
  adapt(e.legs.map(l=>({sport:e.sport,...l})));
}
const readLegs=()=>[...document.querySelectorAll('.leg')].map(r=>({event:r.querySelector('.ev')?.value.trim()||'',pick:r.querySelector('.pick').value.trim(),odds:(r.querySelector('.sg').textContent==='+'?1:-1)*Number(r.querySelector('.od').value),...(r.querySelector('.lp')?.value.trim()&&{player:r.querySelector('.lp').value.trim()}),...(r.querySelector('.lsp')&&{sport:r.querySelector('.lsp').value})}));
function adapt(legs=readLegs()){
  const f=$('#bet'),t=f.type.value,par=t==='parlay';
  if(!par)legs=legs.slice(0,1);while(legs.length<(par?2:1))legs.push({sport:f.sport.value});
  $('#legs').innerHTML=legs.map(l=>leg(l,par)).join('');
  $('#more').hidden=!par;$('#sp').hidden=par;$('#one').hidden=par;$('#who').hidden=t!=='prop';f.event.required=!par;f.player.required=t==='prop';MiBanca.ui.calc();
}
function calc(){const legs=readLegs(),stake=cents($('#bet').stake.value);const ok=stake>0&&legs.every(l=>Math.abs(l.odds)>=100),b={legs,stake};
  $('#calc').innerHTML=ok?`Cuota ${american(odds(b))}<br>Ganancia neta <b class="win">${money(payout(b)-stake)}</b><br>Pago total <b>${money(payout(b))}</b>`:'<span class="dim">Completa cuota (mínimo 100) e importe para ver el pago.</span>'}
const COLORS={pending:'#55555a',won:'#248a3d',lost:'#d70015',void:'#55555a'},pos=v=>Object.keys(STATUS).indexOf(v);
function detail(id,prev){const b=D.bets.find(x=>x.id===id),from=prev||b.status;
  const cell=([k,v,w])=>v?`<div class="${w||''}"><small>${k}</small><span>${esc(v)}</span></div>`:'';
  MiBanca.ui.sheet(esc(title(b)),`<div class="card facts">${[['Evento',b.type==='parlay'?'':b.event,'all'],['Cuota',american(odds(b))],['Apostado',money(b.stake)],['Resultado neto',signed(net(b))],['Pago total posible',money(payout(b))],['Ganancia neta posible',money(payout(b)-b.stake)],['Fecha',b.date],['Tipo',TYPES[b.type]],['Deporte',b.sport],['Casa',b.book]].map(cell).join('')}</div>${b.legs.map(l=>`<div class="card">${esc(sel(l))} (${american(dec(l.odds))})${l.event?`<br><small>${l.sport?ico(l.sport,'mini'):''}${esc(l.event)}</small>`:''}</div>`).join('')}<div class="chips status" style="--i:${pos(from)};--c:${COLORS[from]}">${Object.entries(STATUS).map(([v,n])=>`<button data-status="${v}" data-bet="${id}" class="${v===b.status?'on':''}">${n}</button>`).join('')}</div><button class="wide" data-editbet="${id}">Editar</button> <button class="wide loss" data-remove="${id}">Eliminar</button>`);
  if(from!==b.status){const c=$('.status');c.offsetWidth;c.style.setProperty('--i',pos(b.status));c.style.setProperty('--c',COLORS[b.status])}
}
function settings(){
  const row=(act,label,cls='')=>`<button class="line ${cls}" data-act="${act}"><span>${label}</span><span class="dim">›</span></button>`;
  let en=false;try{en=localStorage.getItem('miBancaLang')==='en'}catch(e){}
  MiBanca.ui.sheet('Ajustes',`<form id="initial" class="group"><label class="line"><span>Banca inicial</span><input name="v" inputmode="decimal" required value="${D.initial/100}"></label><button class="line go">Guardar banca inicial</button></form><p class="dim note">Es el punto de partida de toda tu historia. Para cambiar la banca de la semana, usa Semanas › Hacer corte.</p>
  <form id="move" class="group"><label class="line"><span>Movimiento</span><select name="k"><option value="1">Depósito</option><option value="-1">Retiro</option></select></label><label class="line"><span>Importe</span><input name="v" inputmode="decimal" placeholder="0.00" required></label><button class="line go">Registrar movimiento</button></form>
  ${D.moves.length?`<div class="group">${D.moves.map((m,i)=>`<div class="line"><span>${m.amount>0?'Depósito':'Retiro'} ${signed(m.amount)}<br><small>${m.date}</small></span><button class="link loss" data-move="${i}">Eliminar</button></div>`).reverse().join('')}</div>`:''}
  <div class="group"><label class="line"><span>Idioma</span><select data-lang><option value="es">Español</option><option value="en" ${en?'selected':''}>English</option></select></label><label class="line"><span>Apariencia</span><select data-appearance>${[['auto','Automático'],['light','Claro'],['dark','Oscuro']].map(([v,n])=>`<option value="${v}" ${themeMode()===v?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <h2>Datos</h2><div class="group">${row('json','Exportar copia (JSON)')}${row('csv','Exportar historial (CSV)')}${row('import','Importar copia')}${row('reset','Restablecer datos','loss')}</div><p class="dim note">Última copia: ${lastBackup()||'Nunca'}</p>${(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'':'<p class="dim note">Estás usando Safari: los datos de aquí son distintos a los de la app instalada en tu pantalla de inicio.</p>'}<p class="dim note">Tus datos viven solo en este dispositivo y navegador. Exporta copias con frecuencia.</p>`)}
async function download(name,text,type){const f=new File([text],name,{type});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});if(name.endsWith('.json'))markBackup()}catch(e){if(e.name!=='AbortError')MiBanca.alert('No se pudo compartir el archivo.')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();if(name.endsWith('.json'))markBackup();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
function csv(){const q=v=>`"${String(v).replace(/^([=+\-@\t\r])(?!\d+(\.\d+)?$)/,"'$1").replace(/"/g,'""')}"`;
  return'\ufeff'+[['Fecha','Tipo','Deporte','Evento','Jugador','Selección','Cuota','Importe','Estado','Neto','Casa'],...chrono().map(b=>[b.date,TYPES[b.type],b.sport,b.type==='parlay'?b.legs.map(l=>l.event).join(' / '):b.event,b.player,b.legs.map(sel).join(' / '),american(odds(b)),(b.stake/100).toFixed(2),STATUS[b.status],(net(b)/100).toFixed(2),b.book])].map(r=>r.map(q).join(',')).join('\r\n')}

/* Eventos */
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset,close=()=>$('#sheet').close();
  if(d.tab){tab=d.tab;MiBanca.ui.render();$('#view').scrollTop=0}
  else if(d.filter){filter=d.filter;MiBanca.ui.render()}
  else if(t.id==='add')MiBanca.ui.form();else if(t.id==='gear')settings();else if('close'in d)close();
  else if(t.id==='more'){adapt([...readLegs(),{sport:$('#bet').sport.value}])}
  else if(t.classList.contains('sg')){t.textContent=t.textContent==='+'?'−':'+';MiBanca.ui.calc()}
  else if('setup'in d)settings();
  else if('del'in d){const rows=[...document.querySelectorAll('.leg')];if(rows.length<=2)return MiBanca.alert('Un parlay necesita al menos 2 selecciones.');t.closest('.leg').remove();MiBanca.ui.calc()}
  else if(d.id)MiBanca.ui.detail(d.id);
  else if(d.status){const prev=D.bets.find(b=>b.id===d.bet).status;if(commit(x=>x.bets.find(b=>b.id===d.bet).status=d.status))MiBanca.ui.detail(d.bet,prev)}
  else if(d.editbet)MiBanca.ui.form(D.bets.find(b=>b.id===d.editbet));
  else if(d.remove){if(MiBanca.confirm('¿Eliminar esta apuesta?')&&commit(x=>x.bets=x.bets.filter(b=>b.id!==d.remove)))close()}
  else if(d.move){if(MiBanca.confirm('¿Eliminar este movimiento?')&&commit(x=>x.moves.splice(+d.move,1)))settings()}
  else if(d.act==='theme'){if(commit(x=>x.theme=x.theme==='dark'?'light':'dark'))settings()}
  else if(d.act==='json')download(`mi-banca-${today()}.json`,locked?localStorage.getItem(KEY):JSON.stringify(D,null,2),'application/json');
  else if(d.act==='csv')download(`mi-banca-${today()}.csv`,csv(),'text/csv');
  else if(d.act==='import')$('#file').click();
  else if(d.act==='reset'){if(MiBanca.confirm('¿Borrar TODOS los datos? No se puede deshacer.')){replace(blank());close()}}
});
document.addEventListener('input',e=>{if(e.target.closest('#bet')){e.target.name==='type'?adapt():MiBanca.ui.calc()}});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,v=n=>f.elements[n].value.trim();
  if(f.id==='initial'){const c=cents(v('v'));if(!(int(c)&&c>=0))return MiBanca.alert('Escribe un importe válido.');if(commit(x=>x.initial=c))settings()}
  else if(f.id==='move'){const c=cents(v('v'));if(!(int(c)&&c>0))return MiBanca.alert('Escribe un importe mayor que cero.');if(commit(x=>x.moves.push({amount:c*v('k'),date:today()})))settings()}
  else{const type=v('type'),old=D.bets.find(b=>b.id===f.dataset.edit);
    const b={id:old?old.id:(crypto.randomUUID?crypto.randomUUID():'b'+Date.now().toString(36)),created:old?old.created:Date.now(),type,sport:v('sport'),event:type==='parlay'?'':v('event'),player:type==='prop'?v('player'):'',book:v('book'),date:v('date'),status:v('status'),stake:cents(v('stake')),legs:readLegs()};
    if(type==='parlay'){if(b.legs.length<2)return MiBanca.alert('Un parlay necesita al menos 2 selecciones.');if(b.legs.some(l=>!l.pick||!(Math.abs(l.odds)>=100)))return MiBanca.alert('Completa la selección y la cuota de cada selección del parlay.')}
    if(type==='parlay'){const u=[...new Set(b.legs.map(l=>l.sport))];b.sport=u.length>1?'Varios':u[0]}
    if(!valid({...blank(),bets:[b]})||b.legs.some(l=>!l.pick))return MiBanca.alert('Revisa selección, cuota (100 o más) e importe.');
    if(commit(x=>{const i=x.bets.findIndex(y=>y.id===b.id);i<0?x.bets.push(b):x.bets[i]=b})){try{localStorage.setItem('miBancaBook',b.book)}catch(x){}$('#sheet').close()}}
});
$('#file').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const data=JSON.parse(await f.text());if(!valid(data))throw 0;
    if(MiBanca.confirm(`La copia tiene ${data.bets.length} apuestas. ¿Reemplazar los datos actuales?`)){replace(data);$('#sheet').close()}}
  catch(err){MiBanca.alert('Ese archivo no es una copia válida de Mi Banca. No se cambió nada.')}
});
try{const raw=localStorage.getItem(KEY);if(raw){const d=JSON.parse(raw);if(!valid(d))throw 0;D=d}}catch(e){locked=true}
addEventListener('storage',e=>{if(e.key===KEY)location.reload()});
MiBanca.ui.render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(console.warn);

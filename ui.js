'use strict';
/* INTERFAZ: pantallas, hojas, formularios y eventos. Usa el núcleo (core.js). */
const $=s=>document.querySelector(s);
let tab='home',filter='all',sportF='';
/* ---- Iconos de deportes ---- */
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
function icons(b){if(b.type==='prop'&&b.player)return propIcons(b);let a=[...new Set(b.type==='parlay'?b.legs.map(l=>l.sport||b.sport):[b.sport])];const names=a.join(', ');if(b.type==='parlay'&&a.length<2)a=[a[0],a[0]];
  return`<span class="icons" role="img" aria-label="${esc(names)}">${a.slice(0,3).map(x=>ico(x)).join('')}${a.length>3?`<small>+${a.length-3}</small>`:''}</span>`}
const cell=(k,v)=>`<div class="card"><small>${k}</small><b>${v}</b></div>`;
const COLORS={pending:'#55555a',won:'#248a3d',lost:'#d70015',void:'#55555a',all:'#5a5a60'},pos=v=>Object.keys(STATUS).indexOf(v);
/* ---- Tema e idioma ---- */
const applyTheme=()=>{const t=appTheme();document.documentElement.dataset.theme=t;$('meta[name=theme-color]').content=t==='dark'?'#000000':'#f2f2f7'};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
const LOC=(()=>{try{return localStorage.getItem('miBancaLang')==='en'?'en-US':'es-US'}catch(e){return'es-US'}})();
const ago=n=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4-n*864e5).toISOString().slice(0,10);
const dayName=s=>s===today()?'Hoy':s===ago(1)?'Ayer':new Date(s+'T12:00:00').toLocaleDateString(LOC,{weekday:'short',month:'short',day:'numeric'});
/* ---- Inicio, Apuestas y Estadísticas ---- */
const FI=['all','pending','won','lost','void'];let lastF=filter;
const row=b=>`<button class="r3" data-id="${b.id}">${icons(b)}<div class="l"><strong>${esc(title(b))}</strong><small>${esc(b.legs.map(sel).join(' · '))}</small></div><div class="m"><b>${american(odds(b))}</b><small>${money(b.stake)}</small></div><div class="e"><small>${STATUS[b.status]}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></button>`;
const grouped=(list,key,head)=>{const g=new Map();list.forEach(b=>{const k=key(b);g.has(k)||g.set(k,[]);g.get(k).push(b)});return[...g].map(([k,a])=>`<section class="panel">${head(k)}${a.map(row).join('')}</section>`).join('')};
const bySport=k=>`<button class="gh" data-sport="${esc(k)}">${ico(k,'mini')}<span>${esc(k)}</span><i class="chev">›</i></button>`;
const byDay=k=>`<div class="gh"><span>${dayName(k)}</span></div>`;
const empty='<p class="card dim">No hay apuestas aquí. Toca «Nueva apuesta» para registrar una.</p>';
function render(){
  if(tab!=='bets')sportF='';
  const root=document.documentElement,n=sum(D.bets,net),s=stats(D.bets);
  applyTheme();root.style.setProperty('--tint',n>0?'#1f9d55':n<0?'#c8102e':'#3a4160');
  $('#title').textContent={home:'Mi Banca',bets:'Apuestas',stats:'Estadísticas',cuts:'Semanas'}[tab];
  const m=cell('ROI',pct(s.roi))+cell('Aciertos',pct(s.hit))+cell('Apuestas',s.total)+cell('Ganadas',s.w)+cell('Perdidas',s.l)+cell('Pendientes',s.p);
  const list=recent().filter(b=>(filter==='all'||b.status===filter)&&(!sportF||b.sport===sportF));
  $('#view').innerHTML=(locked?'<p class="card loss">No se pudieron leer los datos. No se han sobrescrito.</p>':'')+(
  tab==='home'?`<section class="card hero"><small>Banca actual</small><div class="big">${money(bank())}</div><div class="${tone(s.n)}">${s.n<0?'▼':s.n>0?'▲':''} ${signed(s.n)} de balance neto</div><div><small class="${tone(wn())}">Esta semana ${signed(wn())}</small></div><small>Banca base ${money(baseNow())}. En juego ${money(sum(D.bets.filter(b=>b.status==='pending'),b=>b.stake))}</small>${D.initial||D.moves.length?'':'<p><button data-setup class="link">Configurar banca inicial</button></p>'}</section><div class="grid">${m}</div>${daysBackup()>=7&&D.bets.length?'<button class="card due" data-backup><span>Haz una copia de seguridad</span><span>›</span></button>':''}${due()?'<button class="card due" data-tab="cuts"><span>Toca hacer tu corte semanal</span><span>›</span></button>':''}<div class="row"><h2>Últimas apuestas</h2><button class="link" data-tab="bets">Ver todas</button></div>${D.bets.length?grouped(recent().slice(0,8),b=>b.sport,bySport):empty}`:
  tab==='bets'?`<div class="chips status" data-fs style="--n:5;--i:${FI.indexOf(lastF)};--c:${COLORS[lastF]}">${Object.entries({all:'Todas',pending:'Pendientes',won:'Ganadas',lost:'Perdidas',void:'Nulas'}).map(([f,x])=>`<button data-filter="${f}" class="${f===filter?'on':''}">${x}</button>`).join('')}</div>${sportF?`<button class="pill" data-sportclear>${ico(sportF,'mini')}<span>${esc(sportF)}</span><span aria-hidden="true">✕</span></button>`:''}${list.length?grouped(list,b=>b.date,byDay):empty}`:
  tab==='cuts'?weeks():`<section class="panel stat1"><div class="top1"><small>Ganancias y pérdidas netas</small><div class="big ${tone(s.n)}">${signed(s.n)}</div><small class="${tone(s.n)}">ROI ${pct(s.roi)}</small></div>${ring(s)}</section>${perf(b=>b.sport,'Por deporte',1)}${perf(b=>TYPES[b.type],'Por tipo de apuesta')}${perf(b=>b.book||'Sin casa','Por casa de apuestas')}`);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  $('#add').hidden=tab==='stats'||tab==='cuts';
  const fs=$('[data-fs]');if(fs&&lastF!==filter){fs.offsetWidth;fs.style.setProperty('--i',FI.indexOf(filter));fs.style.setProperty('--c',COLORS[filter])}lastF=filter;
hydratePhotos();MiBanca.afterRender.forEach(f=>f());
}
function ring(s){
  const seg=[[s.w,'var(--win)','Ganadas'],[s.l,'var(--loss)','Perdidas'],[s.v,'#8e8e93','Nulas'],[s.p,'#48484a','Pendientes']],C=263.9,T=s.total||1;let o=0;
  const arcs=seg.filter(x=>x[0]).map(([n,c])=>{const L=n/T*C,a=`<circle cx="50" cy="50" r="42" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${Math.max(L-2,.1)} ${C}" stroke-dashoffset="${-o}" transform="rotate(-90 50 50)"/>`;o+=L;return a}).join('');
  return`<div class="ringp"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--fill)" stroke-width="10"/>${arcs}</svg><div class="c"><b>${pct(s.hit)}</b><small>Aciertos</small></div></div><div class="lg"><div><span>Apuestas</span><b>${s.total}</b></div>${seg.map(([n,c,l])=>`<div><i style="background:${c}"></i><span>${l}</span><b>${n}</b></div>`).join('')}</div></div>`}
function perf(key,name,sp){
  const g={};D.bets.forEach(b=>(g[key(b)]??=[]).push(b));const e=Object.entries(g);
  return`<h2>${name}</h2>`+(e.length?`<section class="panel">${e.map(([k,a])=>{const x=stats(a);return`<div class="r2">${sp?ico(k,'mini'):''}<div class="info"><strong>${esc(k)}</strong><small>${x.total} apuestas · ${x.w}-${x.l} · ROI ${pct(x.roi)}</small></div><b class="${tone(x.n)}">${signed(x.n)}</b></div>`}).join('')}</section>`:'<p class="dim">Sin datos todavía.</p>')}

/* ---- Semanas (cortes) ---- */
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString(LOC,{day:'numeric',month:'short'}),cap=s=>s[0].toUpperCase()+s.slice(1);
function weeks(){
  const n=wn(),pend=D.bets.filter(b=>b.status==='pending').length,cs=[...cuts()].reverse(),Y={};
  cs.forEach(c=>{const y=c.date.slice(0,4),m=c.date.slice(0,7);((Y[y]??={})[m]??=[]).push(c)});
  const hero=`<section class="panel stat1"><div class="top1"><small>Esta semana</small><div class="big ${tone(n)}">${signed(n)}</div><small>${openB().length} apuestas cerradas</small><small>${pend} pendientes</small></div><div class="padl"><div class="line"><span>Banca actual</span><b>${money(bank())}</b></div><div class="line"><span>Banca base</span><b>${money(baseNow())}</b></div>${due()?`<div class="line"><span class="loss">Han pasado ${days()} días desde el último corte</span></div>`:''}<button class="primary wide" data-cut>Hacer corte semanal</button></div></section>`;
  const hist=Object.keys(Y).sort().reverse().map(y=>{const all=Object.values(Y[y]).flat();return`<div class="row"><h2>${y}</h2><div class="res"><small>Retirado</small><b>${money(sum(all,c=>c.amount))}</b></div></div>`+Object.keys(Y[y]).sort().reverse().map(m=>{const a=Y[y][m];return`<section class="panel"><div class="gh"><span>${cap(new Date(m+'-15T12:00:00').toLocaleDateString(LOC,{month:'long'}))}</span><b>${money(sum(a,c=>c.amount))}</b></div>${a.map(c=>`<div class="r2"><div class="info"><strong>${fmt(c.from||c.date)} – ${fmt(c.date)}</strong><small>${c.count} apuestas · ${signed(c.net)}</small></div><b class="${tone(c.amount)}">${money(c.amount)}</b></div>`).join('')}</section>`}).join('')}).join('');
  return hero+(cs.length?hist+'<button class="link" data-uncut>Deshacer último corte</button>':'<p class="card dim">Aún no hay cortes. Cuando saques tu ganancia semanal, aparecerán aquí.</p>')}
const paintCut=()=>{const f=$('#cut'),a=bank()-cents(f.base.value);$('#cutw').textContent=a<0?'Repones':'Retiras';$('#cuta').textContent=money(Math.abs(a))};
function openCut(){
  const p=D.bets.filter(b=>b.status==='pending').length;
  sheet('Corte semanal',`<form id="cut" class="group"><div class="line"><span>Banca actual</span><b>${money(bank())}</b></div><div class="line"><span>Ganancia de la semana</span><b class="${tone(wn())}">${signed(wn())}</b></div><label class="line"><span>Banca para la próxima semana</span><input name="base" inputmode="decimal" required value="${baseNow()/100}"></label><div class="line"><span id="cutw"></span><b id="cuta"></b></div><button class="line go">Hacer corte</button></form><p class="dim note">Misma banca que la semana pasada: déjala igual. Cámbiala para empezar con otra.</p>${p?'<p class="dim note">Tus apuestas pendientes seguirán en el próximo corte.</p>':''}`);paintCut()}
function saveCut(f){const nb=cents(f.base.value);if(!(int(nb)&&nb>=0))return MiBanca.alert('Escribe un importe válido.');
  const{amt,cut}=cutPlan(nb);
  if(commit(d=>{(d.cuts??=[]).push(cut);if(amt)d.moves.push({amount:-amt,date:cut.date,cut:cut.id})})){closeSheet();tab='cuts';render();toast('Corte hecho','Guardar copia',backup)}}
/* ---- Hojas ---- */
function sheet(name,html){
  const d=$('#sheet'),same=d.open&&d.dataset.n===name,y=same?d.scrollTop:0;
  if(!same){d.classList.remove('tinted','single');d.style.removeProperty('--ga')}
  d.dataset.n=name;
  d.innerHTML=`<div class="row top"><h2 tabindex="-1" autofocus>${name}</h2><button type="button" class="x" data-close aria-label="Cerrar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${html}`;
  if(!d.open)d.showModal();d.scrollTop=y;hydratePhotos()}
function detail(id,prev){
  const b=D.bets.find(x=>x.id===id),from=prev||b.status,sp=[...new Set(b.type==='parlay'?b.legs.map(l=>l.sport||b.sport):[b.sport])];
  const kv=([k,v,u])=>v?`<div class="line"><span>${k}</span><b${u?' class="u"':''}>${esc(v)}</b></div>`:'';
  sheet(esc(title(b)),`<div class="hd">${icons(b)}<div class="mid"><b>${american(odds(b))}</b><small>${money(b.stake)}</small></div><div class="e"><small>${b.status==='pending'?'Ganancia neta posible':'Resultado neto'}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></div>
  <div class="chips status" style="--i:${pos(from)};--c:${COLORS[from]}">${Object.entries(STATUS).map(([v,x])=>`<button data-status="${v}" data-bet="${id}" class="${v===b.status?'on':''}">${x}</button>`).join('')}</div>
  <div class="group"><p class="gt">Pago</p><div class="t4">${[['Cuota',american(odds(b))],['Apostado',money(b.stake)],['Pago total',money(payout(b))],['Ganancia neta',money(payout(b)-b.stake)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div></div>
  <div class="group"><p class="gt">Selecciones</p>${b.legs.map(l=>`<div class="line"><span>${ico(l.sport||b.sport,'mini')}<span class="u">${esc(sel(l))}</span>${l.event?`<br><small class="u">${esc(l.event)}</small>`:''}</span><b>${american(dec(l.odds))}</b></div>`).join('')}</div>
  <div class="group">${[['Tipo',TYPES[b.type]],['Deporte',b.sport],['Profit boost',b.boost?'+'+b.boost+'%':''],['Pago manual',b.pay?money(b.pay):''],['Casa',b.book,1],['Fecha',b.date],...(b.type==='prop'?[['Jugador',b.player,1],['Equipo',teamName(b.legs[0].team)],['Rival',teamName(b.legs[0].opp)],['Mercado',b.legs[0].market,1],['Línea',b.legs[0].line!==undefined?String(b.legs[0].line):'']]:[]),['Notas',b.notes,1]].map(kv).join('')}</div>
  ${b.type==='prop'&&typeof b.legs[0].line==='number'?`<form id="stat" class="group" data-bet="${id}"><label class="line"><span>Estadística final</span><input name="stat" inputmode="decimal" value="${typeof b.stat==='number'?b.stat:''}"></label><button class="line go">Guardar estadística</button></form>`:''}<div class="group"><button class="line go" data-repeat="${id}">Repetir apuesta</button><button class="line go" data-editbet="${id}">Editar</button><button class="line go loss" data-remove="${id}">Eliminar</button></div>`);
  const d=$('#sheet'),cs=sp.map(x=>(ICON[x]||ICON.Varios)[0]);d.classList.add('tinted');d.classList.toggle('single',sp.length===1);d.dataset.id=id;d.style.setProperty('--ga',cs[0]);d.style.setProperty('--gb',cs[1]||'#05070a');
  if(from!==b.status){const c=$('.status');c.offsetWidth;c.style.setProperty('--i',pos(b.status));c.style.setProperty('--c',COLORS[b.status])}
}
/* ---- Formulario de apuesta ---- */
const extra=f=>{const bo=Number((f.elements.boost?.value||'').replace(',','.'))||0,py=f.elements.pay?cents(f.elements.pay.value)||0:0;return{...(bo>0&&{boost:bo}),...(py>0&&{pay:py})}};
const field=(name,label,value='',extra='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
const options=(sel)=>[...new Set([...Object.keys(ICON),sel])].filter(Boolean).map(v=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(v)}</option>`).join('');
const leg=(l={},par)=>`<div class="leg ${par?'par':''}">${par?`<select class="full lsp" aria-label="Deporte">${options(l.sport)}</select><input class="full lp" placeholder="Jugador (player prop, opcional)" value="${esc(l.player||'')}"><input class="full ev" placeholder="Partido (opcional)" value="${esc(l.event||'')}">`:''}<input class="full pick" placeholder="Selección" aria-label="Selección" required value="${esc(l.pick||'')}"><button type="button" class="sg" aria-label="Cambiar signo de la cuota">${l.odds<0?'−':'+'}</button><input class="od" inputmode="numeric" pattern="[0-9]{3,6}" placeholder="Cuota, ej. 120" aria-label="Cuota americana" required value="${l.odds?Math.abs(l.odds):''}">${par?'<button type="button" data-del aria-label="Quitar selección">✕</button>':''}</div>`;
const rawLegs=()=>[...document.querySelectorAll('.leg')].map(r=>({event:r.querySelector('.ev')?.value.trim()||'',pick:r.querySelector('.pick').value.trim(),odds:(r.querySelector('.sg').textContent==='+'?1:-1)*Number(r.querySelector('.od').value),...(r.querySelector('.lp')?.value.trim()&&{player:r.querySelector('.lp').value.trim()}),...(r.querySelector('.lsp')&&{sport:r.querySelector('.lsp').value})}));
const readLegs=()=>{const a=rawLegs(),f=document.querySelector('#bet');if(f&&f.type.value==='prop'&&a[0]&&f.market)Object.assign(a[0],propMeta());return a};
function adapt(legs=readLegs()){
  const f=$('#bet'),t=f.type.value,par=t==='parlay';
  if(!par)legs=legs.slice(0,1);while(legs.length<(par?2:1))legs.push({sport:f.sport.value});
  $('#legs').innerHTML=legs.map(l=>leg(l,par)).join('');
  $('#more').hidden=!par;$('#sp').hidden=par;$('#one').hidden=par;$('#who').hidden=t!=='prop';$('#prop').hidden=t!=='prop';{const pk=$('.leg .pick');if(pk){pk.hidden=t==='prop';pk.required=t!=='prop'}}if(t==='prop'&&!f.market.options.length)fillProp(propSeed);f.event.required=!par;f.player.required=t==='prop';t==='prop'?propUi():calc();
}
function calc(){const f=$('#bet'),legs=readLegs(),stake=cents(f.stake.value),ok=stake>0&&legs.every(l=>Math.abs(l.odds)>=100);
  $('#calc').innerHTML=`<span class="lb">Ganancia estimada</span><div class="val ${ok?'win':'zero'}">${ok?money(payout({legs,stake,...extra(f)})-stake):'—'}</div>`}
const seg=(name,items,cur,cls='')=>`<div class="seg ${cls}">${items.map(([v,n])=>`<label><input type="radio" name="${name}" value="${esc(v)}" ${v===cur?'checked':''}><span>${n}</span></label>`).join('')}</div>`;
function paintStatus(){const g=$('.seg.stat'),r=[...g.querySelectorAll('input')],i=r.findIndex(x=>x.checked);g.style.setProperty('--i',i);g.style.setProperty('--c',COLORS[r[i].value])}
function warnParlay(e){if(e.currentTarget.type.value==='parlay'&&e.target.closest('.leg')){e.preventDefault();if(!warnParlay.on){warnParlay.on=true;setTimeout(()=>warnParlay.on=false);MiBanca.alert('Completa la selección y la cuota de cada selección del parlay.')}}}
function form(b,asNew){
  const e=b||{type:'single',sport:'Fútbol',date:today(),legs:[{}],status:'pending'},edit=b&&!asNew;propSeed=e;const L=e.legs?.[0]||{};
  let book=e.book||'';if(!b){try{book=localStorage.getItem('miBancaBook')??recent()[0]?.book??''}catch(x){}}
  const sports=[...new Set([...Object.keys(ICON),e.sport])].filter(Boolean);
  sheet(edit?'Editar apuesta':'Nueva apuesta',`<form id="bet" data-edit="${edit?b.id:''}">${seg('type',Object.entries(TYPES),e.type)}
  <div id="sp"><p class="lbl">Deporte</p><select name="sport" hidden>${options(e.sport)}</select><div class="sports">${sports.map(s=>`<button type="button" class="sp${s===e.sport?' on':''}" data-sp="${esc(s)}">${ico(s)}<span>${esc(s)}</span></button>`).join('')}</div></div>
  <div id="one">${field('event','Evento o partido',e.event)}</div><div id="who">${field('player','Jugador',e.player,'list="plist" autocomplete="off"')}<datalist id="plist"></datalist></div>
  <div id="prop"><div class="pair"><label>Equipo del jugador<select name="pteam"></select></label><label>Equipo rival<select name="opp"></select></label></div>
  <div class="pair"><label>Mercado<select name="market"></select></label><label id="lineBox">Línea<input name="line" inputmode="decimal" placeholder="27.5" value="${L.line??''}"></label></div>
  <input name="mcustom" placeholder="Nombre del mercado" hidden><div id="sideBox">${seg('side',[['Over','Over'],['Under','Under']],L.side||'Over')}</div></div><label>Selecciones y cuota</label><div id="legs"></div><button type="button" id="more" class="wide">+ Añadir selección</button>
  <div class="pair">${field('stake','Importe apostado',e.stake?e.stake/100:'','inputmode="decimal" required')}<div id="calc"></div></div>
  <div class="pair"><label>Profit boost (%)<input name="boost" inputmode="decimal" placeholder="0" value="${e.boost||''}"></label><label>Pago real (opcional)<input name="pay" inputmode="decimal" placeholder="Total que paga" value="${e.pay?e.pay/100:''}"></label></div>
  <p class="lbl">Resultado</p>${seg('status',Object.entries(STATUS),e.status,'eq stat')}
  <p class="lbl">Casa de apuestas (opcional)</p>${seg('book',[...new Set(['','HardRockbet','Casino',book])].map(x=>[x,esc(x)||'Ninguna']),book)}
  ${field('notes','Notas (opcional)',e.notes)}${field('date','Fecha',e.date,'type="date" required')}<p></p><div class="savebar"><button class="primary wide">Guardar apuesta</button></div></form>`);
  $('#bet').addEventListener('invalid',warnParlay,true);
  adapt(e.legs.map(l=>({sport:e.sport,...l})));paintStatus();
}
function saveBet(f,v){const type=v('type'),old=D.bets.find(b=>b.id===f.dataset.edit);
    const b={id:old?old.id:newId('b'),created:old?old.created:Date.now(),type,sport:v('sport'),event:type==='parlay'?'':v('event'),player:type==='prop'?v('player'):'',book:v('book'),date:v('date'),status:v('status'),stake:cents(v('stake')),legs:readLegs()};
    if(type==='prop'&&!b.legs[0].pick)return MiBanca.alert('Elige el mercado y escribe la línea.');
  const m0=b.legs[0].market,cm=type==='prop'&&$('#bet').market.value==='__c'&&m0&&!(D.catalog?.markets||[]).some(m=>m.name===m0&&m.sport===b.sport)&&!marketsOf(b.sport).some(m=>m.name===m0)?{name:m0,sport:b.sport}:null;
  if(f.elements.notes?.value.trim())b.notes=f.elements.notes.value.trim();
  const bo=Number((f.elements.boost?.value||'').trim().replace(',','.')),py=f.elements.pay?cents(f.elements.pay.value):0;
    if((f.elements.boost?.value||'').trim()&&!(bo>0&&bo<=1000))return MiBanca.alert('Revisa el profit boost (0 a 1000 %).');
    if(!Number.isFinite(py)||py<0||(py>0&&py<=b.stake))return MiBanca.alert('El pago real debe incluir tu apuesta: tiene que ser mayor que el importe.');
    if(bo>0)b.boost=bo;if(py>0)b.pay=py;
    if(type==='parlay'){if(b.legs.length<2)return MiBanca.alert('Un parlay necesita al menos 2 selecciones.');if(b.legs.some(l=>!l.pick||!(Math.abs(l.odds)>=100)))return MiBanca.alert('Completa la selección y la cuota de cada selección del parlay.')}
    if(type==='parlay'){const u=[...new Set(b.legs.map(l=>l.sport))];b.sport=u.length>1?'Varios':u[0]}
    if(!valid({...blank(),bets:[b]})||b.legs.some(l=>!l.pick))return MiBanca.alert('Revisa selección, cuota (100 o más) e importe.');
    if(commit(x=>{const i=x.bets.findIndex(y=>y.id===b.id);i<0?x.bets.push(b):x.bets[i]=b;if(cm){const c=x.catalog??={players:[]};(c.markets??=[]).push(cm)}})){try{localStorage.setItem('miBancaBook',b.book)}catch(x){}$('#sheet').close()}}
/* ---- Jugadores, equipos y Player Props ---- */
let propSeed=null,pendingPhoto=null;
const teamName=id=>teamById(id)?.name||'';
const sportColor=s=>(ICON[s]||ICON.Varios)[0];
const avatar=(name,pid,sport)=>`<i class="av" ${pid?`data-ph="${esc(pid)}"`:''} style="--c:${sportColor(sport)}">${esc(initials(name||'?'))}</i>`;
const badge=(t,sport)=>`<i class="tb" style="--c:${sportColor(sport)}">${esc(t.abbr)}</i>`;
function propIcons(b){const L=b.legs[0]||{},t=teamById(L.team);return`<span class="icons" role="img" aria-label="${esc(b.player)}">${avatar(b.player,L.playerId,b.sport)}${t?badge(t,b.sport):''}</span>`}
async function hydratePhotos(){for(const el of document.querySelectorAll('[data-ph]:not([data-done])')){el.dataset.done=1;const u=await Media.url(el.dataset.ph);if(u){el.style.backgroundImage=`url(${u})`;el.textContent=''}}}
function fillProp(e={}){
  const f=$('#bet'),s=f.sport.value,L=e.legs?.[0]||{},cm=(D.catalog?.markets||[]).filter(m=>m.sport===s).map(m=>m.name),ms=marketsOf(s,cm);
  const opts=sel=>'<option value="">Sin equipo</option>'+teamsOf(s).map(t=>`<option value="${t.id}" ${t.id===sel?'selected':''}>${esc(t.short)}</option>`).join('');
  f.pteam.innerHTML=opts(L.team);f.opp.innerHTML=opts(L.opp);
  f.market.innerHTML=ms.map(m=>`<option value="${esc(m.name)}" data-special="${m.special?1:''}" ${m.name===L.market?'selected':''}>${esc(m.name)}</option>`).join('')+'<option value="__c">Personalizado…</option>';
  if(L.market&&!ms.some(m=>m.name===L.market)){f.market.value='__c';f.mcustom.value=L.market}
  $('#plist').innerHTML=players().filter(p=>p.sport===s).map(p=>`<option value="${esc(p.name)}">`).join('');
  propUi()}
function propUi(){const f=$('#bet');if(!f||f.type.value!=='prop'||!f.market)return;
  const sp=!!f.market.selectedOptions[0]?.dataset.special,cu=f.market.value==='__c',name=cu?f.mcustom.value.trim():f.market.value,line=f.line.value.trim().replace(',','.');
  f.mcustom.hidden=!cu;$('#lineBox').hidden=sp;$('#sideBox').hidden=sp;
  const pk=$('.leg .pick');if(pk)pk.value=name?(sp?name:(line?`${f.side.value} ${line} ${name}`:'')):'';
  calc()}
function propMeta(){const f=$('#bet'),sp=!!f.market.selectedOptions[0]?.dataset.special,cu=f.market.value==='__c',line=Number(f.line.value.replace(',','.')),name=cu?f.mcustom.value.trim():f.market.value,pl=players().find(p=>norm(p.name)===norm(f.player.value)&&p.sport===f.sport.value);
  return{market:name,...(!sp&&f.line.value.trim()&&Number.isFinite(line)&&{line,side:f.side.value}),...(pl&&{playerId:pl.id}),...(f.pteam.value&&{team:f.pteam.value}),...(f.opp.value&&{opp:f.opp.value})}}
function autoPlayer(){const f=$('#bet'),p=players().find(x=>norm(x.name)===norm(f.player.value)&&x.sport===f.sport.value);if(p&&p.teamId&&teamById(p.teamId))f.pteam.value=p.teamId;
  autoEvent()}
function autoEvent(){const f=$('#bet'),a=teamById(f.pteam.value),o=teamById(f.opp.value);if(!f.event.value.trim()&&a&&o)f.event.value=`${a.short} vs ${o.short}`;propUi()}
function playersSheet(){const ps=[...players()].sort((a,b)=>a.name.localeCompare(b.name));
  sheet('Jugadores',`${ps.length?`<div class="group">${ps.map(p=>`<button class="line" data-pedit="${p.id}"><span class="pl">${avatar(p.name,p.photo?p.id:'',p.sport)}<span><b>${esc(p.name)}</b><small>${esc(teamName(p.teamId)||p.sport)}</small></span></span><span class="dim">›</span></button>`).join('')}</div>`:'<p class="card dim">Aún no tienes jugadores. Añade el primero.</p>'}<button class="primary wide" data-padd>Añadir jugador</button>`);hydratePhotos()}
function playerForm(p){pendingPhoto=null;const e=p||{sport:'Baloncesto'};
  sheet(p?'Editar jugador':'Añadir jugador',`<form id="player" data-pid="${p?p.id:''}"><div class="pl" id="pprev">${avatar(e.name||'?',p?.photo?p.id:'',e.sport)}</div>
  <div class="group"><label class="line"><span>Foto</span><input type="file" name="photo" accept="image/*"></label></div>
  <div class="group"><label class="line"><span>Nombre</span><input name="pname" required value="${esc(e.name||'')}"></label><label class="line"><span>Nombre corto</span><input name="pshort" value="${esc(e.short||'')}"></label><label class="line"><span>Deporte</span><select name="psport">${Object.keys(MARKETS).map(s=>`<option ${s===e.sport?'selected':''}>${s}</option>`).join('')}</select></label><label class="line"><span>Equipo</span><select name="pteam"></select></label><label class="line"><span>Posición</span><input name="ppos" value="${esc(e.pos||'')}"></label></div>
  <div class="group"><button class="line go">Guardar jugador</button>${p?`<button type="button" class="line go loss" data-pdel="${p.id}">Eliminar jugador</button>`:''}</div></form>`);
  fillPlayerTeams(e.teamId);hydratePhotos()}
function fillPlayerTeams(sel){const f=$('#player');f.pteam.innerHTML='<option value="">Sin equipo</option>'+teamsOf(f.psport.value).map(t=>`<option value="${t.id}" ${t.id===sel?'selected':''}>${esc(t.name)}</option>`).join('')}
async function pickPhoto(i){const file=i.files[0];if(!file)return;try{pendingPhoto=await Media.shrink(file);const el=$('#pprev .av');el.style.backgroundImage=`url(${URL.createObjectURL(pendingPhoto)})`;el.textContent=''}catch(e){MiBanca.alert('No se pudo leer la imagen.')}}
async function savePlayer(f){const name=f.pname.value.trim();if(!name)return MiBanca.alert('Escribe el nombre del jugador.');
  const id=f.dataset.pid||newId('p'),old=players().find(x=>x.id===id);
  if(players().some(x=>x.id!==id&&norm(x.name)===norm(name)&&x.sport===f.psport.value))return MiBanca.alert('Ya existe un jugador con ese nombre y deporte.');
  const p={id,name,short:f.pshort.value.trim()||name.split(' ').pop(),sport:f.psport.value,teamId:f.pteam.value||null,pos:f.ppos.value.trim(),photo:!!(pendingPhoto||old?.photo)};
  try{if(pendingPhoto)await Media.put(id,pendingPhoto)}catch(e){p.photo=!!old?.photo;MiBanca.alert('No se pudo guardar la foto en este dispositivo.')}
  if(commit(x=>{const c=x.catalog??={players:[]},a=c.players??=[],i=a.findIndex(q=>q.id===id);i<0?a.push(p):a[i]=p})){pendingPhoto=null;playersSheet()}}
function saveStat(f){const raw=f.stat.value.trim().replace(',','.'),n=Number(raw),id=f.dataset.bet;if(raw===''||!Number.isFinite(n))return MiBanca.alert('Escribe una cifra válida.');
  if(commit(x=>{x.bets.find(b=>b.id===id).stat=n})){const b=D.bets.find(x=>x.id===id),s=suggestStatus(b),was=b.status;detail(id);
    if(s&&s!==was)toast('Estadística guardada','Marcar '+STATUS[s],()=>{if(commit(x=>x.bets.find(q=>q.id===id).status=s))detail(id,was)})}}
/* ---- Ajustes, copias y avisos ---- */
function settings(){
  const row=(act,label,cls='')=>`<button class="line ${cls}" data-act="${act}"><span>${label}</span><span class="dim">›</span></button>`;
  let en=false;try{en=localStorage.getItem('miBancaLang')==='en'}catch(e){}
  sheet('Ajustes',`<form id="initial" class="group"><label class="line"><span>Banca inicial</span><input name="v" inputmode="decimal" required value="${D.initial/100}"></label><button class="line go">Guardar banca inicial</button></form><p class="dim note">Es el punto de partida de toda tu historia. Para cambiar la banca de la semana, usa Semanas › Hacer corte.</p>
  <form id="move" class="group"><label class="line"><span>Movimiento</span><select name="k"><option value="1">Depósito</option><option value="-1">Retiro</option></select></label><label class="line"><span>Importe</span><input name="v" inputmode="decimal" placeholder="0.00" required></label><button class="line go">Registrar movimiento</button></form>
  ${D.moves.length?`<div class="group">${D.moves.map((m,i)=>`<div class="line"><span>${m.amount>0?'Depósito':'Retiro'} ${signed(m.amount)}<br><small>${m.date}</small></span><button class="link loss" data-move="${i}">Eliminar</button></div>`).reverse().join('')}</div>`:''}
  <div class="group"><label class="line"><span>Idioma</span><select data-lang><option value="es">Español</option><option value="en" ${en?'selected':''}>English</option></select></label><label class="line"><span>Apariencia</span><select data-appearance>${[['auto','Automático'],['light','Claro'],['dark','Oscuro']].map(([v,n])=>`<option value="${v}" ${themeMode()===v?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <div class="group">${row('players','Jugadores')}</div><h2>Datos</h2><div class="group">${row('json','Exportar copia (JSON)')}${row('csv','Exportar historial (CSV)')}${row('import','Importar copia')}${row('reset','Restablecer datos','loss')}</div><p class="dim note">Última copia: ${lastBackup()||'Nunca'}</p>${(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'':'<p class="dim note">Estás usando Safari: los datos de aquí son distintos a los de la app instalada en tu pantalla de inicio.</p>'}<p class="dim note">Tus datos viven solo en este dispositivo y navegador. Exporta copias con frecuencia.</p>`)}
async function download(name,text,type){const f=new File([text],name,{type});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});if(name.endsWith('.json'))markBackup()}catch(e){if(e.name!=='AbortError')MiBanca.alert('No se pudo compartir el archivo.')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();if(name.endsWith('.json'))markBackup();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
const backup=()=>download('mi-banca-'+today()+'.json',locked?localStorage.getItem(KEY):JSON.stringify(D,null,2),'application/json');
let tt;const toast=(msg,label,fn)=>{const host=$('#sheet').open?$('#sheet'):document.body;let t=$('#toast');if(t&&t.parentNode!==host){t.remove();t=null}if(!t){t=document.createElement('div');t.id='toast';host.append(t)}t.innerHTML=`<span>${msg}</span><button>${label}</button>`;t.querySelector('button').onclick=()=>{t.classList.remove('on');fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),7000)};
/* ---- Gestos ---- */
const dlg=$('#sheet');let st=null;
/* ================= Eventos ================= */
const closeSheet=()=>$('#sheet').close();
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.tab){tab=d.tab;render();$('#view').scrollTop=0}
  else if(d.filter){filter=d.filter;render()}
  else if('sport'in d||'sportclear'in d){sportF=d.sport||'';tab='bets';render()}
  else if(t.id==='add')form();
  else if(t.id==='gear'||'setup'in d)settings();
  else if('close'in d)closeSheet();
  else if(t.id==='more')adapt([...readLegs(),{sport:$('#bet').sport.value}]);
  else if(t.classList.contains('sg')){t.textContent=t.textContent==='+'?'−':'+';calc()}
  else if('del'in d){if(document.querySelectorAll('.leg').length<=2)return MiBanca.alert('Un parlay necesita al menos 2 selecciones.');t.closest('.leg').remove();calc()}
  else if(d.sp!==undefined){$('#bet').sport.value=d.sp;if($('#bet').type.value==='prop')fillProp();t.parentNode.querySelectorAll('.sp').forEach(x=>x.classList.toggle('on',x===t))}
  else if(d.id)detail(d.id);
  else if(d.status){const prev=D.bets.find(b=>b.id===d.bet).status;if(commit(x=>x.bets.find(b=>b.id===d.bet).status=d.status))detail(d.bet,prev)}
  else if(d.editbet)form(D.bets.find(b=>b.id===d.editbet));
  else if(d.repeat){const b=D.bets.find(x=>x.id===d.repeat),c={...b,status:'pending',date:today(),legs:b.legs.map(l=>({...l}))};delete c.pay;form(c,true)}
  else if(d.remove){const snap=D.bets.find(b=>b.id===d.remove);if(MiBanca.confirm('¿Eliminar esta apuesta?')&&commit(x=>x.bets=x.bets.filter(b=>b.id!==d.remove))){closeSheet();toast('Apuesta eliminada','Deshacer',()=>commit(x=>{x.bets.push(snap)}))}}
  else if(d.move){if(MiBanca.confirm('¿Eliminar este movimiento?')&&commit(x=>x.moves.splice(+d.move,1)))settings()}
  else if(d.act==='players')playersSheet();
  else if('padd'in d)playerForm();
  else if(d.pedit)playerForm(players().find(p=>p.id===d.pedit));
  else if(d.pdel){if(MiBanca.confirm('¿Eliminar este jugador? Tus apuestas anteriores conservan su nombre.')){const id=d.pdel;commit(x=>x.catalog.players=x.catalog.players.filter(p=>p.id!==id));Media.del(id).catch(()=>{});playersSheet()}}
  else if(d.act==='json'||'backup'in d)backup();
  else if(d.act==='csv')download(`mi-banca-${today()}.csv`,csv(),'text/csv');
  else if(d.act==='import')$('#file').click();
  else if(d.act==='reset'){if(MiBanca.confirm('¿Borrar TODOS los datos? No se puede deshacer.')){replace(blank());closeSheet()}}
  else if('cut'in d)openCut();
  else if('uncut'in d){if(MiBanca.confirm('¿Deshacer el último corte?'))commit(x=>{const c=x.cuts.pop();x.moves=x.moves.filter(m=>m.cut!==c.id)})}
});
document.addEventListener('input',e=>{const t=e.target;if(t.closest('#bet')){if(t.name==='type')adapt();else if(t.closest('#prop')||t.name==='player')propUi();else calc()}else if(t.name==='psport')fillPlayerTeams();else if(t.name==='base'&&t.closest('#cut'))paintCut()});
document.addEventListener('change',e=>{const t=e.target;
  if(t.matches('[data-appearance]')){try{localStorage.setItem('miBancaTheme',t.value)}catch(x){}applyTheme()}
  else if(t.matches('.seg.stat input'))paintStatus();
  else if(t.name==='player'&&t.closest('#bet'))autoPlayer();
  else if((t.name==='pteam'||t.name==='opp')&&t.closest('#bet'))autoEvent();
  else if(t.name==='photo')pickPhoto(t)});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,v=n=>f.elements[n].value.trim();
  if(f.id==='initial'){const c=cents(v('v'));if(!(int(c)&&c>=0))return MiBanca.alert('Escribe un importe válido.');if(commit(x=>x.initial=c))settings()}
  else if(f.id==='move'){const c=cents(v('v'));if(!(int(c)&&c>0))return MiBanca.alert('Escribe un importe mayor que cero.');if(commit(x=>x.moves.push({amount:c*v('k'),date:today()})))settings()}
  else if(f.id==='cut')saveCut(f);
  else if(f.id==='player')savePlayer(f);
  else if(f.id==='stat')saveStat(f);
  else saveBet(f,v);
});
$('#file').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const data=JSON.parse(await f.text());if(!valid(data))throw 0;
    if(MiBanca.confirm(`La copia tiene ${data.bets.length} apuestas. ¿Reemplazar los datos actuales?`)){replace(data);closeSheet()}}
  catch(err){MiBanca.alert('Ese archivo no es una copia válida de Mi Banca. No se cambió nada.')}
});
addEventListener('storage',e=>{if(e.key===KEY)location.reload()});

/* ================= Arranque ================= */
loadData();MiBanca.onChange=render;applyTheme();render();
try{navigator.storage?.persist?.()}catch(e){}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(console.warn);


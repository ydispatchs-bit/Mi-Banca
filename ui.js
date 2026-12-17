'use strict';
/* Interfaz 3.0 (fase 1): Inicio, Apuestas y detalle. No toca cálculos ni datos. */
(()=>{
let sportF='';
const extra=f=>{const bo=Number((f.elements.boost?.value||'').replace(',','.'))||0,py=f.elements.pay?cents(f.elements.pay.value)||0:0;return{...(bo>0&&{boost:bo}),...(py>0&&{pay:py})}};
const FI=['all','pending','won','lost','void'];let lastF=filter;COLORS.all='#5a5a60';
const applyTheme=()=>{const t=appTheme();document.documentElement.dataset.theme=t;$('meta[name=theme-color]').content=t==='dark'?'#000000':'#f2f2f7'};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
document.addEventListener('change',e=>{if(!e.target.matches('[data-appearance]'))return;try{localStorage.setItem('miBancaTheme',e.target.value)}catch(x){}applyTheme()});
const LOC=(()=>{try{return localStorage.getItem('miBancaLang')==='en'?'en-US':'es-US'}catch(e){return'es-US'}})();
const ago=n=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4-n*864e5).toISOString().slice(0,10);
const dayName=s=>s===today()?'Hoy':s===ago(1)?'Ayer':new Date(s+'T12:00:00').toLocaleDateString(LOC,{weekday:'short',month:'short',day:'numeric'});
const row=b=>`<button class="r3" data-id="${b.id}">${icons(b)}<div class="l"><strong>${esc(title(b))}</strong><small>${esc(b.legs.map(sel).join(' · '))}</small></div><div class="m"><b>${american(odds(b))}</b><small>${money(b.stake)}</small></div><div class="e"><small>${STATUS[b.status]}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></button>`;
const grouped=(list,key,head)=>{const g=new Map();list.forEach(b=>{const k=key(b);g.has(k)||g.set(k,[]);g.get(k).push(b)});return[...g].map(([k,a])=>`<section class="panel">${head(k)}${a.map(row).join('')}</section>`).join('')};
const bySport=k=>`<button class="gh" data-sport="${esc(k)}">${ico(k,'mini')}<span>${esc(k)}</span><i class="chev">›</i></button>`;
const byDay=k=>`<div class="gh"><span>${dayName(k)}</span></div>`;
const empty='<p class="card dim">No hay apuestas aquí. Toca «Nueva apuesta» para registrar una.</p>';
document.addEventListener('click',e=>{const t=e.target.closest('[data-sport],[data-sportclear]');if(!t)return;sportF=t.dataset.sport||'';tab='bets';MiBanca.ui.render()});

MiBanca.ui.render=function(){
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
};

const _sheet=MiBanca.ui.sheet;
MiBanca.ui.sheet=function(name,html){
  const d=$('#sheet');if(!d.open||d.dataset.n!==name){d.classList.remove('tinted','single');d.style.removeProperty('--ga')}
  _sheet(name,html);const x=d.querySelector('[data-close]');
  x.className='x';x.setAttribute('aria-label','Cerrar');x.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
};

MiBanca.ui.detail=function(id,prev){
  const b=D.bets.find(x=>x.id===id),from=prev||b.status,sp=[...new Set(b.type==='parlay'?b.legs.map(l=>l.sport||b.sport):[b.sport])];
  const kv=([k,v,u])=>v?`<div class="line"><span>${k}</span><b${u?' class="u"':''}>${esc(v)}</b></div>`:'';
  MiBanca.ui.sheet(esc(title(b)),`<div class="hd">${icons(b)}<div class="mid"><b>${american(odds(b))}</b><small>${money(b.stake)}</small></div><div class="e"><small>${b.status==='pending'?'Ganancia neta posible':'Resultado neto'}</small><b class="${tone(net(b))}">${b.status==='pending'?money(payout(b)-b.stake):signed(net(b))}</b></div></div>
  <div class="chips status" style="--i:${pos(from)};--c:${COLORS[from]}">${Object.entries(STATUS).map(([v,x])=>`<button data-status="${v}" data-bet="${id}" class="${v===b.status?'on':''}">${x}</button>`).join('')}</div>
  <div class="group"><p class="gt">Pago</p><div class="t4">${[['Cuota',american(odds(b))],['Apostado',money(b.stake)],['Pago total',money(payout(b))],['Ganancia neta',money(payout(b)-b.stake)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div></div>
  <div class="group"><p class="gt">Selecciones</p>${b.legs.map(l=>`<div class="line"><span>${ico(l.sport||b.sport,'mini')}<span class="u">${esc(sel(l))}</span>${l.event?`<br><small class="u">${esc(l.event)}</small>`:''}</span><b>${american(dec(l.odds))}</b></div>`).join('')}</div>
  <div class="group">${[['Tipo',TYPES[b.type]],['Deporte',b.sport],['Profit boost',b.boost?'+'+b.boost+'%':''],['Pago manual',b.pay?money(b.pay):''],['Casa',b.book,1],['Fecha',b.date]].map(kv).join('')}</div>
  <div class="group"><button class="line go" data-repeat="${id}">Repetir apuesta</button><button class="line go" data-editbet="${id}">Editar</button><button class="line go loss" data-remove="${id}">Eliminar</button></div>`);
  const d=$('#sheet'),cs=sp.map(x=>(ICON[x]||ICON.Varios)[0]);d.classList.add('tinted');d.classList.toggle('single',sp.length===1);d.dataset.id=id;d.style.setProperty('--ga',cs[0]);d.style.setProperty('--gb',cs[1]||'#05070a');
  if(from!==b.status){const c=$('.status');c.offsetWidth;c.style.setProperty('--i',pos(b.status));c.style.setProperty('--c',COLORS[b.status])}
};

/* Fase 2: estadísticas */
function ring(s){
  const seg=[[s.w,'var(--win)','Ganadas'],[s.l,'var(--loss)','Perdidas'],[s.v,'#8e8e93','Nulas'],[s.p,'#48484a','Pendientes']],C=263.9,T=s.total||1;let o=0;
  const arcs=seg.filter(x=>x[0]).map(([n,c])=>{const L=n/T*C,a=`<circle cx="50" cy="50" r="42" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${Math.max(L-2,.1)} ${C}" stroke-dashoffset="${-o}" transform="rotate(-90 50 50)"/>`;o+=L;return a}).join('');
  return`<div class="ringp"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--fill)" stroke-width="10"/>${arcs}</svg><div class="c"><b>${pct(s.hit)}</b><small>Aciertos</small></div></div><div class="lg"><div><span>Apuestas</span><b>${s.total}</b></div>${seg.map(([n,c,l])=>`<div><i style="background:${c}"></i><span>${l}</span><b>${n}</b></div>`).join('')}</div></div>`}
function perf(key,name,sp){
  const g={};D.bets.forEach(b=>(g[key(b)]??=[]).push(b));const e=Object.entries(g);
  return`<h2>${name}</h2>`+(e.length?`<section class="panel">${e.map(([k,a])=>{const x=stats(a);return`<div class="r2">${sp?ico(k,'mini'):''}<div class="info"><strong>${esc(k)}</strong><small>${x.total} apuestas · ${x.w}-${x.l} · ROI ${pct(x.roi)}</small></div><b class="${tone(x.n)}">${signed(x.n)}</b></div>`}).join('')}</section>`:'<p class="dim">Sin datos todavía.</p>')}

/* Fase 2: nueva apuesta con cuadrícula de deportes */
const _form=MiBanca.ui.form;
MiBanca.ui.form=function(b){
  _form(b);const f=$('#bet'),old=$('#sp'),sl=f.sport,box=document.createElement('div');box.id='sp';sl.hidden=true;
  const g=document.createElement('div');g.className='sports';
  g.innerHTML=[...sl.options].map(o=>`<button type="button" class="sp${o.value===sl.value?' on':''}" data-sp="${esc(o.value)}">${ico(o.value)}<span>${esc(o.value)}</span></button>`).join('');
  const l=document.createElement('p');l.className='lbl';l.textContent='Deporte';box.append(l,sl,g);old.replaceWith(box);let warned=false;f.addEventListener('invalid',e=>{if(f.type.value==='parlay'&&e.target.closest('.leg')){e.preventDefault();if(!warned){warned=true;setTimeout(()=>warned=false);MiBanca.alert('Completa la selección y la cuota de cada selección del parlay.')}}},true);
  const pair=document.createElement('div');pair.className='pair';const sk=f.stake.closest('label');sk.before(pair);pair.append(sk,$('#calc'));
  const p2=document.createElement('div');p2.className='pair';p2.innerHTML=`<label>Profit boost (%)<input name="boost" inputmode="decimal" placeholder="0" value="${b&&b.boost?b.boost:''}"></label><label>Pago real (opcional)<input name="pay" inputmode="decimal" placeholder="Total que paga" value="${b&&b.pay?b.pay/100:''}"></label>`;pair.after(p2);
  const st=f.status,so=[...st.options],rs=document.createElement('div');rs.innerHTML='<p class="lbl">Resultado</p><div class="seg eq">'+so.map(o=>`<label><input type="radio" name="status" value="${o.value}" ${o.selected?'checked':''}><span>${o.textContent}</span></label>`).join('')+'</div>';st.closest('label').replaceWith(rs);const sg=rs.querySelector('.seg');sg.classList.add('stat');const paint=()=>{const r=[...sg.querySelectorAll('input')],i=r.findIndex(x=>x.checked);sg.style.setProperty('--i',i);sg.style.setProperty('--c',COLORS[r[i].value])};paint();sg.addEventListener('change',paint);const sv=f.querySelector('.primary'),bar=document.createElement('div');bar.className='savebar';sv.replaceWith(bar);bar.append(sv);
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-sp]');if(!t)return;$('#bet').sport.value=t.dataset.sp;t.parentNode.querySelectorAll('.sp').forEach(x=>x.classList.toggle('on',x===t))});

/* Ganancia estimada junto al importe */
const _calc=MiBanca.ui.calc;
MiBanca.ui.calc=function(){_calc();const c=$('#calc'),f=$('#bet'),legs=readLegs(),stake=cents(f.stake.value),ok=stake>0&&legs.every(l=>Math.abs(l.odds)>=100);
  c.innerHTML=`<span class="lb">Ganancia estimada</span><div class="val ${ok?'win':'zero'}">${ok?money(payout({legs,stake,...extra(f)})-stake):'—'}</div>`};

/* Fase 3: deslizar entre apuestas */
const dlg=$('#sheet');let st=null;
dlg.addEventListener('touchstart',e=>{const t=e.touches[0];st=dlg.classList.contains('tinted')&&!e.target.closest('.status,.top')?[t.clientX,t.clientY]:null},{passive:true});
dlg.addEventListener('touchend',e=>{
  if(!st)return;const t=e.changedTouches[0],dx=t.clientX-st[0],dy=t.clientY-st[1];st=null;
  if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;
  const ids=[...document.querySelectorAll('#view .r3')].map(x=>x.dataset.id),nx=ids[ids.indexOf(dlg.dataset.id)+(dx<0?1:-1)];if(!nx)return;
  const o=dx<0?-1:1,a=dlg.animate([{transform:'none'},{transform:`translateX(${o*100}%)`,opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
  a.onfinish=()=>{MiBanca.ui.detail(nx);a.cancel();dlg.animate([{transform:`translateX(${-o*60}%)`,opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.32,.72,0,1)'})}});

/* Semanas: cortes semanales */
const cuts=()=>D.cuts||[],used=()=>new Set(cuts().flatMap(c=>c.ids)),openB=()=>D.bets.filter(b=>b.status!=='pending'&&!used().has(b.id)),wn=()=>sum(openB(),net),baseNow=()=>cuts().length?cuts().at(-1).base:D.initial;
const since=()=>cuts().length?cuts().at(-1).date:D.bets.map(b=>b.date).sort()[0],days=()=>{const s=since();return s?Math.floor((Date.parse(today())-Date.parse(s))/864e5):0},due=()=>D.bets.length>0&&days()>=7;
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
  MiBanca.ui.sheet('Corte semanal',`<form id="cut" class="group"><div class="line"><span>Banca actual</span><b>${money(bank())}</b></div><div class="line"><span>Ganancia de la semana</span><b class="${tone(wn())}">${signed(wn())}</b></div><label class="line"><span>Banca para la próxima semana</span><input name="base" inputmode="decimal" required value="${baseNow()/100}"></label><div class="line"><span id="cutw"></span><b id="cuta"></b></div><button class="line go">Hacer corte</button></form><p class="dim note">Misma banca que la semana pasada: déjala igual. Cámbiala para empezar con otra.</p>${p?'<p class="dim note">Tus apuestas pendientes seguirán en el próximo corte.</p>':''}`);paintCut()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-cut],[data-uncut]');if(!t)return;if('cut'in t.dataset)openCut();else if(MiBanca.confirm('¿Deshacer el último corte?'))commit(d=>{const c=d.cuts.pop();d.moves=d.moves.filter(m=>m.cut!==c.id)})});
document.addEventListener('input',e=>{if(e.target.name==='base'&&e.target.closest('#cut'))paintCut()});
document.addEventListener('submit',e=>{if(e.target.id!=='cut')return;e.preventDefault();e.stopPropagation();
  const nb=cents(e.target.base.value);if(!(Number.isSafeInteger(nb)&&nb>=0))return MiBanca.alert('Escribe un importe válido.');
  const ids=openB().map(b=>b.id),amt=bank()-nb,c={id:crypto.randomUUID?crypto.randomUUID():'c'+Date.now().toString(36),date:today(),from:since()||today(),amount:amt,base:nb,net:wn(),count:ids.length,ids};
  if(commit(d=>{(d.cuts??=[]).push(c);if(amt)d.moves.push({amount:-amt,date:c.date,cut:c.id})})){$('#sheet').close();tab='cuts';MiBanca.ui.render();toast('Corte hecho','Guardar copia',backup)}},true);

/* Protección de datos, deshacer y repetir */
try{navigator.storage?.persist?.()}catch(e){}
let tt;const toast=(msg,label,fn)=>{let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.append(t)}t.innerHTML=`<span>${msg}</span><button>${label}</button>`;t.querySelector('button').onclick=()=>{t.classList.remove('on');fn()};t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),7000)};
const backup=()=>download('mi-banca-'+today()+'.json',locked?localStorage.getItem(KEY):JSON.stringify(D,null,2),'application/json');
document.addEventListener('click',e=>{if(e.target.closest('[data-backup]'))backup()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-remove]');if(!t)return;const snap=D.bets.find(b=>b.id===t.dataset.remove);setTimeout(()=>{if(snap&&!D.bets.some(b=>b.id===snap.id))toast('Apuesta eliminada','Deshacer',()=>commit(d=>{d.bets.push(snap)}))},0)},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-repeat]');if(!t)return;const b=D.bets.find(x=>x.id===t.dataset.repeat);const c={...b,id:'repeat',status:'pending',date:today(),legs:b.legs.map(l=>({...l}))};delete c.pay;MiBanca.ui.form(c);$('#sheet h2').textContent='Nueva apuesta'});
MiBanca.ui.render();
})();

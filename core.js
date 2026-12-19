'use strict';
/* NÚCLEO: datos, cálculos, validación y almacenamiento. Sin DOM: se puede probar con `node tests.js`. */
const MiBanca=globalThis.MiBanca={alert:m=>globalThis.alert(m),confirm:m=>globalThis.confirm(m),onChange:null,afterRender:[]};
const newId=p=>crypto.randomUUID?crypto.randomUUID():p+Date.now().toString(36);
/* ---- Preferencias (fuera del esquema de datos) ---- */
const themeMode=()=>{try{return localStorage.getItem('miBancaTheme')||'auto'}catch(e){return'auto'}},appTheme=()=>{const m=themeMode();return m==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m};
const markBackup=()=>{try{localStorage.setItem('miBancaBackup',today())}catch(e){}},lastBackup=()=>{try{return localStorage.getItem('miBancaBackup')}catch(e){return null}},daysBackup=()=>{const b=lastBackup();return b?Math.floor((Date.parse(today())-Date.parse(b))/864e5):Infinity};
/* ---- Modelo ---- */
const KEY='miBanca',STATUS={pending:'Pendiente',won:'Ganada',lost:'Perdida',void:'Nula'},TYPES={single:'Sencilla',parlay:'Parlay',prop:'Player Prop'};
const blank=()=>({version:1,initial:0,moves:[],bets:[],theme:'dark'});
let D=blank(),locked=false;
/* ---- Cálculos: el dinero va en centavos y la banca nunca se guarda, se deriva ---- */
const dec=o=>o>0?1+o/100:1+100/-o;
const odds=b=>b.legs.reduce((a,l)=>a*dec(l.odds),1);
const american=d=>d>=2?'+'+Math.round((d-1)*100):String(Math.round(-100/(d-1)));
const payout=b=>b.pay>0?b.pay:b.boost>0?Math.round(b.stake+(b.stake*odds(b)-b.stake)*(1+b.boost/100)):Math.round(b.stake*odds(b));
const net=b=>b.status==='won'?payout(b)-b.stake:b.status==='lost'?-b.stake:0;
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const chrono=()=>[...D.bets].sort((a,b)=>a.date.localeCompare(b.date)||a.created-b.created);
function stats(list){
  const w=list.filter(b=>b.status==='won').length,l=list.filter(b=>b.status==='lost').length;
  const staked=sum(list.filter(b=>b.status==='won'||b.status==='lost'),b=>b.stake),n=sum(list,net);
  return{n,w,l,p:list.filter(b=>b.status==='pending').length,v:list.filter(b=>b.status==='void').length,total:list.length,roi:staked?n/staked*100:0,hit:w+l?w/(w+l)*100:0};
}
const invested=()=>D.initial+sum(D.moves,m=>m.amount);
const bank=()=>invested()+sum(D.bets,net);

/* ---- Formato ---- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=c=>(c/100).toLocaleString('es-US',{style:'currency',currency:'USD'});
const signed=c=>(c>0?'+':'')+money(c),tone=c=>c>0?'win':c<0?'loss':'zero';
const pct=n=>n.toFixed(1)+'%';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const cents=v=>Math.round(Number(String(v).trim().replace(',','.'))*100);
const title=b=>b.type==='parlay'?`Parlay de ${b.legs.length}`:b.type==='prop'?b.player:b.event;
const sel=l=>[l.player,l.pick].filter(Boolean).join(': ');
const recent=()=>chrono().reverse();

/* ---- Validación y almacenamiento ---- */
const str=s=>typeof s==='string',int=Number.isSafeInteger,isDate=s=>str(s)&&/^\d{4}-\d\d-\d\d$/.test(s);
function valid(d){
  const ids=new Set();
  return d&&d.version===1&&int(d.initial)&&d.initial>=0&&['dark','light'].includes(d.theme)&&Array.isArray(d.moves)&&Array.isArray(d.bets)
  &&d.moves.every(m=>m&&int(m.amount)&&isDate(m.date))&&(d.cuts===undefined||Array.isArray(d.cuts)&&d.cuts.every(c=>c&&int(c.amount)&&int(c.base)&&int(c.net)&&isDate(c.date)&&Array.isArray(c.ids)&&c.ids.every(str)))&&(d.catalog===undefined||(d.catalog&&Array.isArray(d.catalog.players)&&d.catalog.players.every(p=>p&&str(p.id)&&str(p.name))&&(d.catalog.markets===undefined||Array.isArray(d.catalog.markets)&&d.catalog.markets.every(m=>m&&str(m.name)&&str(m.sport)))))
  &&d.bets.every(b=>b&&str(b.id)&&/^[\w-]+$/.test(b.id)&&!ids.has(b.id)&&ids.add(b.id)&&b.type in TYPES&&b.status in STATUS&&int(b.stake)&&b.stake>0&&isDate(b.date)&&int(b.created)&&(b.boost===undefined||(typeof b.boost==='number'&&b.boost>0&&b.boost<=1000))&&(b.pay===undefined||(int(b.pay)&&b.pay>0))&&(b.stat===undefined||(typeof b.stat==='number'&&Number.isFinite(b.stat)))&&(b.notes===undefined||str(b.notes))
    &&['sport','event','player','book'].every(k=>str(b[k]))&&Array.isArray(b.legs)&&b.legs.length>=(b.type==='parlay'?2:1)&&b.legs.every(l=>l&&str(l.pick)&&str(l.event)&&(l.player===undefined||str(l.player))&&(l.sport===undefined||str(l.sport))&&int(l.odds)&&Math.abs(l.odds)>=100));
}
function commit(change){
  if(locked)return MiBanca.alert('Los datos guardados no se pueden leer. Importa una copia o restablece desde Ajustes.'),false;
  const next=JSON.parse(JSON.stringify(D));change(next);
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch(e){MiBanca.alert('No se pudo guardar. Revisa el espacio o el modo privado de Safari.');return false}
  D=next;MiBanca.onChange&&MiBanca.onChange();return true;
}
function replace(data){const was=locked;locked=false;if(!commit(d=>Object.assign(d,data)))locked=was}

function loadData(){locked=false;try{const raw=localStorage.getItem(KEY);if(raw){const d=JSON.parse(raw);if(!valid(d))throw 0;D=d}}catch(e){locked=true}}
/* ---- Player Props ---- */
const players=()=>D.catalog?.players||[];
const initials=n=>String(n).trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
/* Sugiere el estado según la estadística final; nunca liquida solo. Empate con la línea = anulada (push). */
const suggestStatus=b=>{const l=b.legs[0];if(b.type!=='prop'||!l||typeof l.line!=='number'||typeof b.stat!=='number'||!l.side)return null;
  if(b.stat===l.line)return'void';return(l.side==='Over')===(b.stat>l.line)?'won':'lost'};
/* ---- Cortes semanales ---- */
const cuts=()=>D.cuts||[],used=()=>new Set(cuts().flatMap(c=>c.ids)),openB=()=>D.bets.filter(b=>b.status!=='pending'&&!used().has(b.id)),wn=()=>sum(openB(),net),baseNow=()=>cuts().length?cuts().at(-1).base:D.initial;
const since=()=>cuts().length?cuts().at(-1).date:D.bets.map(b=>b.date).sort()[0],days=()=>{const s=since();return s?Math.floor((Date.parse(today())-Date.parse(s))/864e5):0},due=()=>D.bets.length>0&&days()>=7;
function cutPlan(nb){const ids=openB().map(b=>b.id),amt=bank()-nb;return{amt,cut:{id:newId('c'),date:today(),from:since()||today(),amount:amt,base:nb,net:wn(),count:ids.length,ids}}}
/* ---- Exportación ---- */
function csv(){const q=v=>`"${String(v).replace(/^([=+\-@\t\r])(?!\d+(\.\d+)?$)/,"'$1").replace(/"/g,'""')}"`;
  return'\ufeff'+[['Fecha','Tipo','Deporte','Evento','Jugador','Selección','Cuota','Importe','Estado','Neto','Casa'],...chrono().map(b=>[b.date,TYPES[b.type],b.sport,b.type==='parlay'?b.legs.map(l=>l.event).join(' / '):b.event,b.player,b.legs.map(sel).join(' / '),american(odds(b)),(b.stake/100).toFixed(2),STATUS[b.status],(net(b)/100).toFixed(2),b.book])].map(r=>r.map(q).join(',')).join('\r\n')}


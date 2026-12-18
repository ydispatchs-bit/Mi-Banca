/* Pruebas del núcleo. Ejecutar:  node tests.js  (no necesita navegador) */
const vm=require('vm'),fs=require('fs'),A=require('assert');
const store={},ctx={localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)}},crypto:require('crypto'),matchMedia:()=>({matches:true}),alert(){},confirm:()=>true,console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/core.js','utf8')+';globalThis.T={odds,payout,net,american,stats,bank,valid,commit,replace,csv,cutPlan,loadData,blank,sum,wn,setD:x=>{D=x},get D(){return D},get locked(){return locked}}',ctx);
const T=ctx.T;let n=0;const ok=(c,m)=>{A(c,m);n++},eq=(a,b,m)=>{A.strictEqual(a,b,m);n++};
const bet=(o={})=>({id:'b'+Math.random().toString(36).slice(2),created:1,type:'single',sport:'Fútbol',event:'A vs B',player:'',book:'',date:'2026-12-01',status:'won',stake:1000,legs:[{pick:'x',event:'',odds:100}],...o});
/* cuotas y pagos */
eq(T.american(2.2),'+120');eq(T.american(1+100/110),'-110');
eq(T.payout(bet()),2000);eq(T.payout(bet({legs:[{pick:'x',event:'',odds:-110}]})),1909);
eq(T.payout(bet({type:'parlay',legs:[{pick:'a',event:'',odds:100},{pick:'b',event:'',odds:-200}]})),3000,'parlay +100 y -200');
eq(T.payout(bet({boost:30})),2300,'profit boost 30%');eq(T.payout(bet({boost:30,pay:2500})),2500,'pago manual manda');
/* resultados */
eq(T.net(bet()),1000);eq(T.net(bet({status:'lost'})),-1000);eq(T.net(bet({status:'void'})),0);eq(T.net(bet({status:'pending'})),0);
/* banca y estadísticas */
T.setD({...T.blank(),initial:5000,moves:[{amount:2000,date:'2026-12-01'},{amount:-500,date:'2026-12-02'}],bets:[bet(),bet({status:'lost'}),bet({status:'void'}),bet({status:'pending'})]});
eq(T.bank(),5000+2000-500+1000-1000,'banca = inicial + movimientos + netas');
const s=T.stats(T.D.bets);eq(s.w,1);eq(s.l,1);eq(s.v,1);eq(s.p,1);eq(s.hit,50);eq(s.roi,0,'ROI solo con ganadas y perdidas');
/* validación y compatibilidad */
ok(T.valid(T.D),'datos válidos');ok(T.valid({...T.blank(),bets:[bet({id:'bk1x'})]}),'ID antiguo');ok(T.valid({...T.blank(),bets:[bet({id:ctx.crypto.randomUUID()})]}),'ID UUID');
ok(!T.valid({...T.blank(),bets:[bet({id:'a'}),bet({id:'a'})]}),'IDs duplicados');ok(!T.valid({...T.blank(),bets:[bet({boost:-1})]}),'boost inválido');ok(!T.valid({...T.blank(),bets:[bet({pay:0})]}),'pago inválido');
ok(!T.valid({...T.blank(),bets:[bet({type:'parlay'})]}),'parlay con una selección');ok(!T.valid({...T.blank(),cuts:[{}]}),'corte inválido');ok(T.valid({...T.blank()}),'sin cortes (copia antigua)');
/* almacenamiento */
T.setD(T.blank());ok(T.commit(d=>d.bets.push(bet({id:'z1'}))),'commit');eq(JSON.parse(store.miBanca).bets.length,1,'se guarda');
store.miBanca='{no es json';T.loadData();ok(T.locked,'datos ilegibles se bloquean sin borrar');eq(store.miBanca,'{no es json');ok(!T.commit(()=>{}),'bloqueado no escribe');
/* cortes semanales */
store.miBanca=JSON.stringify({...T.blank(),initial:5000,bets:[bet({id:'w1',stake:1000}),bet({id:'w2',status:'pending'})]});T.loadData();
eq(T.wn(),1000,'ganancia de la semana');const{amt,cut}=T.cutPlan(5000);eq(amt,1000,'retiras la ganancia');
T.commit(d=>{d.cuts=[cut];d.moves.push({amount:-amt,date:cut.date,cut:cut.id})});eq(T.bank(),5000,'tras el corte, banca = base');eq(T.wn(),0,'semana reiniciada');ok(T.valid(T.D));
/* CSV */
T.setD({...T.blank(),bets:[bet({event:'=HYPERLINK("x")'})]});ok(T.csv().includes('"\'=HYPERLINK'),'CSV protegido contra fórmulas');
console.log(`OK: ${n} comprobaciones`);

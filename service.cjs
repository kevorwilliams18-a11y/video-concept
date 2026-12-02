function freshService(){return {visits:{},tickets:[],calls:[],stock:{},eta:20,receipts:{}}}
const menuOptions=[['Quarter chicken','Half chicken + J$700'],['Regular','Large + J$350'],['Regular','Large + J$500'],['Regular','Large + J$200'],['Regular','Large + J$150'],['Regular','Large + J$350']];
const basePrices=[1550,1250,2450,550,450,1450],upsizes=[700,350,500,200,150,350];
const sides=['Rice and peas','Festival','Roasted yam'];
const requests=['Water','Cutlery','Server assistance'];
function priceLine(line){return basePrices[line.item]+line.size*upsizes[line.item]+(line.sauce?100:0)}
function serviceAction(s,a,staff){
 const fail=m=>{throw Error(m)};
 if(!/^[1-9]\d{0,2}$/.test(String(a.table)))fail('Choose a table from 1 to 999.');
 const visit=s.visits[a.table]||1;
 if(a.type==='order' && Object.hasOwn(s.receipts,String(a.key)))return s.receipts[a.key];
 if(a.visit!==visit)fail('This table has started a new visit. Review your order.');
 if(['stock','eta','advance','resolve','close'].includes(a.type)&&!staff)fail('Staff access required.');
 const current=x=>x.table===a.table&&x.visit===visit;
 const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 if(a.type==='order'){
  if(!/^[a-zA-Z0-9-]{10,100}$/.test(a.key)||!integer(a.seat,1,30)||!Array.isArray(a.lines)||!integer(a.lines.length,1,100))fail('Check seat and basket.');
  const lines=a.lines.map(l=>{
   if(!integer(l.item,0,5)||!integer(l.qty,1,99)||!integer(l.size,0,1)||!integer(l.side,0,l.item===0||l.item===5?2:0)||typeof l.sauce!=='boolean'||(l.sauce&&l.item===4))fail('Invalid dish options.');
   if(s.stock[l.item])fail('A selected dish is sold out. Remove it from your basket.');
   return {item:l.item,qty:l.qty,size:l.size,side:l.side,sauce:l.sauce,unit:priceLine(l),station:l.item===4?'Bar':'Kitchen'};
  });
  if(a.reward&&!s.stock[3])lines.push({item:3,qty:1,size:0,side:0,sauce:false,unit:0,station:'Kitchen'});
  const id=s.tickets.length+1;
  s.tickets.push({id,table:a.table,visit,seat:a.seat,time:Date.now(),lines,status:Object.fromEntries(lines.map(l=>[l.station,'Received']))});
  s.receipts[a.key]=id;return id;
 }
 if(a.type==='request'){if(!requests.includes(a.kind))fail('Unknown request.');if(!s.calls.some(x=>current(x)&&x.kind===a.kind&&!x.done))s.calls.push({id:s.calls.length+1,table:a.table,visit,kind:a.kind,done:false});return}
 if(a.type==='stock'&&integer(a.item,0,5)&&typeof a.sold==='boolean'){s.stock[a.item]=a.sold;return}
 if(a.type==='eta'&&integer(a.minutes,0,240)){s.eta=a.minutes;return}
 if(a.type==='advance'){const t=s.tickets.find(x=>x.id===a.id&&current(x));const steps=['Received','Preparing','Ready'];if(!t||!Object.hasOwn(t.status,a.station)||steps.indexOf(a.next)!==steps.indexOf(t.status[a.station])+1||!steps.includes(a.next))fail('Refresh this ticket.');t.status[a.station]=a.next;return}
 if(a.type==='resolve'){const call=s.calls.find(x=>current(x)&&x.id===a.id);if(!call)fail('Request unavailable.');call.done=true;return}
 if(a.type==='close'){s.visits[a.table]=visit+1;return}
 fail('Invalid action.');
}
function serviceView(s,table,staff){const active=x=>x.visit===(s.visits[x.table]||1)&&(staff||x.table===table);return {visits:staff?s.visits:{[table]:s.visits[table]||1},tickets:s.tickets.filter(active),calls:s.calls.filter(active),stock:s.stock,eta:s.eta}}

module.exports={freshService,serviceAction,serviceView};
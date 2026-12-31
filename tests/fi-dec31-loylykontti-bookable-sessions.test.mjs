import test from "node:test";
import assert from "node:assert/strict";
import {loylykonttiSpecs,loylykonttiPool,loylykonttiInventoryDates,loylykonttiInventoryUrl,parseLoylykonttiInventory} from "../scripts/fi-loylykontti-bookable-sessions.mjs";
const day="2026-12-31",checkedAt=day+"T15:00:00.000Z";
const clock=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const source=p=>({url:p.url,checkedAt});
function batches(spec,src,offers=[]){return loylykonttiInventoryDates(src).map(date=>({date,rows:spec.saunas.flatMap(([id,name,cap],k)=>Array.from({length:24},(_,i)=>{
  const start=Date.parse(date)+i*3600000+k*1800000,end=start+3600000;
  const a=offers.find(x=>x[0]===date&&x[1]===id&&x[2]===i);
  return {sauna_id:id,sauna_name:name,capacity:cap,start_time:new Date(start).toISOString(),end_time:new Date(end).toISOString(),start_hour:clock.format(start),open:Boolean(a),type:a?.[3]??"private",free_slots:String(a?.[4]??0),price_public:9};
}))}));}
const intervals=r=>r.hours.flatMap(h=>h.week.flat().filter(x=>x?.publicBookable));
const html=(url,title,body)=>'<title>'+title+'</title><link rel="canonical" href="'+url+'"><main><h1>'+title+'</h1>'+body+'</main>';
const policy="https://www.loylykontti.fi/fi/saunas/espoo";
const policyHtml=html(policy,"Kolme saunaa Espoon rannoilla.","Varaat netistä tunnin kerrallaan joko laudepaikan yhteiseltä vuorolta tai koko saunan omalle porukalle. Varaat ja maksat vuoron netissä, ja ovikoodit tulevat sähköpostiisi heti maksun jälkeen. Kaikki kohteet ovat auki ympäri vuoden, ja talviuinti onnistuu jokaisessa.");
const fiBody="Yksi paikka yhteiseltä saunavuorolta. Uinti ympäri vuoden Kaikki vuorot ovat sekavuoroja. Uima-asu on pakollinen. Näet tarkan hinnan ja vapaat ajat kalenterista ennen maksua.";
const enBody="One booking in a shared sauna. Year-round swimming Every shift is mixed. A swimsuit is required. The exact price and open times are in the calendar, before you pay.";
for(const spec of loylykonttiSpecs)test(spec.name+": public reservation proof and exact future shared seats, not private or sold-out slots",()=>{
  const p=loylykonttiPool(spec),src=source(spec),id=spec.saunas[0][0];
  const rows=batches(spec,src,[[day,id,14,"flexible",3],[day,id,16,"flexible",2],[day,id,17,"private",2],[day,id,18,"flexible",0],["2027-01-01",id,10,"flexible",1]]);
  const page=html(spec.url,spec.name,spec.url.includes("/en/")?enBody:fiBody);
  const r=p.parse(page,src,spec.id,{policyHtml,batches:rows});
  assert.deepEqual(intervals(r),[{start:1080,end:1140,restricted:true,note:"Varaus vaaditaan",publicBookable:true},{start:720,end:780,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.ok(r.hours.every(g=>g.facilityOnly&&g.bookingSlots&&g.validFrom===g.validTo));
  const s={id:spec.id,name:spec.name,address:spec.address,location:spec.point,website:spec.url,environment:spec.environment,sources:{facts:{url:spec.url},hours:{url:spec.url,checkedAt:""}},hours:[],exceptions:[],holidays:[]};
  const f={id:spec.id,name:spec.name,operator:spec.operator,municipalityCode:spec.code,sections:[s]};
  assert.equal(p.matches(f,s),true);assert.equal(p.ownsPrevious(s,r,new Date(checkedAt)),true);
  assert.equal(p.visitor().fields.reservationOnly,true);
  const fresh={...s,...p.visitor().fields,hours:r.hours,sources:{...s.sources,hours:src,hoursSupplement:r.hoursSupplement}};
  assert.equal(p.ownsPrevious(fresh,r,new Date(checkedAt)),true);
  assert.equal(p.ownsPrevious({...fresh,hours:[...r.hours,{kind:"swim",label:"Other"}]},r,new Date(checkedAt)),false);
  assert.throws(()=>p.parse(page,src,spec.id,{policyHtml:policyHtml.replace("Varaat ja maksat","Voi tulla suoraan"),batches:rows}));
  const malformed=structuredClone(rows);malformed[0].rows[0].sauna_id=999;
  assert.throws(()=>parseLoylykonttiInventory(spec,malformed,src));
  assert.throws(()=>parseLoylykonttiInventory(spec,rows.slice(0,1),src));
  const soldOut=parseLoylykonttiInventory(spec,batches(spec,src),src);
  assert.equal(intervals(soldOut).length,0);assert.ok(soldOut.hours[0].week.every(x=>x===null));
});
test("Löylykontti UTC date requests and overnight sessions are scoped to Finnish dates",()=>{
  const p=loylykonttiSpecs[0];
  assert.deepEqual(loylykonttiInventoryDates(source(p)),[day,"2027-01-01"]);
  assert.deepEqual(loylykonttiInventoryDates({checkedAt:"2026-12-31T23:00:00.000Z"}),[day,"2027-01-01","2027-01-02"]);
  assert.match(loylykonttiInventoryUrl(p,day),/locationId=2&date=2026-12-31$/u);
  assert.throws(()=>loylykonttiInventoryUrl({...p,locationId:99},day));
  assert.throws(()=>loylykonttiInventoryUrl(p,"2026-02-31"));
  const spec=loylykonttiSpecs.find(s=>s.locationId===3),src=source(spec);
  const r=parseLoylykonttiInventory(spec,batches(spec,src,[[day,3,16,"flexible",1],[day,5,16,"flexible",1],[day,5,21,"flexible",1]]),src);
  // Suvi's 23:30-00:30 cannot become a shortened booking; the overlapping
  // separate Meri and Suvi products stay distinct.
  assert.equal(r.hours.filter(g=>g.bookingSlots).length,2);
  assert.ok(r.hours.some(g=>g.validFrom==="2027-01-01"&&g.week.every(x=>x===null)));
  assert.deepEqual(intervals(r).map(x=>[x.start,x.end]),[[1080,1140],[1110,1170]]);
});

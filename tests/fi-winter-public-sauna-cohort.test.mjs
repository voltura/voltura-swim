import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {kaihuSaunaPool} from "../scripts/fi-kaihu-current-hours.mjs";
const now=new Date("2026-12-31T10:00:00Z");
const doc=copy=>`<html><head><title>Sauna</title></head><body><main><p>${copy}</p></main></body></html>`;
const main=doc("Reviewed public sauna programme"),extra=doc("Reviewed second source"),third=doc("Reviewed morning event");
const proof=h=>saunaDocument(h).digest;
function route(id,overrides={}){
  const review=saunaReviews.find(r=>r.id===id);
  assert.ok(review);
  return saunaHours({...review,proof:proof(main),...(review.supplement&&{supplement:{...review.supplement,proof:proof(extra)}}),...overrides});
}
const read=r=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},r.id,extra);
test("Kesän sauna winter closure is not a permanent closure or the neighbouring container sauna",()=>{
  const r=route("fi-kesan-sauna-oulu"),parsed=read(r);
  assert.equal(parsed.hours[0].validTo,"2027-02-28");
  assert.deepEqual(parsed.hours[0].week,Array.from({length:7},()=>[]));
  assert.equal(parsed.hours[0].facilityOnly,true);
  assert.match(parsed.hours[0].notes[0],/Löylykontin varaukset erikseen/);
});
test("Lapinlahti confirms the one remaining December public mixed session only",()=>{
  const r=route("fi-lapinlahden-sauna-helsinki"),parsed=read(r);
  assert.equal(parsed.hours[0].validTo,"2026-12-31");
  assert.deepEqual(parsed.exceptions,[{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[{start:720,end:960}]}]);
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:"2027-01-01T10:00:00Z"},r.id,extra));
});
test("Lauteet booking-only migration only accepts the reviewed old programme, not an unrelated gate",()=>{
  const id="fi-lauteet-hameenlinna",review=saunaReviews.find(r=>r.id===id);
  const old={id,name:review.name,website:review.url,environment:review.environment,hours:[],exceptions:[],sources:{hours:{url:review.url,checkedAt:""}}};
  const r=route(id,{prior:saunaTimetableKey(old)});
  const f={id,municipalityCode:review.code,sections:[old]};
  assert.equal(r.matches(f,old),true);
  const changed={...old,exceptions:[{from:"2027-01-02",to:"2027-01-02",intervals:[]}]};
  assert.equal(r.matches({...f,sections:[changed]},changed),false);
  const result=read(r);
  assert.deepEqual(result.hours[0].week[0],[{start:870,end:1320,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.ok(result.hours[1].week.every(day=>day===null));
  assert.ok(result.exceptions.find(e=>e.from==="2027-01-01").unconfirmed);
  assert.equal(r.ownsPrevious(old,result,now),true);
  Object.assign(old,{hours:result.hours,exceptions:result.exceptions,sources:{hours:result.hours[0].source,hoursSupplement:result.hoursSupplement}});
  r.applyDetails(f,old,result);
  assert.equal(old.reservationOnly,true);
  assert.equal(r.matches(f,old),true);
  assert.equal(r.ownsPrevious(old,result,now),true);
});
test("Kaihu holiday water hours and separately dated morning sauna sessions do not borrow bar hours",()=>{
  const r=kaihuSaunaPool({main:proof(main),holiday:proof(extra),morning:proof(third)});
  const source={url:r.url,checkedAt:now.toISOString()};
  const result=r.parse(main,source,r.id,{holiday:extra,morning:third});
  assert.throws(()=>r.parse(main,source,r.id,{holiday:extra,morning:doc("Changed")}));
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-31").intervals,[{start:900,end:1380}]);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01").intervals,[{start:900,end:1140},{start:1140,end:1320,restricted:true,note:"Vain aikuisille"}]);
  const mornings=result.exceptions.filter(e=>e.label==="Aamusauna (2 h)");
  assert.deepEqual(mornings.map(e=>e.from),["2027-01-15","2027-01-29","2027-02-12","2027-02-26","2027-03-12"]);
  assert.ok(mornings.every(e=>e.intervals[0].start===420&&e.intervals[0].end===660));
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.equal(result.hours[1].source.url,"https://www.raflaamo.fi/fi/tapahtuma/3675/aamusaunat-kaihulla-joka-toinen-perjantai");
});

test("FLOU accepts the exact published extra entry-unknown rows without changing the swim programme",()=>{
  const id="fi-saunaravintola-flou-tampere",r=route(id),p=read(r);
  const old=structuredClone(p);old.sources={hours:{url:r.url,checkedAt:now.toISOString()},hoursSupplement:p.hoursSupplement};
  old.exceptions.push(...["2026-12-31","2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"entry",unconfirmed:true})));
  assert.equal(saunaTimetableKey(old),"65779a8da96f91cd5087b2ad41d7574cbf0a281a688d2d8406884752a1a50248");
  assert.equal(r.ownsPrevious(old,p,now),true);
  old.exceptions.at(-1).unconfirmed=false;
  old.exceptions.at(-1).intervals=[];
  assert.equal(r.ownsPrevious(old,p,now),false);
});

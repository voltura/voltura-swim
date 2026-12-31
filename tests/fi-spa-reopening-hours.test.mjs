import test from "node:test";
import assert from "node:assert/strict";
import {spaReopeningRoute} from "../scripts/fi-spa-reopening-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {hoursEntry,parseInterval} from "../scripts/finnish-pool-hours-shared.mjs";
const now=new Date("2026-12-31T10:00:00Z");
const doc=(line)=>`<html><head><title>Spa</title></head><body><main><p>${line}</p></main></body></html>`;
const main=doc("Spa normal hours and reopening"),extra=doc("Confirmed reopening");
const proofs={main:winterDocument(main).digest,extra:winterDocument(extra).digest};
const mk=(id,url)=>spaReopeningRoute({id,url},now,proofs);
const read=r=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},r.id,extra);
const row=(from,to,intervals)=>({from,to,kind:"swim",intervals});
function previous(r,week,closure,exceptions) {
  const source={url:r.url,checkedAt:"2026-12-18T18:45:59.407Z"};
  return {hours:[hoursEntry("Uinti ja sauna","swim",week.map(v=>v?v.split("+").map(parseInterval):[]),
    "2026-12-11",closure.to,source)],exceptions,closure,sources:{hours:source},holidays:[]};
}
function migrated(s,r,result){
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:result.hours[0].source,hoursSupplement:result.hoursSupplement}});
  r.applyDetails({},s,result);
}
test("Majvik post-maintenance pool hours and one family day have distinct scopes",()=>{
  const r=mk("fi-majvik-pools-sauna","https://majvik.fi/en/open-hours/");
  const result=read(r);
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},r.id,doc("Other notice")));
  assert.equal(result.hours[0].validTo,"2027-01-10");
  assert.equal(result.hours[1].validFrom,"2027-01-11");
  assert.deepEqual(result.hours[1].week[5],[{start:900,end:1260}]);
  assert.deepEqual(result.hours[1].week[6],[]);
  assert.deepEqual(result.exceptions[1],row("2027-01-16","2027-01-16",[{start:780,end:1260}]));
  assert.match(result.hours[1].notes[0],/13–17/);
  const old=previous(r,["16-21","16-21","16-21","16-21","16-21","",""],{
    from:"2026-12-13",to:"2027-01-10",text:"Allasosasto on suljettu 13.12.–10.1. ja avautuu 11.1.2027.",url:r.url},
    [row("2026-12-12","2026-12-12",[{start:900,end:1260}]),row("2026-12-13","2027-01-10",[])]);
  assert.equal(r.ownsPrevious(old,result,now),true);
  migrated(old,r,result);assert.equal(r.ownsPrevious(old,result,now),true);
});
test("Korpilampi opens saunas separately before water; exact closure retained for pools",()=>{
  const r=mk("fi-hotelli-korpilampi","https://www.korpilampi.fi/palvelut/");
  const result=read(r);
  const old=previous(r,["15-22","15-22","15-22","15-22","15-22","7-11+15-22","7-11+15-22"],{
    from:"2026-12-15",to:"2027-01-20",text:"Sauna- ja allasosasto on suljettu remontin vuoksi.",url:r.extraUrl},
    [row("2026-12-15","2027-01-20",[])]);
  const altered=structuredClone(old);altered.closure.to="2027-02-20";
  assert.equal(r.ownsPrevious(altered,result,now),false);
  assert.equal(r.ownsPrevious(old,result,now),true);
  assert.equal(result.hours[0].validTo,"2027-01-20");
  assert.equal(result.hours[1].validFrom,"2027-01-21");
  assert.deepEqual(result.exceptions,[row("2026-12-31","2027-01-20",[])]);
  assert.deepEqual(result.hours[1].week[6],[{start:420,end:660},{start:900,end:1320}]);
  migrated(old,r,result);
  assert.match(old.closure.text,/Saunat ovat käytössä 4.1.2027/);
  assert.equal(old.closure.to,"2027-01-20");
  assert.equal(r.ownsPrevious(old,result,now),true);
});

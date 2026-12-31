import test from "node:test";
import assert from "node:assert/strict";
import {missingSpaProgrammeRoute} from "../scripts/fi-missing-spa-programmes.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {load} from "cheerio";
import {hoursEntry,parseInterval} from "../scripts/finnish-pool-hours-shared.mjs";
const now=new Date("2026-12-31T10:00:00Z");
const doc=(text)=>`<html><head><title>Schedule</title></head><body><main><p>${text}</p></main></body></html>`;
const main=doc("Confirmed timetable"),extra=doc("Public admission");
function make(id,url,cleaned=main) {
  return missingSpaProgrammeRoute({id,url},now,{main:winterDocument(cleaned).digest,extra:winterDocument(extra).digest});
}
const read=(route,input=main)=>route.parse(input,{url:route.url,checkedAt:now.toISOString()},route.id,extra);
const blank=url=>({hours:[],exceptions:[],holidays:[],sources:{hours:{url,checkedAt:""}}});
const at=(result,date)=>result.exceptions.find(row=>row.from===date)?.intervals;
function adjusted(s,result) {
  return {...s,hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:result.hours[0].source,hoursSupplement:result.hoursSupplement}};
}
test("Keurusselkä dated spa calendar never borrows restaurant or guesses ordinary days",()=>{
  const document=main.replace("</main>",'<form><div class="form-submission-notices"><div role="alert" class="fusion-form-response-success">Kiitos viestistäsi. Se on lähetetty.×</div><div role="alert" class="fusion-form-response-error">Viestisi lähettämisessä tapahtui virhe. Yritä myöhemmin uudelleen.×</div></div></form></main>');
  const $=load(document);$("[role=alert]").remove();
  const r=make("fi-keurusselan-kylpyla","https://www.keurusselkaresort.fi/yhteys/",$.html());
  const result=read(r,document);
  assert.throws(()=>read(r,document.replace("Kiitos","Uimahalli suljettu")));
  assert.throws(()=>read(r,document.replace("</main>","<p role='alert'>Closed</p></main>")));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.deepEqual(at(result,"2026-12-31"),[{start:840,end:1200}]);
  assert.deepEqual(at(result,"2027-01-07"),[{start:720,end:1080}]);
  assert.deepEqual(at(result,"2027-01-08"),[]);
  assert.equal(result.hours[0].validTo,"2027-01-17");
  const old=blank("https://www.keurusselkaresort.fi/kylpyla/");
  assert.equal(r.ownsPrevious(old,result,now),true);
  assert.equal(r.ownsPrevious(adjusted(old,result),result,now),true);
});
test("Rauhalahti public spa holiday water times are separate from the hotel or restaurant",()=>{
  const r=make("fi-kylpylahotelli-rauhalahti","https://www.rauhalahti.fi/kylpyla/aukioloajat-hinnat-ja-allasinfo/");
  const result=read(r);
  assert.deepEqual(result.hours[0].week[4],[{start:540,end:1260}]);
  assert.deepEqual(at(result,"2027-01-01"),[{start:540,end:1200}]);
  assert.deepEqual(at(result,"2027-01-06"),[{start:540,end:1200}]);
  const old=blank("https://www.rauhalahti.fi/");
  assert.equal(r.ownsPrevious(old,result,now),true);
  const unrelated=blank("https://other.invalid/");
  assert.equal(r.ownsPrevious(unrelated,result,now),false);
  assert.equal(r.ownsPrevious(adjusted(old,result),result,now),true);
});
test("Saaren pool's winter gap is public-only, preserves all adult sessions and exact closure days",()=>{
  const url="https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/";
  const r=make("fi-saaren-uimahalli",url),result=read(r);
  const source={url,checkedAt:"2026-12-31T09:46:32.015Z"};
  const noTuesday=["17-20","","","17-20","","",""].map(v=>v?[parseInterval(v)]:[]);
  const old={hours:[hoursEntry("Yleisöuinti","swim",noTuesday,"2026-12-11","2026-12-17",source),
    hoursEntry("Yleisöuinti","swim",noTuesday,"2027-01-11","2027-05-14",source)],holidays:[],sources:{hours:source},
    exceptions:[{kind:"swim",from:"2027-03-26",to:"2027-03-26",intervals:[]},{kind:"swim",from:"2027-03-29",to:"2027-03-29",intervals:[]}]};
  assert.equal(r.ownsPrevious(old,result,now),true);
  assert.equal(result.hours[0].validTo,"2027-01-10");
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.deepEqual(result.hours[1].week[1],[{start:1020,end:1200,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(at(result,"2027-03-29"),[]);
  assert.equal(r.ownsPrevious(adjusted(old,result),result,now),true);
});

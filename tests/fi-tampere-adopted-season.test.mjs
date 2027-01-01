import test from "node:test";
import assert from "node:assert/strict";
import { saunaDocument, saunaHours, saunaTimetableKey } from "../scripts/fi-sauna-hours.mjs";
import { saunaReviews } from "../scripts/fi-reviewed-sauna-hours.mjs";

const review = saunaReviews.find(x=>x.id==="fi-tampereen-maauimala");
const primary = '<title>Maauimala</title><article>2026 season ended</article>';
const adopted = '<title>Official adopted season</title><article>Decision 7 May – 26 September 2027</article>';
const route = saunaHours({...review,proof:saunaDocument(primary).digest,supplement:{...review.supplement,proof:saunaDocument(adopted).digest}});
const now = "2027-01-01T01:00:00Z", priorSource={url:review.url,checkedAt:"2026-12-31T23:15:42.984Z"};
const s = {
  id:review.id,name:review.name,website:review.url,environment:"outdoor",
  hours:[
    {kind:"swim",label:"Maauimala, kausisulku",week:Array.from({length:7},()=>[]),validFrom:"2026-12-30",validTo:"2027-02-28",
      notes:["Kaupungin mukaan maauimalan kausi 2026 on päättynyt. Kauden 2027 avaamispäivää ei ole vielä vahvistettu. Uintikeskuksen sisäaltaiden aukiolo on erillinen."],source:priorSource},
    {kind:"entry",label:"Sisäänpääsy maauimalaan",week:Array.from({length:7},()=>[]),validFrom:"2026-12-30",validTo:"2027-02-28",notes:[],source:priorSource},
  ],
  exceptions:[],sources:{hours:priorSource},admission:[],amenities:{cafe:{available:true}},
};
test("Tampere adopted outdoor season corrects the false opening-date note, but does not invent summer hours",()=>{
  assert.equal(saunaTimetableKey(s),review.prior);
  assert(route.matches({id:s.id,municipalityCode:review.code,sections:[s]},s));
  const result=route.parse(primary,{url:review.url,checkedAt:now},s.id,adopted);
  assert(route.ownsPrevious(s,result,new Date(now)));
  assert(result.hours.every(group=>group.validTo==="2027-05-06" && group.week.every(day=>day.length===0)));
  assert.match(result.hours[0].notes[0],/7\.5\.–26\.9\.2027/u);
  assert.equal(result.hours[0].source.url,review.supplement.url);
  assert.equal(result.hoursSupplement.url,review.supplement.url);
  assert.throws(()=>route.parse(primary,{url:review.url,checkedAt:now},s.id,undefined));
  assert.throws(()=>route.parse(primary,{url:review.url,checkedAt:now},s.id,adopted+"<p>Amended decision</p>"));
  assert.throws(()=>route.parse(primary,{url:review.url,checkedAt:"2027-05-07T08:00:00Z"},s.id,adopted));
  const independent=structuredClone(s);
  independent.exceptions.push({from:"2027-02-14",to:"2027-02-14",intervals:[{start:720,end:800}]});
  assert(!route.ownsPrevious(independent,result,new Date(now)));
});

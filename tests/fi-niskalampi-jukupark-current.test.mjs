import test from "node:test";
import assert from "node:assert/strict";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {niskalampiCurrentPool} from "../scripts/fi-niskalampi-current-programme.mjs";
import {jukuparkCurrentPool} from "../scripts/fi-jukupark-current-programme.mjs";
const now="2026-12-31T12:00:00Z";
const doc=text=>`<title>Reviewed published programme</title><article>${text}</article>`;
const main=doc("Primary timetable"),season=doc("Season dates and named slots"),event=doc("Named event"),newYear=doc("Exact New Year programme");
const hash=h=>saunaDocument(h).digest;
test("Sahanlahti exact named Niskalampi Saturday sessions and event dates remain separated",()=>{
  const r=niskalampiCurrentPool({main:hash(main),season:hash(season),event:hash(event),newYear:hash(newYear)}),
    source={url:r.url,checkedAt:now},e={regularPage:season,eventPage:event,newYearPage:newYear},p=r.parse(main,source,r.id,e);
  assert.equal(p.hours[0].validFrom,"2027-02-06");
  assert.equal(p.hours[0].validTo,"2027-03-20");
  assert.deepEqual(p.hours[0].week[5],[{start:900,end:990,restricted:true,note:"Varaus vaaditaan; naisten vuoro",publicBookable:true},{start:990,end:1080,restricted:true,note:"Varaus vaaditaan; miesten vuoro",publicBookable:true}]);
  assert.equal(p.hours[0].source.url,r.extraUrl);
  const dec=p.exceptions.find(e=>e.from==="2026-12-31");
  assert.deepEqual(dec.intervals,[{start:840,end:1140}]);
  assert.match(dec.source.url,/new-year-at-sahanlahti-resort/);
  const feb=p.exceptions.filter(e=>e.from==="2027-02-27");
  assert.deepEqual(feb[0].intervals,[]);
  assert.equal(feb[1].unconfirmed,true);
  assert.ok(p.exceptions.filter(e=>e.unconfirmed).every(e=>/Koko Kansan/.test(e.label)));
  assert.equal(p.exceptions.find(e=>e.from==="2027-03-27").unconfirmed,true);
  assert.throws(()=>r.parse(main,source,r.id,{...e,newYearPage:doc("Changed end")}));
});
test("Turku JukuPark 2027 season and Juhannus closure are not Kalajoki or golf",()=>{
  const r=jukuparkCurrentPool({main:hash(main),park:hash(season)}),p=r.parse(main,{url:r.url,checkedAt:now},r.id,season);
  assert.equal(p.hours[0].validTo,"2027-06-09");
  assert.deepEqual(p.hours[0].week,Array(7).fill([]));
  assert.equal(p.hours[1].validFrom,"2027-06-10");
  assert.deepEqual(p.hours[1].week[0],[{start:660,end:1020}]);
  assert.deepEqual(p.hours[1].week[4],[{start:660,end:1140}]);
  assert.equal(p.hours[2].validFrom,"2027-06-25");
  assert.equal(p.hours[2].validTo,"2027-06-26");
  assert.deepEqual(p.hours[2].week,Array(7).fill([]));
  assert.equal(p.hours[3].validFrom,"2027-06-27");
  assert.equal(p.hours[3].validTo,"2027-08-10");
  assert.deepEqual(p.hours[3].week,Array(7).fill([{start:660,end:1140}]));
  assert.ok(p.hours.slice(0,4).every(g=>g.facilityOnly));
  assert.deepEqual(p.hours[4].week,Array(7).fill(null));
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now},r.id,doc("Weather closure")));
});
test("Tampere outdoor seasonal closure retires only exact legacy redundant holiday rows",async()=>{
  const {saunaHours,saunaDocument,saunaTimetableKey}=await import("../scripts/fi-sauna-hours.mjs");
  const {saunaReviews}=await import("../scripts/fi-reviewed-sauna-hours.mjs");
  const spec=saunaReviews.find(r=>r.id==="fi-tampereen-maauimala");
  const doc="<title>Outdoor pool</title><article>Season ended</article>";
  const adopted="<title>Adopted opening season</title><article>2027 dates</article>";
  const source={url:spec.url,checkedAt:"2026-12-31T12:15:00Z"};
  const legacy=saunaHours({...spec,supplement:undefined,through:"2027-02-28",proof:saunaDocument(doc).digest,
    sessions:[{label:"Maauimala, kausisulku",times:"- - - - - - -",waterOpen:true,
      notes:["Kaupungin mukaan maauimalan kausi 2026 on päättynyt. Kauden 2027 avaamispäivää ei ole vielä vahvistettu. Uintikeskuksen sisäaltaiden aukiolo on erillinen."]}]});
  const old={...legacy.parse(doc,source,legacy.id),sources:{hours:source},exceptions:["2026-12-31","2027-01-01","2027-01-06"].flatMap(from=>["entry","swim"].map(kind=>({from,to:from,kind,intervals:[]})))};
  assert.equal(saunaTimetableKey(old),"177b2a0fc7f054144ffbaf82d3c929a27a466e88725707a1962d7da2fe4acef1");
  assert.ok(spec.additionalPrior.includes(saunaTimetableKey(old)));
  const r=saunaHours({...spec,proof:saunaDocument(doc).digest,supplement:{...spec.supplement,proof:saunaDocument(adopted).digest}}),result=r.parse(doc,source,r.id,adopted);
  assert.equal(r.ownsPrevious(old,result,new Date(source.checkedAt)),true);
  assert.ok(result.hours.every(h=>h.week.every(v=>Array.isArray(v)&&v.length===0)));
  old.exceptions.pop();
  assert.equal(r.ownsPrevious(old,result,new Date(source.checkedAt)),false);
});

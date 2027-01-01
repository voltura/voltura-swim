import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
const now="2026-12-31T12:00:00Z";
const html="<title>Named public programme</title><article>Sauna and cold water</article>",extra="<title>Public access</title><article>Lake and pier</article>";
function parsed(id){
  const review=saunaReviews.find(r=>r.id===id);
  assert.ok(review,id);
  const route=saunaHours({...review,proof:saunaDocument(html).digest,...(review.supplement&&{supplement:{...review.supplement,proof:saunaDocument(extra).digest}})});
  const src={url:route.url,checkedAt:now};
  const data=route.parse(html,src,id,extra);
  if(review.supplement)assert.throws(()=>route.parse(html,src,id,extra+"<p>Closed</p>"));
  return data;
}
test("Toijala public sauna and avanto keeps dated holiday sessions, no extra days",()=>{
  const p=parsed("fi-toijalan-sataman-sauna-akaa");
  assert.ok(p.hours.filter(h=>h.kind==="swim").every(h=>h.facilityOnly===undefined));
  assert.deepEqual(hoursFor(p,p.hours[1],"2026-12-31","fi"),[{start:1080,end:1320}]);
  assert.deepEqual(hoursFor(p,p.hours[1],"2027-01-02","fi"),[{start:1080,end:1260}]);
  assert.equal(hoursFor(p,p.hours[0],"2027-01-06","fi"),null);
});
test("Myllysaari independently verifies water access and keeps men's/women's schedule and mixed holidays",()=>{
  const p=parsed("fi-myllysaaren-sauna-lappeenranta");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.equal(p.hoursSupplement.url,"https://livelife.fi/sauna-avanto/");
  assert.deepEqual(p.hours[0].week[0],[{start:900,end:1260,restricted:true,note:"Miesten vuoro"}]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[{start:900,end:1260}]);
});
test("Kovero known winter swimming does not imply summer water hours or unknown men's end time",()=>{
  const p=parsed("fi-koveron-nuorisoseuran-avantosauna-joensuu");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[6],[{start:960,end:1110,restricted:true,note:"Naisten vuoro"}]);
  assert.equal(p.hours[1].facilityOnly,true);
});
test("Halkoniemi current operator closes the named public electric sauna Fridays and Jan 1, not the members-only smoke sauna",()=>{
  const p=parsed("fi-halkoniemen-sauna-nokia");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.equal(p.hours[0].label,"Yleiset sähkösaunan vuorot");
  assert.deepEqual(p.hours[0].week[4],[]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-08","fi"),[]);
  assert.ok(p.hours[1].week.every(day=>day===null));
  assert.deepEqual(p.hours[0].week[1],[{start:780,end:900,restricted:true,note:"Naisten vuoro"},{start:900,end:1380}]);
  const review=saunaReviews.find(r=>r.id==="fi-halkoniemen-sauna-nokia");
  const route=saunaHours({...review,proof:saunaDocument(html).digest});
  const old=structuredClone(p);
  old.hours[0].week[4]=null;
  old.exceptions=old.exceptions.map(e=>e.from==="2027-01-01"?{from:e.from,to:e.to,unconfirmed:true}:e);
  old.sources={hours:{url:review.url,checkedAt:"2026-12-31T21:45:57.953Z"}};
  assert.ok(review.currentPrior.includes(saunaTimetableKey(old)));
  assert.equal(route.ownsPrevious(old,p,new Date("2027-01-01T20:10:00Z")),true);
  old.hours[0].week[1][0].end=890;
  assert.equal(route.ownsPrevious(old,p,new Date("2027-01-01T20:10:00Z")),false);
});
test("Saunakeidas public sauna and water requires a booked 90-minute session",()=>{
  const p=parsed("fi-saunakeidas-joensuu");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[0],[{start:480,end:1350,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.match(p.hours[0].notes[0],/90 minuutin/u);
});
test("Harjun Portti water-only daily service remains clock-unknown, named sauna+water is timed",()=>{
  const p=parsed("fi-harjun-portti-saunaranta-savonlinna");
  assert.ok(p.hours.filter(h=>h.kind==="swim").every(h=>h.facilityOnly===undefined));
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[{start:720,end:1200}]);
  assert.deepEqual(p.hours[1].week[0],[{start:840,end:1080}]);
  assert.equal(p.hours[2].label,"Talviuinti ilman saunaa");
  assert.ok(p.hours[2].week.every(d=>d===null));
});

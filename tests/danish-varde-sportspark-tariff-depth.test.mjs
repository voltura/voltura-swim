import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
test("Sportium's new unified tariffs begin at local New Year and converge from each exact earlier edition",()=>{
  const [old,next]=nordicTicketReviews.get("dk-sportium-svoemmehal");
  const before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
  const s={id:old.sectionId,admission:[structuredClone(old.previous)]};
  assert.ok(recordNordicTicket(s,old,{url:old.url,checkedAt:before},true));
  assert.ok(s.admission[0].prices.some(t=>t.includes("Morgensvømning/søndag aften alle aldersgrupper")));
  assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:before},true),false);
  assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:after},true),false);
  for(const prior of [s.admission[0],...next.previousAlternatives]){
    const item={id:next.sectionId,admission:[structuredClone(prior)]};
    assert.ok(recordNordicTicket(item,next,{url:next.url,checkedAt:after},true));
    assert.ok(item.admission[0].prices.some(t=>t.includes("20 ture")));
    assert.ok(!item.admission[0].prices.some(t=>t.includes("Morgensvømning")));
    assert.ok(item.admission[0].terms.some(t=>t.includes("Gamle abonnementer fortsætter")));
    assert.ok(isSupersededNordicTicket(item,old.previous));
    const independent={id:item.id,admission:[{...prior,prices:["Independent"]}]};
    assert.equal(recordNordicTicket(independent,next,{url:next.url,checkedAt:after},true),false);
  }
});
test("Sportspark's additive dimensions preserve independent temperatures and lanes",()=>{
  const tariff=nordicTicketReviews.get("dk-sportspark-blaavandshuk")[0],ticket={id:tariff.sectionId,admission:[tariff.previous]};
  assert.ok(recordNordicTicket(ticket,tariff,{url:tariff.url,checkedAt:tariff.checkedAt},true));
  assert.equal(recordNordicTicket(ticket,tariff,{url:tariff.url,checkedAt:"2027-04-30T22:00:00Z"},true),false);
  const r=nordicPoolReviews.get("dk-sportspark-blaavandshuk").at(-1);
  const temp={url:r.url,checkedAt:"2026-12-30T04:22:00.851Z"},lane={url:"https://example.org/independent",checkedAt:"2026-12-11T09:00:00.000Z"};
  const s={id:r.sectionId,sources:{poolMeasurements:structuredClone(r.geometryPriorSource)},pools:structuredClone(r.geometryPrior)};
  Object.assign(s.pools[0],{temperature:[27,27],temperatureSource:temp,lanes:5,lanesSource:lane});
  const at={url:r.url,checkedAt:r.checkedAt};
  assert.ok(recordNordicPoolReview(s,r,at,true));
  assert.deepEqual(s.pools.map(p=>p.depth),[[1.2,3.8],[0.6,0.85],[0.25,0.25],undefined]);
  assert.deepEqual(s.pools[0].temperatureSource,temp);assert.deepEqual(s.pools[0].lanesSource,lane);
  const replay=JSON.stringify(s);assert.ok(recordNordicPoolReview(s,r,at,true));assert.equal(JSON.stringify(s),replay);
  const reject={id:r.sectionId,sources:{poolMeasurements:r.geometryPriorSource},pools:structuredClone(r.geometryPrior)};
  reject.pools[0].width=10;assert.equal(recordNordicPoolReview(reject,r,at,true),false);
});

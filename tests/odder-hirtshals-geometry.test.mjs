import test from "node:test";
import assert from "node:assert/strict";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const ids=["dk-spektrum-odder-svoemmehal","dk-hirtshals-svoemmehal"];
for(const id of ids)test(id+" fills only the exact prior pool geometry, preserves unrelated measurements",()=>{
  const r=nordicPoolReviews.get(id).find(x=>x.geometryPrior);
  const independent={url:"https://example.org/verified",checkedAt:"2026-12-30T12:00:00Z"};
  const source={url:r.url,checkedAt:"2026-12-31T18:00:00Z"};
  const s={id,sources:{poolMeasurements:structuredClone(r.geometryPriorSource)},pools:r.geometryPrior.map(x=>({...x,temperature:[28,28],temperatureSource:independent}))};
  s.pools[0].lanes=6;s.pools[0].lanesSource=independent;
  for(const mutate of [x=>{x.pools[0].width=99},x=>{x.sources.poolMeasurements.url="https://example.org/other"},x=>{x.pools.push({name:"Other",kind:"lap"})}]){
    const bad=structuredClone(s);mutate(bad);const original=structuredClone(bad);assert.equal(recordNordicPoolReview(bad,r,source,true),false);assert.deepEqual(bad,original);
  }
  assert.ok(recordNordicPoolReview(s,r,source,true));
  assert.equal(s.pools[0].width,12.5);assert.deepEqual(s.pools[0].lanesSource,independent);
  assert.ok(s.pools.every(x=>x.temperatureSource===independent));
  const prior=structuredClone(s);assert.ok(recordNordicPoolReview(s,r,source,true));assert.deepEqual(s,prior);
});
for(const id of ["dk-spektrum-odder-svoemmehal","dk-dronning-ingrid-hallerne"])test(id+" current full tariff keeps independent offers",()=>{
  const r=nordicTicketReviews.get(id).find(x=>x.previous);
  const source={url:r.url,checkedAt:"2026-12-31T18:00:00Z"},s={id,admission:[structuredClone(r.previous)]};
  assert.ok(recordNordicTicket(s,r,source,true));
  assert.ok(s.admission[0].prices.length>3);
  s.admission[0].prices=["Independent price"];assert.equal(recordNordicTicket(s,r,source,true),false);
});

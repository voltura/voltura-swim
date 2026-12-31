import test from "node:test";
import assert from "node:assert/strict";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

test("Gladsaxe public pool's exact old layout gains measured depth but no different independent temperature or depth is overwritten",()=>{
  const id="dk-gladsaxe-svoemmehal",r=nordicPoolReviews.get(id).find(x=>x.priorLayout),prior={url:r.url,checkedAt:r.priorLayout.checkedAt};
  const s={id,sources:{poolMeasurements:prior},pools:[
    {name:"50 m bassin",kind:"lap",length:50,swimLength:25,temperature:[26.5,27],temperatureSource:prior},
    {name:"Lille varmvandsbassin",kind:"leisure",length:5,width:2.5,depth:[0,0.5],temperature:[33,33],temperatureSource:prior},
    {name:"Stort varmvandsbassin",kind:"leisure",length:8,width:3,depth:[1.4,1.4],temperature:[33,33],temperatureSource:prior}
  ]};
  const fresh={url:r.url,checkedAt:"2026-12-31T14:00:00Z"};
  const bad=structuredClone(s);bad.pools[0].temperatureSource={url:"https://example.org/other",checkedAt:prior.checkedAt};assert.equal(recordNordicPoolReview(bad,r,fresh,true),false);
  const altered=structuredClone(s);altered.pools[0].depth=[1,4];assert.equal(recordNordicPoolReview(altered,r,fresh,true),false);
  assert.ok(recordNordicPoolReview(s,r,fresh,true));assert.deepEqual(s.pools[0].depth,[0.9,4.2]);assert.equal(s.pools[0].swimLength,25);
});
for(const id of ["dk-gladsaxe-svoemmehal","dk-bagsvaerd-svoemmehal","dk-gladsaxe-friluftsbad"])test(id+" tariff expansion replaces only the exact prior rate",()=>{
  const r=nordicTicketReviews.get(id).find(x=>x.previous),s={id,admission:[structuredClone(r.previous)]},fresh={url:r.url,checkedAt:"2026-12-31T14:00:00Z"};
  assert.ok(recordNordicTicket(s,r,fresh,true));assert.ok(s.admission[0].prices.length>r.previous.prices.length);
  s.admission[0].prices=["Independent offer"];assert.equal(recordNordicTicket(s,r,fresh,true),false);
});

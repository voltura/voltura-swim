import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
test("Vana Spa Kiruna has both known pools and belongs in the mixed indoor/outdoor filter",()=>{
  const v=venues.find(v=>v.id==="vana-spa-kiruna");
  assert.equal(v.environment,"mixed");
  assert.deepEqual(v.pools.map(p=>p.name),["Infinitypool utomhus","Uppvärmd inomhuspool"]);
  assert.ok(v.visit.links.some(l=>l.url==="https://www.elite.se/hotell/kiruna/elite-hotel-frost/"&&l.title==="Inomhus- och utomhuspoolerna vid Vana Spa"));
  assert.equal(v.reservationOnly,true);
});

test("Loka Brunn includes the five separately described outdoor pools without guessing their dimensions",()=>{
  const v=venues.find(v=>v.id==="loka-brunn-vattensalongen");
  assert.equal(v.environment,"mixed");
  assert.deepEqual(v.pools.slice(-2),[{name:"Större utomhuspooler",kind:"leisure",quantity:3},{name:"Mindre utomhuspooler",kind:"leisure",quantity:2}]);
  assert.ok(v.visit.notes.some(n=>n.includes("Utomhusbassängerna är stängda vid −15 °C")));
});

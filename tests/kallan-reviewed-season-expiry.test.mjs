import { parseRegistered } from "../scripts/registered.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(x=>x.id==="kallan-hotell-spa");
const page='<main><h1>VÅR RELAXAVDELNING</h1><p>Öppettider för daggäster: 13:00–18:00</p></main>';
test("Källan day guest copy does not establish a new yearly edition",()=>{
  const read=t=>parseRegistered(venue,page,page,t,t+"T08:45:00Z").sections[0];
  const current=read("2026-12-13");
  assert.equal(current.hours[0].validTo,"2026-12-31");
  for(const date of ["2027-01-01","2027-01-04"]){
    const future=read(date);
    assert.deepEqual(future.hours,[]);
    assert(future.reservationOnly);
    assert.equal(future.sources.hours.checkedAt,"");
  }
});

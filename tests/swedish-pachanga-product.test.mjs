import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import { importRegistered } from "../scripts/registered.mjs";

const id="jacyz-pachanga-pool-club", venue=venues.find(v=>v.id===id);
const operator='<main><h1>Pachanga Pool Club</h1><p>Öppettider: 08:45–22:30</p><p>BOKA DAGSPA</p></main>';
const product='<link rel="canonical" href="'+venue.url+'"><main><div class="bv:flex-1"><h1>ENTRÉ POOL CLUB &amp; SPA – från 195kr</h1>'+
  'Välkommen till Pachanga Pool Club &amp; Spa.<br>Lån av badrock, tofflor och handduk ingår. Tillgång till gym.<div>Datum</div></div></main>';
const safe=async (_label,f)=>{try{return await f()}catch{return undefined}};
const today="2026-12-13", earlier=today+"T04:30:01Z", later=today+"T05:30:01Z";
async function run(html, prior=[], now=earlier){
  const read=async url=>{
    if(url===venue.hoursUrl) return operator;
    if(url===venue.url && html) return html;
    throw Error("HTTP 503");
  };
  return (await importRegistered(read,safe,{facilities:structuredClone(prior)},now,today)).filter(value=>value.id===id);
}

test("Pachanga captures gym access only from the verified public product and preserves booking scope", async ()=>{
  const first=await run(product);
  assert.equal(first.length,1);
  const section=first[0].sections[0];
  assert.deepEqual(section.amenities.gym,{available:true,source:{url:venue.url,checkedAt:earlier}});
  assert.equal(section.reservationOnly,true);
  assert(section.visit.notes.some(note=>note.includes("annonseras från 195 kr")));
  assert(section.visit.notes.some(note=>note.includes("Gym ingår när du bokar")));
  assert.equal((await run(product.replace(venue.url,"https://example.test/")))[0].sections[0].amenities.gym.available,null);
  assert.equal((await run(product.replace("Tillgång till gym.","Tillgång endast för hotellgäster.")))[0].sections[0].amenities.gym.available,null);
  const offline=(await run(undefined,first,later))[0].sections[0];
  assert.deepEqual(offline.amenities.gym,section.amenities.gym);
  assert(offline.visit.notes.some(note=>note.includes("annonseras från 195 kr")));
  assert.deepEqual(offline.hours.map(group=>group.week),section.hours.map(group=>group.week));
});

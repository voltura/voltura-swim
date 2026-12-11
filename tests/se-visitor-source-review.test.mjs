import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import accessibility from "../data/accessibility-sources.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import { hoursFor } from "../src/availability.ts";

const waterpark = venues.find(v=>v.id==="barnens-gard-vattenland");
const stamp = "2026-12-11T21:38:00Z";
const day = "2026-12-11";
const fixture = '<main><p>Poolfloden</p><p>Vattenlandets attraktioner stänger kl. 17.45.</p>'+
  '<p>Samtliga attraktioner i vattenlandet stänger 15 minuter innan parken stänger.</p></main>'+
  '<footer><div class="text"><h1>Öppettider - 2027</h1><p>12 juni till 15 augusti 10:00–18:00</p>'+
  '<p>Midsommarafton har vi stängt!</p></div></footer>';

test("Barnens Gård requires the water-specific cutoff and keeps the existing season",()=>{
  const [s]=parseRegistered(waterpark,fixture,undefined,day,stamp).sections;
  const [hours]=s.hours;
  assert.equal(hours.validFrom,"2027-06-12");
  assert.equal(hours.validTo,"2027-08-15");
  assert.deepEqual(hoursFor(s,hours,"2027-07-12"),[{start:600,end:1065}]);
  assert.deepEqual(hoursFor(s,hours,"2027-06-25"),[]);
  assert.equal(s.closure.to,"2027-06-11");
  const [updated]=parseRegistered(waterpark,fixture.replace("17.45","17.40").replace("15 minuter","20 minuter"),undefined,day,stamp).sections;
  assert.deepEqual(hoursFor(updated,updated.hours[0],"2027-07-12"),[{start:600,end:1060}]);
  for(const html of [fixture.replace("17.45","17.55"),fixture.replace("Vattenlandets attraktioner","Kiosken"),fixture.replace("Samtliga attraktioner i vattenlandet","Endast rutschkanan")]){
    assert.throws(()=>parseRegistered(waterpark,html,undefined,day,stamp),/water closing time/);
  }
});

test("Barnens Gård toilet evidence is scoped to the pool area and retains its prior proof on failure",async()=>{
  const make=()=>({id:waterpark.id,amenities:{accessible:{available:null}}});
  const section=make();
  const run=(s,html,previous,at)=>refreshReviewedAccessibility([{name:waterpark.name,sections:[s]}],accessibility,previous,
    async()=>html,async(_,read)=>html ? read() : undefined,at);
  const old=new Map();
  await run(section,"<main><p>Ja, tillgänglighetsanpassade toaletter finns vid poolområdet och i huvudbyggnaden.</p></main>",old,stamp);
  assert.equal(section.amenities.accessible.available,true);
  assert.match(section.visit.notes.join(" "),/toaletter finns vid poolområdet/iu);
  assert.doesNotMatch(section.visit.notes.join(" "),/120|bassänglyft|ramp/iu);
  const fallback=make();
  await run(fallback,"",new Map([[waterpark.id,section]]),"2026-12-12T08:00:00Z");
  assert.deepEqual(fallback.amenities.accessible,section.amenities.accessible);
  const unscoped=make();
  await run(unscoped,"<main><p>Tillgänglighetsanpassade toaletter finns vid parkeringen.</p></main>",old,stamp);
  assert.equal(unscoped.amenities.accessible.available,null);
});

test("Färna virtual water classes require explicit day-spa inclusion",async()=>{
  const target=venues.find(v=>v.id==="farna-herrgard-spa");
  const [rule]=target.spaAmenityPages.filter(x=>x.keys.includes("classes"));
  const body=text=>"<main><p>"+text+"</p></main>";
  const section={amenities:{classes:{available:null},gym:{available:true}}};
  const get=(html,previous)=>refreshSpaAmenities(section,previous,{...target,spaAmenityPages:[rule]},
    async()=>html,async(_,read)=>html?read():undefined,stamp);
  const checked=await get(body("Hydrohex passen ingår för boendegäster, dagspa gäster samt (de som innehar årskort i mån av plats.)"));
  assert.equal(checked.classes.available,true);
  assert.equal(checked.classes.source.url,rule.url);
  assert.deepEqual(checked.gym,section.amenities.gym);
  const changed=await get(body("Hydrohex passen ingår för boendegäster och privatpersoner."));
  assert.equal(changed.classes.available,null);
  assert.deepEqual((await get("",{amenities:checked})).classes,checked.classes);
});

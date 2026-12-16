import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import venues from "../data/registered-venues.json" with { type: "json" };
import { reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";

test("Lycksele café evidence is scoped to the swim hall's service description",()=>{
  const venue=venues.find(x=>x.id==="lycksele-simhall"), rule=venue.amenitiesPages[0];
  const checked = message=>{
    const $=load('<div class="paragraph"><strong>Servering</strong><span>'+message+'</span></div>');
    return reviewedAmenityOffers($(rule.selector).toArray().map(node=>$(node).text()),venue.name,rule).cafe;
  };
  assert.deepEqual(checked("På simhallen finns en enklare servering där du kan köpa varmkorv, toast, fika, godis och glass."),{available:true});
  assert.equal(checked("På bowlinghallen finns en enklare servering där du kan köpa varmkorv, toast, fika, godis och glass."),undefined);
});
test("Harge stores the weather-dependent 27°C estimate without changing the children's pool",()=>{
  const venue=venues.find(x=>x.id==="hargebadets-utomhuspool"), cfg=venue.poolTemperatures;
  const source={url:venue.url,checkedAt:"2026-12-16T13:08:00Z"};
  const section={pools:structuredClone(venue.pools)};
  section.pools[0].temperature=[27,27];
  refreshNamedPoolTemperatures(section,undefined,cfg,"<main><p>Poolen förväntas hålla cirka 27 grader beroende på väder och vind.</p></main>",source);
  assert.equal(section.pools[0].temperature,undefined);
  assert.equal(section.pools[0].temperatureApproximate,27);
  assert.equal(section.pools[1].temperatureApproximate,undefined);
});

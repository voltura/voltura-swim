import assert from "node:assert/strict";
import test from "node:test";
import registry from "../data/registered-venues.json" with { type: "json" };
import {refreshNamedPoolTemperatures} from "../scripts/registered-pool-details.mjs";

test("Riviera keeps approximate indoor and seated outdoor temperatures separate", () => {
  const venue=registry.find(item=>item.id==="hotel-riviera-strand-poolhus");
  const config=venue.poolTemperatures, url=config.url;
  const stamp={url,checkedAt:"2026-12-14T01:54:00Z"};
  const next={url,checkedAt:"2026-12-14T02:24:00Z"};
  const indoors="<li><strong>Inomhuspool med bubbelhörna.</strong> Poolen är ca 20×8 meter och håller ca 31°C.</li>";
  const outdoors="<li><strong>Två varma japanska utomhusbad.</strong> Sittbad med stilla varmt vatten. Ca 37°C.</li>";
  const html=(indoor)=>"<main><ul>"+indoor+outdoors+"<li>Plaskpool för barn.</li></ul></main>";
  const section=()=>({pools:structuredClone(venue.pools)});
  const current=section();
  refreshNamedPoolTemperatures(current,undefined,config,html(indoors),stamp);
  assert.deepEqual(current.pools.map(p=>[p.temperatureApproximate,p.temperature,p.temperatureSource]),[
    [31,undefined,stamp],[37,undefined,stamp],[undefined,undefined,undefined],
  ]);
  const unavailable=section();
  refreshNamedPoolTemperatures(unavailable,current,config,undefined,next);
  assert.deepEqual(unavailable,current);
  const unreadableIndoor=section();
  refreshNamedPoolTemperatures(unreadableIndoor,current,config,html(""),next);
  assert.equal(unreadableIndoor.pools[0].temperatureApproximate,undefined);
  assert.equal(unreadableIndoor.pools[1].temperatureApproximate,37);
  assert.deepEqual(unreadableIndoor.pools[1].temperatureSource,next);
});

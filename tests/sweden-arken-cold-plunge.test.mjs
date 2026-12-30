import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";

const venue = venues.find(v => v.id === "arken-art-garden-spa");
const config = venue.poolTemperatures.find(c => c.prefixes.Kallkar);
const section = () => ({pools: structuredClone(venue.pools)});
const source = {url: config.url, checkedAt: "2026-12-13T21:34:00Z"};
const wrap = (heading, temperature) => '<main><div class="wp-block-group"><h3>' + heading +
  '</h3><p>Temperatur ca ' + temperature + ' grader</p></div></main>';

test("Arken Kallkar uses only its own water temperature, including last-good on outage", () => {
  const fresh = section();
  refreshNamedPoolTemperatures(fresh, undefined, config,
    wrap("Naturstensbastu", "45") + wrap("Kallkar", "4–7"), source);
  assert.deepEqual(fresh.pools.find(p => p.name === "Kallkar").temperatureRangeApproximate, [4,7]);
  assert.ok(fresh.pools.filter(p => p.name !== "Kallkar").every(p => p.temperature === undefined));

  const fallback = section();
  refreshNamedPoolTemperatures(fallback, fresh, config, undefined, {...source,checkedAt:"2026-12-14T09:00:00Z"});
  assert.deepEqual(fallback.pools, fresh.pools);

  const unrelated = section();
  refreshNamedPoolTemperatures(unrelated, undefined, config, wrap("Naturstensbastu", "45"), source);
  assert.equal(unrelated.pools.find(p => p.name === "Kallkar").temperatureRangeApproximate, undefined);
});

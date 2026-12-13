import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";

const venue = venues.find(v => v.id === "hagabadet-orebro");
const cfg = venue.poolTemperatures;
const make = () => ({pools: structuredClone(venue.pools)});
const source = {url: cfg.url, checkedAt: "2026-12-13T21:24:00Z"};

test("Haga's approximate splash pool reading does not overwrite the lap pool or survive a venue mismatch", () => {
  const page = '<link rel="canonical" href="' + source.url + '"><main><ul>' +
    '<li>25 meters-bassäng med en temperatur på 30 grader. Varje torsdag är det 34 grader.</li>' +
    '<li>Plaskbassäng med temperatur på cirka 32 grader och vattendjup på 20 cm.</li></ul></main>';
  const before = make();
  refreshNamedPoolTemperatures(before, undefined, cfg, page, source);
  assert.deepEqual(before.pools.find(p => p.kind === "lap"), venue.pools.find(p => p.kind === "lap"));
  assert.deepEqual(before.pools.find(p => p.name === "Plaskbassäng"), {
    name: "Plaskbassäng", kind: "leisure", temperatureApproximate: 32, temperatureSource: source
  });
  const outage = make();
  refreshNamedPoolTemperatures(outage, before, cfg, undefined, {...source,checkedAt:"2026-12-14T09:00:00Z"});
  assert.deepEqual(outage.pools, before.pools);
  const mismatch = make();
  refreshNamedPoolTemperatures(mismatch, before, cfg, page.replace(source.url,source.url.replace("haga","eyra")), source);
  assert.equal(mismatch.pools.find(p => p.name === "Plaskbassäng").temperatureApproximate, undefined);
});

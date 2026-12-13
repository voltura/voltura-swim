import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";

const venue = venues.find(v => v.id === "sunne-sommarland");
const name = "Varma källor";
const cfg = venue.poolTemperatures.find(c => c.prefixes[name]);
const makeSection = () => ({pools: structuredClone(venue.pools)});
const source = {url: cfg.url, checkedAt: "2026-12-13T20:59:00Z"};
const set = (title, water) => '<li class="attraction-cards-block__item"><div><h3 class="attraction-cards-block__item__title">' + title +
  '</h3><div class="attraction-cards-block__item__content">I de varma källorna är vattnet ' + water + ' och hit kan du gå för att värma dig.</div></div></li>';

test("Sunne warm springs get only their own range and preserve it on outage", () => {
  const section = makeSection();
  refreshNamedPoolTemperatures(section, undefined, cfg, set("Barnpool", "29 grader") + set(name, "36-37 grader"), source);
  const springs = section.pools.find(p => p.name === name);
  assert.deepEqual(springs, {name,kind:"leisure",temperature:[36,37],temperatureSource:source});
  assert.ok(section.pools.filter(p => p.name !== name).every(p => p.temperature === undefined));

  const next = makeSection();
  refreshNamedPoolTemperatures(next, section, cfg, undefined, {...source,checkedAt:"2026-12-14T09:00:00Z"});
  assert.deepEqual(next.pools.find(p => p.name === name), springs);

  const unrelated = makeSection();
  refreshNamedPoolTemperatures(unrelated, section, cfg, set("Annan attraktion", "41 grader"), source);
  assert.equal(unrelated.pools.find(p => p.name === name).temperature, undefined);
});

import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import {refreshNamedPoolTemperatureMinimums} from "../scripts/registered-pool-details.mjs";
const venue=venues.find(v=>v.id==="lonsboda-simhall"),config=venue.poolTemperatureMinimums;
const source={url:config.url,checkedAt:"2026-12-13T22:02:00Z"};
const wrap=text=>"<main><p>"+text+"</p></main>";
const section=()=>({pools:structuredClone(venue.pools)});
test("Lönsboda teaching pool exposes a minimum, not a guessed exact temperature",()=>{
  const fresh=section();
  refreshNamedPoolTemperatureMinimums(fresh,undefined,config,
    wrap("I 25 metersbassängen har vi en vattentemperatur på ca 28 grader. I undervisningsbassängen är det alltid minst 33 grader varmt."),source);
  assert.deepEqual(fresh.pools[0].temperature,[28,28]);
  assert.equal(fresh.pools[0].temperatureMinimum,undefined);
  assert.deepEqual(fresh.pools[1],{name:"Undervisningsbassängen",kind:"teaching",temperatureMinimum:33,temperatureMinimumSource:source});
  const outage=section();
  refreshNamedPoolTemperatureMinimums(outage,fresh,config,undefined,{...source,checkedAt:"2026-12-14T09:00:00Z"});
  assert.deepEqual(outage,fresh);
  const unrelated=section();
  refreshNamedPoolTemperatureMinimums(unrelated,undefined,config,wrap("I spaets bubbelpool är det alltid minst 33 grader varmt."),source);
  assert.equal(unrelated.pools[1].temperatureMinimum,undefined);
});

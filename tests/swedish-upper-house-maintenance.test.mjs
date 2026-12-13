import {load} from "cheerio";
import assert from "node:assert/strict";
import test from "node:test";
import {upperHouseMaintenance} from "../scripts/upper-house-maintenance.mjs";

const url = "https://upperhouse.se/spa/oppettider/";
const html = `<head><link rel="canonical" href="${url}"></head><main><h2>Underhållsarbete 21–25 februari</h2>
<p>Upper House Spa stänger för planerat underhållsarbete söndagen den 21 februari kl. 20.00 och öppnar åter torsdagen den 25 februari kl. 15.00.</p>
<p>Under perioden är hela spaavdelningen, inklusive gym, relaxavdelning och omklädningsrum, stängd. Inga behandlingar eller träningsklasser erbjuds.</p></main>`;
const hours = { label:"Spa", kind:"swim", week:Array.from({length:7},(_,i)=>[{start:540,end:i===6?1260:1200}]) };
const run = (page=html, today="2026-12-13", prior) => upperHouseMaintenance(load(page),{url},today,prior,hours);

test("Upper House uses a single dated maintenance period with partial Sunday and Thursday openings",()=>{
  const existing=run();
  assert.deepEqual(existing.exceptions.map(e=>[e.from,e.to,e.intervals]),[
    ["2027-02-21","2027-02-21",[{start:540,end:1200}]],["2027-02-22","2027-02-24",[]],
    ["2027-02-25","2027-02-25",[{start:900,end:1200}]],
  ]);
  assert.equal(existing.notices.length,1);
  assert.deepEqual(run(html,"2027-02-26"),{exceptions:[],notices:[]});
  assert.deepEqual(run(html,"2028-02-19"),{exceptions:[],notices:[]});
});

test("Upper House ignores conflicting or foreign notices and preserves the verified edition on broken data",()=>{
  const broken=html.replace("torsdagen","fredagen");
  assert.deepEqual(run(broken),{exceptions:[],notices:[]});
  assert.deepEqual(run(html.replace(url,"https://example.test/")),{exceptions:[],notices:[]});
  const existing=run();
  assert.deepEqual(run(broken,"2026-12-13",{...existing,sources:{hours:{url}}}),existing);
});

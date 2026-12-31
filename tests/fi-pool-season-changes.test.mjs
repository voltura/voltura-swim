import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {poolSeasonChangeRoute} from "../scripts/fi-pool-season-changes.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now=new Date("2026-12-31T14:40:00Z");
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const html="<title>Pool</title><article>Reviewed season programme</article>";
function resultFor(id){
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];
  // Current public SaniFani snapshot no longer has the old seed closure notice.
  if(id==="fi-kylpyla-sanifani")delete s.closure;
  const base=nordicRoute("fi",f,now,false).finnish,route=poolSeasonChangeRoute(base,now,saunaDocument(html).digest);
  const source={url:route.url,checkedAt:now.toISOString()},p=route.parse(html,source,id);
  assert.equal(route.matches(f,s),true);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(route.ownsPrevious(s,p,now),true);
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.throws(()=>route.parse(html+"<p>New closure</p>",source,id));
  const hours=(date,kind="swim")=>hoursFor(s,s.hours.find(g=>g.kind===kind&&g.validFrom<=date&&g.validTo>=date),date,"fi");
  return {s,hours};
}
test("SaniFani pool-only period, full closure through February 1 and verified pool reopening only",()=>{
  const {s,hours}=resultFor("fi-kylpyla-sanifani");
  assert.deepEqual(hours("2026-12-31"),[{start:600,end:1185}]);
  assert.deepEqual(hours("2027-01-13"),[{start:840,end:1185}]); // no morning swimming
  assert.deepEqual(hours("2027-01-16"),[{start:600,end:1065}]);
  assert.deepEqual(hours("2027-02-01"),[]);
  assert.deepEqual(hours("2027-02-03"),[{start:420,end:525},{start:840,end:1185}]);
  assert.deepEqual(hours("2027-02-06","entry"),[{start:600,end:1020}]);
  assert.match(s.hours.find(g=>g.validFrom==="2027-02-02").notes[0],/kylpylän uudelleenavauspäivää ei/);
});
test("Heinola spring and summer closure, cashier cutoff and nonpublic morning pass programme kept distinct",()=>{
  const {s,hours}=resultFor("fi-heinolan-uimahalli");
  assert.deepEqual(hours("2027-03-26"),[]);
  assert.equal(hours("2027-03-27"),null);
  assert.deepEqual(hours("2027-03-29","entry"),[{start:600,end:900}]);
  assert.deepEqual(hours("2027-05-04"),[{start:480,end:810}]);
  assert.deepEqual(hours("2027-05-07"),[]);
  assert.equal(hours("2027-05-06"),null);
  assert.deepEqual(hours("2027-05-09"),[]);
  assert.deepEqual(hours("2027-08-15"),[]);
  assert.match(s.hours[0].notes[0],/vain sarjakortilla/);
});

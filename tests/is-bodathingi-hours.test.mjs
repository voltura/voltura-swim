import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {icelandPools} from "../scripts/iceland-pool-hours-registry.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaugin-bodathingi",f=seed.facilities.find(f=>f.id===id),s=f.sections[0],p=icelandPools.find(p=>p.id===id);
const source={url:p.url,checkedAt:"2026-12-31T12:31:00Z"};
test("Senior pool collector owns exact restricted schedule only",()=>{
 assert.ok(p.destination(f,s));assert.ok(p.owns(s,source));assert.equal(p.destination(f,{...s,address:"Other site"}),false);
 for(const change of [t=>{t.hours[0].week[0][0].restricted=false;},t=>{t.sources.hours.url="https://example.org/other";},t=>{t.sources.hours.checkedAt="2027-01-01T00:00:00Z";},t=>{t.closure={ongoing:true};}]){
  const other=structuredClone(s);change(other);assert.equal(p.owns(other,source),false);
 }
 assert.throws(()=>p.parse("<main>13:30-16:00</main>",source,id),/changed|Missing or ambiguous/);
});
test("Live municipal senior timetable never creates unrestricted or confirmed Jan4 swimming",{skip:process.env.IS_BODATHINGI_HOURS_LIVE!=="1"},async()=>{
 const result=p.parse(await fetchNordicSource(p.url),source,id);
 assert.deepEqual(result.hours[0].week,s.hours[0].week);
 assert.equal(result.hours[0].facilityOnly,true);assert.ok(result.hours[0].week.flat().every(x=>x.restricted===true));
 assert.deepEqual(result.exceptions,[{from:"2027-01-04",to:"2027-01-04",kind:"swim",unconfirmed:true}]);
 assert.ok(p.owns({...s,...result,sources:{...s.sources,hours:source}},source));
});

import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {load} from "cheerio";
import {icelandPools} from "../scripts/iceland-pool-hours-registry.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";

const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-reykjavik-edition-spa",p=icelandPools.find(p=>p.id===id);
const f=seed.facilities.find(f=>f.id===id),s=f.sections[0],source={url:p.url,checkedAt:"2026-12-31T17:40:15.765Z"};
test("EDITION successor source owns only the exact empty spa schedule",()=>{
  assert.equal(p.destination(f,s),true);assert.equal(p.owns(s,source),true);
  assert.equal(p.destination(f,{...s,address:"Other property"}),false);
  for(const change of [s=>{s.sources.hours.url="https://example.org/other";},s=>{s.hours.push({kind:"entry"});},s=>{s.closure={ongoing:true};}]) {
    const other=structuredClone(s);change(other);assert.equal(p.owns(other,source),false);
  }
  for(const checkedAt of ["2026-12-31T17:39:00Z","2027-02-01T00:00:00Z"])
    assert.throws(()=>p.parse("",{...source,checkedAt},id),/edition/);
  assert.throws(()=>p.parse("<main>Appointment required Hours Everyday: 10:00 AM-8:00 PM</main>",source,id),/changed|missing|ambiguous/i);
});
test("Live EDITION public modal provides only appointment facility hours; rejects stale/altered modal", {skip:process.env.IS_EDITION_SPA_HOURS_LIVE!=="1"},async()=>{
  const html=await fetchNordicSource(p.url),result=p.parse(html,source,id);
  assert.equal(result.hours[0].facilityOnly,true);
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[{start:600,end:1200}]));
  assert.ok(result.hours[1].week.every(x=>x===null));
  assert.ok(result.exceptions.length===4&&result.exceptions.every(x=>x.unconfirmed===true&&x.intervals===undefined));
  const replay={...s,...result,sources:{...s.sources,hours:source}};
  assert.equal(p.owns(replay,source),true);
  assert.equal(p.owns(replay,{...source,checkedAt:"2026-12-31T17:40:14Z"}),false);
  const htmlChanged=html.replace("10:00 AM-8:00 PM","10:00 AM-9:00 PM");
  assert.notEqual(htmlChanged,html);assert.throws(()=>p.parse(htmlChanged,source,id),/Changed/);
  for(const mode of ["disabled","mismatch","hidden"]){
    const $=load(html),b=$('button[data-modal-action="modalNumber-6800105"]');
    assert.equal(b.length,1);
    if(mode==="disabled")b.attr("disabled","");
    if(mode==="mismatch")b.attr("data-modal-action","otherModal");
    if(mode==="hidden")b.attr("hidden","");
    assert.throws(()=>p.parse($.html(),source,id),/Changed/);
  }
});

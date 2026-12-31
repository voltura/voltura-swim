import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { akranesHolidayVenues, akranesHolidayUrl, akranesPosterUrl, fetchAkranesHoliday, akranesHolidayProgramme, verifyAkranesHolidayArticle } from "../scripts/akranes-holiday-hours.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const catalogue=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url)));
const bytes=Buffer.from("deliberately invalid poster");
const at="2026-12-31T09:30:00.000Z";
const html=`<html><head><link rel="canonical" href="${akranesHolidayUrl}"></head><body><h1>Opnunartímar yfir jól og áramót</h1><div id="news"><div class="entry"><div class="entryInfo"><span class="date">21.12.2026</span></div><div class="entryContent"><p>Nú styttist í hátíð ljóss og friðar með tilheyrandi jólafríi hjá mörgum.</p> <p>Meðfylgjandi er yfirlit yfir opnunartíma í hinum ýmsu stofnunum Akraneskaupstaðar og íþróttamannvirkjum bæjarins. Þess má geta að taflan birtist einnig í jólablaði Skessuhorns.</p> <p>Hér má svo finna upplýsingar um opnunartíma í Gámu.</p> <p>Gleðilega hátíð.</p> <p><img alt="" src="${akranesPosterUrl}"></p></div></div></div></body></html>`;
const municipal=`<main><h1>Sundlaugar</h1><p>Bjarnalaug er staðsett að Laugarbraut 6.</p> <p>Bjarnalaug er opin almenningi yfir vetrartímann (september og til loka apríl) á laugardögum og sunnudögum frá kl. 10-15</p></main>`;
const [bjarnalaug,gudlaug]=akranesHolidayVenues();
const source=(a,checkedAt=at)=>({url:a.url,checkedAt});

test("Akranes scoped image edition establishes Bjarnalaug closure, not a recurring week",()=>{
  const a=bjarnalaug;
  verifyAkranesHolidayArticle(html);
  const parsed=akranesHolidayProgramme(source(a),a.slug,Array(7).fill(null));
  assert.ok(parsed.hours[0].facilityOnly);
  assert.deepEqual(parsed.hours[0].week,Array(7).fill(null));
  assert.equal(parsed.hours[0].validTo,"2027-01-01");
  for(const date of ["2026-12-31","2027-01-01"])assert.deepEqual(parsed.exceptions.find(e=>e.from===date).intervals,[]);
  assert.throws(()=>verifyAkranesHolidayArticle(html.replace("21.12.2026","21.12.2025")),/poster/);
  assert.throws(()=>verifyAkranesHolidayArticle(html.replace("<img","<img hidden")),/poster/);
  assert.throws(()=>a.parse(municipal,source(a),a.slug,{html,bytes:Buffer.from("changed")}),/poster/);
  assert.throws(()=>a.parse(municipal,source(a,"2027-01-02T10:00:00Z"),a.slug,{html,bytes}),/edition/);

});

test("Akranes destination, first and steady ownership; route expires after the reviewed edition",()=>{
  for(const a of [bjarnalaug,gudlaug]){
    const f=catalogue.facilities.find(f=>f.id==="is-"+a.slug),s=f.sections[0];
    assert.ok(a.destination(f,s));
    assert.ok(a.owns(s,source(a)));
    assert.equal(a.destination(f,{...s,address:"Other address"}),false);
    assert.equal(a.owns({...s,closure:{active:true}},source(a)),false);
    assert.equal(a.owns({...s,exceptions:[{from:"2027-01-01",to:"2027-01-01",intervals:[]}]},source(a)),false);
    const registered=icelandPools.find(x=>x.id===f.id);
    assert.equal(registered.through,a.through);
    assert.equal(nordicRoute("is",f,new Date(at)).iceland.id,f.id);
    const after=new Date(Date.parse(a.through+"T00:00:00Z")+86400000);
    assert.equal(nordicRoute("is",f,after)?.iceland,undefined);
  }
  const a=bjarnalaug,f=catalogue.facilities.find(f=>f.id==="is-"+a.slug),s=f.sections[0];
  const p=akranesHolidayProgramme(source(a),a.slug,Array(7).fill(null));
  const first={...s,hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source(a),specialHours:p.specialHours}};
  assert.ok(a.owns(first,source(a,"2026-12-31T10:00:00Z")));
  assert.ok(a.owns({...first,exceptions:first.exceptions.toReversed()},source(a,"2026-12-31T10:00:00Z")));
  assert.equal(a.owns({...first,exceptions:first.exceptions.slice(1)},source(a,"2026-12-31T10:00:00Z")),false);
});

test("Akranes current real source verifies both venue programmes",{skip:process.env.IS_AKRANES_LIVE!=="1"},async()=>{
  const extra=await fetchAkranesHoliday({source:source(bjarnalaug)});
  for(const a of [bjarnalaug,gudlaug]){
    const actual=await fetchNordicSource(a.url,{retries:0});
    const p=a.parse(actual,source(a),a.slug,extra);
    if(a===bjarnalaug)assert.throws(()=>a.parse(actual.replace("Laugarbraut 6","Elsewhere"),source(a),a.slug,extra),/identity/);
    assert.deepEqual(p.exceptions.find(x=>x.from==="2026-12-31").intervals,a===gudlaug?[{start:600,end:840}]:[]);
    assert.deepEqual(p.exceptions.find(x=>x.from==="2027-01-01").intervals,[]);
    if(a===gudlaug){
      assert.deepEqual(p.hours[0].week,[...Array(5).fill([{start:960,end:1200}]),...Array(2).fill([{start:600,end:1080}])]);
      assert.equal(p.hours[0].validTo,"2027-01-31");
    }
  }
});

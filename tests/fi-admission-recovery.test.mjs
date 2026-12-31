import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { tampereChildPass } from "../scripts/fi-tampere-child-pass.mjs";
import { finnishAdmissionRecoveryGroups } from "../scripts/fi-admission-recovery.mjs";
import { finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const source=tampereChildPass[0].url;
const fixture=read(new URL("./fixtures/fi-tampere-pass-2027/price.projected.html",import.meta.url),"utf8");
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const fresh="2027-01-02T00:00:00Z", stale="2027-01-01T00:00:00Z";
const now=new Date("2027-01-02T08:00:00Z");
function sample(){
  const candidate=structuredClone(seed);
  candidate.facilities=tampereChildPass.map(item=>{
    const f=structuredClone(seed.facilities.find(f=>f.id===item.section));
    const s=f.sections[0];
    Object.assign(s,{website:item.website,address:item.address,environment:item.environment});
    s.admission=[...item.supplementalAdmission.offers.map(row=>({...structuredClone(row),url:item.supplementalAdmission.url,checkedAt:fresh})),
      ...item.offers.map(row=>({...structuredClone(row),url:item.url,checkedAt:stale}))];
    return f;
  });
  delete candidate.cardThumbnails;
  return candidate;
}
test("missed slot is recovered from one shared request, while independent work continues",async()=>{
  const candidate=sample();
  let stamp=now;
  // Exercise an ordinary run when this particular tariff's exact scheduled
  // slot is absent, to distinguish recovery from a normal renewal.
  while(finnishTicketPages("fi",candidate.facilities[0],stamp.toISOString()).some(p=>p.url===source))
    stamp=new Date(+stamp+30*60*1000);
  assert.equal(finnishAdmissionRecoveryGroups(candidate,stamp.toISOString()).find(g=>g.url===source).entries.length,4);
  const calls=[];
  const after=await refreshNordicCatalogue(candidate,{now:stamp,reviewedSeed:structuredClone(candidate),enableAdmissionRecovery:true,
    download:async url=>{calls.push(url);if(url===source)return fixture;throw Error("Unavailable other independent source");},
    fetchImpl:async url=>{calls.push(url);return new Response("Unavailable",{status:404});},
    report:()=>{}});
  assert.ok(isCatalogue(after));
  assert.equal(calls.filter(url=>url===source).length,1);
  assert.ok(calls.some(url=>url!==source),"ordinary collection still progresses");
  for(const f of after.facilities){
    const [s]=f.sections;
    assert.equal(s.admission.find(a=>a.url===source).checkedAt,stamp.toISOString());
    assert.equal(s.admission[0].checkedAt,fresh);
  }
});
test("failed recovery is fail-closed and hard budget still prevents all new requests",async()=>{
  const before=sample();
  const calls=[];
  const after=await refreshNordicCatalogue(before,{now,reviewedSeed:structuredClone(before),enableAdmissionRecovery:true,
    download:async url=>{calls.push(url);return fixture.replace("49 euros","55 euros");},
    fetchImpl:async()=>new Response("Unavailable",{status:404}),report:()=>{}});
  for(const f of after.facilities)assert.equal(f.sections[0].admission.find(a=>a.url===source).checkedAt,stale);
  assert.equal(calls.filter(url=>url===source).length,1);
  const none=await refreshNordicCatalogue(before,{now,reviewedSeed:structuredClone(before),enableAdmissionRecovery:true,
    canStartSource:()=>false,download:async()=>assert.fail("No source budget"),report:()=>{}});
  for(const f of none.facilities)assert.equal(f.sections[0].admission.find(a=>a.url===source).checkedAt,stale);
});

test("fairness survives a shortened pass and independent/newer or future offers are not recoverable",async()=>{
  const {finnishTicketTables}=await import("../scripts/fi-ticket-tables.mjs");
  const stamp="2027-01-02T08:00:00Z";
  const rows=[];
  const urls=new Set();
  const candidate={market:"fi",facilities:[]};
  for(const item of finnishTicketTables){
    if(urls.has(item.url)||item.read||item.reservationOnly||item.market==="ax")continue;
    const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
      admission:(item.updated??item.offers??[]).map(row=>({...structuredClone(row),url:item.url,checkedAt:stale}))};
    const facility={id:item.facility??item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
    if(!finnishAdmissionRecoveryGroups({market:"fi",facilities:[facility]},stamp).length)continue;
    candidate.facilities.push(facility);
    rows.push(item);
    urls.add(item.url);
    if(rows.length===16)break;
  }
  assert.equal(rows.length,16);
  // Only the first source actually starts on each artificially shortened run.
  const seen=new Set();
  for(let i=0;i<rows.length;i++){
    const at=new Date(Date.parse(stamp)+i*30*60*1000).toISOString();
    const groups=finnishAdmissionRecoveryGroups(candidate,at);
    assert.equal(groups.length,8);
    assert.equal(new Set(groups.map(g=>g.url)).size,8);
    seen.add(groups[0].url);
  }
  assert.equal(seen.size,rows.length);
  const first=candidate.facilities[0].sections[0];
  first.admission[0].terms=[...(first.admission[0].terms??[]),"Independent edit"];
  assert.ok(!finnishAdmissionRecoveryGroups(candidate,stamp,100).some(g=>g.url===rows[0].url));
  const next=candidate.facilities[1].sections[0];
  next.admission.forEach(row=>row.checkedAt=stamp);
  assert.ok(!finnishAdmissionRecoveryGroups(candidate,stamp,100).some(g=>g.url===rows[1].url));
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,next){return next(c.parentURL?.includes("/src/")&&/^\.\/[a-z-]+$/u.test(s)?s+".ts":s,c);}});
const {findFacilities,initialFilters}=await import("../src/directory.ts");

const p = norwegianPools.find(x=>x.id==="no-bakkenteigen-svommehall");
const url=p.url(p.id), faq=p.extraUrl;
const [hall,help,source]=await Promise.all([
  ...["ssn","faq"].map(name=>readFile(new URL(`./fixtures/bakkenteigen/${name}.html`,import.meta.url),"utf8")),
  readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"),
]);
const at=new Date("2026-12-11T08:30:00Z");
const next=new Date("2026-12-11T09:30:00Z");
const seed=()=>{const x=JSON.parse(source);x.facilities=x.facilities.filter(f=>f.id===p.id);delete x.cardThumbnails;return x;};
const section=x=>x.facilities[0].sections[0];
const read=(a=hall,b=help)=>p.parse(a,{url,checkedAt:at.toISOString()},p.id,b);
const run=(x,now=at,a=hall,b=help,q=200)=>refreshNordicCatalogue(x,{now,report(){},fetchImpl:async requested=>{
  assert.ok([url,faq].includes(requested),requested);
  return new Response(requested===url?a:b,{status:requested===url?200:q,headers:{"content-type":"text/html"}});
}});

test("SSN card process keeps water dates and refuses a positive walk-up Planner result",()=>{
  const parsed=read(),[water,entry]=parsed.hours;
  const earlier=[{start:420,end:510},{start:930,end:1020}];
  assert.deepEqual(water.week,[earlier,[],earlier,[],[{start:420,end:495}],[],[]]);
  assert.equal(water.facilityOnly,true);
  assert.deepEqual(entry.week,Array(7).fill(null));
  assert.equal(parsed.exceptions.length,20);
  assert.deepEqual(hoursFor(parsed,water,"2026-12-14"),earlier);
  for(const date of ["2026-12-15","2026-12-24","2027-01-03"])assert.deepEqual(hoursFor(parsed,water,date),[]);
  assert.deepEqual(hoursFor(parsed,water,"2027-01-04"),earlier);
  assert.equal(hoursFor(parsed,water,"2027-02-01"),null);
  for (const minute of [430,945]) assert.deepEqual(plannedSwimWindows(parsed,water,at,{date:"2026-12-14",minute,duration:20}),[]);
});

test("collector changes only target hours/proof, scoped visitor notes and verified physical facts",async()=>{
  const baseline=seed(), candidate=await run(baseline), before=section(baseline), after=section(candidate),[water]=after.hours;
  const [facility]=candidate.facilities;
  assert.equal(after.sources.hours.checkedAt,at.toISOString());
  assert.equal(after.sources.hoursSupplement.url,faq);
  assert.equal(after.sources.visit.url,url+"#svoemmehall");
  assert.equal(after.sources.poolMeasurements.url,url+"#svoemmehall");
  assert.match(after.visit.notes.join(" "),/dagen før/u);
  assert.match(after.visit.notes.join(" "),/ikke hvordan en gjest uten student- eller ansattkort/u);
  const old=before.visit.notes.find(x=>x.startsWith("Se tider og priser for drop-in"));
  if(old)assert.ok(!after.visit.notes.includes(old));
  assert.equal(after.pools[0].length,25);
  assert.equal(after.pools[0].temperatureApproximate,26);
  assert.equal(after.pools[0].temperature,undefined);
  assert.equal(after.pools[0].lanes,undefined);
  assert.equal(after.amenities.sauna.available,true);
  for (const key of ["memberSwimming","reservationOnly","booking","photos","holidays","closure","notices","contact","admission"]) assert.deepEqual(after[key],before[key]);
  const plan={date:"2026-12-14",minute:430,duration:20};
  assert.equal(availability(facility,at,true,[after],plan).kind,"unconfirmed");
  assert.deepEqual(findFacilities([facility],{...initialFilters(),plan},"name",undefined,at,true),[]);
  assert.equal(findFacilities([facility],{...initialFilters(),length:25},"name",undefined,at,true).length,1);
  assert.equal(findFacilities([facility],{...initialFilters(),temperature:26},"name",undefined,at,true).length,0);
  assert.deepEqual(plannedSwimWindows(after,water,at,{...plan,minute:945}),[]);
});

test("source drift, competing notices and venue mismatches retain last-good; independent facts are not replaced",async()=>{
  const first=await run(seed());
  const changed=hall.replace("kjøpe denne dagen før","kjøpe samme dag");
  assert.notEqual(changed,hall);
  const rival=hall.replace("</body>","<aside role=alert><h4>16. desember</h4><div><p>Ingen bading.</p></div></aside></body>");
  const wrongFaq=help.replace("må betales og bookes på SSNs kontor","betales ved bassenget");
  assert.notEqual(wrongFaq,help);
  for (const [a,b,status] of [[changed,help,200],[rival,help,200],[hall,wrongFaq,200],[hall,"missing",404]]) {
    assert.deepEqual(await run(first,next,a,b,status),first);
  }
  const badIdentity=seed();section(badIdentity).website="https://www.ssn.no/";
  assert.deepEqual(await run(badIdentity),badIdentity);
  const conflicts=seed(), target=section(conflicts), proof={url:"https://www.ssn.no/",checkedAt:next.toISOString()};
  target.pools=[{name:"Other reviewed basin",kind:"lap",length:24}];
  target.amenities.sauna={available:false,source:proof};
  target.sources.poolMeasurements=proof;
  target.sources.visit=proof;
  target.visit={notes:["Keep a newer visit note"],links:[]};
  const result=section(await run(conflicts));
  assert.deepEqual(result.pools,target.pools);
  assert.deepEqual(result.amenities,target.amenities);
  assert.deepEqual(result.visit,target.visit);
  assert.deepEqual(result.sources.poolMeasurements,proof);
});

test("plain visible SSN pool closures and drop-in denials outside tabs cannot advance the stamp",async()=>{
  const ready=await run(seed());
  const insert=markup=>{
    const changed=hall.replace(/<\/main>|<\/body>/iu,end=>markup+end);
    assert.notEqual(changed,hall);
    return changed;
  };
  for (const markup of [
    "<section><p>Drop-in er ikke lenger tilgjengelig. Kun studenter og ansatte med medlemskap kan bade.</p></section>",
    "<section><h2>Svømmehallen 14. desember</h2><p>Stengt hele dagen.</p></section>",
    "<section><h2>Svømmehallen 14. desember</h2><div><p>Badet holder åpent mellom 12 og 16.</p></div></section>",
  ]) {
    const changed=insert(markup);
    assert.throws(()=>read(changed),/competing visible swim notice/u);
    assert.deepEqual(await run(ready,next,changed),ready);
  }
  for (const markup of [
    "<aside role=alert><h2>Treningssenteret 14. desember</h2><p>Drop-in er ikke lenger tilgjengelig.</p><p>Stengt hele dagen.</p></aside>",
    "<section><h2>Biblioteket 14. desember</h2><p>Stengt hele dagen.</p></section>",
    "<section hidden><h2>Svømmehallen 14. desember</h2><p>Stengt hele dagen.</p></section>",
    "<section aria-hidden=true><p>Drop-in er ikke lenger tilgjengelig. Kun studenter og ansatte med medlemskap kan bade.</p></section>",
  ]) {
    const got=await run(ready,next,insert(markup));
    assert.equal(section(got).sources.hours.checkedAt,next.toISOString(),markup);
  }
});

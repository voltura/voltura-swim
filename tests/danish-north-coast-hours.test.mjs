import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availability } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { frederikshavnHoursUrl, helsingoerStatusUrl, parseFrederikshavnPool, parseHelsingoerStatus,
  parseSkagenPool, skagenHoursUrl, skagenPosterUrl } from "../scripts/danish-north-coast-hours.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const now = new Date("2026-12-10T12:00:00Z");
const at = now.toISOString();
const days = ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const season = (name, end) => `<div><div class="elementor-widget"><p>${name}</p></div>${days.map((day,i)=>
  `<div><p>${day}</p><p>${i===6?"09.00":i===5?"08.00":"06.00"} – ${i>=5?"17.00":end}</p></div>`).join("")}</div>`;
const frederik = `<main><h1>Åbningstider i Frederikshavn Svømmehal</h1>${season("Sommer | 1. juni – 31. august","18.00")}
  ${season("Vinter | 1. september – 31. maj","21.00")}<p>Billetsalget lukker <b>1 time før lukketid</b></p></main>`;
const helsing = "<h1>Helsingør Svømmearena</h1><h1>Helsingør Svømmearena</h1><section><h3>DRIFTSINFORMATION</h3>" +
  "<p>Svømmearenaen har desværre lukket på grund af udfordringer med ventilationen.</p></section>";

test("Frederikshavn publishes separate seasons and last admission, not inferred Christmas hours",()=>{
  const parsed = parseFrederikshavnPool(frederik,{url:frederikshavnHoursUrl,checkedAt:at});
  const [winter,children,entry,summer] = parsed.hours;
  assert.equal(winter.poolName,"Morskabsbassin");
  assert.equal(children.poolName,"Børnebassin");
  assert.equal(winter.validTo,"2027-05-31");
  assert.deepEqual(winter.week[0],[{start:360,end:1260}]);
  assert.deepEqual(entry.week[0],[{start:360,end:1200}]);
  assert.deepEqual(summer.week[0],[{start:360,end:1080}]);
  assert.equal(parsed.exceptions.find(e=>e.from==="2026-12-24"&&e.kind==="swim").unconfirmed,true);
  assert.throws(()=>parseFrederikshavnPool(frederik.replace("1 time før","2 timer før"),{checkedAt:at}),/last admission/);
});
test("Helsingør verifies a closure only on the date checked, refuses to guess at reopening",()=>{
  const parsed=parseHelsingoerStatus(helsing,{url:helsingoerStatusUrl,checkedAt:at});
  assert.equal(parsed.closure.from,"2026-12-10");
  assert.equal(parsed.closure.to,"2026-12-10");
  assert.throws(()=>parseHelsingoerStatus(helsing.replace("lukket","åbent"),{checkedAt:at}),/closure notice changed/);
});
test("Skagen does not refresh its timestamp for changed bytes at the same poster URL",()=>{
  assert.throws(()=>parseSkagenPool(`<div class="fusion-imageframe"><img src="${skagenPosterUrl}"></div>`,{url:skagenHoursUrl,checkedAt:at},
    "dk-skagen-kultur-og-fritidscenter",{poster:Buffer.from("new poster")}), /poster changed/);
});
test("Nordic refresh preserves a last-good timetable and distinguishes the confirmed closure",async()=>{
  const catalogue=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  catalogue.facilities=catalogue.facilities.filter(f=>["dk-frederikshavn-svoemmehal","dk-helsingoer-svoemmearena"].includes(f.id));
  const result=await refreshNordicCatalogue(catalogue,{now,report:()=>{},fetchImpl:u=>new Response(u===frederikshavnHoursUrl?frederik:helsing)});
  const [f,h]=["dk-frederikshavn-svoemmehal","dk-helsingoer-svoemmearena"].map(id=>result.facilities.find(f=>f.id===id));
  const clock={date:"2026-12-10",minute:780};
  assert.equal(availability(f,now,true,f.sections,clock).kind,"open");
  const plan={date:"2026-12-10",minute:960,duration:30};
  assert.equal(findFacilities([f],{...initialFilters(),plan},"name",undefined,now,true).length,1);
  assert.equal(findFacilities([f],{...initialFilters(),length:25,plan},"name",undefined,now,true).length,0);
  assert.equal(findFacilities([f],{...initialFilters(),length:16.67,plan},"name",undefined,now,true).length,0);
  assert.equal(findFacilities([f],{...initialFilters(),length:25},"name",undefined,now,true).length,1);
  assert.equal(availability(h,now,true,h.sections,clock).kind,"closed");
  assert.equal(availability(h,new Date("2026-12-10T17:00:00Z"),true,h.sections,clock).kind,"unconfirmed");
  const failed=await refreshNordicCatalogue(result,{now:new Date("2026-12-10T12:30:00Z"),report:()=>{},fetchImpl:()=>new Response("changed")});
  assert.deepEqual(failed.facilities,result.facilities);
});


test("Nordic reviewed visitor facts apply without replacing last-good hours or unrelated links",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  seed.facilities=seed.facilities.filter(f=>f.id==="dk-frederikshavn-svoemmehal");
  const snapshot=structuredClone(seed), previous=snapshot.facilities[0].sections[0];
  delete previous.sources.visit;
  previous.visit={notes:["Prior note"],links:[{title:"Prior link",url:"https://example.com/retained"}]};
  const result=await refreshNordicCatalogue(snapshot,{reviewedSeed:seed,now,canStartSource:()=>false,report:()=>{}});
  const section=result.facilities[0].sections[0];
  assert.deepEqual(section.hours,previous.hours);
  assert.ok(section.visit.notes.includes("Prior note"));
  assert.ok(section.visit.links.some(l=>l.url==="https://example.com/retained"));
  assert.ok(section.visit.links.some(l=>l.url.endsWith("/kalender/")));
  assert.equal(section.sources.visit.url,seed.facilities[0].sections[0].sources.visit.url);
});

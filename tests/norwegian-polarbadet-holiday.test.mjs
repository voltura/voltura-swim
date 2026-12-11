import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { applyPolarHoliday, polarId as id, polarUrl as url } from "../scripts/norwegian-polarbadet-holiday.mjs";

const html=await readFile(new URL("./fixtures/polarbadet-holiday.html",import.meta.url),"utf8");
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T09:00:00Z");
const next=new Date("2026-12-11T09:10:00Z");
const seed=()=>{const x=structuredClone(catalogue);x.facilities=x.facilities.filter(f=>f.id===id);delete x.cardThumbnails;return x;};
const s=x=>x.facilities[0].sections[0];
const replay=(x,body=html,now=at,status=200)=>refreshNordicCatalogue(x,{now,report(){},fetchImpl:async input=>{
  assert.equal(String(input),url);
  return new Response(body,{status,headers:{"content-type":"text/html"}});
}});
const append=markup=>html.replace(/<\/main>/u,markup+"</main>");
const prepend=markup=>html.replace(/<main>/u,markup+"<main>");

test("Polarbadet publishes only the exact dated holiday opening and closures with unknown admission",async()=>{
  const base=seed(), result=await replay(base), section=s(result),[water,entry]=section.hours;
  assert.equal(section.sources.hours.checkedAt,at.toISOString());
  for(const g of [water,entry]) assert.deepEqual(g.week,Array(7).fill(null));
  assert.equal(water.facilityOnly,true);
  for(const date of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"])for(const g of section.hours)
    assert.deepEqual(hoursFor(section,g,date),[],date);
  for(const date of ["2026-12-27","2026-12-28","2026-12-29","2026-12-30"]) {
    assert.deepEqual(hoursFor(section,water,date),[{start:600,end:900,note:"Siste innslipp er ikke bekreftet."}]);
    assert.equal(hoursFor(section,entry,date),null);
    const plan={date,minute:630,duration:20};
    assert.deepEqual(plannedSwimWindows(section,water,at,plan),[]);
    assert.equal(availability(result.facilities[0],at,true,[section],plan).kind,"unconfirmed");
  }
  for(const date of ["2026-12-22","2027-01-02"])for(const g of section.hours)assert.equal(hoursFor(section,g,date),null);
  for(const k of ["amenities","photos","admission","booking","visit","holidays","pools","schedules","notices","contact","closure"])assert.deepEqual(section[k],s(base)[k],k);
});

test("Polarbadet fails closed on moved edition, dated conflicts or unknown identity",async()=>{
  const old=await replay(seed());
  const changes=[
    append("<p>Polarbadet er stengt inntil videre på grunn av en teknisk feil.</p>"),
    append("<section><div><h2>27.12.</h2></div><div><p>Stengt hele dagen.</p></div></section>"),
    html.replace("</main>","</main><section><div><h2>27.12.</h2></div><div><p>Stengt hele dagen.</p></div></section>"),

    html.replace("</section>","<div role=alert>27. desember: Stengt hele dagen.</div></section>"),
    html.replace("</main>","</main><div role=alert>27. desember: Stengt hele dagen.</div>"),
    html.replace("julen 2026","julen 2027"),
    html.replace("2. januar 2027","2. januar 2028"),
    html.replace("10–15:00","10–16:00"),
    html.replace("Ole Reistads vei 35","Ole Reistads vei 45"),
    append("<section><div><h2>27. desember</h2></div><div><p>Ingen publikumsbading.</p></div></section>"),
    prepend("<div role=alert><div><h3>27. desember</h3></div><div><p>Siste innslipp er 13:00.</p></div></div>"),
    append("<aside><h3>Polarbadet 27. desember</h3><div><p>Alle må opp av bassengene kl. 12.</p></div></aside>"),
  ];
  for(const [i,body] of changes.entries()) {
    assert.notEqual(body,html);
    assert.throws(()=>applyPolarHoliday(body,structuredClone(s(old)),{url,checkedAt:next.toISOString()}),/Polarbadet .*changed/u,String(i));
    assert.deepEqual(await replay(old,body,next),old);
  }
  const benign=append("<section><h2>Kafé 27. desember</h2><p>Stengt hele dagen.</p></section><aside hidden><h3>27. desember</h3><p>Stengt hele dagen.</p></aside>");
  const benignAdjacent = benign.replace("</main>","</main><div role=alert>Kafé 27.12.: Stengt hele dagen.</div>").replace("</section>","<div role=alert hidden>27. desember: Stengt hele dagen.</div></section>").replace("</footer>","<div role=alert>27. desember: Stengt hele dagen.</div></footer>");
  assert.equal(s(await replay(old,benignAdjacent,next)).sources.hours.checkedAt,next.toISOString());
  assert.deepEqual(await replay(old,"gone",next,404),old);
  assert.deepEqual(await refreshNordicCatalogue(old,{now:new Date("2027-01-01T23:00:00Z"),report(){},fetchImpl:async()=>assert.fail("expired programme must not fetch")}),old);
  const wrong=seed();s(wrong).address="Bardufoss";
  assert.deepEqual(await refreshNordicCatalogue(wrong,{now:at,report(){},fetchImpl:async()=>assert.fail("wrong identity must not fetch")}),wrong);
});

test("Polarbadet holiday import does not overwrite independently reviewed conflicting hours or exceptions",async()=>{
  const x=seed(), section=s(x);
  section.hours=[{kind:"swim",label:"Prior review",week:Array(7).fill(null),notes:[],source:{url,checkedAt:at.toISOString()}}];
  assert.deepEqual(await replay(x),x);
  section.hours=[];
  section.exceptions=[{kind:"swim",from:"2026-12-29",to:"2026-12-29",intervals:[]}];
  assert.deepEqual(await replay(x),x);
  section.exceptions=[{kind:"swim",from:"2027-01-02",to:"2027-01-02",intervals:[]}];
  const next=await replay(x);
  assert.deepEqual(s(next).exceptions[0],section.exceptions[0]);
});

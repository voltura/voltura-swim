import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { collectNordmalingWinterProgramme, nordmalingWinterUrl, parseNordmalingWinterProgramme } from "../scripts/swedish-nordmaling-winter-programme.mjs";

const stamp = "2027-01-01T10:35:00Z", id = "hammarhallens-simhall";
const article = `<head><title>Vinterlovet 2026 | Nordmalings kommun</title><link rel="canonical" href="${nordmalingWinterUrl}"></head><main><h1>Vinterlovet 2026</h1><h3>Hammarhallens simhall</h3><p>19/12 lör. Kl. 9-15</p><p>2/1 lör. Kl. 9-15</p><p>4/1 mån. Kl. 11-13 &amp; 16-20</p><p>5/1 tis. Kl. 11-15</p><p>7/1 tor. Kl. 13-20</p><p>8/1 fre. Vuxensim</p><p>9/1 lör. Kl. 9-15</p><h3>Hammarhallens idrottshall</h3><p>Separat aktivitet</p></main>`;
const priorGroup = { label: "Allmänhetens bad", kind: "swim", week: Array(7).fill(null), notes: [], validFrom: "2026-01-01", validTo: "2027-01-03", source: {url:"https://nordmaling.se/kommun/oppettider/simhallen",checkedAt:stamp} };
const priorOverride = { label: priorGroup.label, kind:"swim", from:"2027-01-03", to:"2027-01-03", intervals:[] };
const section = () => ({ id, hours:[structuredClone(priorGroup)], exceptions:[structuredClone(priorOverride)] });
const safe = async (_label, f) => {try{return await f()}catch{return undefined}};
const missed = async () => {throw Error("Source unavailable")};
const hit = async url => {assert.equal(url,nordmalingWinterUrl);return article};

test("Nordmaling winter article contains only four known dated public swim exceptions", () => {
  const {group,exceptions}=parseNordmalingWinterProgramme(article,stamp);
  assert(group.week.every(day=>day===null));
  assert.deepEqual(exceptions.map(x=>[x.from,x.intervals]),[
    ["2027-01-04",[{start:660,end:780},{start:960,end:1200}]],
    ["2027-01-05",[{start:660,end:900}]],
    ["2027-01-07",[{start:780,end:1200}]],
    ["2027-01-09",[{start:540,end:900}]],
  ]);
  assert(!exceptions.some(x=>x.from==="2027-01-06"||x.from==="2027-01-08"));
  for(const changed of [article.replace("11-13","10-13"),article.replace("Hammarhallens simhall","Annan simhall"),
    article.replace("7/1 tor.","7/1 ons."),article.replace("8/1 fre. Vuxensim","8/1 fre. Inställt"),article.replace("Vinterlovet 2026","Vinterlovet 2025"),
    article.replace("7/1 tor. Kl. 13-20","<s>7/1 tor. Kl. 13-20</s>")]) assert.throws(()=>parseNordmalingWinterProgramme(changed,stamp));
});
test("Nordmaling retains prior ordinary evidence without restamping, and expires only its own programme",async()=>{
  const s=section(); await collectNordmalingWinterProgramme(s,undefined,hit,safe,stamp,"2027-01-01");
  assert.deepEqual(s.hours[0],priorGroup);assert.deepEqual(s.exceptions[0],priorOverride);
  const fallback=section();await collectNordmalingWinterProgramme(fallback,s,missed,safe,"2027-01-02T00:00:00Z","2027-01-02");
  assert.deepEqual(fallback,s);
  await collectNordmalingWinterProgramme(s,undefined,missed,safe,stamp,"2027-01-10");assert.deepEqual(s,section());
});
test("A newer ordinary programme supersedes the older partial winter article",async()=>{
  const s=section(); await collectNordmalingWinterProgramme(s,undefined,hit,safe,stamp,"2027-01-01");
  const next={...priorGroup,validFrom:"2027-01-04",validTo:"2027-06-30"};s.hours.push(next);
  await collectNordmalingWinterProgramme(s,undefined,()=>{assert.fail("Should not fetch")},safe,stamp,"2027-01-04");
  assert.deepEqual(s.hours,[priorGroup,next]);assert.deepEqual(s.exceptions,[priorOverride]);
});
test("Registered refresh activates exact Nordmaling supplemental article despite ordinary source outage",async()=>{
  const venue=venues.find(v=>v.id===id);
  const rows=["Måndag","Tisdag","Onsdag","Torsdag"].map(d=>`<tr><td>${d}</td><td>11.00-13.00</td><td>Allmänhetens bad</td></tr>`).join("");
  const html=`<main><h2>Öppettider 2026</h2><table><tr><th>Dag</th><th>Tid</th><th>Typ av bad</th></tr>${rows}</table></main>`;
  const facility=parseRegistered(venue,html,html,"2026-12-10",stamp);
  const s=facility.sections[0];s.hours=[priorGroup];s.exceptions=[priorOverride];
  let hits=0; const fetched=await importRegistered(async url=>{if(url===nordmalingWinterUrl){hits++;return article}return missed()},safe,{facilities:[facility]},stamp,"2027-01-01");
  const actual=fetched.find(f=>f.id===id).sections[0];assert.equal(hits,1);
  assert.deepEqual(actual.hours[0],priorGroup);assert.equal(actual.exceptions.filter(x=>x.label==="Vinterlovsbad").length,4);
});

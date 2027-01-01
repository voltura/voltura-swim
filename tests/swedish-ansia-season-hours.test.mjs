import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { parseRegistered } from "../scripts/registered.mjs";
registerHooks({resolve(specifier,context,next){if(context.parentURL?.includes("/src/")&&/^\.\/[a-z0-9-]+$/.test(specifier))return next(specifier+".ts",context);return next(specifier,context);}});
const { hoursFor,publicHoursFor }=await import("../src/availability.ts");
const venue=JSON.parse(await readFile(new URL("../data/registered-venues.json",import.meta.url),"utf8")).find(v=>v.id==="ansia-badpark");
const stamp="2027-01-01T07:46:00Z";
const html=`<head><title>Öppettider</title></head><h2>Öppettider 2027</h2>
<div class="paragraph">Ansia Badpark är öppen alla dagar i veckan från 21 juni. Stängt midsommarafton 25/6.<br>
Högsäsong 21 juni - 8 augusti<br>10.00 - 17.30 (kassan stänger 17.00)<br>
Lågsäsong 9 augusti - 15 augusti<br>​<br>12.00 - 16.30 (kassan stänger 16.00)</div>
<div class="paragraph">Ansia Badpark<br>Sorselevägen 1<br>921 41 Lycksele<br>0950-166 44</div>`;
const parse=(body=html,today="2027-01-01")=>parseRegistered(venue,body,body,today,stamp).sections[0];
test("Ansia upcoming complete 2027 season and admission cutoff survive winter closure",()=>{
 const s=parse();const [swim,entry]=s.hours;
 assert.equal(s.closure.from,"2027-01-01");assert.equal(s.closure.to,"2027-06-20");
 assert.equal(s.exceptions.length,112);assert.equal(swim.source.checkedAt,stamp);
 assert.deepEqual(hoursFor(s,swim,"2027-06-21"),[{start:600,end:1050}]);
 assert.deepEqual(publicHoursFor(s,swim,"2027-06-21").map(({start,end})=>({start,end})),[{start:600,end:1020}]);
 assert.deepEqual(hoursFor(s,entry,"2027-06-25"),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-06-25"),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-08-09"),[{start:720,end:990}]);
 assert.deepEqual(publicHoursFor(s,swim,"2027-08-09").map(({start,end})=>({start,end})),[{start:720,end:960}]);
 assert.equal(hoursFor(s,swim,"2027-08-16"),null);
 const after=parse(html,"2027-09-01");assert.equal(after.closure.from,"2027-08-16");assert.equal(after.closure.to,"2027-12-31");
 const old=parse(html,"2028-01-01");assert.equal(old.closure,undefined);assert.equal(old.sources.hours.checkedAt,"");assert.equal(old.hours[0].source.checkedAt,"");assert.equal(old.exceptions.length,0);
});
test("Ansia incomplete season, wrong venue or changed holiday is not a verified timetable",()=>{
 for(const bad of [
   html.replace("alla dagar i veckan","vissa dagar i veckan"),
   html.replace("midsommarafton 25/6","midsommarafton 24/6"),
   html.replace("Lågsäsong 9 augusti","Lågsäsong 10 augusti"),
   html.replace("kassan stänger 16.00","kassan stänger 17.00"),
   html.replace("Sorselevägen 1","Sorselevägen 2"),
   html.replace("Högsäsong 21 juni","Högsäsong 22 juni"),
 ])assert.throws(()=>parse(bad),/Ansia/u);
});

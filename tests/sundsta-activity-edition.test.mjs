import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { addDays, hoursFor, weekday } from "../src/availability.ts";
import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(x=>x.id==="sundstabadet-aktivitetsbassangen"), today="2026-12-13", stamp=today+"T08:20:00Z";
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"], months={12:"december",1:"januari"};
const row=(l,r)=>"<tr><td>"+l+"</td><td>"+r+"</td></tr>";
const regular=days.map((day,i)=>row(day,i?"08:00–08:45":"Stängt")).join("");
const holiday=Array.from({length:24},(_,i)=>{
 const iso=addDays("2026-12-18",i), month=Number(iso.slice(5,7)), day=Number(iso.slice(8));
 const hours=iso==="2026-12-21"?"Stängt":iso==="2027-01-07"?"08:00–18:30, 20:15–21:30":"10:00–16:00";
 return row(days[weekday(iso)]+" "+day+" "+months[month],hours);
});
const page=(rows=holiday)=>'<link rel="canonical" href="'+venue.url+'"><main><h1>Aktivitetsbassängen</h1><p>Sidan uppdaterad: 2026-12-01</p>'+
  "<table><caption>Tillgängliga tider för allmänheten hösten 2026</caption>"+regular+"</table>"+
  "<table><caption>Tillgängliga tider för allmänheten jullov 18 december t o m 10 januari</caption>"+rows.join("")+"</table></main>";
test("Sundsta activity pool stops using the autumn week after the complete Christmas edition",async()=>{
    const parse=html=>parseRegistered(venue,html,undefined,today,stamp);
    const f=parse(page()),s=f.sections[0],g=s.hours[0];
    assert.equal(s.exceptions.length,24);
    assert.deepEqual(hoursFor(s,g,"2026-12-15"),[{start:480,end:525}]);
    assert.deepEqual(hoursFor(s,g,"2026-12-21"),[]);
    assert.deepEqual(hoursFor(s,g,"2027-01-07"),[{start:480,end:1110},{start:1215,end:1290}]);
    assert.equal(hoursFor(s,g,"2027-01-12"),null);
    assert.throws(()=>parse(page(holiday.slice(0,-1))),/Incomplete Sundstabadet Christmas/);
    const old=structuredClone(f); delete old.sections[0].hours[0].validFrom;delete old.sections[0].hours[0].validTo;
    const fallback=await importRegistered(async()=>{throw new Error("Offline");},async()=>undefined,{facilities:[old]},stamp,today);
    const returned=fallback.flatMap(x=>x.sections).find(x=>x.id===venue.id);
    assert.equal(returned.hours[0].validTo,"2027-01-10");assert.equal(returned.hours[0].source.checkedAt,stamp);
    assert.equal(hoursFor(returned,returned.hours[0],"2027-01-12"),null);
});

test("Sundsta accepts a current Christmas-only edition without inventing a weekly timetable", async () => {
    const current="2026-12-20", fresh=current+"T08:20:00Z";
    const holidayOnly=rows=>page(rows).replace("2026-12-01","2026-12-19").replace(/<table><caption>Tillgängliga tider för allmänheten hösten 2026<\/caption>.*?<\/table>/u,"");
    const verify=html=>parseRegistered(venue,html,undefined,current,fresh).sections[0];
    const section=verify(holidayOnly(holiday)), group=section.hours[0];
    assert.equal(group.validFrom,"2026-12-18");
    assert.equal(group.validTo,"2027-01-10");
    assert.ok(group.week.every(day=>day===null));
    assert.deepEqual(hoursFor(section,group,"2026-12-21"),[]);
    assert.deepEqual(hoursFor(section,group,"2027-01-07"),[{start:480,end:1110},{start:1215,end:1290}]);
    assert.equal(hoursFor(section,group,"2027-01-11"),null);
    assert.throws(()=>verify(holidayOnly(holiday.slice(0,-1))),/Incomplete Sundstabadet Christmas activity schedule/u);
    assert.throws(()=>verify(holidayOnly(holiday).replace("2026-12-19","2026-11-19")),/Invalid Sundstabadet activity pool edition bounds/u);
});

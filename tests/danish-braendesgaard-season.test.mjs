import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {braendesgaardUrl,braendesgaardCalendarCodes,braendesgaardProgramme,danishBraendesgaardSeasonRoute} from "../scripts/danish-braendesgaard-season.mjs";

const codes=["RVRRVVVVVRRVRRVVVRVRRVVRRVRRVVR","RVRRYYRRYRRYYRRYRRYYRYYYYYYGGG","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGGGGGGYYYYYYYRYYYRYYRRYRRYYRR","YRRYRRRTRRTRRRTRRTRRRTRRTRRRTR","RRRRRRRRRRRRRRRTRRRTTTTRRRRRRRR"];
const fixture='CAL={year:2027,months:{'+codes.map((s,i)=>(i+5)+':"'+s+'"').join(",")+'},types:{Y:{water:"12.00–16.00"},V:{water:T.closed_until},G:{water:"11.00–17.00"},T:{water:T.closed},R:{name:T.closed}}}';
test("Season calendar accepts only exact water-day codes and their water-specific clock mapping",()=>{
 assert.deepEqual(braendesgaardCalendarCodes(fixture),codes);
 assert.throws(()=>braendesgaardCalendarCodes(fixture.replace("RVRRYY","RVRRYR")));
 assert.throws(()=>braendesgaardCalendarCodes(fixture.replace("12.00–16.00","12.00–17.00")));
 assert.throws(()=>braendesgaardCalendarCodes(fixture.replace("year:2027","year:2026")));
});
test("Brændesgårdshaven uses selected low-season days and all high-season days, not amusement park hours",()=>{
 const now=new Date("2026-12-31T18:00:00Z"),source={url:braendesgaardUrl,checkedAt:now.toISOString()};
 const programme=braendesgaardProgramme(source),route=danishBraendesgaardSeasonRoute(denmark.facilities.find(f=>f.id==="dk-braendesgaardshaven"),now);
 assert.equal(programme.closure.to,"2027-06-04");
 const at=date=>programme.exceptions.find(e=>e.from<=date&&date<=e.to)?.intervals;
 assert.deepEqual(at("2027-06-05"),[{start:720,end:960}]);
 assert.deepEqual(at("2027-06-07"),[]);
 assert.deepEqual(at("2027-07-20"),[{start:660,end:1020}]);
 assert.equal(at("2027-09-05"),undefined);
 assert.ok(programme.hours[0].week.every(day=>day===null));
 const f=structuredClone(denmark.facilities.find(f=>f.id==="dk-braendesgaardshaven")),s=f.sections[0];
 assert.equal(route.matches(f,s),true);
 Object.assign(s,programme);s.sources.hours=source;
 assert.equal(route.matches(f,s),true);
 s.exceptions[0].intervals[0].end=990;
 assert.equal(route.matches(f,s),false);
});

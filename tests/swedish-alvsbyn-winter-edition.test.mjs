import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { emptyWeek } from "../scripts/swedish-timetable.mjs";
import { alvsbynWinterScope, appendAlvsbynWinter } from "../scripts/alvsbyn-winter.mjs";
const url = "https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/oppettider-simhall/";
const fixture = '<main><h4>Jullovs öppet 30/12-2/1</h4>' +
 '<p>Onsdag 30/12<br>05:30-09:00 Motionssim hel bassäng &amp; rehab varmvattenbassäng.<br>09:00-14:00 Allmänbad &amp; 1 bana motionssim.</p>' +
 '<p>NYÅRSAFTON 31/12<br>08:00-13.00 Bara allmänbad.</p>' +
 '<p>NYÅRSDAGEN 1/1<br>12:00-13:00 Motionssim hel bassäng &amp; rehab varmvattenbassäng.<br>13:00-18:00 Allmänbad.</p>' +
 '<p>Lördag 2/1<br>10:00-16:00 Allmänbad&amp; 1 bana motionssim.</p>' +
 '<p>Dusch och bastu stänger 15 minuter efter bassängerna.</p></main>';
function parse(html=fixture,today="2026-12-30") {
 const $=load(html), edition=alvsbynWinterScope($,$("main"),{url},"2026-12-11");
 const hours=["Motionssim","Allmänbad","Barnlandet","Varmvattenbassängen","Allmän rehab"]
   .map(label=>({label,kind:"swim",week:emptyWeek()}));
 const exceptions=[], lanes=new Map();
 appendAlvsbynWinter($,edition,hours,exceptions,lanes,today);
 return {exceptions,lanes};
}
test("Älvsbyn rolls dated winter swim activities across New Year without guessing sibling basin hours",()=>{
 const {exceptions,lanes}=parse();
 assert.deepEqual(exceptions.find(x=>x.from==="2026-12-31"&&x.label==="Allmänbad").intervals,[{start:480,end:780}]);
 for (const label of ["Motionssim","Allmän rehab"]) assert.deepEqual(exceptions.find(x=>x.from==="2026-12-31"&&x.label===label).intervals,[]);
 assert.ok(exceptions.some(x=>x.from==="2027-01-01"&&x.label==="Allmän rehab"&&x.intervals[0].restricted));
 assert.ok(!exceptions.some(x=>["Barnlandet","Varmvattenbassängen"].includes(x.label)));
 assert.deepEqual(lanes.get("2027-01-02"),[{date:"2027-01-02",start:600,end:960,publicLanes:1,activities:[]}]);
 assert.equal(parse(fixture,"2027-01-03").exceptions.length,0);
});
test("Älvsbyn rejects missing days, conflicting labels and uncertain activity scope",()=>{
 assert.throws(()=>parse(fixture.replace("NYÅRSAFTON 31/12","NYÅRSAFTON 30/12")),/Conflicting/u);
 assert.throws(()=>parse(fixture.replace("Bara allmänbad","Okänt bad")),/Unrecognized/u);
 assert.throws(()=>parse(fixture.replace("Bara allmänbad.</p>","Bara allmänbad.<br>13:00-14:00 Allmänbad &amp; 1 bana motionssim.</p>")),/Conflicting/u);
 assert.throws(()=>parse(fixture.replace("<p>NYÅRSAFTON","<p hidden>NYÅRSAFTON")),/Conflicting/u);
});

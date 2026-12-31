import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { hoursFor } from "../src/availability.ts";
import { sectionAmenity } from "../src/model.ts";
import { torvallaHolidayProgramme, torvallaHoursUrl, torvallaProgrammeUrl, torvallaRomanClosures, torvallaWinterHours } from "../scripts/torvalla-winter-hours.mjs";
const rows = [
  "17 december – stängt mellan 16.30–20.00", "22–23 december: 06.30–20.30", "24–25 december: stängt",
  "26 december: 10.00–15.30", "27 december: 10.00–14.30", "28 december: stängt",
  "29–31 december: 06.30–20.30", "1 januari: stängt", "2 januari: 10.00–15.30", "3 januari: 10.00–14.30",
].map(x=>x.trim());
test("Torvalla’s scoped ranges cross the year and reject incomplete or duplicate days", () => {
  const match = input => torvallaWinterHours(input, "Reception", "2026-12-13", "2026-10-23");
  const values = match(rows);
  assert.equal(values.length,13);
  assert.deepEqual(values.filter(x=>!x.intervals.length).map(x=>x.date), ["2026-12-24","2026-12-25","2026-12-28","2027-01-01"]);
  assert.deepEqual(values.at(-1), {date:"2027-01-03",intervals:[{start:600,end:870}]});
  assert.deepEqual(match(rows.slice(0,-1)), []);
  assert.deepEqual(match([...rows,"1 januari: 10.00–15.30"]), []);
  const typo = rows.map(x=>x.replace("2 januari", "2 janauri"));
  assert.deepEqual(match(typo), []);
  assert.equal(torvallaWinterHours(typo,"Äventyrsplask","2026-12-13","2026-10-23").length,13);
  assert.deepEqual(torvallaWinterHours(rows,"Reception","2027-01-04","2026-10-23"),[]);
});

const programmeRows = [
  ["Tisdag 22 december", "08.00–18.15", true],
  ["Onsdag 23 december", "08.00–19.30", false],
  ["Tisdag 29 december", "10.00–16.00", true],
  ["Onsdag 30 december", "08.00–16.00", false],
  ["Torsdag 31 december Nyårsafton", "09.00–14.00", false],
];
const holidayPage = (body, modified = "2026-12-14T12:10:49Z", canonical = torvallaProgrammeUrl) =>
  load('<link rel="canonical" href="'+canonical+'"><meta name="Last-Modified" content="'+modified+'">'+
    '<main><h1>Jullov i Torvalla simhall</h1>'+body+'</main>');
const markup = programmeRows.map(([name, teaching, evening],index)=>{
  const last=index===4;
  return "<h3>"+name+"</h3><ul><li>"+teaching+" Lek (Mellanbassängen)</li><li>"+
    (last?"09.00–14.00":"08.00–19.30")+" Lek (Äventyrsplasken, för barn 0–5 år)</li>"+
    (last?"<li>09.00–14.00 Motionssim</li><li>09.00–14.00 Lek</li>":
    "<li>06.30–11.00 Motionssim</li><li>11.00–16.30 Lek</li><li>16.00–21.00 Motionssim</li>"+
    (evening?"<li>18.30–19.30 Lek</li>":""))+"</ul>";
}).join("");
const date="2026-12-20", stamp=date+"T11:40:00Z";
const get=(data, day, label)=>data.exceptions.find(x=>x.from===day&&x.label===label);

test("Torvalla holiday activities separate public play from lap swim and stop New Year's Eve at 14:00",()=>{
  const result=torvallaHolidayProgramme(holidayPage(markup),date,stamp);
  assert.equal(result.exceptions.length,20);
  assert.equal(result.play.poolKind,"leisure");
  for(const d of ["2026-12-22","2026-12-23","2026-12-29","2026-12-30"]) {
    assert.deepEqual(get(result,d,"Stora bassängen").intervals,[{start:390,end:660},{start:960,end:1260}]);
  }
  assert.deepEqual(get(result,"2026-12-29","Undervisningsbassäng").intervals,[{start:600,end:960}]);
  const lap={kind:"swim",poolKind:"lap",label:"Stora bassängen",week:Array(7).fill([{start:390,end:1260}])};
  const section={exceptions:result.exceptions,holidays:[]};
  const eve=hoursFor(section,lap,"2026-12-31");
  assert.deepEqual(eve,[{start:540,end:840}]);
  assert.ok(!eve.some(slot=>slot.start<=900&&900<slot.end));
  assert.deepEqual(get(result,"2026-12-31",result.play.label).intervals,eve);
  assert.ok(result.exceptions.every(row=>row.kind!=="entry"));
});

test("Torvalla does not accept a missing row or a changed holiday edition and keeps last good proof",()=>{
  const old=torvallaHolidayProgramme(holidayPage(markup),date,stamp);
  assert.equal(torvallaHolidayProgramme(holidayPage(markup.replace("16.00–21.00 Motionssim","16.00–21.00 Hinderbana")),date,stamp),undefined);
  assert.equal(torvallaHolidayProgramme(holidayPage(markup,"2025-12-14T12:00Z"),date,stamp),undefined);
  assert.equal(torvallaHolidayProgramme(holidayPage(markup,undefined,torvallaHoursUrl),date,stamp),undefined);
  assert.deepEqual(torvallaHolidayProgramme(undefined,date,"2026-12-20T12:40:00Z",{
    exceptions:old.exceptions,notices:old.notices,hours:[old.play],
  }),old);
  assert.equal(torvallaHolidayProgramme(holidayPage(markup),"2027-01-02",stamp),undefined);
});

test("The Roman bath closing dates affect the relaxation amenity, not the public pool",()=>{
  const hours=load('<link rel="canonical" href="'+torvallaHoursUrl+'"><main><section class="faq-block"><h2>Romerska badet</h2>'+
    '<div class="faq-block__body"><h3>Avvikande öppettider</h3><ul><li>24–25 december: stängt</li>'+
    '<li>28 december: stängt</li><li>31 december–1 januari: stängt</li></ul></div></section></main>');
  const notices=torvallaRomanClosures(hours,date,"2026-10-23");
  assert.equal(notices.length,3);
  assert.deepEqual(notices.at(-1),{from:"2026-12-31",to:"2027-01-01",url:torvallaHoursUrl,
    text:"Romerska badet är stängt.",unavailableAmenities:["relaxArea"]});
  const partial = load(hours.html().replace("<li>28 december: stängt</li>", ""));
  assert.deepEqual(torvallaRomanClosures(partial,date,"2026-12-21",{notices}),notices);
  assert.deepEqual(torvallaRomanClosures(load("<main/>"),"2026-12-26","2026-12-21",{notices}),notices.slice(1));
  assert.deepEqual(torvallaRomanClosures(partial,"2027-01-02","2026-12-21",{notices}),[]);
  const section = {notices, amenities: {relaxArea:{available:true}, sauna:{available:true}}};
  assert.equal(sectionAmenity(section,"relaxArea","2026-12-31").available,false);
  assert.equal(sectionAmenity(section,"relaxArea","2027-01-02").available,true);
  assert.equal(sectionAmenity(section,"sauna","2026-12-31").available,true);
});

test("Torvalla live article may remove elapsed dates and publishes January weekend activity times", () => {
  const weekend = (day, splash, play) => `<h3>${day}</h3><ul><li>10.00–16.00 Lek (Mellanbassängen)</li><li>${splash} Lek (Äventyrsplasken, för barn 0–5 år)</li><li>10.00–13.00 Motionssim</li><li>${play} Lek</li></ul>`;
  const eve = markup.slice(markup.indexOf("<h3>Torsdag 31 december"));
  const saturday = weekend("Lördag 2 januari","10.00–16.00","11.30–16.00");
  const sunday = weekend("Söndag 3 januari","10.00–16.00","11.30–15.00");
  const result = torvallaHolidayProgramme(holidayPage(eve+saturday+sunday),"2026-12-31","2026-12-31T11:26:34Z");
  assert.equal(result.exceptions.length,12);
  assert.equal(result.notices[0].to,"2027-01-03");
  assert.deepEqual(get(result,"2027-01-02","Stora bassängen").intervals,[{start:600,end:780}]);
  assert.deepEqual(get(result,"2027-01-03","Lek i stora bassängen").intervals,[{start:690,end:900}]);
  assert.equal(torvallaHolidayProgramme(holidayPage(saturday),"2027-01-02",stamp),undefined);
  assert.equal(torvallaHolidayProgramme(holidayPage(sunday),"2027-01-03",stamp).exceptions.length,4);
});

import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor, publicHoursFor } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const day = "2026-12-13", mark = day + "T02:25:00Z";
const byId = id => venues.find(venue => venue.id === id);
const dates = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];

test("Västervik reads the exact current child-page timetable separately and preserves last admission", () => {
  const opening = "<main><h1>Öppettider</h1><h2>Öppettider i bassängerna 17 augusti till och med 11 juni</h2>" +
    dates.map((d,i)=>`<p>${d} 09.00-15.30${i===1 ? " Vuxenkväll från klockan 13.00" : ""}</p>`).join("") +
    "<p>Kassan stänger 1 timme innan bassängen stänger.</p><p>Sidan senast granskad den 18 november 2026</p></main>";
  const supplement = (edition="2026") => "<main><h1>Bada i Västerviks simhall</h1><h3>Januari</h3>" +
    "<ul><li>Lördag 9 januari klockan 08.00-15.30</li><li>Söndag 10 januari klockan 09.00-15.30</li></ul>" +
    `<p>Sidan senast granskad den 9 december ${edition}</p></main>`;
  const parse = (calendar, previous) => parseRegistered(byId("vasterviks-simhall"), opening, undefined, day, mark,
    undefined, previous, calendar).sections[0];
  const s = parse(supplement());
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-09"),[{start:480,end:930}]);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-09"),[{start:480,end:870}]);
  assert.equal(s.notices.length,1);
  assert.deepEqual(parse(undefined,s).exceptions,s.exceptions);
  assert.deepEqual(parse(supplement("2025"),s).exceptions,s.exceptions);
  const refresh = (previous, page) => parseRegistered(byId("vasterviks-simhall"), opening, undefined,
    day, "2026-12-13T04:30:00Z", undefined, previous, page).sections[0];
  const carried = refresh(refresh(s),supplement("2025"));
  assert.deepEqual(carried.sources.hours,s.sources.hours);
  assert.deepEqual(carried.hours.map(h=>h.source),s.hours.map(h=>h.source));
  assert.equal(refresh(carried,supplement()).sources.hours.checkedAt,"2026-12-13T04:30:00Z");
  const old = parse(supplement("2025"));
  assert.deepEqual(hoursFor(old,old.hours[0],"2027-01-09"),[{start:540,end:930}]);
});

test("Midgårdsbadet applies verified age restriction only to ordinary Wed/Fri hours", () => {
  const v=byId("midgardsbadet");
  const table=(caption,rows)=>`<table><caption>${caption}</caption><tr><th>Dag</th><th>Tid</th></tr>`+
     rows.map(([d,t])=>`<tr><td>${d}</td><td>${t}</td></tr>`).join("")+"</table>";
  const opening="<main>"+table("Motions- och barnbassänger, friskvård och relaxavdelning",dates.map(d=>[d,"06.00-21.30"]))+
    table("Undervisningsbassäng för allmänheten",[["Måndag","17.00-20.30"]])+
    table("Rehabbassäng för allmänhet med rehabbehov",dates.map(d=>[d,"15.00-19.00"]))+
    "<p>*Endast vuxna från 16 år på anläggningen på onsdagar och fredagar klockan 18.30-21.30.</p></main>";
  const s=parseRegistered(v,opening,undefined,day,mark).sections[0], [hall,,rehab]=s.hours;
  assert.deepEqual(publicHoursFor(s,hall,"2026-12-16").filter(w => !w.restricted),[{start:360,end:1110}]);
  assert.deepEqual(hoursFor(s,hall,"2026-12-18").at(-1),{start:1110,end:1290,restricted:true,note:"Från 16 år"});
  assert.match(hoursFor(s,rehab,"2026-12-16").at(-1).note,/rehabiliteringsbehov.*Från 16 år/u);
  assert.deepEqual(publicHoursFor(s,hall,"2026-12-17"),[{start:360,end:1290}]);
});

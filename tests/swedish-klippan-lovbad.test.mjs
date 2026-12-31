import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

const venue = venues.find(v => v.id === "klippans-badhus");
const day = "2026-12-12";
const stamp = day + "T04:00:00Z";
const announce = '<a href="' + venue.factsUrl + '">Jul och Nyårs öppettider 2026/2027, 21-31/12 och 1-10/1</a>';
const opening = "<main>" + ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(name =>
  "<div><h2>" + name + "</h2><p><strong>Bad</strong><br>08:00–19:00 allmänt bad</p>" +
  "<p><strong>Varmvattenbassängen</strong><br>14:00–18:00</p><p><strong>Reception</strong><br>08:00–19:00</p></div>").join("") +
  "<div><h2>Avvikande öppettider vid storhelger</h2><p>Trettondag jul 09:00-15:00</p></div>" + announce + "</main>";
const holiday = '<link rel="canonical" href="' + new URL(venue.factsUrl).pathname + '">' +
  "<main><h1>Julöppettider på Klippans badhus</h1><h2>Avvikande tider under jul &amp; nyår</h2>" +
  ["28-30 december,","4 januari","7 och 8 januari"].map(date => "<p>" + date +
    "<br>11:00-16:00 Fri lek i 25:an bana 1-4, 70cm djup i varmvattenbassängen</p>").join("") +
  "<h2>Jul- och nyårs öppettider</h2><table><tr><th>Dag</th><th>Reception/Badtid</th></tr>" +
  [["Torsdag 24 december","Stängt"],["Måndag 28 december","11:00-20:30 Allmänhet - 11:00-16:00 Lovbad"],
   ["Tisdag 29 december","11:00-19:30 Allmänhet - 11:00-16:00 Lovbad"],["Onsdag 30 december","11:00-16:00 Lovbad"],
   ["Måndag 4 januari","11:00-20:30 - 11:00-16:00 Lovbad"],["Tisdag 5 januari","12:00-16:00"],
   ["Onsdag 6 januari","09:00-15:00"],["Torsdag 7 januari","06:00-19:30 - 11:00-16:00 Lovbad"],
   ["Fredag 8 januari","06:00-18:30 - 11:00-16:00 Lovbad"]].map(([label, window]) =>
    "<tr><td>" + label + "</td><td>" + window + "</td></tr>").join("") + "</table></main>";
const dates = ["2026-12-28","2026-12-29","2026-12-30","2027-01-04","2027-01-07","2027-01-08"];
const read = (facts, prior, today = day, source = opening) => parseRegistered(
  venue, source, facts, today, today === day ? stamp : today + "T04:00:00Z", undefined, prior).sections[0];

test("Klippan confirms only the independently printed warm holiday windows", () => {
  const section = read(holiday);
  const [lap, warm, entry] = section.hours;
  for (const date of dates) assert.deepEqual(hoursFor(section,warm,date), [{start:660,end:960}], date);
  assert.deepEqual(hoursFor(section,warm,"2026-12-24"), []);
  assert.equal(hoursFor(section,warm,"2027-01-05"), null);
  assert.equal(hoursFor(section,warm,"2027-01-06"), null);
  assert.deepEqual(hoursFor(section,warm,"2027-01-11"), [{start:840,end:1080}]);
  assert.deepEqual(publicHoursFor(section,lap,"2026-12-28"), [{start:660,end:960}, {start:960,end:1230,restricted:true,note:"Endast vuxna"}]);
  assert.deepEqual(hoursFor(section,entry,"2026-12-28"), [{start:660,end:1230}]);
  assert.equal(section.notices.filter(n => n.url === venue.factsUrl).length,3);
  assert.deepEqual(read(holiday),section);
  const unsupported = read(holiday.replaceAll("70cm djup i varmvattenbassängen","70cm djup i en annan bassäng"));
  assert.equal(hoursFor(unsupported,unsupported.hours[1],dates[0]),null);
  const badTable = read(holiday.replace("11:00-16:00 Lovbad","12:00-16:00 Lovbad"));
  assert.equal(hoursFor(badTable,badTable.hours[1],dates[0]),null);
  const noEdition = read(holiday,undefined,day,opening.replace("2026/2027","2027/2028"));
  assert.ok(!noEdition.notices.some(n=>n.url===venue.factsUrl));
});

test("Klippan keeps the last verified scoped edition during holiday-only outage, never re-dates it", () => {
  const first = read(holiday);
  const outage = read(undefined,first,"2026-12-13");
  assert.deepEqual(outage.sources.facts,first.sources.facts);
  assert.deepEqual(outage.notices,first.notices);
  const wrongPage = read(holiday.replace(new URL(venue.factsUrl).pathname, "/another-pool"),first,"2026-12-13");
  assert.deepEqual(wrongPage,outage);
  const noPrior = read(undefined,undefined,"2026-12-13");
  assert.equal(hoursFor(noPrior,noPrior.hours[0],"2026-12-30"),null);
  for(const date of [...dates,"2026-12-24","2027-01-05","2027-01-06"]){
    for(let i=0;i<3;i++) assert.deepEqual(hoursFor(outage,outage.hours[i],date),hoursFor(first,first.hours[i],date),date+" "+i);
  }
  const late = read(holiday,first,"2027-01-07");
  assert.deepEqual(hoursFor(late,late.hours[1],"2027-01-07"), [{start:660,end:960}]);
  const expired = read(undefined,first,"2027-01-11");
  assert.ok(!expired.notices.some(n=>n.url===venue.factsUrl));
});

test("Klippan’s published Ascension Day spelling closes swimming and reception", () => {
  const section = read(holiday, undefined, day, opening.replace("Trettondag jul 09:00-15:00", "Kristi himmelsfärdsdag stängt"));
  assert.ok(section.holidays.some(rule => rule.name === "kristi himmelsfärd" && rule.kind === "closed"));
  for (const group of section.hours) {
    assert.ok(hoursFor(section, group, "2027-04-29").length);
    assert.deepEqual(hoursFor(section, group, "2027-05-06"), []);
    const older = { ...section, holidays: [{ name: "kristi himmelsfärdsdag", kind: "closed" }] };
    assert.deepEqual(hoursFor(older, group, "2027-05-06"), []);
  }
});

test("Klippan’s Ascension Day times can replace a regular Thursday", () => {
  const section = read(holiday, undefined, day, opening.replace("Trettondag jul 09:00-15:00", "Kristi himmelsfärdsdag 10:00–13:00"));
  for (const group of section.hours) assert.deepEqual(hoursFor(section, group, "2027-05-06"), [{ start: 600, end: 780 }]);
});

test("Klippan source spacing correction restores the exact warm-pool lovbad windows", () => {
  const section = read(holiday.replaceAll("70cm djup", "70 cm djup"));
  for (const date of dates) assert.deepEqual(hoursFor(section,section.hours[1],date), [{start:660,end:960}], date);
});

test("Klippan baby visit is warm-pool only with ordinary admission, not a second adult lap session", () => {
  const normalMonday = "<p><strong>Bad</strong><br>08:00–19:00 allmänt bad</p>";
  const actualMonday = "<p><strong>Bad</strong><br>12:00-16:00 Allmänt bad<br>16:00-17:20 Bebismys, du med barn upp till 1 år får tillsammans med vuxen bada i varmvattenbassängen (130cm). Inga barn över 1 år! Ordinarie badentré. Obs! endast varmvattenbassängen gäller och övriga vuxna som är på relaxkvällen får även nyttja varmvattenbassängen under denna tiden.<br>16:00-20:30 Relaxkväll, åldersgräns 18 år</p>";
  const warmMonday = "<p><strong>Varmvattenbassängen</strong><br>14:00–18:00</p>";
  const actualWarm = "<p><strong>Varmvattenbassängen</strong><br>12:55-15:55 Varmvattenbassäng 70 centimeter<br>16:00-17:20 Varmvattenbassäng 130 centimeter<br>19:25-20:25 Varmvattenbassäng 128-148 centimeter</p>";
  const section = read(holiday,undefined,day,opening.replace(normalMonday,actualMonday).replace(warmMonday,actualWarm));
  const [lap,warm] = section.hours;
  assert.deepEqual(lap.week[0],[{start:720,end:960},{start:960,end:1230,restricted:true,note:"18-årsgräns"}]);
  assert.deepEqual(warm.week[0].map(x=>[x.start,x.end,x.note]),[[775,955,undefined],[960,1040,"Bebismys: barn upp till 1 år med vuxen, endast varmvattenbassängen. Ordinarie badentré. Även vuxna på relaxkväll."],[1165,1225,"Relaxkväll, 18-årsgräns"]]);
});

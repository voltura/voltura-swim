import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const venues = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url)));
const admission = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url)));
const day = "2026-12-16", stamp = day + "T12:15:00Z";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const tr = (...cells) => "<tr>" + cells.map(value => "<td>" + value + "</td>").join("") + "</tr>";
const table = (title, rows) => "<table><caption>" + title + "</caption>" + tr("Dag", "Tid") + rows.map(row => tr(...row)).join("") + "</table>";
const svegWeek = (week, start, month, times) =>
  table("Badtider på Svegsbadet vecka " + week, times.map((value, i) => [days[i] + " " + (start+i) + " " + month, value]));
const ordinary = table("Badtider på Svegsbadet", [
  ["Måndag","Stängt"], ["Tisdag","05.30-07.30 Morgonsim 11.00-19.00"],
  ["Onsdag Candle light swim (18 år)","11.00-16.30 16.30-19.00"], ["Torsdag","11.00-19.00"],
  ["Fredag","05.30-17.30"], ["Lördag","10.00-15.30"], ["Söndag","10.00-15.30"],
]);
const sveg = "<main><h1>Svegsbadet</h1><h2>Öppettider jullov 2026/2027</h2>" +
  svegWeek(52,21,"december",["Stängt","05.30-07.30 Morgonsim 10.00-19.00","10.00-19.00","Stängt","08.00-13.30","10.00-15.30","10.00-15.30"]) +
  table("Badtider på Svegsbadet vecka 53", days.map((name,i) => [name + " " + (i < 4 ? (28+i) + " december" : (i-3) + " januari"),
    ["Stängt","05.30-07.30 Morgonsim 10.00-19.00","10.00-19.00","08.00-13.30","08.00-13.30","10.00-15.30","10.00-15.30"][i]])) +
  svegWeek(1,4,"januari",["Stängt","10.00-15.30","10.00-15.30","08.00-13.30","08.00-13.30","10.00-15.30","10.00-15.30"]) +
  "<h2>Ordinarie öppettider</h2>" + ordinary + table("Svegsbadets öppettider under helgdagar", [["Juldag", "09.00-14.00"]]) + "</main>";
function parse(id, html, current = day) {
  return parseRegistered(venues.find(v => v.id === id), html, undefined, current, stamp).sections[0];
}
function on(section, date, label) {
  return section.exceptions.find(row => row.from === date && (!label || row.label === label));
}
test("Sveg does not publish Christmas week as recurring and keeps the ordinary adult swim scoped", () => {
  const section = parse("svegsbadet", sveg);
  assert.deepEqual(section.hours[0].week[3], [{ start:660, end:1140 }]);
  assert.equal(section.hours[0].week[2][1].restricted, true);
  assert.deepEqual(on(section,"2026-12-23").intervals,[{ start:600,end:1140 }]);
  assert.deepEqual(on(section,"2027-01-01").intervals,[{ start:480,end:810 }]);
  assert.ok(on(section,"2027-01-10"));
  assert.equal(on(section,"2027-01-11"), undefined);
  assert.throws(() => parse("svegsbadet", sveg.replace("Måndag 21 december","Måndag 20 december")), /winter date/u);
  assert.throws(() => parse("svegsbadet", sveg.replace(ordinary,"")), /ordinary timetable/u);
});

function virdaWeek(week, slots) {
  return '<table class="wp-block-advgb-table"><tbody>' + tr("Vecka "+week,"Gym","Simhall") +
    days.map((name,i) => tr(name,"07.00-21.00",slots[i])).join("") + '</tbody><tfoot>' +
    tr("Receptionen följer simhallens öppettider.","","* Endast motionssim vuxna klockan 18.00-20.00") + "</tfoot></table>";
}
const virda = "<main><h2>Öppettider jul och nyår 2026</h2>" +
  virdaWeek(52,["12.00-20.00*","12.00-19.00","06.30-17.30","STÄNGT","STÄNGT","STÄNGT","10.00-16.00"]) +
  virdaWeek(53,["12.00-20.00*","12.00-19.00","06.30-17.30","STÄNGT","STÄNGT","10.00-16.00","10.00-16.00"]) +
  virdaWeek(1,["12.00-20.00*","12.00-19.00","10.00-14.00","12.00-19.00","06.30-11.00 13.00-20.00*","10.00-16.00","10.00-14.00"]) +
  "<h2>Ordinarie öppettider</h2><table>" + tr("Dag","Reception","Gym","Simhall","Varmbassäng") +
  days.map(name=>tr(name,"10.00-11.00","10.00-11.00","10.00-11.00","10.00-11.00")).join("") + "</table></main>";
test("Virda uses dated pool and reception times without opening the unlisted warm pool", () => {
  const id = "virda-bad-och-sportcenter";
  const section = parse(id,virda);
  assert.deepEqual(on(section,"2026-12-23","Simhall").intervals,[{start:390,end:1050}]);
  assert.deepEqual(on(section,"2026-12-24","Varmbassäng").intervals,[]);
  assert.equal(on(section,"2027-01-06","Varmbassäng").unconfirmed,true);
  assert.equal(section.exceptions.filter(x=>x.from==="2027-01-06" && x.label==="Simhall").length,1);
  assert.deepEqual(on(section,"2027-01-08","Reception").intervals,[{start:390,end:660},{start:780,end:1200}]);
  assert.equal(on(section,"2027-01-08","Simhall").intervals.at(-1).restricted,true);
  assert.equal(on(section,"2027-01-11","Simhall"),undefined);
  assert.throws(()=>parse(id,virda.replace("Vecka 53","Vecka 52")),/winter table/u);
  assert.equal(on(parse(id,virda,"2027-12-16"),"2027-12-24","Simhall"),undefined);
});
test("Ljungby same official free-admission scope applies to the two named outdoor pools only", async () => {
  const ids = ["ringbadet-lagan","kronoskogsbadet","lidhults-simhall"];
  const facilities = ids.map(id=>({name:id,sections:[{id}]}));
  const evidence = "I kommunen finns det två utomhusbassänger: Ringbadet i Lagan och Kronoskogsbadet i Ljungby. Det är gratis för alla att bada.";
  const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };
  const replay = text => refreshAdmission(facilities,admission,new Map(),async()=>"<main><p>"+text+"</p></main>",trySource,stamp,day);
  await replay(evidence);
  for (const f of facilities.slice(0,2)) assert.deepEqual(f.sections[0].admission[0].prices,[evidence]);
  assert.equal(facilities[2].sections[0].admission?.flatMap(x=>x.prices).includes(evidence) ?? false,false);
  await replay(evidence.replace("Ringbadet i Lagan","Ett annat bad"));
  for (const f of facilities.slice(0,2)) assert.equal(f.sections[0].admission,undefined);
});

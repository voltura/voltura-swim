import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(item => item.id === "kockum-fritid-simhall");
const date = "2026-12-20";
const stamp = date + "T10:00:00Z";
const days = ["Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];
const table = (heading, times) => `<div class="rc__main"><h2>${heading}</h2><table>
  ${days.map(day => `<tr><td>${day}</td><td>${times}</td></tr>`).join("")}</table></div>`;
const calendar = `<main>${table("Öppettider kommande sju dagar", "09.00–18.00")}
  ${table("Tider vattengympa", "–")}</main>`;
const facts = `<main><h1>Kockum Fritid simhall</h1></main>`;
const notice = (year, url = venue.hoursCalendarUrl) => `<link rel="canonical" href="${url}"><main>
<div class="et_pb_text_inner"><h1>${year}</h1><p>23 december 09.00–18.00<br>Julafton Stängt<br>Juldagen Stängt<br>Annandag jul 09.00–17.00</p>
<p>Nyårsafton Stängt</p></div></main>`;
const run = (page, prior) => parseRegistered(venue, calendar, facts, date, stamp, undefined, prior, page).sections[0];

test("Kockum accepts only exact current holiday closures, not building clocks", () => {
  const section = run(notice(2026));
  const rows = day => section.exceptions.filter(x => x.from === day);
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-31"]) {
    assert.equal(rows(day).length, 2);
    assert.ok(rows(day).every(x => x.intervals.length === 0));
    assert.ok(section.notices.some(x => x.from === day && x.url === venue.hoursCalendarUrl));
  }
  assert.deepEqual(rows("2026-12-26").find(x => x.kind === "swim").intervals, [{ start: 540, end: 1080 }]);
  assert.equal(run(notice(2027)).exceptions.some(x => x.from === "2026-12-31"), false);
  assert.equal(run(notice(2026, venue.url)).exceptions.some(x => x.from === "2026-12-31"), false);
  assert.ok(run(undefined, section).exceptions.some(x => x.from === "2026-12-31" && !x.intervals.length));
  assert.equal(run(notice(2026).replace("Nyårsafton Stängt", "Nyårsafton 10.00–15.00"), section).exceptions
    .some(x => x.from === "2026-12-31"), false);
});

const posted = (rows, legend = "") => '<div class="rc__main"><div class="et_pb_text_inner">'+legend+'</div><table>'+
  Object.entries(rows).map(([day, range])=>'<tr><td>'+day+'</td><td>'+range+'</td></tr>').join("")+'</table></div>';
const postedHours = (rows = {}) => '<link rel="canonical" href="'+venue.hoursUrl+'"><div class="et_pb_text_inner">'+
  '<h1>Simhallens öppettider</h1><ul><li>Inpassering för motionssim stänger 30 min före simhallen stänger.</li></ul></div>'+
  posted({Söndag:"09:00 - 18:30", Måndag:"09:00 - 20:45", Tisdag:"07:00 - 20:45", Onsdag:"09:00 - 20:45",
    Lördag:"09:00 - 16:30", ...rows}, "<h2>Öppettider kommande sju dagar</h2>")+
  posted({Söndag:"-", Måndag:"10:00 - 10:45*<br>19:30 - 20:15", Tisdag:"11:30 - 12:15*<br>19:30 - 20:15",
    Onsdag:"-", Torsdag:"-", Fredag:"-", Lördag:"10:00 - 10:45*"}, "<h2>Tider vattengympa</h2><p>*Motionssim avstängt</p>");
const postedCalendar = (day=date, holiday=notice(2026)) => holiday.replace("</main>",
  '<div class="rc__main"><div><h2>Öppettider '+day+'</h2><table><tr><td>Simhallen</td><td><a href="'+
  venue.hoursUrl+'">Se öppettider</a></td></tr></table></div></div></main>');
const row = (section, d, kind) => section.exceptions.find(x=>x.from===d&&x.kind===kind);
test("The exact rolling schedule inserts proven holiday closures and withholds the conflicting Wednesday",()=>{
  const read = (opening, page, prior) => parseRegistered(venue, opening, facts, date, stamp, undefined, prior, page).sections[0];
  const fresh = read(postedHours(), postedCalendar());
  assert.deepEqual(row(fresh, date, "swim").intervals,[{start:540,end:1110}]);
  assert.deepEqual(row(fresh, "2026-12-21", "entry").intervals,[{start:540,end:570},{start:645,end:1215}]);
  assert.deepEqual(row(fresh, "2026-12-21", "swim").intervals,[{start:540,end:600},{start:645,end:1245}]);
  assert.equal(row(fresh, "2026-12-23", "swim").unconfirmed,true);
  assert.equal(row(fresh, "2026-12-23", "entry").unconfirmed,true);
  assert.ok(fresh.notices.some(n=>n.from==="2026-12-23"&&n.url===venue.hoursCalendarUrl));
  assert.deepEqual(row(fresh, "2026-12-24", "swim").intervals,[]);
  assert.deepEqual(row(fresh, "2026-12-25", "swim").intervals,[]);
  assert.deepEqual(row(fresh, "2026-12-26", "swim").intervals,[{start:540,end:600},{start:645,end:990}]);
  assert.deepEqual(row(fresh, "2026-12-31", "entry").intervals,[]);
  assert.equal(row(fresh, "2026-12-27", "swim"),undefined);
  assert.throws(()=>read(postedHours(),postedCalendar("2026-12-19")),/Missing current seven-day/u);
  assert.throws(()=>read(postedHours(),postedCalendar().replace("Julafton Stängt", "Julafton information saknas")),/Missing current seven-day/u);
  assert.throws(()=>read(postedHours().replace("<td>Lördag</td><td>09:00 - 16:30</td>", ""),postedCalendar(),fresh),
    /Unordered Kockum|Missing current seven-day/u);
  assert.throws(()=>read(postedHours().replace("10:00 - 10:45*", "??*"),postedCalendar(),fresh),/Invalid Kockum Fritid water aerobics/u);
  const partial = read(postedHours(), postedCalendar().replace("Juldagen Stängt", "Juldagen oklart")
    .replace("23 december 09.00–18.00", "23 december information saknas"), fresh);
  assert.deepEqual(partial.exceptions,fresh.exceptions);
  assert.deepEqual(partial.notices,fresh.notices);
  const updated = read(postedHours({Onsdag:"09:00 - 16:30"}),postedCalendar(),fresh);
  assert.deepEqual(row(updated, "2026-12-23", "swim").intervals,[{start:540,end:990}]);
});
test("Kockum keeps its exact prior section on a failed or stale sync while another listing refreshes", async () => {
  const sibling = venues.find(v=>v.id==="segevangsbadet");
  const siblingSource = '<main><div class="sa-paragraph__body"><p>Öppettider</p><p>30 maj 2026 – 31 augusti 2026</p>'+
    '<ul><li>Måndag–söndag 10.00–20.00</li></ul></div></main>';
  const allow = new Set([venue.name,sibling.name,venue.hoursUrl,venue.url,venue.hoursCalendarUrl,sibling.url]);
  const sync = (first, clock, previous, checkedAt) => importRegistered(async url => {
    if(url===venue.hoursUrl && first) return first;
    if(url===venue.url) return facts;
    if(url===venue.hoursCalendarUrl) return clock;
    if(url===sibling.url) return siblingSource;
    throw Error("Source unavailable");
  },async(label,read)=> {
    if (allow.has(label)) try { return await read(); } catch { return undefined; }
  }, previous, checkedAt, date);
  const get=(results,v)=>results.find(f=>f.id===v.id);
  const prior = await sync(postedHours(),postedCalendar(),undefined,stamp);
  const old = get(prior,venue);
  assert.equal(old.sections[0].sources.hours.checkedAt,stamp);
  const freshStamp=date+"T13:00:00Z";
  for (const [hours,clock] of [[undefined,postedCalendar()],[postedHours(),postedCalendar("2026-12-19")]]) {
    const current=await sync(hours,clock,{facilities:prior},freshStamp);
    assert.deepEqual(get(current,venue),old);
    assert.equal(get(current,sibling).sections[0].sources.hours.checkedAt,freshStamp);
  }
});

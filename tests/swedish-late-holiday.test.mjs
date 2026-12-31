import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { addDays, hoursFor, publicHoursFor, weekday } from "../src/availability.ts";
import registry from "../data/registered-venues.json" with { type: "json" };
import { collectLateSwedishBabyCourse, lateSwedishHoliday } from "../scripts/swedish-late-holiday.mjs";
import { parseRegistered } from "../scripts/registered.mjs";

const stamp = "2026-12-20T11:30:00Z", today = "2026-12-20";
const make = (label, kind = "swim") => ({ label, kind, week: Array(7).fill([{ start: 360, end: 1215 }]), notes: [] });
const get = id => registry.find(v => v.id === id);
const dates = function* (from, to) {
  for (let date = from; date <= to; date = addDays(date, 1)) yield date;
};
function swDate(date) {
  return Number(date.slice(8)) + "/" + Number(date.slice(5, 7));
}
function document(url, title, body) {
  return load('<link rel="canonical" href="' + url + '"><main><h1>' + title + '</h1>' + body + '</main>');
}
function pick(result, date, label) {
  return result.exceptions.find(x => x.from === date && x.label === label);
}

const h = get("herrljunga-sportcenter"), hHours = [make("Reception", "entry"), make("Motionssim"), make("Undervisningsbassäng")];
const hTitle = "Öppettider Jul och nyår 2026/2027", hDay = ["Mån", "Tis", "Ons", "Tors", "Fre", "Lör", "Sön"];
const hBody = Array.from(dates("2026-12-22", "2027-01-06"), d => {
  const close = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"].includes(d);
  return "<h3>" + hDay[weekday(d)] + " " + swDate(d) + (d === "2027-01-01" ? "-27" : "") + ":</h3><ul>" +
    "<li>Reception: " + (close ? "STÄNGT" : "10:00-14:30") + "</li><li>Simhallen: " + (close ? "STÄNGT" : "10:00-14.00") +
    "</li><li>Gymmet: 05:00-20:45 endast med nyckelkort</li></ul>";
}).join("");
test("Herrljunga imports hall and reception separately, not member gym or basin-specific hours", () => {
  const result = lateSwedishHoliday(h, null, document(h.hoursCalendarUrl, hTitle, hBody), today, stamp, hHours);
  assert.equal(result.exceptions.length, 64);
  assert.deepEqual(pick(result,"2026-12-25","Simhall").intervals, []);
  assert.deepEqual(pick(result,"2026-12-27","Simhall").intervals, [{ start: 600, end: 840 }]);
  assert.deepEqual(pick(result,"2026-12-27","Reception").intervals, [{ start: 600, end: 870 }]);
  assert.equal(pick(result,"2026-12-27","Undervisningsbassäng").unconfirmed, true);
  assert.ok(result.exceptions.every(row => row.kind !== "gym"));
  const section = { hours: [...hHours, ...result.extra], exceptions: result.exceptions, holidays: [], notices: result.notices };
  assert.deepEqual(hoursFor(section, result.extra[0], "2026-12-27"), [{ start: 600, end: 840 }]);
  assert.deepEqual(publicHoursFor(section, result.extra[0], "2026-12-27"), [{ start: 600, end: 840 }]);
});
test("Revised editions fail closed and the last confirmed edition survives a source outage", () => {
  const run = (calendar, prior, date = today) => lateSwedishHoliday(h, null, calendar, date, stamp, hHours, prior);
  const old = run(document(h.hoursCalendarUrl, hTitle, hBody));
  assert.equal(run(document(h.hoursCalendarUrl, hTitle.replace("/2027","/2028"), hBody)), undefined);
  assert.equal(run(document(h.hoursCalendarUrl, hTitle, hBody.replace("Fre 25/12", "Mån 25/12"))), undefined);
  assert.equal(run(document(h.hoursCalendarUrl, hTitle, hBody.replace("10:00-14.00", "10:00-15:00"))), undefined);
  assert.equal(run(document(h.hoursCalendarUrl, hTitle, hBody), undefined, "2027-01-07"), undefined);
  const preserved = run(undefined, { exceptions: old.exceptions, notices: old.notices, sources: { hours: old.source } });
  assert.deepEqual(preserved, old);
});

test("Vårgårda keeps aquafitness out of public swim and does not invent times on omitted dates", () => {
  const v=get("badet-vargarda");
  const table=rows=>"<table><tr><th>Dag</th><th>Aktivitet</th><th>Tid</th></tr>"+rows.map(row=>"<tr><td>"+row.join("</td><td>")+"</td></tr>").join("")+"</table>";
  const closed=d=>[d,"STÄNGT","STÄNGT"], pub=d=>[d,"Allmänheten","14.00-18.30"], fit=d=>[d,"Aquafitness","18.40-19.25"];
  const markup="<p>Vi har stängt alla röda dagar.</p>"+
    table([closed("Måndag 21/12"), pub("Tisdag 22/12"),fit("Tisdag 22/12"),closed("Onsdag 23/12")])+
    table([closed("Måndag 28/12"),pub("Tisdag 29/12"),pub("Onsdag 30/12")])+
    table([closed("Måndag 4/1"),pub("Tisdag 5/1"),["Torsdag 7/1","Motionssim varmbad (vuxna)","08.15-09.30"],pub("Torsdag 7/1"),pub("Fredag 8/1")]);
  const parsed=lateSwedishHoliday(v,null,document(v.hoursCalendarUrl,"Öppettider Jul och Nyår 26/27",markup),today,stamp,
    [make("Allmänhetens bad"),make("Motionssim och varmbad"),make("Babybad")]);
  assert.deepEqual(pick(parsed,"2026-12-22","Allmänhetens bad").intervals,[{start:840,end:1110}]);
  assert.deepEqual(pick(parsed,"2026-12-25","Allmänhetens bad").intervals,[]);
  assert.equal(pick(parsed,"2026-12-24","Allmänhetens bad").unconfirmed,true);
  assert.equal(pick(parsed,"2027-01-07","Motionssim och varmbad").intervals[0].restricted,true);

  const calendar = document(v.hoursCalendarUrl, "Öppettider Jul och Nyår 26/27", markup).html();
  const oldOrdinary = "<main><h1>Öppettider 2026</h1></main>";
  const january = "2026-12-31T23:08:00Z";
  const januarySection = (date, html, prior, checkedAt = january) =>
    parseRegistered(v, oldOrdinary, undefined, date, checkedAt, undefined, prior, html).sections[0];
  const section = januarySection("2027-01-01", calendar);
  assert.equal(section.hours.length, 3);
  assert(section.hours.every(group => group.week.every(day => day === null) &&
    group.validFrom === "2027-01-01" && group.validTo === "2027-01-08"));
  assert.equal(section.exceptions.length, 24);
  assert.deepEqual(section.sources.hours, { url: v.hoursCalendarUrl, checkedAt: january });
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2027-01-01"), []);
  assert.equal(publicHoursFor(section, section.hours[0], "2027-01-02"), null);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2027-01-05"), [{ start: 840, end: 1110 }]);
  assert.equal(publicHoursFor(section, section.hours[0], "2027-01-09"), null);
  const outage = januarySection("2027-01-02", undefined, section, "2027-01-01T04:08:00Z");
  assert.deepEqual(outage.sources.hours, section.sources.hours);
  assert.deepEqual(outage.exceptions, section.exceptions.filter(row => row.to >= "2027-01-02"));
  const absent = januarySection("2027-01-01", undefined);
  assert.deepEqual(absent.hours, []);
  assert.deepEqual(absent.exceptions, []);
  const after = januarySection("2027-01-09", calendar, section);
  assert.deepEqual(after.hours, []);
  assert.deepEqual(after.exceptions, []);
});

test("Gimo preserves the gap, separates concurrent basin programmes, and requires agreeing layouts", () => {
  const v=get("gimo-simhall"), title="Gimo simhall", hours=[make("Stora bassängen"),make("Undervisningsbassängen")];
  const bulletin=document(v.hoursCalendarUrl,"Jul och nyår",'<a href="'+v.url+'#93180">Gimo simhall - Öppettider under jul och nyår 23/12-8/1</a>');
  const rows=Array.from(dates("2026-12-23","2027-01-08"),d=>"<dt>"+swDate(d)+"</dt><dd>"+
    (d==="2026-12-29"?"06:00-08:30 Motionssim obevakat<br>10:00-18:00 Allmänt bad S/U<br>18:00-20:00 Allmänt bad U<br>18:00-20:00 Motionssim S":"Stängt")+"</dd>").join("");
  const layout=r=>"<h2>Avvikande öppettider</h2><dl>"+r+"</dl>";
  const run=(a,b)=>lateSwedishHoliday(v,document(v.url,title,layout(a)+layout(b)),bulletin,today,stamp,hours);
  const result=run(rows,rows);
  assert.equal(result.exceptions.length,34);
  assert.deepEqual(pick(result,"2026-12-29","Stora bassängen").intervals.map(x=>[x.start,x.end]),[[360,510],[600,1080],[1080,1200]]);
  assert.deepEqual(pick(result,"2026-12-29","Undervisningsbassängen").intervals.map(x=>[x.start,x.end]),[[600,1080],[1080,1200]]);
  assert.equal(run(rows,rows.replace("06:00-08:30","06:30-08:30")),undefined);
  assert.equal(lateSwedishHoliday(v,document(v.url,title,layout(rows)),undefined,today,stamp,hours),undefined);
});

test("Österbybruk publishes general holiday swim without assigning unlisted teaching-pool hours", () => {
  const v=get("osterbybruks-simhall"), hours=[make("Stora bassängen"),make("Undervisningsbassängen")];
  const bulletin=document(v.hoursCalendarUrl,"Jul och nyår",'<a href="'+v.url+'#93078">Österbybruks simhall - Öppettider under jul och nyår 23/12-10/1</a>');
  const rows=Array.from(dates("2026-12-21","2027-01-10"),d=>"<dt>"+swDate(d)+"</dt><dd>"+
    (d==="2027-01-04"?"10:00-16:00 Allmänt bad":d==="2027-01-05"?"06:30-08:15 Motionssim obevakat":"Stängt")+"</dd>").join("");
  const page=document(v.url,"Österbybruks simhall","<h2>Avvikande öppettider</h2><dl>"+rows+"</dl>");
  const result=lateSwedishHoliday(v,page,bulletin,today,stamp,hours);
  assert.equal(result.exceptions.length,63);
  assert.deepEqual(pick(result,"2027-01-04","Simhall").intervals,[{start:600,end:960}]);
  assert.equal(pick(result,"2027-01-04","Undervisningsbassängen").unconfirmed,true);
  assert.equal(pick(result,"2027-01-04","Stora bassängen").unconfirmed,true);
  assert.deepEqual(pick(result,"2027-01-05","Stora bassängen").intervals,[{start:390,end:495,note:"Obevakat motionssim"}]);
});

test("Official course confirmation adds a filter and link, while an outage keeps the original proof", async () => {
  const url="https://www.herrljunga.se/uppleva-och-gora/simma-och-trana/simkurser-information/babysim-och-minisim";
  const valid='<link rel="canonical" href="'+url+'"><main><h1>Babysim- och minisimskurser</h1>'+
    '<p>Du kan börja med ditt barn från 4 månaders ålder och då naveln är läkt.</p><a href="https://herrljunga.actorsmartbook.se/">Boka</a></main>';
  const safe=async(_, fn)=>{try{return await fn();}catch{return undefined;}};
  const run=async (html,prior)=>{
    const section={amenities:{},visit:{notes:[],links:[]}};
    await collectLateSwedishBabyCourse(h.id,section,prior,prior ? "2026-12-20T13:00:00Z" : stamp,async target=>{
      assert.equal(target,url);
      if(!html)throw Error("Offline");
      return html;
    },safe);
    return section;
  };
  const yes=await run(valid);
  assert.deepEqual(yes.amenities.babysim,{available:true,source:{url,checkedAt:stamp}});
  assert.equal(yes.visit.links[0].url,url);
  assert.deepEqual(await run(undefined,yes),yes);
  for (const html of [valid.replace("4 månaders", "8 månaders"), valid.replace("Boka</a>", "Information</a>")
    .replace("https://herrljunga.actorsmartbook.se/", "https://example.org/"), "<main>Try again later</main>"]) {
    assert.deepEqual(await run(html,yes),yes);
    assert.equal((await run(html)).amenities.babysim,undefined);
  }
});

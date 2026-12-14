import test from "node:test";
import assert from "node:assert/strict";
import { addDays, availability, hoursFor, weekday } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import catalog from "../public/data/catalog.v1.json" with { type: "json" };
import { applyHogbyPackageWindows, fetchHogbyCalendar, hogbyCalendarUrl, hogbyPackagePage, parseHogbyCalendar } from "../scripts/hogby-day-spa-bookings.mjs";

const date = "2026-12-14";
const slotPath = "/hogbyspaochkonferens/boka/info/";
const weekPath = "/hogbyspaochkonferens/boka/time/";
const label = '<div class="booking-summary"><span class="business-name">Högby Spa Och Konferens</span></div>'
  + '<div class="service">Badpaket fm, em eller kväll</div>';
const slot = (day, start, end, extra = "") => {
  const params = new URLSearchParams({ rid: "61040", date: day, start: day + " " + start, end: day + " " + end });
  return '<div class="slot fourrows' + extra + '"><a href="' + slotPath + '?' + params + '"><span class="event-text">Badpaket</span></a></div>';
};
const calendar = (first = date) => label + Array.from({ length: 7 }, (_, index) => {
  const day = addDays(first, index);
  const own = index === 1 ? slot(day,"09:30","13:00") + slot(day,"12:00","15:30") :
    index === 2 ? slot(day,"09:30","13:00"," closed") + slot(day,"13:00","16:30"," booked") : "";
  return '<div class="day" id="d61040' + day.replaceAll("-","").slice(2) + '">' + own + '</div>';
}).join("") + '<div class="arrows"><a class="arrow-right" href="' + weekPath +
  '?rid=61040&tjid=&tidval=&period=&date=' + addDays(first,7) + '&today=2026-12-14&overview=">Nästa vecka</a></div>';

test("Högby keeps exact overlapping standalone choices discrete without attributing closures", () => {
  const html = calendar();
  const result = parseHogbyCalendar(html,date,date);
  assert.equal(result.groups.length,1);
  assert.deepEqual(result.groups.map(g=>[g.validFrom,g.validTo,g.bookingSlots]),[["2026-12-15","2026-12-15",true]]);
  assert.deepEqual(result.groups[0].week[weekday("2026-12-15")],[
    {start:570,end:780,restricted:true,publicBookable:true},{start:720,end:930,restricted:true,publicBookable:true}
  ]);
  assert.ok(result.next.startsWith("https://www.timecenter.se"+weekPath));
  assert.throws(()=>parseHogbyCalendar(html.replace("Högby Spa Och Konferens","Another Spa"),date,date),/identity/u);
  assert.throws(()=>parseHogbyCalendar(html.replace("d61040261215","d61040261212"),date,date),/calendar date/u);
  assert.throws(()=>parseHogbyCalendar(html.replace("slot fourrows","slot fourrows unavailable"),date,date),/availability/u);
  assert.throws(()=>parseHogbyCalendar(html.replaceAll(slotPath,"https://outside.invalid/info/"),date,date),/layout/u);
  assert.throws(()=>parseHogbyCalendar(html.replace("date=2026-12-21","date=2026-12-28"),date,date),/next calendar/u);
});

test("Högby retries only an exact 403 with the reviewed desktop profile; no redirects or credentials", async () => {
  const slots = Buffer.from(calendar(),"latin1");
  const calls = [];
  const response = (code,url,body) => {
    const value = new Response(body,{status:code,headers:{"Content-Type":"text/html; charset=iso-8859-1"}});
    Object.defineProperty(value,"url",{value:url});
    return value;
  };
  let attemptsInCurl=0;
  const page = await fetchHogbyCalendar(hogbyCalendarUrl,async (url,options)=>{
    calls.push(options);
    return response(403,url,"denied");
  },async target=>{
    attemptsInCurl++;
    assert.equal(target.href,hogbyCalendarUrl);
    return calendar();
  });
  assert.equal(calls.length,1);
  assert.equal(attemptsInCurl,1);
  assert.ok(calls.every(call=>call.redirect==="error"&&call.credentials==="omit"&&call.method==="GET"));
  assert.match(calls[0].headers["User-Agent"],/^VolturaSwim/u);
  assert.match(page,/Högby Spa Och Konferens/u);
  const native = await fetchHogbyCalendar(hogbyCalendarUrl,async url=>response(200,url,slots),async()=>assert.fail("No fallback required"));
  assert.match(native,/Högby Spa Och Konferens/u);
  assert.equal(parseHogbyCalendar(page,date,date).groups[0].week[weekday("2026-12-15")].length,2);
  await assert.rejects(fetchHogbyCalendar("https://www.timecenter.se/hogbyspaochkonferens/boka/info/?rid=61040",async()=>assert.fail("Wrong path reached network")),/non-calendar/u);
  let attempts=0;
  await assert.rejects(fetchHogbyCalendar(hogbyCalendarUrl,async()=>{
    attempts++;
    return response(403,"https://other.invalid/","denied");
  }),/HTTP 403/u);
  assert.equal(attempts,1);
  await assert.rejects(fetchHogbyCalendar(hogbyCalendarUrl+"&tjid=unexpected",async()=>assert.fail("Unchecked request")),/non-calendar/u);
});

test("Högby keeps brochure hours informational, and only source-backed dated package slots bookable", () => {
  const checkedAt = "2026-12-14T00:55:00Z";
  const template = { label: "Badpaket", kind: "swim", source: { url: hogbyPackagePage, checkedAt }, notes: ["Se operatören"],
    week: Array(7).fill([{ start: 540, end: 840, restricted: true, publicBookable: true }]) };
  const existing = { id: "hogby-spa", reservationOnly: true, hours: [template], exceptions: [], closure: undefined };
  const parsed = parseHogbyCalendar(calendar(),date,date);
  const updated = parsed.groups.map(group=>({ ...group, source: { url: hogbyCalendarUrl, checkedAt } }));
  applyHogbyPackageWindows(existing,updated);
  assert.equal(existing.hours.length,2);
  assert.deepEqual(existing.hours[0].week[0],[{ start: 540, end: 840, restricted: true }]);
  assert.ok(existing.hours[1].week[weekday("2026-12-15")].every(x=>x.publicBookable));
  assert.equal(hoursFor(existing, existing.hours[1], "2026-12-22"), null);
  assert.equal(existing.closure,undefined);
  applyHogbyPackageWindows(existing,[]);
  assert.equal(existing.hours.length,1);
  assert.deepEqual(existing.exceptions,[]);
  assert.equal(existing.closure,undefined);
});

test("registered Högby collection exposes only live dated choices and preserves exact outage stamps", async () => {
  const old = catalog.facilities.find(item => item.sections.some(section => section.id === "hogby-spa"));
  assert.ok(old);
  const stamp = date + "T08:00:00Z";
  const operator = '<link rel="canonical" href="' + hogbyPackagePage + '"><h1>Badpaket</h1>' +
    '<article id="post-362"><div class="entry-content"><p>Badpaket, 3 timmar, tisdag-fredag.</p>' +
    '<p>Förmiddag 09.30-13.00<br>Eftermiddag 13.00-16.30<br>Kväll 17.00-20.30</p>' +
    '<p>Badpaket, 3 timmar, lördag 09.30-13.00</p><p>Söndagar, 09.30-13.00</p></div></article>' +
    '<a href="' + hogbyCalendarUrl + '">Boka direkt!</a>';
  const access = '<article id="post-165"><div class="entry-content"><p><em>Alla besök förbokas.</em></p></div></article>';
  const scope = async (label, run) => {
    if (!/Högby|hogby|timecenter/u.test(label)) return;
    try { return await run(); } catch { return; }
  };
  const read = async url => url === hogbyCalendarUrl ? calendar() : calendar("2026-12-21");
  const check = (prior, checkedAt, mode) => importRegistered(async url => {
    if (mode === "outage") throw Error("offline");
    if (url === hogbyPackagePage) return mode === "withdrawn" ? operator.replace("Boka direkt!","Kontakta oss") : operator;
    if (url === "https://spa.hogbygard.se/spa/dagspa/") return access;
    throw Error("outside fixture");
  }, scope, { facilities: [prior] }, checkedAt, date, undefined, {
    readHogbyCalendar: mode === "empty" ? async url => (await read(url)).replaceAll('class="slot fourrows"', 'class="slot fourrows closed"') : read,
  })
    .then(items => items.find(item => item.sections[0].id === "hogby-spa"));
  const scanned = await check(old, stamp);
  assert.ok(isCatalogue({ version: 1, generatedAt: stamp, directories: [], facilities: [scanned] }));
  const section = scanned.sections[0];
  assert.equal(section.reservationOnly, true);
  const dated = section.hours.filter(group => group.bookingSlots);
  assert.deepEqual(dated.map(group => group.validTo), ["2026-12-15","2026-12-22"]);
  assert.equal(section.closure, undefined);
  assert.ok(dated.every(group => group.source.checkedAt === stamp));
  assert.deepEqual(availability(scanned, new Date(stamp), true, undefined, { date: "2026-12-15", minute: 480 }).bookingSlots,
    [{ start:570,end:780 },{ start:720,end:930 }]);
  const nextStamp = date + "T08:30:00Z";
  const outage = await check(scanned, nextStamp, "outage");
  assert.deepEqual(outage.sections[0].hours.filter(group => group.bookingSlots), dated);
  assert.equal(outage.sections[0].sources.hours.checkedAt, stamp);
  const withdrawn = await check(scanned, nextStamp, "withdrawn");
  assert.deepEqual(withdrawn.sections[0].hours.filter(group => group.bookingSlots), dated);
  const noSlots = await check(scanned, nextStamp, "empty");
  assert.ok(!noSlots.sections[0].hours.some(group => group.bookingSlots));
  assert.equal(noSlots.sections[0].closure, undefined);
});

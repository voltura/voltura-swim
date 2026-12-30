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
  const origin = "https://hogbygard.bokamera.se";
  const path = "/book/services/badpaket-123418/availabletimes";
  const provider = origin + path;
  const page = "https://www.hogbygard.se/spadag/boka";
  const operator = '<link rel=canonical href="' + page + '"><main><h1>Boka spadag</h1>' +
    "<p>Välj spadag eller behandling och se lediga tider och priser. Vid bokning samma dag - ring eller mejla.</p></main>";
  const schema = data => '<script type="application/ld+json">' + JSON.stringify(data) + "</script>";
  const product = '<link rel=canonical href="' + origin + "/sv" + path + '"><title>Boka Badpaket | Högby Spa och Konferens</title>' +
    schema({ "@type": "DaySpa", "@id": origin + "/#business", name: "Högby Spa och Konferens",
      address: { streetAddress: "Högby Gård 312", addressLocality: "Borensberg" }, sameAs: ["https://www.hogbygard.se"] }) +
    schema({ "@type": "Service", "@id": origin + "/#service-123418", url: origin + "/sv" + path,
      provider: { "@id": origin + "/#business" }, name: "Badpaket", description: "Tillgång till vår fina spaavdelning. Åldersgräns 15 år.",
      offers: [{ "@type": "Offer", url: origin + "/sv" + path, priceCurrency: "SEK", price: 590 }] });
  const scope = async (label, run) => {
    if (!/Högby|hogby/u.test(label)) return;
    try { return await run(); } catch { return; }
  };
  const id = "e88abf60-5239-4159-9fb2-61c04f9ed6b1";
  const check = (prior, checkedAt, mode) => importRegistered(async url => {
    if (mode === "outage") throw Error("offline");
    if (url === page) return mode === "withdrawn" ? operator.replace("Boka spadag", "Kontakta oss") : operator;
    if (url === provider) return product;
    if (url === "https://www.hogbygard.se/spadag") return "<main>Dagspa</main>";
    throw Error("outside fixture");
  }, scope, { facilities: [prior] }, checkedAt, date, undefined, {
    readHogbyCalendar: async url => {
      assert.equal(url, provider);
      const seats = mode === "empty" ? 0 : 4;
      return [["2026-12-13", "2026-12-20", "2026-12-15"], ["2026-12-20", "2027-01-17", "2026-12-22"]]
        .map(([from, to, day]) => ({
          url: "https://api.bookmore.com/services/123418/availabletimes?" + new URLSearchParams({
            CompanyId: id, From: from + "T23:00:00.000Z", To: to + "T22:59:59.999Z", Duration: "210",
          }), status: 200, data: { CompanyId: id, ServiceId: 123418, TimesFreeTextSingle: "plats kvar", TimesFreeTextMultiple: "platser kvar",
            Times: [["09:30", "13:00"], ["12:00", "15:30"]].map(([a,b]) => ({
              From: day + "T" + a + ":00", To: day + "T" + b + ":00", Free: seats, FreeSpots: seats, ExceptionTexts: [],
            })) },
        }));
    },
  }).then(items => items.find(item => item.sections[0].id === "hogby-spa"));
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

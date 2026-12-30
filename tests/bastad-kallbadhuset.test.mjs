import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { kallbadhusetHoursUrl, parseBastadKallbadhuset } from "../scripts/bastad-kallbadhuset.mjs";

const normal = '<p><strong>Ordinarie öppettider:</strong><br>Måndag–söndag 07.00–19.00 (hotellgäster)<br>' +
  'Externa gäster måndag–fredag 07.00–16.00 samt lördag–söndag 10.00–16.00 i mån av plats</p>';
const holiday = '<p><strong>En liten paus före jul:</strong><br>13 december: 07.00–16.00<br>14–15 december: Stängt<br>' +
  '16–18 december: 08.00–16.00<br>19 december: 08.00–19.00</p>' +
  '<p><strong>Jul och nyår:</strong><br>23 december: 07.00–15.00<br>24 december: 07.00–11.00<br>' +
  '25 december: 11.00–17.00<br>31 december: 07.00–11.00<br>1 januari: 11.00–17.00<br>' +
  '<em>(Ovan tider gäller för externa gäster, inte övernattande hotellgäster)</em></p>';
const source = {url:kallbadhusetHoursUrl,checkedAt:"2026-12-12T23:10:00.000Z"};
const venue = {groups:[{label:"Kallbadhuset",kind:"swim"}]};
const read = (today, block = normal + holiday, year = 2026, previous, support) => parseBastadKallbadhuset(load(
  '<link rel="canonical" href="' + source.url + '"><meta property="article:modified_time" content="' + year +
  '-12-10T12:00:00Z"><main><h3>SPA</h3>' + normal + '<h3><strong>KALLBADHUSET</strong></h3>' +
  block + '<h3>GYM</h3>' + holiday + '</main>'), venue, source, today, support, previous);

test("Båstad bathhouse keeps public hours, separates hotel and sibling hours, and expires Christmas 2026", () => {
  const result = read("2026-12-13");
  assert.deepEqual(result.hours[0].week[0], [{start:420,end:960}]);
  assert.deepEqual(result.hours[0].week[6], [{start:600,end:960}]);
  assert.equal(result.exceptions.length,12);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2026-12-14").intervals, []);
  assert.deepEqual(result.exceptions.at(-1), {
    from:"2027-01-01",to:"2027-01-01",label:"Kallbadhuset",kind:"swim",intervals:[{start:660,end:1020}],
  });
  assert.deepEqual(read("2027-01-02",undefined,2026,result).exceptions,[]);
  assert.throws(()=>read("2026-12-13",normal,2026,result),/Could not reverify/u);
  assert.throws(()=>read("2027-12-13",undefined,2027),/Unverified/u);
  assert.throws(()=>read("2026-12-13",normal.replace(/Externa gäster[^<]+/u,"")),/Missing public/u);
  assert.throws(()=>read("2026-12-13",normal+holiday.replace("24 december: 07.00–11.00<br>","")),/Incomplete/u);
});

test("Båstad handles the revised public wording and splits only the verified Feb 6 event date", () => {
  const block = normal + holiday.replace("(Ovan tider gäller för externa gäster, inte övernattande hotellgäster)",
    "Ovanstående tider gäller för gäster som besöker oss över dagen.");
  const eventUrl = "https://hotelskansen.se/calendar/stark-genom-klimakteriet-forelasning-med-monika-bjorn/";
  const notice = '<div><p><strong>Avvikande öppettider:</strong><br><strong>6 februari:</strong> '
    + 'Abonnerat 11.00–12.30 med anledning av ”Ett salt dopp” med Monika Björn, den 5 februari. '
    + '<a href="' + eventUrl + '?source=site">Läs mer</a></p></div>';
  const event = '<link rel="canonical" href="' + eventUrl + '"><main><p>Föreläsning 5 februari 2027.</p>'
    + '<h3>LÖRDAG 6 FEBRUARI – ETT SALT VINTERDOPP</h3></main>';
  const exact = read("2026-12-16", block + notice, 2026, undefined, load(event));
  assert.deepEqual(exact.exceptions.at(-1), { from: "2027-02-06", to: "2027-02-06", label: "Kallbadhuset",
    kind: "swim", intervals: [{ start: 600, end: 660 }, { start: 750, end: 960 }] });
  assert.equal(read("2026-12-16", block + notice, 2026, undefined, load(event.replace("2027", "2028"))).exceptions.at(-1).unconfirmed, true);
  assert.throws(() => read("2026-12-16", block + notice, 2026, exact), /Could not reverify dated/u);
  assert.deepEqual(read("2027-02-07", block + notice, 2026, exact, load(event)).exceptions, []);
});

test("the December 30 rolling edition preserves upcoming holidays and the January private booking", async () => {
  const { readFileSync } = await import("node:fs");
  const actual = readFileSync(new URL("./fixtures/bastad-kallbadhuset-2026-12-30.html", import.meta.url), "utf8");
  const eventUrl = "https://hotelskansen.se/calendar/stark-genom-klimakteriet-forelasning-med-monika-bjorn/";
  const event = '<link rel="canonical" href="' + eventUrl + '"><main><p>Föreläsning 5 februari 2027.</p><h3>LÖRDAG 6 FEBRUARI – ETT SALT VINTERDOPP</h3></main>';
  const replay = (html, prior, today = "2026-12-31") => parseBastadKallbadhuset(load(html), venue,
    { ...source, checkedAt: "2026-12-30T23:35:00Z" }, today, load(event), prior);
  const old = read("2026-12-30");
  const next = replay(actual, old);
  assert.deepEqual(next.exceptions.find(x=>x.from==="2026-12-31").intervals, [{start:420,end:660}]);
  assert.deepEqual(next.exceptions.find(x=>x.from==="2027-01-18").intervals, [{start:420,end:720},{start:840,end:960}]);
  assert.equal(next.exceptions.some(x=>x.from==="2027-01-14"),false);
  assert.deepEqual(next.exceptions.find(x=>x.from==="2027-02-06").intervals, [{start:600,end:660},{start:750,end:960}]);
  assert.equal(next.notices.length, 2);
  assert.equal(next.notices[0].text, "Nyårsafton: Entré 175 kr.");
  assert.equal(next.notices[1].from,"2027-01-06");
  assert.deepEqual(replay(actual,next),next);
  assert.throws(()=>replay(actual.replace("31 december: 07.00–11.00",""), next), /Incomplete/u);
  assert.throws(()=>replay(actual.replace("18 januari:","17 januari:"), next), /Unverified/u);
  assert.throws(()=>replay(actual.replace("2/1 är det gemensam bastu","3/1 är det gemensam bastu"), next), /Invalid/u);
});

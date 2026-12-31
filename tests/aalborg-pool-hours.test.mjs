import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availability, hoursFor } from "../src/availability.ts";
import { aalborgPools } from "../scripts/aalborg-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const [skansen, gigantium] = aalborgPools;
const checkedAt = "2026-12-10T22:30:00.000Z";
const p = lines => lines.map(line => "<p>" + line + "</p>").join("");
const main = (title, lines) => "<h1>" + title + '</h1><div class="Main ContentField">' + p(lines) + "</div>";
const regularRows = [
  "50 meter bassin", "Mandag: kl. 6.00 til 20.30", "Tirsdag: kl. 6.00 til 21.30",
  "Onsdag: kl. 6.00 til 21.30", "Torsdag: kl. 6.00 til 21.30", "Fredag: kl. 6.00 til 17.30",
  "Weekend og helligdage: kl. 9.00 til 15.30", "Fun", "Familiebassin og småbørnsbassin",
  "Mandag: kl. 12.00 til 17.30", "Billetsalget lukker: mandag til torsdag kl. 20.00, fredag kl. 17.00 og weekend og helligdage kl. 15.00.",
];
const skansenRegular = main("Åbningstider i Skansen Bad & Wellness", regularRows);
const skansenHoliday = main("Juleåbningstider 2026", [
  "Fitness", "24/12: 06:00 - 12:00", "Svøm og wellness",
  "23/12: 06:00 - 21:30", "24/12: Lukket", "25/12: Lukket", "26/12: Lukket", "27/12: 09:00 - 15:30",
  "28/12 : 06:00 - 20:30", "29/12: 06:00 - 21:30", "30/12: 06:00 - 21:30", "31/12: 09:00 - 12:00",
  "1/1: Lukket", "2/1: 09:00 - 15:30",
  "OBS: Fra sidste bassin lukker, er der max 30 minutter til at gå i bad og klæde om, før man skal være ude fra centeret",
  "Reception og billetsalg", "23/12: 06:00 - 20:00", "24/12: Lukket", "25/12: Lukket", "26/12: Lukket",
  "27/12: 09:00 - 15:00", "28/12 : 06:00 - 20:00", "29/12: 06:00 - 20:00", "30/12: 06:00 - 20:00",
  "31/12: 09:00 - 12:00", "1/1: Lukket", "2/1: 09:00 - 15:30",
]);
const gigantiumRegular = "<section><h3>Åbningstider<br>Gigantium Vand &amp; Wellness</h3>" + p([
  "Gældende fra d. 17. august 2026 til 2. maj 2027",
  "Lukkedage<br>Vi har åben alle ugens dage hele året rundt, dog med undtagelse af d. 24. d. 25. d. 26. og d. 31. december samt d. 1. januar.",
  "Mandag: 06:00 - 19:30", "Tirsdag: 06:00 - 20:30", "Onsdag: 06:00 - 19:30", "Torsdag: 06:00 - 19:30",
  "Fredag: 08:00 - 18:30", "Lørdag: 08:00 - 17:30", "Søndag/Helligdage: 09:00 - 16:30",
  "• Lukketiderne angiver, hvornår der kaldes op af bassinerne.<br>• Vær opmærksom på at billetsalget lukker en time før bassinerne.",
]) + "</section>";
const gigantiumTickets = p(["Dog lukkes der for billetsalg til svømmehallen en halv time før bassinernes lukketid."]);
const parse = (pool, html, extra, time = checkedAt) => pool.parse(html, { url: pool.url, checkedAt: time }, pool.id, extra);
const at = (data, date, kind) => data.exceptions.find(e => e.from === date && e.kind === kind)?.intervals;

test("Skansen keeps public pool water-out separate from admission and uses only intended holiday rows", () => {
  const x = parse(skansen, skansenRegular, skansenHoliday);
  assert.deepEqual(x.hours[0].week[1], [{ start: 360, end: 1290 }]);
  assert.deepEqual(x.hours[2].week[1], [{ start: 360, end: 1200 }]);
  assert.deepEqual(at(x, "2026-12-24", "swim"), []);
  assert.deepEqual(at(x, "2026-12-31", "entry"), [{ start: 540, end: 720 }]);
  assert.deepEqual(at(x, "2027-01-02", "entry"), [{ start: 540, end: 930 }]);
  assert.deepEqual(at(x, "2026-12-23", "swim"), [{ start: 360, end: 1290 }]);
  assert.deepEqual(at(x, "2026-12-23", "entry"), [{ start: 360, end: 1200 }]);
  assert.equal(x.hours[0].poolLength, 50);
  assert.equal(x.hours[1].poolLength, undefined);
  assert.equal(x.exceptions.find(e => e.from === "2026-12-31" && e.label === x.hours[0].label).unconfirmed, true);
  assert.throws(() => parse(skansen, skansenRegular, skansenHoliday.replace("Reception og billetsalg", "Reception")), /holiday section/u);
  assert.throws(() => parse(skansen, skansenRegular, skansenHoliday, "2027-01-02T23:01:00Z"), /not current/u);
});

test("Gigantium publishes explicit public hours and seasonal holiday closures without a fabricated last admission", () => {
  const x = parse(gigantium, gigantiumRegular, gigantiumTickets);
  assert.deepEqual(x.hours[0].week[1], [{ start: 360, end: 1230 }]);
  assert.equal(x.hours[0].validTo, "2027-05-02");
  assert.equal(x.hours[1].kind, "entry");
  assert.ok(x.hours[1].week.every(day => day === null));
  assert.match(x.hours[1].notes[0], /30 og 60/u);
  assert.deepEqual(at(x, "2026-12-26", "swim"), []);
  assert.deepEqual(at(x, "2027-01-01", "swim"), []);
  assert.deepEqual(at(x, "2027-03-26", "swim"), [{ start: 540, end: 990 }]);
  assert.throws(() => parse(gigantium, gigantiumRegular, gigantiumTickets.replace("halv time", "time")), /admission source changed/u);
});

test("Gigantium confirms the dynamic New Year week without making holiday closures permanent", async () => {
  const old = parse(gigantium, gigantiumRegular, gigantiumTickets, "2026-12-21T00:45:00Z");
  const actual = gigantiumRegular.replace("Torsdag: 06:00 - 19:30", "Torsdag: Lukket").replace("Fredag: 08:00 - 18:30", "Fredag: Lukket");
  const actualTickets = p(["Mandag: 06:00 - 19:30", "Tirsdag: 06:00 - 20:30", "Onsdag: 06:00 - 19:30", "Torsdag: Lukket", "Fredag: Lukket",
    "Lørdag: 08:00 - 17:30", "Søndag/Helligdage: 09:00 - 16:30"]) + gigantiumTickets;
  const now = new Date("2026-12-31T05:55:00Z");
  const current = parse(gigantium, actual, actualTickets, now.toISOString());
  assert.equal(current.currentWeek, true);
  assert.equal(current.hours[0].validFrom, "2026-12-28");
  assert.equal(current.hours[0].validTo, "2027-01-03");
  assert.deepEqual(at(current, "2026-12-31", "swim"), []);
  assert.deepEqual(current.hours[0].week[5], [{start:480,end:1050}]);
  assert.throws(() => parse(gigantium, actual.replace("Mandag: 06:00 - 19:30", "Mandag: Lukket"),
    actualTickets.replace("Mandag: 06:00 - 19:30", "Mandag: Lukket"), now.toISOString()), /closure dates/u);
  assert.throws(() => parse(gigantium, actual, actualTickets.replace("Fredag: Lukket", "Fredag: 08:00 - 18:30"), now.toISOString()), /corroboration changed/u);
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const f = seed.facilities.find(f => f.id === gigantium.id), s = f.sections[0];
  Object.assign(s, {hours:old.hours, exceptions:old.exceptions,sources:{...s.sources,hours:old.hours[0].source,hoursSupplement:old.hoursSupplement}});
  const preserved = gigantium.retainRegular(s,current);
  const future = preserved.hours.find(h => h.label === "Offentlig svømning" && h.validFrom === "2027-01-04");
  assert.equal(future.source.checkedAt, old.hours[0].source.checkedAt);
  assert.deepEqual(future.week[3], [{start:360,end:1170}]);
  Object.assign(s,{hours:preserved.hours,exceptions:preserved.exceptions,sources:{...s.sources,hours:current.hours[0].source,hoursSupplement:current.hoursSupplement}});
  assert.deepEqual(hoursFor(s, s.hours[0], "2026-12-31","dk"), []);
  assert.equal(hoursFor(s, s.hours[0], "2027-01-07","dk"), null);
  assert.equal(availability(f, now, true, f.sections, {date:"2026-12-31",minute:600,localToday:"2026-12-31"}).kind, "closed");
  const repeat = parse(gigantium, actual, actualTickets, "2026-12-31T06:25:00Z");
  assert.deepEqual(gigantium.retainRegular(s,repeat).hours.slice(2), preserved.hours.slice(2));
  s.exceptions.push({from:"2026-12-30",to:"2026-12-30",intervals:[],kind:"swim"});
  assert.throws(() => gigantium.retainRegular(s,repeat), /Independent Gigantium weekly exception/u);
  s.exceptions.pop();
  const ordinary = parse(gigantium, gigantiumRegular, gigantiumTickets, "2027-01-04T06:00:00Z");
  assert.equal(ordinary.currentWeek, undefined);
  assert.equal(gigantium.retainRegular(s, ordinary).hours.length, 2);
});

test("Aalborg refresh leaves previous section and check time intact after changed required source", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const facilities = seed.facilities.filter(f => aalborgPools.some(p => p.id === f.id));
  const sources = new Map([
    [skansen.url, skansenRegular], [gigantium.url, gigantiumRegular],
    ["https://oplevskansen.dk/bad-wellness/aabningstider/juleaabningstider-2026.aspx", skansenHoliday],
    ["https://gigantium.dk/aabningstider/", gigantiumTickets],
  ]);
  const fakeFetch = async url => new Response(sources.get(String(url)) ?? "", {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
  const result = await refreshNordicCatalogue({ ...seed, facilities }, {
    now: new Date(checkedAt), fetchImpl: fakeFetch, report: () => {},
  });
  const section = (snapshot, id) => snapshot.facilities.find(f => f.id === id).sections[0];
  assert.equal(section(result, skansen.id).hours.length, 3);
  assert.equal(section(result, gigantium.id).hours.length, 2);
  sources.set("https://gigantium.dk/aabningstider/", "<h1>Page changed</h1>");
  const refreshed = await refreshNordicCatalogue(result, {
    now: new Date("2026-12-11T22:30:00Z"), fetchImpl: fakeFetch, report: () => {},
  });
  assert.deepEqual(section(refreshed, gigantium.id), section(result, gigantium.id));
  assert.equal(section(refreshed, skansen.id).sources.hours.checkedAt, "2026-12-11T22:30:00.000Z");
});

test("real planner withholds late Gigantium arrivals and unproved Skansen holiday 50m scope", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const find = (venue, now, plan, length = 0) =>
    findFacilities([venue], { ...initialFilters(), length, plan }, "name", undefined, now, true);
  const gigantiumVenue = snapshot.facilities.find(f => f.id === gigantium.id);
  const gigantiumNow = new Date("2026-12-15T19:00:00Z");
  Object.assign(gigantiumVenue.sections[0], parse(gigantium, gigantiumRegular, gigantiumTickets, gigantiumNow.toISOString()));
  gigantiumVenue.sections[0].sources.hours = gigantiumVenue.sections[0].hours[0].source;
  const late = { date: "2026-12-15", minute: 20 * 60 + 20 };
  assert.equal(availability(gigantiumVenue, gigantiumNow, true, gigantiumVenue.sections, late).kind, "unconfirmed");
  assert.equal(find(gigantiumVenue, gigantiumNow, late).length, 0);
  assert.deepEqual(gigantiumVenue.sections[0].hours[0].week[1], [{ start: 360, end: 1230 }]);

  const skansenVenue = snapshot.facilities.find(f => f.id === skansen.id);
  const skansenNow = new Date("2026-12-31T08:55:00Z");
  Object.assign(skansenVenue.sections[0], parse(skansen, skansenRegular, skansenHoliday, skansenNow.toISOString()));
  skansenVenue.sections[0].sources.hours = skansenVenue.sections[0].hours[0].source;
  const holiday = { date: "2026-12-31", minute: 600, duration: 30 };
  assert.equal(find(skansenVenue, skansenNow, holiday).length, 1);
  assert.equal(find(skansenVenue, skansenNow, holiday, 50).length, 0);
  assert.equal(find(skansenVenue, skansenNow, { ...holiday, date: "2026-12-15" }, 50).length, 1);
});

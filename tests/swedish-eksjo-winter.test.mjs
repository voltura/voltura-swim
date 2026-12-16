import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { collectEksjoWinter, eksjoWinterUrl } from "../scripts/swedish-eksjo-winter.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { addDays, weekday } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(item => item.id === "eksjo-simhall");
const source = { url: venue.url, checkedAt: "2026-12-16T14:00:00Z" };
const groups = [{ kind: "swim", label: "Simhall" }, { kind: "entry", label: "Insläpp" }];
const closed = { "2026-12-24": "Julafton", "2026-12-25": "Juldagen", "2026-12-31": "Nyårsafton", "2027-01-01": "Nyårsdagen" };
const weeks = Array.from({ length: 3 }, (_, w) => "<ul>" + Array.from({ length: 7 }, (_, index) => {
  const date = addDays("2026-12-21", w * 7 + index);
  const label = closed[date] ?? weekdays[weekday(date)];
  const prefix = label + " " + Number(date.slice(-2)) + (date.includes("-12-") ? " december" : " januari");
  const schedule = closed[date] ? " – stängt" : ", klockan 10.00–20.30";
  const extra = date === "2027-01-07" ? "<br>relaxbad med 12 årsgräns, klockan 18.30–20.30" :
    date === "2027-01-08" ? "<br>Jullovsdisko klockan 17.00–19.30" : "";
  return "<li>" + prefix + schedule + extra + "</li>";
}).join("") + "</ul>").join("");
const html = `<head><link rel="canonical" href="${eksjoWinterUrl}"></head><main><h1>Jullov 2026</h1>
 <div class="cybercom-toggle__header"><p>Eksjö simhall</p></div><div class="cybercom-toggle__content">
 <div class="sv-text-portlet-content"><p>Öppettider under jullovet</p>${weeks}
 <p>Från den 11 januari är det ordinarie tider i simhallen.</p><p>Hinderbanematta</p>
 <ul><li>söndag 27 december, klockan 11.00–15.00</li></ul>
 <p>När balansbanan ligger i bassängen går det inte att motionssimma.</p><a href="${venue.url}">Eksjö simhall</a></div>
 </div><div class="cybercom-toggle__header">Ishall</div><div class="cybercom-toggle__content">11.00–22.00</div></main>`;

test("Eksjö imports a complete public edition with independent admission and scoped programme notes", () => {
  const result = collectEksjoWinter(load(html), source, "2026-12-16", groups, 30);
  assert.equal(result.exceptions.length, 42);
  assert.equal(result.exceptions.filter(x => x.kind === "swim" && x.intervals.length > 0).length, 17);
  assert.equal(result.exceptions.filter(x => x.kind === "swim" && x.intervals.length === 0).length, 4);
  const relax = result.exceptions.find(x => x.from === "2027-01-07" && x.kind === "swim");
  assert.deepEqual(relax.intervals, [
    { start: 600, end: 1110 }, { start: 1110, end: 1230, restricted: true, note: "Relaxbad, från 12 år" },
  ]);
  assert.deepEqual(result.exceptions.find(x => x.from === "2027-01-07" && x.kind === "entry").intervals,
    [{ start: 600, end: 1200 }]);
  assert.equal(result.notices.find(x => x.from === "2026-12-27").text, "Inget motionssim under hinderbanan kl. 11.00–15.00.");
  assert.deepEqual(collectEksjoWinter(load(html), source, "2027-01-11", groups, 30).exceptions, []);
});

test("Eksjö keeps the previous edition timestamp on failure and does not infer a holiday schedule", () => {
  const parsed = collectEksjoWinter(load(html), source, "2026-12-16", groups, 30);
  const prior = { ...parsed, sources: { hours: parsed.hoursSource } };
  const next = { ...source, checkedAt: "2026-12-17T14:00:00Z" };
  assert.deepEqual(collectEksjoWinter(undefined, next, "2026-12-17", groups, 30, prior), parsed);
  for (const invalid of [html.replace("Jullov 2026</h1>", "Jullov 2025</h1>"),
    html.replace("torsdag 7 januari", "fredag 7 januari"), html.replace("Eksjö simhall</p>", "Annan simhall</p>")]) {
    const result = collectEksjoWinter(load(invalid), source, "2026-12-16", groups, 30);
    assert.equal(result.hoursSource, undefined);
    assert.equal(result.exceptions.length, 2);
    assert.ok(result.exceptions.every(item => item.unconfirmed));
  }
});

test("Eksjö babysim evidence requires the swim club's exact pool and keeps its date on outage", async () => {
  const url = venue.spaAmenityPages[0].url;
  const html = `<head><link rel="canonical" href="${url}"></head><p class="MsoNormal">
   <strong>Plats:</strong> Eksjö simhall<br><strong>Tid:</strong> Söndagar kl. 15:30–17:45 (fyra grupper som turas om i bassängen)<br>
   <strong>Kostnad:</strong> 890 kr per kurs (10 tillfällen)</p>`;
  const s = { amenities: {}, sources: { facts: source } };
  const parsed = await refreshSpaAmenities(s, undefined, venue, async () => html, (_label, apply) => apply(), source.checkedAt);
  assert.deepEqual(parsed.babysim, { available: true, source: { url, checkedAt: source.checkedAt } });
  const sibling = await refreshSpaAmenities(s, undefined, venue, async () => html.replace("Eksjö simhall", "Annan simhall"),
    async (_label, apply) => { try { return await apply(); } catch { return undefined; } }, source.checkedAt);
  assert.equal(sibling.babysim, undefined);
  const held = await refreshSpaAmenities(s, { ...s, amenities: parsed }, venue, async () => { throw Error("offline"); },
    async (_label, apply) => { try { return await apply(); } catch { return undefined; } }, "2026-12-17T14:00:00Z");
  assert.deepEqual(held.babysim, parsed.babysim);
});

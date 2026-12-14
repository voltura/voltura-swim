import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import venues from "../data/registered-venues.json" with { type: "json" };
import { ronnebyPoolDetails } from "../scripts/registered-pool-details.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { availability, publicHoursFor } from "../src/availability.ts";

test("Ronneby's two basin profiles only use the named municipal section", () => {
  const html = "<main><h2>Kallinge simhall</h2><p>Simhallen har en 16 meters bassäng och bastu.</p>"
    + "<h2>Ronneby simhall</h2><p>Simhallen har en 25 meters bassäng och bastu.</p>"
    + "<p>I Ronneby simhall erbjuds virtuell vattenträning med Hydrohex.</p>"
    + "<h3>Tillgänglighet</h3><p>I Ronneby simhall finns en stollift som hjälpmedel för att underlätta badet.</p>"
    + "<h2>Kontakt</h2><p>Kommunens reception</p></main>";
  const profile = (name, source = html) => ronnebyPoolDetails(load(source), "", { name });
  assert.deepEqual(profile("Kallinge simhall").amenities, ["sauna"]);
  const pool = profile("Ronneby simhall");
  assert.equal(pool.pools[0].length, 25);
  assert.deepEqual(pool.amenities, ["sauna", "accessible"]);
  assert.deepEqual(profile("Ronneby simhall", html.replace("en 25 meters bassäng och bastu", "nya omklädningsrum")).pools, []);
});

test("Ronneby uses the municipal cashier cutoff while Kallinge remains restricted", async () => {
  const ronneby = venues.find(venue => venue.id === "ronneby-simhall");
  const kallinge = venues.find(venue => venue.id === "kallinge-simhall");
  const { hoursUrl, hoursCalendarUrl } = ronneby;
  const table = (name, day, activity, hours) => `<div class="sv-text-portlet"><button>${name}</button>
    <table><tr><th>Dag</th><th>Aktivitet</th><th>Tid</th></tr>
    <tr><td>${day}</td><td>${activity}</td><td>${hours}</td></tr></table></div>`;
  const timetable = "<main>"
    + table(kallinge.name, "Torsdagar", "Pensionärsbad", "15.45-16.45")
    + table(ronneby.name, "Fredag", "Allmänbad", "15.00-19.30") + "</main>";
  const prices = "<main><h1>Priser</h1><p>Här hittar du priser för Ronneby och Kallinge simhall.</p>"
    + "<h2>Entrépris</h2><p>Du kan betala entrén till simhallarna med betalkort eller swish. "
    + "Kassan stänger 45 minuter före badets stängningstid. Alla köp görs i kassan i entrén.</p></main>";
  const date = "2026-12-04";
  const checkedAt = date + "T08:30:00Z";
  const laterCheck = date + "T09:00:00Z";
  const run = (pricing, stamp = checkedAt, previous) => importRegistered(async url => {
    if (url === hoursUrl) return timetable;
    if (url === hoursCalendarUrl && pricing !== undefined) return pricing;
    throw new Error("Unreachable");
  }, async (label, read) => {
    if (![ronneby.name, kallinge.name, hoursCalendarUrl].includes(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, stamp, date);
  const section = (facilities, venue) => facilities.find(facility => facility.id === venue.id).sections[0];
  const entry = (facilities, venue) => section(facilities, venue).hours.find(group => group.kind === "entry");

  const facilities = await run(prices);
  const pool = facilities.find(facility => facility.id === ronneby.id);
  assert.deepEqual(entry(facilities, ronneby).source, { url: hoursCalendarUrl, checkedAt });
  assert.deepEqual(pool.sections[0].hours[0].week[4], [{ start: 900, end: 1170, note: "Allmänbad" }]);
  assert.deepEqual(availability(pool, new Date(checkedAt), true, undefined, { date, minute: 1124 }),
    { kind: "open", start: 900, end: 1125, lastEntry: true, today: [{ start: 900, end: 1170 }] });
  assert.notEqual(availability(pool, new Date(checkedAt), true, undefined, { date, minute: 1125 }).kind, "open");

  const senior = section(facilities, kallinge);
  assert.deepEqual(senior.hours[0].week[3], [{ start: 945, end: 1005, note: "Pensionärsbad", restricted: true }]);
  assert.deepEqual(publicHoursFor(senior, senior.hours[0], "2026-12-03"),
    [{ start: 945, end: 960, note: "Pensionärsbad", restricted: true }]);
  assert.equal(availability(facilities.find(facility => facility.id === kallinge.id), new Date(checkedAt),
    true, undefined, { date: "2026-12-03", minute: 950 }).kind, "closed");

  const prior = { facilities };
  assert.deepEqual(entry(await run(undefined, laterCheck, prior), ronneby), entry(facilities, ronneby));
  assert.equal(entry(await run(prices.replace("Entrépris", "Gruppentré"), laterCheck, prior), ronneby), undefined);
  const updated = entry(await run(prices.replace("45 minuter", "30 minuter"), laterCheck, prior), ronneby);
  assert.deepEqual(updated.week[4], [{ start: 900, end: 1140 }]);
  assert.equal(updated.source.checkedAt, laterCheck);
});

test("Brunnsbad FAQ does not turn online family ticketing into facility hours or a blanket booking rule", async () => {
  const venue = venues.find(v => v.id === "brunnsbadet");
  const { url, rules } = venue.visitPages.find(page => page.title.startsWith("Ledsagarintyg"));
  const parts = [
    ["Kan jag boka biljetter till barn under 12 år separat?", "Nej, det går endast att boka biljetter till barn under 12 år i samband med köp av biljett till person över 18 år."],
    ["Får hunden följa med in?", "Nej. Endast servicehundar får följa med in på badet."],
    ["Får man bada med badblöja?", "Ja det är tillåtet att använda badblöja i våra bassänger."],
  ];
  const render = headings => "<main>" + parts.map(([heading, answer]) =>
    "<h2>" + (headings ? heading : "Annan fråga") + "</h2><p>" + answer + "</p>").join("") + "</main>";
  const date = "2026-12-14";
  const run = async (faq, previous) => {
    const facilities = await importRegistered(async requested => {
      if (requested === url && faq !== undefined) return faq;
      if (requested === venue.hoursUrl) return "<main><p>Brunnsbadet är stängt för säsongen</p></main>";
      if (requested === venue.url) return "<main><h1>Brunnsbadet</h1></main>";
      throw Error("Source unavailable");
    }, async (label, read) => {
      if (![url, venue.hoursUrl, venue.url, venue.name].includes(label)) return;
      try { return await read(); } catch { return undefined; }
    }, previous, date + "T08:30:00Z", date);
    return { facilities: facilities.filter(v => v.id === venue.id) };
  };
  const section = results => results.facilities[0].sections[0];
  const found = await run(render(true));
  const checked = section(found);
  const outage = section(await run(undefined, found));
  const changed = section(await run(render(false), found));
  for (const { text } of rules.slice(1)) {
    assert.ok(checked.visit.notes.includes(text), text);
    assert.ok(outage.visit.notes.includes(text), text);
    assert.ok(!changed.visit.notes.includes(text), text);
  }
  assert.deepEqual(outage.hours, checked.hours);
  assert.deepEqual(changed.hours, checked.hours);
});

import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "dafto-resort-poolomrade");
const html = `<main>
  <p>Poolområdet är öppet mellan 21 maj till 5 september 2027. Barnpoolen öppnar i juni.</p>
  <p>Ett begränsat antal entrébiljetter finns tillgängliga för dagsbesökare. Biljetterna köps i receptionen (Förköp är ej möjligt)</p>
  <p>Poolen är uppvärmd och förväntas hålla ca 25 grader, beroende på väder och vind kan temperaturen variera. Barn under 12 år måste ha en vuxen med sig inne i poolområdet.</p>
  <p>Under sommarveckorna är det vattengympa i poolområdet. Ingår för alla boende gäster, ingen anmälan krävs.</p>
  </main>`;
const onlyDafto = async (date, body, previous) => (await importRegistered(async url => {
  if (url !== venue.url || !body) throw Error("No fixture for " + url);
  return body;
}, async (_, read) => { try { return await read(); } catch { return undefined; } },
previous ? { facilities: [previous] } : undefined, date + "T10:00:00Z", date)).find(f => f.id === venue.id);

test("Daftö keeps public day tickets separate from the dated children's season and guest classes", async () => {
  assert.equal(venue.visitPages.length, 3);
  const first = await onlyDafto("2026-12-14", html);
  const [section] = first.sections;
  const [temperature, tickets, children] = venue.visitPages.map(p => p.rules[0].text);
  assert.ok(section.visit.notes.includes(temperature));
  assert.ok(section.visit.notes.includes(tickets));
  assert.ok(section.visit.notes.includes(children));
  assert.notEqual(section.amenities.classes.available, true);
  assert.ok(section.hours.every(hour => !hour.week.some(day => day?.length)));
  const [outage] = (await onlyDafto("2026-12-14", null, first)).sections;
  assert.deepEqual(outage.visit, section.visit);
  const [expired] = (await onlyDafto("2027-09-06", html, first)).sections;
  assert.ok(!expired.visit.notes.includes(children));
  assert.ok(expired.visit.notes.includes(tickets));
});

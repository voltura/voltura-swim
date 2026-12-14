import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { availability } from "../src/availability.ts";

const v = venues.find(v => v.id === "arctic-camp-utebad");
const home = v.hoursCalendarUrl, day = "2026-12-14", next = "2026-12-15", stamp = day + "T10:00:00Z";
const pool = '<main><p>Öppet kl. 09.00–20.00</p><p>Det är fri entré till utebadet.</p><p>Alla pooler är uppvärmda och håller normalt omkring 25 grader.</p></main>';
const notice = '<link rel="canonical" href="' + home + '"><title>Välkommen till Arctic Camp Jokkmokk -</title>'
  + '<main><p>Utebadet: Stängd för säsongen<br>Butiken: Stängd för säsongen</p></main>';
const parse = (edition, prior, date = day) => parseRegistered(v, pool, pool, date, date + "T10:00:00Z", undefined, prior, edition);
const section = result => result.sections[0];

test("Arctic Camp proves today's closure on its own homepage only, without inventing a season", () => {
  const first = parse(notice);
  const s = section(first);
  assert.deepEqual(s.closure, { from: day, to: day, text: "Stängt för säsongen", url: home });
  assert.deepEqual(s.sources.hours, { url: home, checkedAt: stamp });
  assert.equal(availability(first, new Date(stamp), true).kind, "closed");
  assert.equal(availability(first, new Date(next + "T10:00:00Z"), true).kind, "unconfirmed");
  assert.deepEqual(section(parse(undefined, s)).sources.hours, s.sources.hours);
  assert.equal(section(parse(undefined, s, next)).closure, undefined);
  assert.equal(section(parse(notice.replace(home, "https://example.test/"), s)).closure, undefined);
  assert.equal(section(parse(notice.replace("Utebadet: Stängd", "Campingen: Stängd"), s)).closure, undefined);
  const legacy = { ...s, closure: { ...s.closure, url: v.url, from: "2026-10-01", to: "2027-04-30" },
    sources: { ...s.sources, hours: { ...s.sources.hours, url: v.url } } };
  assert.equal(section(parse(undefined, legacy)).closure, undefined);
});

test("total pool-source outage retains only real Arctic Camp closure evidence for its checked day", async () => {
  const first = parse(notice);
  const run = async (date, prior) => (await importRegistered(async () => { throw Error("offline"); },
    async (_, read) => { try { return await read(); } catch { return undefined; } },
    { facilities: [prior] }, date + "T11:00:00Z", date)).find(f => f.id === v.id);
  const actual = await run(day, first);
  assert.deepEqual(section(actual).sources.hours, section(first).sources.hours);
  assert.deepEqual(section(actual).closure, section(first).closure);
  const stale = await run(next, first);
  assert.equal(section(stale).closure, undefined);
  assert.equal(section(stale).sources.hours.checkedAt, "");
});

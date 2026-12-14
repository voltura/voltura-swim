import assert from "node:assert/strict";
import test from "node:test";
import { collectSavarSchoolBreaks, savarSchoolBreaks } from "../scripts/savar-school-holiday-hours.mjs";

const calendar = "https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const school = '<link rel="canonical" href="' + calendar + '"><main><h1>Läsårstider och lov</h1>'
  + "<p>Jullov: 2026-12-21–2027-01-08</p><p>Sportlov: Vecka 10, 2027-03-08–2027-03-12</p></main>";
const venue = '<link rel="canonical" href="https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/savarsimhall.4.7d7d901172bb372c5d38fd.html">'
  + "<main><h1>Sävar simhall</h1><p>Ordinarie öppettider gäller inte under skollov eller röda dagar utom söndagar.</p></main>";
const water = { label: "Bad och motionssim", kind: "swim" };
const section = () => ({ hours: [water], exceptions: [], sources: {} });
const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };

test("Sävar flags the official school break without guessing hours or closing Sundays", async () => {
  const dates = savarSchoolBreaks(school, "2026-12-13");
  assert.equal(dates.size, 17);
  assert.ok(dates.has("2026-12-26") && dates.has("2027-01-06"));
  assert.ok(!dates.has("2026-12-27") && !dates.has("2027-01-03") && !dates.has("2027-01-09"));
  assert.throws(() => savarSchoolBreaks(school.replace("/grundskola/", "/old/"), "2026-12-13"), /Unrecognized/u);
  assert.throws(() => savarSchoolBreaks(school.replace("Jullov:", "Arkiverat:"), "2026-12-13"), /current Umeå Christmas/u);
  const now = section();
  now.exceptions.push({ from: "2026-12-22", to: "2026-12-23", ...water, intervals: [{ start: 600, end: 900 }] });
  const read = async url => { assert.equal(url, calendar); return school; };
  await collectSavarSchoolBreaks(now, undefined, venue, "2026-12-13", "2026-12-13T12:31:00Z", read, trySource);
  assert.equal(now.exceptions.filter(x => x.unconfirmed).length, 15);
  assert.equal(now.exceptions.some(x => x.unconfirmed && x.from === "2026-12-23"), false);
  const outage = section();
  await collectSavarSchoolBreaks(outage, now, venue, "2026-12-14", "2026-12-14T12:31:00Z",
    async () => { throw new Error("offline"); }, trySource);
  assert.deepEqual(outage.exceptions, now.exceptions.filter(x => x.unconfirmed));
  assert.deepEqual(outage.sources.status, now.sources.status);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { hoursFor } from "../src/availability.ts";
import { fludirPoolUrl, parseFludirPool } from "../scripts/fludir-pool-hours.mjs";
const html = [
  "Sundlaugin á Flúðum",
  "845 – Flúðir Sími 480 6625 Opnunartími sundlaugarinnar:",
  "Vetraropnun: ( 16. ágúst - 31. maí)",
  "Opið alla virka daga frá kl. 16:00 - 20:30 Morgunopnun á fimmtudögum frá kl. 06:00 - 09:00 Laugardaga og sunnudaga frá kl. 13:00 - 18:00.",
  "Sumaropnun ( 1. júní til 15. ágúst) Á virkum dögum: 10:00-20:00 Um helgar: 10:00-18:00",
].map(line => "<p>" + line + "</p>").join("");

test("Flúðir uses the pool column for 2026 holidays and preserves Thursday's morning swim", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  const [section] = snapshot.facilities.find(f => f.id === "is-sundlaugin-a-fludum").sections;
  const [winter] = section.hours;
  assert.deepEqual(hoursFor(section, winter, "2026-12-17"), [{ start: 360, end: 540 }, { start: 960, end: 1230 }]);
  assert.deepEqual(hoursFor(section, winter, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, winter, "2026-12-26"), [{ start: 780, end: 1080 }]);
});

test("Flúðir refuses blank or changed holiday evidence, then retires the festive edition after January 1", () => {
  const source = { url: fludirPoolUrl, checkedAt: "2026-12-11T09:40:00Z" };
  assert.throws(() => parseFludirPool(html, source, ""), /Missing captured/u);
  const reopened = parseFludirPool(html, { ...source, checkedAt: "2027-01-02T00:01:00Z" });
  assert.equal(reopened.exceptions.length, 0);
  assert.deepEqual(reopened.hours[0].week[3], [{ start: 360, end: 540 }, { start: 960, end: 1230 }]);
});

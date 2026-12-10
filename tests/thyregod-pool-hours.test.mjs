import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { thyregodId, thyregodUrl } from "../scripts/thyregod-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";
const rows = [
 ["Mandag","06.00 - 08.00<br>17.00 - 19.00"],["Tirsdag","19.30 - 21.00"],
 ["Onsdag","06.00 - 08.00<br>09.30 - 12.00"],["- Kun voksne","15.00 - 16.00"],
 ["- Åbent for alle","16.00 – 19.30"],["Fredag","06.00 - 08.00"],["Lørdag","10.00 - 13.40"],["Søndag","10.00 - 13.40"],
];
const html = `<h2>Åbningstider og priser<span>OBS. vi ændre åbningstider i skolernes ferie.</span></h2>
  <ul>${rows.map(([t,h]) => `<li class="el-item"><div class="el-title">${t}</div><div class="el-content"><p>${h}</p></div></li>`).join("")}</ul>`;
const now = new Date("2026-12-10T21:43:00Z");
const getSeed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(facility => facility.id === thyregodId) };
};
const refresh = (data, input, time = now) => refreshNordicCatalogue(data, {
  now: time, report: () => {}, fetchImpl: async url => {
    assert.equal(url, thyregodUrl);
    return new Response(input, { status: 200 });
  },
});
test("Thyregod distinguishes the all-ages afternoon, adult session and school holiday uncertainty", async () => {
  const result = await refresh(await getSeed(), html);
  const f = result.facilities[0], s = f.sections[0];
  const check = (d,m) => availability(f, now, true, [s], { date:d, minute:m }).kind;
  assert.notEqual(check("2026-12-16", 930), "open");
  assert.equal(check("2026-12-16", 970), "open");
  assert.equal(check("2026-12-17", 970), "unconfirmed");
  assert.equal(check("2026-12-20", 660), "unconfirmed");
  assert.equal(check("2027-01-03", 660), "unconfirmed");
  assert.equal(check("2027-01-04", 400), "open");
});
test("A changed Thyregod access rule keeps the previous verified data and provenance", async () => {
  const prior = await refresh(await getSeed(), html);
  const result = await refresh(prior, html.replace("- Kun voksne", "- For medlemmer"), new Date("2026-12-11T21:43:00Z"));
  assert.deepEqual(result.facilities[0].sections[0], prior.facilities[0].sections[0]);
});

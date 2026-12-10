import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { vestmannaeyjarHoursUrl } from "../scripts/vestmannaeyjar-pool-hours.mjs";

const id = "is-sundlaug-vestmannaeyja";
const entry = icelandPools.find(pool => pool.id === id);
const now = new Date("2026-12-10T10:00:00Z");
const source = { url: vestmannaeyjarHoursUrl, checkedAt: now.toISOString() };
const card = `<div class="subpageAbove"><h1>Sundlaug</h1><div class="addressInfo">
<div class="phone"><a href="tel:488-2400">488-2400</a></div>
<div class="email"><a href="mailto:ithm@vestmannaeyjar.is">Pool</a></div>
<div class="openingHours"><p><strong>Opnunartími:</strong><br />Alla virka daga 06:30 - 21:00<br />Helgar: 09:00 - 18:00</p></div>
</div></div>`;
const holidays = `<section class="accordion v1">
<label class="title">Opnunartími um aðra frídaga 2026</label>
<div class="content"><div class="wrap"><p><strong>Aðfangadagur:</strong><span> 08:00 - 11:00</span><br />
<strong>Jóladagur:</strong> LOKAÐ<br /><strong>Annar í jólum:</strong> 10:00 - 15:00<br />
<strong>Gamlársdagur:</strong> 08:00 - 11:00<br /><strong>Nýársdagur</strong> - LOKAÐ</p>
</div></div></section>`;
const unrelated = `<div><h2>Líkamsrækt</h2><p>06:00 - 23:00</p></div><div><h2>Skólasund</h2><p>09:00 - 14:00</p></div>`;
const page = `<main id="mainContent">${card}${holidays}${unrelated}</main>`;
const dates = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];

test("Vestmannaeyjar publishes only public swim and exact 2026–27 holiday edition only", () => {
  const { hours, exceptions } = entry.parse(page, source, id);
  const I = (start, end) => [{ start, end }];
  assert.equal(hours.length, 1);
  assert.equal(hours[0].kind, "swim");
  assert.equal(hours[0].validFrom, "2026-12-10");
  assert.equal(hours[0].validTo, "2027-01-31");
  assert.deepEqual(hours[0].week, [...Array(5).fill(I(390, 1260)), ...Array(2).fill(I(540, 1080))]);
  assert.deepEqual(exceptions.map(item => item.from), dates);
  assert.deepEqual(exceptions.map(item => item.intervals), [undefined, I(480, 660), [], I(600, 900), I(480, 660), []]);
  assert.deepEqual(exceptions.filter(item => item.unconfirmed).map(item => item.from), ["2026-12-23"]);
  assert.ok(exceptions.every(item => item.kind === "swim" && item.to === item.from));
  assert.throws(() => entry.parse(page, { ...source, checkedAt: "2027-02-01T10:00:00Z" }, id), /next edition/);
});

test("Vestmannaeyjar keeps last-good data on changed or missing scoped hours", async () => {
  const pilot = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  const baseline = { ...pilot, facilities: pilot.facilities.filter(facility => facility.id === id) };
  const lastGood = await refreshNordicCatalogue(baseline, { now, fetchImpl: async () => new Response(page) });
  assert.equal(lastGood.facilities[0].sections[0].hours.length, 1);
  for (const html of [page.replace("21:00", "22:00"), page.replace("Sundlaug</h1>", "World Class</h1>"),
    `<main id="mainContent">${card}${card}${holidays}</main>`,
    page.replace("frídaga 2026", "frídaga 2025"),
    page.replace("10:00 - 15:00", "11:00 - 16:00"),
    page.replace(holidays, holidays + holidays), page.replace(holidays, ""), null]) {
    const reports = [];
    const updated = await refreshNordicCatalogue(lastGood, {
      now: new Date("2026-12-11T10:00:00Z"),
      fetchImpl: async () => html ? new Response(html) : new Response("", { status: 404 }),
      report: value => reports.push(value),
    });
    assert.ok(reports.some(value => value.includes(vestmannaeyjarHoursUrl)));
    assert.deepEqual(updated.facilities, lastGood.facilities);
  }
});

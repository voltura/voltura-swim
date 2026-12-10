import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hoursFor, publicHoursFor } from "../src/availability.ts";
import {
  assertFjallabyggdPage, buildFjallabyggdTimetable, fjallabyggdHoursUrl,
  fjallabyggdPosterUrls, fjallabyggdVenuesForRefresh, parseFjallabyggdPool,
} from "../scripts/fjallabyggd-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const source = { url: fjallabyggdHoursUrl, checkedAt: "2026-12-10T12:00:00Z" };
const cutoff = "ATH! Sölu ofan í laugarnar lýkur 15 mínútum fyrir lokun.";
const page = `<main id="main"><h1>Íþróttamiðstöðvar Fjallabyggðar</h1><div class="entryContent">
<img src="${new URL(fjallabyggdPosterUrls.holiday).pathname}"><img src="${new URL(fjallabyggdPosterUrls.winter).pathname}">
<section><h3>Sundhöllin á Siglufirði</h3><p>${cutoff}</p></section>
<section><h3>Sundlaugin í Ólafsfirði</h3><p>${cutoff}</p></section>
</div></main>`;
const pairs = spans => spans.map(({ start, end }) => [start, end]);

test("Fjallabyggð winter timetable excludes venue-specific school hours and does not swap weekends", () => {
  const [sig, sigEntry] = buildFjallabyggdTimetable(source, "siglufjordur").hours;
  const [olf, olfEntry] = buildFjallabyggdTimetable(source, "olafsfjordur").hours;
  assert.deepEqual(sig.week.map(pairs), [
    [[390,1185]], [[390,510],[720,1185]], [[390,750],[810,1185]],
    [[390,510],[810,1185]], [[390,1185]], [[840,1080]], [[600,840]],
  ]);
  assert.deepEqual(olf.week.map(pairs), [
    [[390,490],[550,720],[780,1185]], [[390,1185]], [[390,570],[720,1185]],
    [[390,1185]], [[390,490],[790,1185]], [[600,840]], [[840,1080]],
  ]);
  assert.deepEqual(pairs(sigEntry.week[1]), [[390,510],[720,1170]]);
  assert.deepEqual(pairs(olfEntry.week[0]), [[390,490],[550,720],[780,1170]]);
  assert.equal(olf.validTo, "2027-01-31");
  assert.throws(() => buildFjallabyggdTimetable({ ...source, checkedAt: "2027-02-01T00:00:00Z" }, "olafsfjordur"), /next edition/);
});

test("shared holiday poster overrides both kinds, with unknown Dec 23 and explicit closed Dec 25 and Jan 1", () => {
  for (const slug of ["siglufjordur", "olafsfjordur"]) {
    const data = buildFjallabyggdTimetable(source, slug);
    const section = { ...data, holidays: [] };
    const [swim, entry] = data.hours;
    for (const [date, full, admission] of [
      ["2026-12-24", [[540,660]], [[540,645]]], ["2026-12-25", [], []],
      ["2026-12-26", [[600,840]], [[600,825]]], ["2026-12-31", [[540,660]], [[540,645]]],
      ["2027-01-01", [], []],
    ]) {
      assert.deepEqual(pairs(hoursFor(section, swim, date)), full);
      assert.deepEqual(pairs(hoursFor(section, entry, date)), admission);
      assert.deepEqual(pairs(publicHoursFor(section, swim, date)), admission);
    }
    assert.equal(publicHoursFor(section, swim, "2026-12-23"), null);
  }
});

test("Fjallabyggð requires both image links, evidence bytes and each pool's own last admission note", () => {
  assert.doesNotThrow(() => assertFjallabyggdPage(page, "siglufjordur"));
  assert.doesNotThrow(() => assertFjallabyggdPage(page.replace(cutoff, "Changed in Siglufjörður only"), "olafsfjordur"));
  assert.throws(() => assertFjallabyggdPage(page.replace(cutoff, "Changed"), "siglufjordur"), /admission rule changed/);
  assert.throws(() => assertFjallabyggdPage(page.replace(new URL(fjallabyggdPosterUrls.holiday).pathname, "/old.png"), "siglufjordur"), /poster link changed/);
  assert.throws(() => parseFjallabyggdPool(page, source, "siglufjordur",
    { winter: new Uint8Array([0]), holiday: new Uint8Array([1]) }), /winter poster changed/);
  const venues = fjallabyggdVenuesForRefresh();
  assert.equal(venues.length, 2);
  assert.equal(venues[0].extra, venues[1].extra);
});

test("Fjallabyggð refresh retains last-good hours and stamps when linked image bytes or admission copy change", async () => {
  const catalog = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  const facilities = catalog.facilities.filter(facility =>
    ["is-sundlaug-siglufjardar", "is-sundlaug-olafsfjardar"].includes(facility.id));
  assert.equal(facilities.length, 2);
  for (const venue of facilities) {
    const slug = venue.id.includes("siglu") ? "siglufjordur" : "olafsfjordur";
    Object.assign(venue.sections[0], buildFjallabyggdTimetable(source, slug));
    venue.sections[0].sources.hours = source;
  }
  for (const [html, note] of [[page, /poster changed/], [page.replaceAll(cutoff, "30 minutes"), /admission rule changed/]]) {
    const reports = [];
    let posterRequests = 0;
    const result = await refreshNordicCatalogue({ ...catalog, facilities }, {
      now: new Date("2026-12-11T12:00:00Z"),
      fetchImpl: async (url) => {
        if (url === fjallabyggdHoursUrl) return new Response(html, { headers: { "content-type": "text/html" } });
        assert.ok(Object.values(fjallabyggdPosterUrls).includes(url));
        posterRequests++;
        return new Response(new Uint8Array([1, 2]), { headers: { "content-type": "image/png" } });
      },
      report: line => reports.push(line),
    });
    assert.equal(posterRequests, 2);
    assert.deepEqual(result.facilities, facilities);
    assert.equal(reports.filter(line => note.test(line)).length, 2, reports.join("\n"));
  }
});

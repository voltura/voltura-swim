import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { load } from "cheerio";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
}, load(url, context, next) {
  if (url.startsWith("file:") && /\.(?:svg|png|jpe?g|webp)$/iu.test(url)) {
    return { format: "module", source: "export default " + JSON.stringify(url), shortCircuit: true };
  }
  if (url.endsWith("/src/live-catalogue.ts")) return { format: "module-typescript",
    source: "import.meta.env = {};\n" + readFileSync(new URL(url), "utf8"), shortCircuit: true };
  return next(url, context);
} });
const { facilityDetail } = await import("../src/views.ts");

const seed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id) => data.facilities.find(facility => facility.id === "ax-" + id).sections[0];

test("Åland resort visit notes merge from the reviewed seed while retaining booking and status scopes", async () => {
  const snapshot = structuredClone(seed);
  const resorts = ["hotell-adlon", "hotell-savoy", "karingsund-resort"];
  for (const id of resorts) {
    const section = select(snapshot, id);
    section.visit.notes = ["Previous visitor details"];
    delete section.sources.visit;
  }
  const refresh = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed: seed, now: new Date("2026-12-11T00:01:00Z"),
    download: async () => { throw new Error("Unavailable operator"); }, report: () => {} });
  const result = await refresh(snapshot);
  const adlon = select(result, resorts[0]), savoy = select(result, resorts[1]), resort = select(result, resorts[2]);
  const official = "https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool";
  assert.deepEqual(adlon.visit.links.filter(link => link.url === official), [{ url: official, title: "Boka bastu och pool" }]);
  const facility = result.facilities.find(item => item.id === "ax-hotell-adlon");
  const rendered = load(facilityDetail(facility, result.facilities, "hours", {
    now: new Date("2026-12-11T00:01:00Z"), online: true, units: "metric", locale: "sv", t: key => key,
  }));
  const booking = rendered('a').filter((_, link) => rendered(link).attr("href") === official);
  assert.equal(booking.filter((_, link) => rendered(link).text().trim() === "Boka bastu och pool").length, 1);
  assert.equal(booking.filter((_, link) => /Gruppbokning/u.test(rendered(link).text())).length, 0);
  assert.match(adlon.visit.notes.join(" "), /minst 10 personer.*100 € per grupp.*1,5 timmes bastutid/u);
  assert.match(savoy.visit.notes.join(" "), /21 mars–29 april 2027.*Hotell Pommern.*inte ett besked om tillgång till en ersättningspool/u);
  assert.match(resort.visit.notes.join(" "), /två strandbastur.*tre vedeldade badtunnor.*40 € per bastu och timme/u);
  for (const id of resorts) {
    const prior = select(snapshot, id), candidate = select(result, id);
    assert.ok(candidate.visit.notes.includes("Previous visitor details"));
    for (const key of ["id", "hours", "exceptions", "pools", "reservationOnly", "closure", "admission", "photos"]) {
      assert.deepEqual(candidate[key], prior[key]);
    }
    assert.deepEqual(candidate.sources.hours, prior.sources.hours);
  }
  assert.deepEqual(await refresh(result), result);
});

test("Eckerö Camping and Grelsby Strand link to operator photos without embedding them", () => {
  const cases = [
    ["ax-eckero-camping-stugor", "https://www.eckerocamping.ax/aktiviteter-aventyrsgolf-discgolf/#:~:text=Hyra%20Bastu%20och%20Badtunna",
      "Bilder och bokningstider för badtunnor och bastur"],
    ["ax-grelsby-strand", "https://grelsby.ax/", "Bilder, bastu och kontakt hos Grelsby Strand"],
  ];
  for (const [id, url, title] of cases) {
    const facility = seed.facilities.find(entry => entry.id === id);
    const section = facility.sections[0];
    assert.equal(section.photos, undefined);
    assert.equal(section.reservationOnly, true);
    assert.deepEqual(section.hours, []);
    assert.deepEqual(section.pools, []);
    assert.ok(section.booking.length > 0);
    const rendered = load(facilityDetail(facility, seed.facilities, "photos", {
      now: new Date("2026-12-11T09:32:00Z"), online: true, units: "metric", locale: "sv", t: key => key,
    }, undefined, false, { date: "2026-12-11", minute: 720, duration: 30 }));
    assert.equal(rendered('[data-tab="photos"], img').length, 0);
    assert.doesNotMatch(rendered(".planned-summary").text(), /plannedEntry/u);
    assert.ok(rendered("a").filter((_, link) => rendered(link).attr("href") === section.booking[0].url).length);
    assert.equal(rendered("a").filter((_, link) => rendered(link).attr("href") === url &&
      rendered(link).text().trim() === title).length, 1);
  }
});

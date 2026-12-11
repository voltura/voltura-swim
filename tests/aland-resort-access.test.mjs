import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { load } from "cheerio";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";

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
  const refresh = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed: seed, now: new Date("2026-12-11T10:23:00Z"),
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

const karingsund = "ax-karingsund-resort";
const findResort = catalogue => catalogue.facilities.find(f => f.id === karingsund);
const originalPoolClosure = "Utepoolerna är stängda för säsongen. Pooldatum för 2027 är ännu inte publicerade.";
const seasonCheck = stamp => ({
  now: new Date(stamp ?? "2026-12-11T10:23:00Z"),
  reviewedSeed: { ...seed, facilities: [findResort(seed)], cardThumbnails: undefined },
  canStartSource: () => false,
  download: () => assert.fail("Season notes do not refresh operator hours"),
  fetchImpl: () => assert.fail("Season notes do not fetch current availability"),
  report() {},
});

function verifyPoolSeasons(before, after) {
  assert.deepEqual(after.facilities.filter(f => f.id !== karingsund), before.facilities.filter(f => f.id !== karingsund));
  const result = select(after, "karingsund-resort"), prior = select(before, "karingsund-resort");
  const {visit, sources, closure, ...untouched} = result;
  const {visit: oldVisit, sources: oldSources, closure: oldClosure, ...original} = prior;
  assert.deepEqual(untouched, original);
  for (const date of ["2026-12-11", "2027-01-01", "2027-06-25", "2027-08-16"]) {
    const at = new Date(date + "T12:00:00Z");
    const state = availability(findResort(after), at, true);
    assert.deepEqual(state, availability(findResort(before), at, true));
    assert.notEqual(state.kind, "open");
  }
  assert.deepEqual(closure, {...oldClosure, text: "Utepoolerna är stängda för säsongen 2026."});
  assert.deepEqual(sources, {...oldSources, visit: select(seed, "karingsund-resort").sources.visit});
  assert.ok(oldVisit.notes.every(n => visit.notes.includes(n)));
  assert.match(visit.notes.join(" "), /25 juni–5 september, barnpoolen 25 juni–15 augusti.*väderberoende.*Inga dagliga pooltider/u);
  assert.match(visit.notes.join(" "), /förbokade dagpaketet.*bara när respektive utomhuspool är öppen.*gäller inte strandbastu eller badtunnor/u);
}

test("Käringsund publishes distinct pool seasons without any public hours or new status", async () => {
  const snapshot = structuredClone(seed), section = select(snapshot, "karingsund-resort");
  section.closure.text = originalPoolClosure;
  delete section.sources.visit;
  section.visit.notes.splice(-2);
  const first = await refreshNordicCatalogue(snapshot, seasonCheck());
  verifyPoolSeasons(snapshot, first);
  assert.deepEqual(await refreshNordicCatalogue(first, seasonCheck()), first);

  const changedClosure = structuredClone(snapshot);
  const target = select(changedClosure, "karingsund-resort");
  target.sources.status.checkedAt = "2026-12-11T10:22:30.000Z";
  assert.deepEqual(select(await refreshNordicCatalogue(changedClosure, seasonCheck()), "karingsund-resort").closure, target.closure);
  const changedIdentity = structuredClone(snapshot);
  findResort(changedIdentity).operator = "Other operator";
  assert.deepEqual((await refreshNordicCatalogue(changedIdentity, seasonCheck())).facilities, changedIdentity.facilities);
  assert.deepEqual((await refreshNordicCatalogue(snapshot, seasonCheck("2026-12-11T10:21:00Z"))).facilities, snapshot.facilities);
});

test("Käringsund corrects only the obsolete wording in the immutable public AX release",
  {skip:!process.env.KARINGSUND_IMMUTABLE_REPLAY}, async () => {
    const root = "https://voltura.se/swim/data/ax/";
    const pointer = await fetch(root + "current.v1.json", {signal:AbortSignal.timeout(14000)});
    assert.equal(pointer.status, 200);
    const {release} = await pointer.json();
    assert.match(release, /^\d{8}T\d{9}Z$/u);
    const response = await fetch(root + "releases/" + release + "/catalog.v1.json",
      {signal:AbortSignal.timeout(14000)});
    assert.equal(response.status, 200);
    const before = await response.json();
    assert.equal(before.facilities.length, 10);
    const after = await refreshNordicCatalogue(before, seasonCheck());
    if (select(before, "karingsund-resort").closure.text === originalPoolClosure) {
      verifyPoolSeasons(before, after);
    } else {
      assert.match(select(before, "karingsund-resort").visit.notes.join(" "), /2027/u);
      assert.deepEqual(after.facilities, before.facilities);
    }
  });

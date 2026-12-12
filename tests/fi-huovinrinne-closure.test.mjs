import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import {
  huovinrinneClosureText, huovinrinneClosureUrl, huovinrinneId,
  parseHuovinrinneClosure,
} from "../scripts/fi-huovinrinne-closure.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier))
      return next(specifier + ".ts", context);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (/\.(?:svg|png|jpe?g|webp)(?:\?.*)?$/iu.test(url))
      return { format: "module", source: "export default \"\";", shortCircuit: true };
    if (url.endsWith("/src/live-catalogue.ts"))
      return { format: "module", source: "export async function sourceDictionary() { return {}; }", shortCircuit: true };
    return next(url, context);
  },
});
const { availability } = await import("../src/availability.ts");
const { facilityDetail } = await import("../src/views.ts");
const { translate } = await import("../src/i18n.ts");

const catalogue = JSON.parse(await readFile(
  new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const seedFacility = catalogue.facilities.find(f => f.id === huovinrinneId);
const reviewedSeed = { ...catalogue, facilities: [structuredClone(seedFacility)] };
delete reviewedSeed.cardThumbnails;
const tourism = "https://retkikohteet.fi/kohde/huovinrinteen-varuskunta/";
const now = new Date("2026-12-12T12:00:00.000Z");
const source = { url: huovinrinneClosureUrl, checkedAt: now.toISOString() };
// Minimal owner-notice fixture: exact operative sentences from
// senaatti.fi (published 27.11.2025), verified 2026-12-12.
const noticeHtml = `<main><h1>Säkylän varuskunnan kuntotalo peruskorjataan</h1>
<p>Puolustuskiinteistöt valmistelee Säkylän varuskunnan kuntotalon kattavaa
peruskorjausta. Hanke valmistuu vuoden 2027 aikana.</p>
<p>Kuntotalo on peruskorjauksen ajan pois käytöstä.</p>
<p>Varuskuntakäytön lisäksi kuntotalon uima-allasosastolla on kuntalaisille
avoimia yleisövuoroja sekä koululaisvuoroja. Ne jäävät rakennustöiden vuoksi
tauolle 14.12.2025 alkaen.</p></main>`;

function previous() {
  const snapshot = structuredClone(reviewedSeed);
  const section = snapshot.facilities[0].sections[0];
  // Last-good state before the correction: tourism URL everywhere and a
  // historical municipal timetable that must not infer public opening.
  section.website = tourism;
  delete section.closure;
  section.hours = [{
    label: "Yleisöuinti", kind: "swim", notes: [],
    week: [[{ start: 1080, end: 1200 }], [], [], [], [], [], []],
    source: { url: tourism, checkedAt: "2026-12-12T04:52:11.000Z" },
  }];
  section.sources = {
    hours: { url: tourism, checkedAt: "2026-12-12T04:52:11.000Z" },
    facts: section.sources.facts,
  };
  section.visit = {
    notes: ["Avoimia yleisövuoroja on järjestetty syksyisin — tarkista ennen käyntiä."],
    links: [
      { title: "Aukiolo ja sisäänpääsy", url: tourism },
      { title: "LIPAS · Jyväskylän yliopisto", url: "https://api.lipas.fi/v1/sports-places/505812" },
      { title: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    ],
  };
  return snapshot;
}

const refresh = snapshot => refreshNordicCatalogue(snapshot, {
  now, reviewedSeed, report() {},
  fetchImpl: async url => String(url) === huovinrinneClosureUrl
    ? new Response(noticeHtml, { status: 200, headers: { "content-type": "text/html" } })
    : new Response("", { status: 404 }),
});

test("Huovinrinne parser anchors the owner closure notice and fails closed", () => {
  const parsed = parseHuovinrinneClosure(noticeHtml, source, huovinrinneId);
  assert.equal(parsed.closure.from, "2025-12-14");
  assert.equal(parsed.closure.url, huovinrinneClosureUrl);
  assert.equal(parsed.closure.text, huovinrinneClosureText);
  assert.ok(parsed.hours[0].week.every(day => day.length === 0));
  assert.throws(() => parseHuovinrinneClosure(
    noticeHtml.replace("14.12.2025", "14.12.2026"), source, huovinrinneId));
  assert.throws(() => parseHuovinrinneClosure(
    noticeHtml.replace("</main>", "<p>Yleisövuorot jatkuvat keväällä.</p></main>"),
    source, huovinrinneId));
});

test("seed shows closed for renovation with owner evidence and no tourism URL", () => {
  const section = seedFacility.sections[0];
  assert.equal(section.closure.from, "2025-12-14");
  assert.equal(section.closure.url, huovinrinneClosureUrl);
  assert.ok(!JSON.stringify(seedFacility).includes("retkikohteet.fi"));
  assert.ok(section.visit.links.some(link => link.url === huovinrinneClosureUrl));
  assert.ok(section.visit.links.some(link => link.url.includes("api.lipas.fi")));
  assert.ok(!section.visit.notes.join(" ").includes("tarkista ennen käyntiä"));
  assert.equal(availability(seedFacility, now, true).kind, "closed");
});

test("the published Huovinrinne guidance drops only the superseded session note", async () => {
  const snapshot = structuredClone(reviewedSeed);
  const section = snapshot.facilities[0].sections[0];
  const independent = "Sisäänkäynti on rakennuksen päädyssä.";
  section.visit.notes = [
    "Yleisövuoroja järjestetään ajoittain. Tarkista vuorot ja kulkuohjeet ennen käyntiä.",
    independent, huovinrinneClosureText,
  ];
  const after = await refresh(snapshot);
  assert.deepEqual(after.facilities[0].sections[0].visit.notes, [independent, huovinrinneClosureText]);
});

test("normal Finland refresh restores no tourism URL and infers no opening", async () => {
  const after = await refresh(previous());
  const facility = after.facilities[0], section = facility.sections[0];
  assert.ok(!JSON.stringify(facility).includes("retkikohteet.fi"),
    "tourism URL restored by refresh");
  assert.equal(section.website, huovinrinneClosureUrl);
  assert.equal(section.sources.hours.url, huovinrinneClosureUrl);
  assert.equal(section.closure.url, huovinrinneClosureUrl);
  assert.ok(section.hours.every(group => group.week.every(day => !day?.length)));
  assert.ok(section.visit.links.some(link => link.url.includes("api.lipas.fi")),
    "LIPAS link preserved");
  assert.ok(!section.visit.notes.join(" ").includes("tarkista ennen käyntiä"));
  assert.equal(availability(facility, now, true).kind, "closed");
  // Idempotent: a second refresh changes nothing for this venue.
  const again = await refresh(structuredClone(after));
  assert.deepEqual(again.facilities[0].sections[0], section);
});

test("public rendering shows the closure, correct links, no tourism URL", async () => {
  const after = await refresh(previous());
  const facility = after.facilities[0];
  const ctx = {
    t: (key, values) => translate("fi", key, values),
    locale: "fi", now, online: true, units: "metric",
  };
  const html = facilityDetail(facility, [facility], "hours", ctx, undefined, true, undefined, undefined, "/");
  assert.ok(!html.includes("retkikohteet.fi"));
  assert.ok(html.includes(huovinrinneClosureUrl), "owner notice linked");
  assert.match(html, /suljettu peruskorjauksen vuoksi/iu);
  assert.match(html, /14\.12\.2025/);
  assert.ok(html.includes("api.lipas.fi"), "LIPAS link rendered");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { auditAmenities, auditSpas, amenityBaseline, amenityChanges, amenityConflicts } from "../scripts/audit-amenities.mjs";
import { refreshBabysim } from "../scripts/babysim.mjs";
import { tdAccessibilitySource, tdAccessibilitySummary } from "../scripts/td-accessibility-source.mjs";
import { sitevisionAccessibility } from "../scripts/municipal-accessibility.mjs";
import { load } from "cheerio";
import babysim from "../data/babysim.json" with { type: "json" };

const checkedAt = "2026-12-04T17:00:00.000Z";
const today = "2026-12-04";
const oldAt = "2026-12-03T17:00:00.000Z";
const url = "https://example.com/pools";
const html = content => "<main>" + content + "</main>";
const trySource = async (_, fetch) => {
  try { return await fetch(); } catch { return undefined; }
};

test("Arbrå babysim uses the dated programme and keeps the original check time on failure", async () => {
  const rule = babysim["arbra-simhall"];
  const header = "<h1>Anmälan till vårens aktiviteter i Arbrå simhall</h1>";
  const course = "<h2>Babysim 3 mån-23 mån</h2><p>Start: Vecka 6. Totalt 10 tillfällen.</p><p>Plats: ";
  const refresh = (body, date = today, prior) => refreshBabysim("arbra-simhall", rule, prior,
    async () => html(body), trySource, checkedAt, date);
  assert.deepEqual(await refresh(header + course + "Arbrå simhall</p>"), { url: rule.url, checkedAt, validTo: rule.validTo });
  assert.equal(await refresh(header + course + "Bollnäs simhall</p>"), null);
  const old = { url: rule.url, checkedAt: oldAt };
  const failed = async () => { throw new Error("HTTP 503"); };
  assert.deepEqual(await refreshBabysim("arbra-simhall", rule, old, failed, trySource, checkedAt, today), { ...old, validTo: rule.validTo });
  assert.equal(await refresh(header + course + "Arbrå simhall</p>", "2027-05-03", old), null);
  assert.equal(await refreshBabysim("arbra-simhall", rule, { ...old, validTo: "2026-12-03" }, failed,
    trySource, checkedAt, today), null);
});

test("Medley babysim follows the dated event at the assigned business unit", async () => {
  const rule = { url: "https://www.medley.se/ramdalens-sportcenter/simskola-simkurser/", medleyBusinessUnitId: 8341 };
  const event = (id, end, extra = {}) => ({
    name: "Babysimskola steg 1", businessUnit: { id }, duration: { start: "2027-01-12T00:00:00", end }, ...extra,
  });
  const data = [[{ events: [
    event(8341, "2027-03-09T00:00:00"), event(8342, "2027-05-08T00:00:00"),
    event(8341, "2027-05-07T00:00:00", { cancelled: true }),
  ] }]];
  const fetchJson = async (target, format) => {
    assert.equal(new URL(target).searchParams.get("businessUnitIds"), "8341");
    assert.equal(format, "json");
    return data;
  };
  const refresh = (day, fetch, prior) => refreshBabysim("medley-ramdalens-sportcenter", rule, prior, fetch, trySource, checkedAt, day);
  const confirmed = await refresh(today, fetchJson);
  assert.deepEqual(confirmed, { url: rule.url, checkedAt, validTo: "2027-03-09" });
  assert.deepEqual(await refresh("2027-03-09", async () => ({}), confirmed), confirmed);
  assert.equal(await refresh("2027-03-10", async () => ({}), confirmed), null);
  assert.equal(await refresh("2027-03-10", fetchJson, confirmed), null);
});

function section(id, name, environment, amenities = {}) {
  return { id, name, environment, pools: [], notices: [], amenities, website: url, sources: { facts: { url, checkedAt: oldAt } } };
}

test("spa audit finds offers under a venue name without spa and scopes shared source text", async () => {
  const facility = { id: "slottet", name: "Slottet", sections: [
    section("badhuset", "Badhuset", "indoor"), section("badparken", "Badparken", "outdoor"),
  ] };
  const report = await auditSpas({ facilities: [facility] }, { fetchPage: async source => ({
    status: 200, finalUrl: source, body: html(
      "<nav><a href='/spa'>Spa</a></nav><h1>Slottet</h1><h2>Badhuset</h2><p>Boka dag-spa med bad.</p>" +
      "<h2>Badparken</h2><p>Familjebad med 25-metersbassäng.</p>"),
  }) });
  assert.deepEqual(report.map(row => [row.sectionId, row.spaSource, row.outcome]), [
    ["badhuset", undefined, "review"], ["badparken", undefined, "no-evidence"],
  ]);
  assert.deepEqual(report[0].observations[0].excerpts, ["Boka dag-spa med bad."]);
});

test("amenity audit scopes shared pages, deduplicates downloads and logs the failed URL", async () => {
  const broken = "https://example.com/unavailable";
  const one = { id: "one", name: "One Bad", sections: [
    section("one-i", "Innebadet", "indoor"), section("one-o", "Utebadet", "outdoor"),
  ] };
  const two = { id: "two", name: "Tvåbadet", sections: [section("two-i", "Tvåbadet", "indoor")] };
  const calls = new Map();
  const report = await auditAmenities({ facilities: [one, two] }, [
    { id: "one", amenities: ["cafe"], sources: [{ url: broken, sectionId: "one-i" }] },
    { id: "two", amenities: ["cafe"] },
  ], { checkedAt, fetchPage: async source => {
    calls.set(source, (calls.get(source) ?? 0) + 1);
    if (source === broken) throw new Error("HTTP 404");
    return { status: 200, finalUrl: source, body: html(
      "<h1>Baden</h1><h2>Innebadet</h2><p>Här finns ett café.</p>" +
      "<h2>Utebadet</h2><p>Ta med egen fika.</p><h2>Tvåbadet</h2><p>Det finns inget café på Tvåbadet.</p>") };
  } });
  assert.deepEqual([...calls.values()], [1, 1]);
  assert.deepEqual(report.map(row => [row.sectionId, row.current.available, row.candidateValue]), [
    ["one-i", null, true], ["one-o", null, null], ["two-i", null, false],
  ]);
  assert.deepEqual(report[0].observations[0], { url: broken, outcome: "source-failure", error: "HTTP 404" });
  assert.equal(report[1].observations[0].scopedTo, "Utebadet");
  assert.equal(report[1].observations[0].excerpts.length, 0);
});

test("catalogue delta reports facility-level positives and section scope independently", () => {
  const one = { id: "one", name: "One Bad", sections: [
    section("one-i", "Innebadet", "indoor", { cafe: { available: true } }),
    section("one-o", "Utebadet", "outdoor"),
  ] };
  const two = { id: "two", name: "Tvåbadet", babysim: { url, checkedAt }, sections: [
    section("two-i", "Tvåbadet", "indoor"),
  ] };
  const before = { facilities: [one, two] };
  const after = structuredClone(before);
  delete after.facilities[0].sections[0].amenities.cafe;
  after.facilities[0].sections[1].amenities.cafe = { available: true };
  delete after.facilities[1].babysim;
  assert.deepEqual(amenityBaseline(before).cafe, { yes: 1, no: 0, unknown: 1 });
  assert.deepEqual(amenityBaseline(before).babysim, { yes: 1, no: 0, unknown: 1 });
  const result = amenityChanges(before, after);
  assert.deepEqual(result.facilityChanges.map(row => [row.amenity, row.previous, row.next]), [["babysim", true, null]]);
  assert.deepEqual(result.sectionChanges.map(row => row.sectionId), ["one-i", "one-o"]);
});

test("conflict audit reports expired offers and distinguishes scoped closures from review leads", () => {
  const indoor = section("one-i", "Innebadet", "indoor", {
    relaxArea: { available: true }, hotTub: { available: true }, gym: { available: true },
  });
  indoor.notices = [
    { text: "Relaxbadet är stängt.", url, from: today, to: "2026-12-08", unavailableAmenities: ["relaxArea"] },
    { text: "Bubbelpoolen är stängd tills vidare.", url, ongoing: true },
    { text: "Gymmet stänger för underhåll.", url, from: "2026-12-09", to: "2026-12-12" },
  ];
  const facility = { id: "one", name: "One Bad", sections: [indoor],
    babysim: { url, checkedAt, validTo: "2026-12-03" } };
  const results = amenityConflicts({ facilities: [facility] }, today);
  assert.deepEqual(results.map(({ amenity, outcome, reason }) => [amenity, outcome, reason]), [
    ["babysim", "excluded", "expired-offer"],
    ["relaxArea", "excluded", "status-notice"],
    ["hotTub", "review", "status-notice"],
  ]);
});

test("an accessibility guide can confirm accessible facilities without step-free water entry", () => {
  const guide = sitevisionAccessibility(load("<title>Pool</title>" + html(
    "<h2>Tillgänglighet</h2><p>Ramp saknas men ingången är på markplan</p>" +
    "<p>Handikapptoalett i anslutning till entrén.</p><p>Det finns ingen lift vid bassängen.</p>")), "Pool");
  assert.match(guide.description, /Handikapptoalett/u);
  assert.doesNotMatch(guide.description, /lift vid bassängen/u);
});

test("the reviewed accessibility inventory confirms the toilet and preserves water-entry limits", async () => {
  const description = tdAccessibilitySummary("Fri dörrbredd:\n86 cm\nArmstöd:\nvänster och höger sida",
    "Trappa för att komma i och ur bassäng:\nnej\nPersonlyft:\nsaknas").description;
  assert.match(description, /86 cm fri dörrbredd och armstöd/u);
  assert.match(description, /trappa ner i bassängen och personlyft saknas/u);
  assert.throws(() => tdAccessibilitySummary("Rullstolstoalett", ""), /Missing measured/u);
  const url = "https://www.t-d.se/sv/TD4/Avtal/Ale-kommun/Skepplanda-Simhall/";
  const page = '<html><head><script type="module" src="/assets/app.js"></script></head><body><div id="root"></div></body></html>';
  assert.deepEqual(await tdAccessibilitySource(url, page, async () => ({ description })), { description });
  assert.throws(() => tdAccessibilitySource(url, "<html></html>"), /Unexpected accessibility inventory HTML/u);
});

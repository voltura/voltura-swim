import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import prices from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";

const at = "2026-12-13T04:30:00Z";
const next = "2026-12-13T05:30:00Z";
const unavailable = async () => { throw Error("HTTP 503"); };
const safe = async (_label, go) => { try { return await go(); } catch { return undefined; } };
const section = id => ({ id, amenities: {}, hours: [], photos: [{ url: "https://example.test/keep.jpg" }] });
const venue = id => venues.find(value => value.id === id);
const vi = "viitalize-spa-ulriksdal";
const jarv = "jarvsobaden-spa";

test("Viitalize scopes public admission, refreshments, and minimum age to its own public product", async () => {
  const url = venue(vi).url;
  const page = `<link rel="canonical" href="${url}"><main><div class="uvc-heading">` +
    '<div class="uvc-main-heading"><h2>Opening Hours and Prices</h2></div><div class="uvc-sub-heading">' +
    "<p>Priser för Spa &amp; Gym Entré</p><p>Måndag – Torsdag 498 sek</p><p>Fredag-Söndag 698 sek</p>" +
    "<p>I din Spa &amp; Gym entré ingår</p><p>Vi bjuder alltid på kaffe, te, vatten och frukt.</p>" +
    "<p>Vi älskar barn men vi har 16-årsgräns för spa och gym och välkomnar barn i åldrarna 3–15 år lördagar och söndagar 09.00–11.00.</p>" +
    "<p>Barn 149 sek</p><p>Medlemmar 100 sek</p></div></div></main>";
  const row = section(vi);
  const fetcher = async address => { assert.equal(address, url); return page; };
  const found = await refreshSpaAmenities(row, undefined, venue(vi), fetcher, safe, at);
  assert.equal(found.cafe.available, true);
  assert.equal(found.babysim.available, false);
  assert.deepEqual(await refreshSpaAmenities(row, { ...row, amenities: found }, venue(vi), unavailable, safe, next), found);
  const outside = await refreshSpaAmenities(row, undefined, venue(vi), async () => page.replace(url, "https://example.test/"), safe, at);
  assert.equal(outside.cafe, undefined);
  await refreshAdmission([{ name: vi, sections: [row] }], { [vi]: prices[vi] }, new Map(), fetcher, safe, at, at.slice(0, 10));
  assert.deepEqual(row.admission[0].prices, ["Måndag – Torsdag 498 sek", "Fredag-Söndag 698 sek"]);
});

test("Järvsöbaden’s nonresident package never inherits the hotel or gym ticket", async () => {
  const row = section(jarv);
  const page = `<p>Hotellgäst: 95:-</p><p>Gym: 50:-</p><section data-id="dec99e3"><h4>Spapaket för icke boende: 395:-</h4>` +
    "<p>Vänligen ring eller mejla oss för att boka vårt spa.</p></section>";
  await refreshAdmission([{ name: jarv, sections: [row] }], { [jarv]: prices[jarv] }, new Map(), async () => page, safe, at, at.slice(0, 10));
  assert.deepEqual(row.admission[0].prices, ["Spapaket för icke boende: 395:-"]);
});

test("Karlatornet yoga is a class, not swimming hours, and Tibro lessons expire with the stated term", async () => {
  const k = venue("elements-spa-karlatornet");
  const url = k.spaAmenityPages.find(page => page.keys.includes("classes")).url;
  const row = section(k.id);
  const example = `<link rel="canonical" href="${url}"><main><h1>Yoga</h1><div class="prose">` +
    "<p>Elements Spa is offering two yogaclasses on fridays, starting the 17th of april.</p></div></main>";
  const yoga = await refreshSpaAmenities(row, undefined, k, async address => address === url ? example : unavailable(), safe, at);
  assert.equal(yoga.classes.available, true);
  assert.deepEqual(row.hours, []);
  const v = venue("tibro-badhus");
  const lesson = v.amenitiesPages.find(page => page.keys.includes("classes")).url;
  const base = "<main><h1>Tibro badhus</h1></main>";
  const proof = '<main><div class="article-editor"><p>Simskolan kommer bedrivas i badhuset med start vecka 11 och avslut vecka 21 med uppehåll vid påsk (2027)</p></div></main>';
  const read = async (date, fetcher, prev) => (await importRegistered(fetcher,
    (label, run) => [v.name, v.url, lesson].includes(label) ? safe(label, run) : undefined, prev && { facilities: [prev] }, at, date)).find(f => f.id === v.id);
  const first = await read("2026-12-13", async address => address === lesson ? proof : address === v.url ? base : unavailable());
  assert.equal(first.sections[0].amenities.classes.available, true);
  assert.deepEqual(first.sections[0].hours, []);
  const fallback = await read("2026-12-14", unavailable, first);
  assert.deepEqual(fallback.sections[0].amenities.classes, first.sections[0].amenities.classes);
  const expired = await read("2027-05-31", unavailable, fallback);
  assert.notEqual(expired.sections[0].amenities.classes?.available, true);
});

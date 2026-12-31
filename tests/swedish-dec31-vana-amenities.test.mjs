import assert from "node:assert/strict";
import test from "node:test";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";

const stamp = "2026-12-31T16:05:00Z";
const attempt = async (_, read) => read().catch(() => undefined);
const hotelProof = "Hotellet är ett fyrstjärnigt fullservicehotell som, utöver alla standardfaciliteter, erbjuder fri tillgång till gym för alla gäster. Med två restauranger finns det något för alla som uppskattar god mat och dryck. I hotellet hittar du även Vana Spa Eskilstuna – ett modernt spa med pool, bastu, kallbad och härliga behandlingar. För den som vill unna sig extra avkoppling bokas entré till Vana Spa separat, då det inte ingår i hotellvistelsen.";

async function read(id, html, previous) {
  const section = { id, amenities: {}, pools: [] };
  const out = await collectVerifiedSwedishFilters({ id, sections: [section] }, previous, stamp, async () => html, attempt);
  return out.sections[0];
}

test("Vana local facility badges need the matching canonical spa, title and visible amenities", async () => {
  for (const [id, url, title, pageTitle, key, label] of [
    ["vana-spa-vasastan", "https://www.elite.se/vana-spa/stockholm/vana-spa-vasastan/", "Vana Spa i Vasastan",
      "Vana Spa i Vasastan | Spahotell & Avkoppling | Elite Hotels", "cafe", "Mat & dryck"],
    ["vana-spa-snackviken", "https://www.elite.se/vana-spa/sodertalje/vana-spa-snackviken/", "Vana Spa i Snäckviken",
      "Vana Spa i Snäckviken | Spahotell i Södertälje", "gym", "Gym"],
  ]) {
    const html = '<title>' + pageTitle + '</title><link rel="canonical" href="' + url + '"><main><h1>' + title +
      '</h1><p>' + label + '</p><div class="spa-page__amenities"><div class="icon-text-block"><span>Pool</span></div>' +
      '<div class="icon-text-block"><span>' + label + '</span></div></div></main>';
    const current = await read(id, html);
    assert.deepEqual(current.amenities[key], { available: true, source: { url, checkedAt: stamp } });
    assert.match(current.visit.notes[0], /Fråga|Kontrollera/u);
    for (const broken of [
      html.replace(url, "https://www.elite.se/vana-spa/"),
      html.replace("<h1>" + title, "<h1>Another spa"),
      html.replace("spa-page__amenities", "global-navigation"),
      html.replace("<span>" + label, "<span aria-hidden=true>" + label),
      html.replace(">Pool<", ">Hotell<"),
    ]) assert.equal((await read(id, broken)).amenities[key], undefined);
  }
});

test("Eskilstuna hotel gym evidence does not imply day-spa inclusion", async () => {
  const id = "vana-spa-eskilstuna";
  const url = "https://www.elite.se/hotell/eskilstuna/elite-stadshotellet-eskilstuna/";
  const html = '<title>Hotell Eskilstuna - Boka Elite Stadshotellet | Elite Hotels</title><link rel="canonical" href="' + url +
    '"><main><h1>Elite Stadshotellet, Eskilstuna</h1><p>' + hotelProof + '</p></main>';
  const result = await read(id, html);
  assert.equal(result.amenities.gym.available, true);
  assert.match(result.visit.notes[0], /hotellgäster.*dagspa är inte bekräftat/u);
  assert.equal((await read(id, html.replace("Vana Spa Eskilstuna", "Vana Spa Karlstad"))).amenities.gym, undefined);
});

test("SS04 Svedenbadet enquiry is not a dated booking and remains subject to review expiry", async () => {
  const review = swimOrganiserReviews.find(r => r.facilityId === "medley-svedenbadet" && r.key === "classes");
  assert.ok(review);
  const section = { id: review.sectionId, name: "Svedenbadet", address: "Hjortstigen 9", environment: "outdoor",
    website: review.website, amenities: { classes: { available: null } } };
  const facility = { id: review.facilityId, name: "Svedenbadet", operator: "Medley", municipalityCode: "0184", sections: [section] };
  const { refreshSwimOrganisers, swimOrganiserPages } = swimOrganiserCollector([review]);
  await refreshSwimOrganisers([facility], new Map(), async () => { throw Error("offline"); }, attempt, stamp, "2026-12-31");
  assert.equal(section.amenities.classes.available, true);
  assert.equal(section.amenities.classes.source.checkedAt, review.checkedAt);
  assert.match(section.amenities.classes.guidance, /aktuella grupptider är inte verifierade/u);
  assert.deepEqual(swimOrganiserPages(facility, { ...section, address: "Different address" }, "2026-12-31"), []);
  await refreshSwimOrganisers([facility], new Map(), async () => { throw Error("offline"); }, attempt, "2027-02-01T10:00:00Z", "2027-02-01");
  assert.deepEqual(section.amenities.classes, { available: null });
});

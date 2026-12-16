import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import venues from "../data/registered-venues.json" with { type: "json" };
import { facilityPageText, refreshSpaAmenities, reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";

const venue = id => venues.find(value => value.id === id);
const checkedAt = "2026-12-16T11:30:00Z";
const trySource = async (_, read) => {
  try { return await read(); } catch { return undefined; }
};

test("Varmbadet independently confirms instructed classes; the facility's generic offer is insufficient", () => {
  const section = venue("valhallabadet-varmbadet");
  const source = section.amenitiesPages.find(page => page.keys?.includes("classes"));
  const text = "Öva upp styrka, kondition och rörlighet till härlig musik i Valhallabadets varmvattenbassäng! "
    + "Passet är cirka en timme långt och leds av en av våra erfarna instruktörer.";
  const read = heading => reviewedAmenityOffers(facilityPageText(
    load("<main><h2>" + heading + "</h2><p>" + text + "</p></main>"), source.heading), section.name, source);
  assert.deepEqual(read(source.heading).classes, { available: true });
  assert.equal(read("Vattengympa i stora bassängen").classes, undefined);
});

test("The Söder Mälarstrand enclosure requires the explicit diving ban", () => {
  const section = venue("soder-malarstrands-badbrygga");
  const source = section.amenitiesPage;
  const read = text => reviewedAmenityOffers([text], section.name, source);
  assert.deepEqual(read("Det är förbjudet att dyka från bryggan. Det kan finnas föremål i vattnet som är svåra att se.").divingTower,
    { available: false });
  assert.equal(read("Dyk inte vid lågt vatten.").divingTower, undefined);
});

test("Mossbylund's outdoor gym source refreshes the filter and survives a download failure", async () => {
  const spa = venue("mossbylund-spa");
  const source = spa.spaAmenityPages.find(page => page.keys.includes("gym"));
  const section = { amenities: {}, sources: { facts: { checkedAt } } };
  const page = "<div class='et_pb_text_inner'><p>Welcome to our outdoor gym, located east of Ladan, "
    + "where every workout session takes place with nature as a exercise partner.</p></div>";
  const result = await refreshSpaAmenities(section, undefined, spa, url => {
    if (url !== source.url) throw new Error("offline");
    return page;
  }, trySource, checkedAt);
  assert.deepEqual(result.gym, { available: true, source: { url: source.url, checkedAt } });
  const retained = await refreshSpaAmenities(section, { amenities: result }, spa,
    () => { throw new Error("offline"); }, trySource, "2026-12-16T12:00:00Z");
  assert.deepEqual(retained.gym, result.gym);
});

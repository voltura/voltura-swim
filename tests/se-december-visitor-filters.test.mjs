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

test("Brösarp and Smygehus reject babysim only on explicit operator restrictions", async () => {
  const cases = [
    ["brosarps-gastgifveri-spa", "<div id='comp-lcji52k0'><p>Barn under 4 år får inte vistas på vårt spa</p></div>"],
    ["smygehus-havsbad-spa", "<p>Av hygien- och säkerhetsskäl är blöjbarn inte tillåtna i våra pooler, detta gäller även vid användning av badblöja.</p>"],
  ];
  for (const [id, body] of cases) {
    const spa = venue(id);
    const rule = spa.spaAmenityPages.find(page => page.keys.includes("babysim"));
    const html = '<link rel="canonical" href="' + rule.url + '"><main>' + body + '</main>';
    const section = { amenities: { babysim: { available: null } }, sources: { facts: { checkedAt } } };
    const read = async (raw, prior) => refreshSpaAmenities(section, prior, { ...spa, spaAmenityPages: [rule] },
      async () => {
        if (!raw) throw Error("offline");
        return raw;
      }, trySource, checkedAt);
    const answer = await read(html);
    assert.deepEqual(answer.babysim, { available: false, source: { url: rule.url, checkedAt } });
    const changed = html.replace("får inte vistas", "får vistas").replace("är blöjbarn inte tillåtna", "är blöjbarn tillåtna");
    const result = await read(changed, { amenities: answer });
    assert.notEqual(result.babysim?.available, false);
    assert.deepEqual((await read(html.replace(rule.url, "https://example.test/"), { amenities: answer })).babysim,
      answer.babysim);
    assert.deepEqual((await read(undefined, { amenities: answer })).babysim, answer.babysim);
  }
});

test("Only the named Actic bath with exact 16+ swimming rules excludes babysim", () => {
  const ageRule = "Åldersgräns på 16 år samt krav på simkunnighet för att nyttja badet (simkunnig anses den vara som kan simma 200 meter)";
  const targets = [["actic-uppsala-centralbadet", "Bad på Actic Uppsala Centralbadet"],
    ["kristiansborgsbadet", "Actic Kristiansborgsbadet"]];
  for (const [id, title] of targets) {
    const pool = venue(id);
    const rule = pool.amenitiesPages.find(page => page.keys?.includes("babysim"));
    const html = '<title>' + title + '</title><main><ul class="page-component-accordion-item-content"><li>'
      + ageRule + '</li></ul></main>';
    const read = value => {
      const $ = load(value);
      return reviewedAmenityOffers($(rule.selector).toArray().map(node => $(node).text()), pool.name, rule).babysim;
    };
    assert.deepEqual(read(html), { available: false });
    assert.equal(read(html.replace(title, "Annan simhall")), undefined);
    assert.equal(read(html.replace("16 år", "6 år")), undefined);
  }
});

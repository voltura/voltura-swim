import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import babysim from "../data/babysim.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshBabysim } from "../scripts/babysim.mjs";
import { importMedley } from "../scripts/medley.mjs";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { refreshSpaAmenities, reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";
import { sectionAmenity } from "../src/model.ts";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const day = "2026-12-12", stamp = day + "T01:00Z", later = day + "T02:00Z";
const attempt = async (_label, run) => { try { return await run(); } catch { return undefined; } };

test("Näckenbadet infant courses require current non-cancelled events at its exact business unit", async () => {
  const id = "medley-nackenbadet";
  const config = babysim[id];
  const event = (id, end, extra = {}) => ({ businessUnit: { id }, name: "Babysim",
    duration: { start: "2027-01-14", end }, ...extra });
  const result = await refreshBabysim(id, config, undefined, async (url, format) => {
    assert.equal(new URL(url).searchParams.get("businessUnitIds"), "11109");
    assert.equal(format, "json");
    return [[{ events: [event(11109,"2027-03-11"), event(11111,"2027-05-01"),
      event(11109,"2027-05-15",{ cancelled: true })] }]];
  }, attempt, stamp, day);
  assert.deepEqual(result, { url: config.url, checkedAt: stamp, validTo: "2027-03-11" });
  const unavailable = async () => { throw new Error("Offline"); };
  assert.deepEqual(await refreshBabysim(id, config, result, unavailable, attempt, later, day), result);
  assert.equal(await refreshBabysim(id, config, result, unavailable, attempt, later, "2027-03-12"), null);
});

test("Näckenbadet FAQ scopes the relax answer and preserves its prior check on failure", async () => {
  const operator = "https://www.medley.se/nackenbadet/";
  const faq = "https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/nya-nackenbadet/faq/";
  const ids = ["nackenbadet", ...Array.from({ length: 11 }, (_, i) => "fixture-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + ids.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>";
  const refresh = async (body, previous) => {
    const result = await importMedley(async url => {
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url === operator) return '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
      if (url === operator + "oppettider/") return "<table><tbody><tr><td>Simhall</td>" + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
      if (url === faq && body) return '<link rel="canonical" href="' + faq + '"><main>' + body + "</main>";
      throw new Error("Offline");
    }, attempt, previous ? { facilities: [previous] } : undefined, previous ? later : stamp, day);
    return result.venues.find(venue => venue.id === "medley-nackenbadet");
  };
  const sibling = "<h2>Kommer det finnas ett hopptorn?</h2><p>Nej.</p>";
  const confirmed = await refresh(sibling + "<h2>Kommer det finnas relax?</h2><p>Nej.</p><h2>Kommer det finnas bastu?</h2><p>Ja.</p>");
  const value = facility => facility.sections[0].amenities.relaxArea;
  assert.deepEqual(value(confirmed), { available: false, source: { url: faq, checkedAt: stamp } });
  assert.equal(confirmed.sections[0].amenities.divingTower.available, false);
  assert.equal(value(await refresh(sibling)), undefined);
  assert.deepEqual(value(await refresh(undefined, confirmed)), value(confirmed));
});

test("Kiviks separately ticketed gym proof is independent of the spa programme", async () => {
  const venue = venues.find(v => v.id === "kiviks-hotell-spa");
  const url = "https://kivikshotell.se/gym/";
  const section = { amenities: { gym: { available: null } }, sources: { facts: { checkedAt: stamp } } };
  const proof = await refreshSpaAmenities(section, undefined, venue, async current => {
    assert.equal(current, url);
    return "<main><p>Även ni som inte bor hos oss kan köpa kort till vårt gym!</p></main>";
  }, attempt, stamp);
  assert.deepEqual(proof.gym, { available: true, source: { url, checkedAt: stamp } });
  assert.deepEqual(await refreshSpaAmenities(section, { amenities: proof }, venue,
    async () => { throw new Error("Offline"); }, attempt, later), proof);
});

test("Fyrishov relax is unavailable only during the confirmed aquatic closure", () => {
  const venue = venues.find(v => v.id === "fyrishov");
  const closed = '<main><table class="tablepress-id-92"><thead><tr><th class="column-2">Hela badet är stängt tills vidare.</th></tr></thead></table></main>';
  const { sections: [section] } = parseRegistered(venue, closed, closed, day, stamp);
  assert.equal(sectionAmenity(section, "relaxArea", day).available, false);
  assert.equal(sectionAmenity({ ...section, closure: undefined }, "relaxArea", day).available, null);
  assert.notEqual(sectionAmenity(section, "gym", day).available, false);
});

test("Eriksdalsbadet keeps indoor adventure and archival outdoor gallery photos separate", () => {
  const existing = { url: "https://example.test/cover.jpg", cover: true };
  const inside = { id: "eriksdalsbadet", photos: [existing] };
  const outside = { id: "eriksdalsbadets-utomhusbassanger", photos: [existing] };
  const facility = { id: "eriksdalsbadet", sections: [inside, outside] };
  assert.equal(applyReviewedPhotos([facility]), 4);
  assert.deepEqual(inside.photos[0], { ...existing, cover: false });
  assert.match(inside.photos[1].url, /\/eriksdalaventyr\.jpg/u);
  assert.equal(inside.photos[1].cover, false);
  assert.match(inside.photos[2].url, /\/eriksdalhopp\.jpg/u);
  assert.equal(inside.photos[2].cover, true);
  assert.deepEqual(outside.photos[0], { ...existing, cover: false });
  assert.ok(outside.photos[1].url.endsWith("/Eriksdalsbadet_2008.jpg"));
  assert.equal(outside.photos[1].cover, false);
  assert.ok(outside.photos[1].caption.includes("2008 (arkivbild)"));
  assert.equal(outside.photos[2].cover, true);
  assert.equal(applyReviewedPhotos([facility]), 0);
});

test("Nässjö tower evidence is regular facility information, not holiday opening availability", () => {
  const venue = venues.find(v => v.id === "nassjo-simhall");
  const proof = venue.amenitiesPages.find(p => p.url.endsWith("/besoka-simhallen.html"));
  assert.equal(proof.validTo, undefined);
  const content = "<p><strong>Hopptorn</strong> – Utmana dig själv från 3 eller 5 meters höjd.<br>Trampolin</p>";
  const parse = html => {
    const $ = load(html);
    const scope = $(proof.selector);
    scope.find("br").replaceWith("\n");
    return reviewedAmenityOffers(scope.text().split("\n"), venue.name, { evidence: proof.evidence });
  };
  assert.deepEqual(parse("<main><h1>Besöka simhallen</h1>" + content + "</main>"), { divingTower: { available: true } });
  assert.deepEqual(parse("<main><h1>En annan anläggning</h1>" + content + "</main>"), {});
});

test("Utö counts operator-confirmed wooden tubs without adding public hours", () => {
  const venue = venues.find(v => v.id === "aktiv-skargard-uto-bastu-badtunna");
  const html = "<main><h1>Bastu &amp; badtunna</h1><p>" + venue.requiredText + "</p></main>";
  const { sections:[section] } = parseRegistered(venue,html,html,day,stamp);
  assert.deepEqual(section.pools.map(pool => pool.quantity),[4]);
  assert.equal(section.reservationOnly,true);
  assert.deepEqual(section.hours,[]);
  assert.throws(() => parseRegistered(venue,html.replace("fyra","tre"),html.replace("fyra","tre"),day,stamp));
});

test("Arken expires only its passed family edition during a full source outage", async () => {
  const id = "arken-art-garden-spa";
  const config = venues.find(v => v.id === id);
  const pages = config.visitPages.slice(-2);
  const notes = pages.map(p => p.rules[0].text);
  const h = [{label:"Spa",kind:"swim",week:Array(7).fill(null),source:{url:config.url,checkedAt:stamp}}];
  const links = [{title:"Unchanged official booking page",url:pages[0].url}];
  const prior = {facilities:[{id,name:config.name,sections:[{id,hours:h,amenities:{},sources:{hours:h[0].source},visit:{notes:[...notes,"Unrelated detail"],links}}]}]};
  const run = async (date, previous) => (await importRegistered(async () => { throw Error("offline"); },
    attempt,previous,date + "T08:30:00Z",date)).find(v => v.id === id).sections[0];
  const during = await run("2027-01-08",prior);
  assert.deepEqual(during.visit.notes,[...notes,"Unrelated detail"]);
  const after = await run("2027-01-09",prior);
  assert.deepEqual(after.visit.notes,[notes[1],"Unrelated detail"]);
  assert.deepEqual(after.visit.links,links);
  assert.deepEqual(after.hours,h);
});

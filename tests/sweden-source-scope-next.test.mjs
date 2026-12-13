import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshNamedPoolTemperatureMinimums, refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import accessibility from "../data/accessibility-sources.json" with { type: "json" };
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import { parseRegistered } from "../scripts/registered.mjs";

const stamp = "2026-12-13T04:30:00Z";
const later = "2026-12-13T05:30:00Z";
const attempt = async (_label, run) => {
  try { return await run(); } catch { return undefined; }
};
const offline = async () => { throw Error("HTTP 503"); };

test("Malmabadet publishes a minimum, not a fixed 28-degree reading", () => {
  const v = venues.find(v => v.id === "malmabadet");
  const config = v.poolTemperatureMinimums;
  const section = { pools: structuredClone(v.pools) };
  const fixture = '<div class="sv-text-portlet"><p>Här finns en bassäng på 25 x 8 meter, med en sluttande strand. Vattentemperaturen håller sig på minst 28 grader.</p></div>';
  refreshNamedPoolTemperatureMinimums(section, undefined, config, fixture, { url: config.url, checkedAt: stamp });
  assert.equal(section.pools[0].temperature, undefined);
  assert.equal(section.pools[0].temperatureMinimum, 28);
  const interrupted = { pools: structuredClone(v.pools) };
  refreshNamedPoolTemperatureMinimums(interrupted, section, config, undefined, { url: config.url, checkedAt: later });
  assert.deepEqual(interrupted.pools[0], section.pools[0]);
});

test("Åminne independent amenity pages leave hours and photos untouched during an operator outage", async () => {
  const v = venues.find(v => v.id === "aminne-bassang");
  const fixtures = new Map([
    [v.spaAmenityPages[0].url, "<p>Hos oss finner du bland annat sommar restaurang, kiosk, padelbana, pool, vedeldad bastu.</p>"],
    [v.spaAmenityPages[1].url, '<div><div class="text-md">Hos oss kan ni hyra vedeldad bastu i närheten till havet.</div></div>'],
  ]);
  const section = { amenities: {}, hours: [], photos: [{ url: "https://example.test/previous.jpg" }], sources: { facts: { checkedAt: stamp } } };
  const before = structuredClone(section);
  const found = await refreshSpaAmenities(section, undefined, v, async url => {
    assert.ok(fixtures.has(url));
    return fixtures.get(url);
  }, attempt, stamp);
  assert.equal(found.sauna?.available, true);
  assert.equal(found.cafe?.available, true);
  assert.deepEqual(section, before);
  const retained = await refreshSpaAmenities(section, { ...section, amenities: found }, v, offline, attempt, later);
  assert.deepEqual(retained, found);
});

test("Härjedalen small hall entry cutoffs do not truncate water or convert babysim to public access", () => {
  const v = venues.find(v => v.id === "hede-simhall");
  const url = v.hoursUrl ?? v.url;
  const fixture = '<link rel="canonical" href="' + new URL(url).pathname + '"><main><h1>Simhallen i Hede</h1>' +
    "<table><tr><th>Dag</th><th>Tid</th></tr>" +
    "<tr><td>Tisdag - allmänhetens bad</td><td>16.45-18.45</td></tr>" +
    "<tr><td>Torsdag - babysim jämna veckor (32 grader i vattnet)</td><td>16.00-16.45</td></tr>" +
    "<tr><td>Torsdag - allmänhetens bad</td><td>16.45-19.00</td></tr></table>" +
    "<ul><li>Kassan stänger 20 minuter före stängningstid.</li></ul>" +
    "<p>Simhallen håller stängt från och med 18 december 2026 och planerar att öppna igen 7 januari 2027.</p></main>";
  const parse = html => parseRegistered(v, html, undefined, "2026-12-13", stamp).sections[0];
  const f = parse(fixture);
  const [swim, entry] = f.hours;
  assert.equal(swim.week[1][0].end, 1125);
  assert.deepEqual(entry.week[1], [{ start: 1005, end: 1105 }]);
  assert.deepEqual(swim.week[3], [{ start: 1005, end: 1140 }]);
  assert.deepEqual(entry.week[3], [{ start: 1005, end: 1120 }]);
  assert.equal(f.closure.to, "2027-01-06");
  assert.equal(parse(fixture.replace("20 minuter", "30 minuter")).hours.length, 1);
  assert.equal(parse(fixture.replace(new URL(url).pathname, "/sibling.html")).hours.length, 1);
});

test("Brunnsbadet does not apply the whirlpool temperature to swimming or toddler pools", () => {
  const v = venues.find(v => v.id === "brunnsbadet");
  const [approx, exact] = v.poolTemperatures;
  const section = { pools: structuredClone(v.pools) };
  const main = "<main><p>Om Brunnsbadet. Alla bassänger är tempererade till omkring 27 grader.</p></main>";
  const faq = "<main><h2>Hur varmt är det i vattnet?</h2><p>Det är alltid minst 26 grader i bassängerna och 32 grader i bubbelpoolen.</p></main>";
  refreshNamedPoolTemperatures(section, undefined, approx, main, { url: v.url, checkedAt: stamp });
  refreshNamedPoolTemperatures(section, undefined, exact, faq, { url: exact.url, checkedAt: stamp });
  assert.deepEqual(section.pools.map(p => [p.temperatureApproximate, p.temperature]), [
    [27, undefined], [27, undefined], [27, undefined], [undefined, [32, 32]],
  ]);
  assert.equal(section.pools[3].kind, "leisure");
});

test("Varberg spa access does not infer a pool lift from hotel lifts", async () => {
  const id = "varbergs-kusthotell-spa";
  const rule = accessibility[id];
  const scoped = '<div class="wysiwyg"><p>We offer two accessible hotel rooms. Our spa is wheelchair accessible, with handrails in the stairways of the pool area and handrails in the pools. There is access to an accessible toilet in the spa corridor, and shower stools are available in the shower rooms. An elevator is available from the shower level to the pool floor.</p></div>';
  const run = async html => {
    const section = { id, amenities: {} };
    await refreshReviewedAccessibility([{ name: "Varbergs Kusthotell", sections: [section] }],
      accessibility, new Map(), async url => {
        assert.equal(url, rule.url);
        return html;
      }, attempt, stamp);
    return section;
  };
  const yes = await run(scoped);
  assert.equal(yes.amenities.accessible?.available, true);
  assert.ok(yes.visit.notes[0].includes("Hiss går från duschplanet till bassängplanet."));
  assert.equal((await run(scoped.replace("Our spa is wheelchair accessible", "Our hotel reception is wheelchair accessible"))).amenities.accessible, undefined);
});

test("Vimmerby accepts the official adjacent CMS timetable without converting it into walk-up hours", () => {
  const v = venues.find(v => v.id === "vimmerby-stadshotell-spa");
  const block = content => '<div class="mb_contentitem_container"><div class="article-dynamic-template-content">' + content + "</div></div>";
  const label = "<p><span>VÅRA ÖPPETTIDER</span></p>";
  const table = "<p><strong>MÅNDAG - ONSDAG</strong><br>16:30 - 19:30</p>" +
    "<p><strong>TORSDAG - FREDAG</strong> 16:30 - 19:30</p><p><strong>LÖRDAG</strong> 16:30 - 19.30</p>" +
    "<p><strong>SÖNDAG</strong></p><p>12.45 - 15:45</p>";
  const parse = html => parseRegistered(v, html, undefined, "2026-12-13", stamp).sections[0];
  const title = '<title>Dagspa – Vimmerby Stadshotell Spa</title>';
  const decoy = '<main><p>SÖNDAG 06.00 - 22.00</p></main>';
  const correct = '<div class="contentSection">' + block(label) + block(table) + '</div>';
  const s = parse(title + decoy + correct);
  assert.equal(s.reservationOnly, true);
  assert.deepEqual(s.hours[0].week[6], [{ start: 765, end: 945 }]);
  assert.throws(() => parse(title + '<div class="contentSection">' + block(label) + block("<p>Unrelated clocks</p>") + block(table) + '</div>'), /Missing unique Vimmerby/u);
  assert.throws(() => parse(title + correct + correct), /Missing unique Vimmerby/u);
});

import test from "node:test";
import assert from "node:assert/strict";
import { spaAdditions } from "../scripts/fi-spa-additions.mjs";
import { spaFilterSources, applySpaFilters } from "../scripts/fi-spa-filters.mjs";

const checkedAt = "2026-12-11T12:00:00Z";
const html = ({ title, url }, body) => '<title>' + title + '</title><link rel="canonical" href="' + url + '"><main>' + body + '</main>';
const read = (a, body, extra) => a.parse(html(a, body), { url: a.url, checkedAt }, a.id, extra);
const venue = name => spaAdditions.find(a => a.id.includes(name));
function facility(a) {
  return { id: a.id, sections: [a.id, ...(a.additionalHours ?? [])].map(id =>
    ({ id, sources: { hours: { url: a.url, checkedAt } }, amenities: {}, hours: [] })) };
}

test("XO uses public hours and separately dated spa exceptions, never keycard access", () => {
  const a = venue("xo-center");
  const body = "Spa on avoinna asiakaspalvelun ollessa auki. Spa osasto K-18 Asiakaspalvelu sekä spa palvelee: ma-pe: 7:30-22:00 la: 10:00-19:00 su: 10:00-21:00 Kulkuoikeus ma-su 5-23";
  const article = html({ title: "POIKKEAVAT AUKIOLOAJAT joulukuussa | ASIAKASPALVELU & SPA - XO Center", url: a.extraUrl },
    "02/12/2026 POIKKEAVAT AUKIOLOAJAT joulukuussa Joulun aikaan: 23.12. klo 7.30–18 24.–26.12. Suljettu 27.12. klo 10–15 28.–30.12. normaalisti 31.12. klo 7.30–17 Hyvät uutiset");
  const result = read(a, body, article);
  assert.equal(result.hours[0].week[0][0].start, 450);
  assert.equal(result.hoursSupplement.url, a.extraUrl);
  assert.equal(result.exceptions[1].to, "2026-12-26");
  assert.deepEqual(result.exceptions[1].intervals, []);
  assert.equal(a.ownsPrevious({ exceptions: [{ from: "2026-12-19", to: "2026-12-19", intervals: [] }] }, result), false);
  assert.throws(() => read(a, body, article.replace("2026", "2025")));
  assert.throws(() => read(a, "<div hidden>" + body + "</div>", article));
});

test("Flamingo requires both panels, applies last swim to each and preserves different closing times", () => {
  const a = venue("flamingo");
  const panel = (name, value) => '<h3 role="button" class="js-accordion-toggle">' + name +
    '</h3><div aria-hidden="true" class="js-accordion-content">' + value + '</div>';
  const body = "uinti-ja saunomisaika päättyy 30 min ennen sulkemista. Spa & saunamaailma: 24.12.2026-6.1.2027" +
    panel("Vesipuisto", "ma-su klo 9.00-21.00 Poikkeukset: 24.12. klo 10.00-16.00 🤫 Arkiaamuisin Kaikki altaat ovat normaalisti avoinna") +
    panel("Spa & saunamaailma", "ma-to, su klo 9.00-21.00 pe-la klo 9.00-22.00 Poikkeukset: 24.12. klo 10.00-16.00 Katso hinnat ja osta lippu Varaa aika hoitoon");
  const parsed = read(a, body);
  const f = facility(a);
  a.applyDetails(f, f.sections[0], parsed);
  assert.equal(parsed.hours[0].week[4][0].end, 1290);
  assert.equal(f.sections[1].hours[0].week[4][0].end, 1230);
  assert.equal(f.sections[1].exceptions[0].intervals[0].end, 930);
  assert.throws(() => read(a, body.replace("30 min", "20 min")));
  assert.throws(() => read(a, body.replace("Vesipuisto", "Spa")));
  f.sections[1].sources.hours.url = "https://example.org/";
  assert.equal(a.matches(f, f.sections[0]), false);
});

test("Turku Caribia uses pool exit, not reception, and keeps holiday uncertainty", () => {
  const a = venue("caribia");
  const body = "Kylpylän aukioloajat Aukioloajat Kylpylä on avoinna joka päivä klo 9–20. Allasosasto suljetaan klo 19.30 Kylpylän vastaanotto: ma-to suljettu Kylpylän vastaanoton ollessa suljettuna kylpylän liput ja kulku hotellin vastaanotosta.";
  const result = read(a, body);
  assert.deepEqual(result.hours[0].week[0], [{ start: 540, end: 1170 }]);
  assert.ok(result.exceptions.every(e => e.unconfirmed));
  assert.throws(() => read(a, body.replace("19.30", "20.30")));
});

test("Korpilampi and Majvik never infer reopening after closure", () => {
  const k = venue("korpilampi");
  const pool = "Sauna-ja allasosastoamme remontoidaan 15.12.2026-20.1.2027. Tänä aikana saunat, uima-allas sekä ulkouimapaikka ovat suljettuna. Aukioloajat Ma-Pe-15:00-22:00 La-Su-7:00-11:00 & 15:00-22:00 Sauna Et yövy meillä? Ei ongelmaa, voit tulla saunomaan ja uimaan hotellille!";
  const hotel = read(k, pool);
  assert.equal(hotel.hours[0].week[6].length, 2);
  assert.equal(hotel.exceptions[0].to, hotel.hours[0].validTo);
  assert.throws(() => read(k, pool.replace("20.1.", "22.1.")));
  const m = venue("majvik");
  const majvik = read(m, "Majvik Pools & Sauna: * Monday 30.11. open 16-21 December: * Monday-Friday open 4-9 pm * Saturday 5.12. Family Spa Day 13-17; Spa for adults continues 17-21 * Saturday 12.12. open 3-9 pm * Sundays closed Spa wristband 13.12.-10.1. Spa and hotel are closed. Welcome again 11.1.2027!");
  assert.equal(majvik.exceptions[0].intervals[0].start, 900);
  assert.equal(majvik.exceptions[1].to, majvik.hours[0].validTo);
});

test("Rokua includes both December closures, holiday exits and January maintenance", () => {
  const a = venue("rokua");
  const body = "Kylpylä MA-TO 16.00-20.00 PE 16.00-21.00 LA 14.00-20.00 SU 10.00-18.00 Huomioithan, että uintiaika päättyy 30 minuuttia ennen sulkemisaikaa. Kylpylän poikkeusaukioloajat 18.12.2026-17.1.2027: 18.12. avoinna klo 15-20 19.-22.12. suljettu 23.12. avoinna klo 16-21 24.12. avoinna klo 9-16 25.12. avoinna klo 10-18 26.12. avoinna klo 9-16 27.-30.12. suljettu 31.12. avoinna klo 16-21 1.-17.1.2027 suljettu huoltotauon vuoksi Kuntosali";
  const { exceptions } = read(a, body);
  assert.deepEqual(exceptions.filter(e => !e.intervals.length).map(e => e.to), ["2026-12-22", "2026-12-30", "2027-01-17"]);
  assert.deepEqual(exceptions[3].intervals, [{ start: 540, end: 930 }]);
  assert.throws(() => read(a, body.replace("19.-22.", "20.-22.")));
  assert.throws(() => a.parse(html(a, body), { url: a.url, checkedAt: "2027-01-17T22:00:00Z" }, a.id));
});

test("Finnish spa evidence is section-specific, explicit for negatives and keeps earlier proofs", () => {
  const f = facility(venue("flamingo"));
  const [adult, water] = f.sections;
  const rule = spaFilterSources("fi", f).find(r => r.sectionId === water.id && r.keys.includes("sauna"));
  const content = "Myös Vesipuiston sauna, altaat sekä vesiliukumäet ovat käytettävissä.";
  assert.throws(() => applySpaFilters(rule, adult, html(rule, content), checkedAt));
  applySpaFilters(rule, water, html(rule, "<div hidden>" + content + "</div>"), checkedAt);
  assert.deepEqual(water.amenities, {});
  applySpaFilters(rule, water, html(rule, content), checkedAt);
  applySpaFilters(rule, water, html(rule, content), "2026-12-12T12:00:00Z");
  assert.equal(water.amenities.sauna.source.checkedAt, checkedAt);
  const c = facility(venue("caribia"));
  const [pool, activities] = spaFilterSources("fi", c);
  const s = c.sections[0];
  s.amenities.gym = { available: false };
  applySpaFilters(pool, s, html(pool, "Kylpyläosastolla ei ole liuskoja tai allashissiä. Kaikkiin altaisiin sekä kylpyläosaston eri kerroksiin kulku portaita pitkin."), checkedAt);
  assert.equal(s.amenities.accessible.available, false);
  applySpaFilters(activities, s, html(activities, "Turun Caribian monipuolisesti varustellulla kuntosalilla treenaat. Vesijumpasta lisäpuhtia päivään."), checkedAt);
  assert.equal(s.amenities.gym.available, false);
  assert.equal(s.amenities.classes.available, true);
});

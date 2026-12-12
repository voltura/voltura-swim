import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { elisefarmWeekday, elisefarmWeekend, elisefarmEvening, forgetElisefarmPropertyHours, parseElisefarmDaySpa } from "../scripts/swedish-elisefarm-day-spa.mjs";

const venue = { id: "elisefarm-spa", reservationOnly: true, hoursCalendarUrl: elisefarmWeekend, eveningBookingUrl: elisefarmEvening };
const source = { url: elisefarmWeekday, checkedAt: "2026-12-12T20:01:16.985Z" };
const fixture = (url, name, heading, days) => '<link rel="canonical" href="' + url + '"><h1>' + name + '</h1>'
  + [{ "@type": "LodgingBusiness", name: "Elisefarm - Mitt i Skåne", url, address: { streetAddress: "Fogdarp 747", addressLocality: "Höör" } },
    { "@type": "Product", name, description: "Spaentré – " + heading + "!\nPå " + days +
      " kan du välja att besöka oss antingen på förmiddagen (kl. 08.30–11.30) eller på eftermiddagen (kl. 12.00–15.00).\n"
      + "&#x2022; 3 timmars spaentré\nSe kalendern för lediga tider för " + name + "!" }]
    .map(item => '<script type="application/ld+json">' + JSON.stringify(item) + '</script>').join("");
const weekday = fixture(elisefarmWeekday, "Dagspa", "Vardagar", "vardagar");
const weekend = fixture(elisefarmWeekend, "Helgspa", "Helger", "helger");
const evening = fixture(elisefarmEvening, "Kvällsspa", "Kväll", "kvällar")
  .replace("Spaentré – Kväll!", "Kvällsspa: söndag-torsdag")
  .replace(/På kvällar[^\\]+/u, "För dig som vill ha skön avkoppling i vårt spa mellan kl. 19:00-22:00.");
const replay = (a = weekday, b = weekend, c = evening) =>
  parseElisefarmDaySpa(load(a), venue, source, "2026-12-12", load(b), load(c));

test("Elisefarm derives separate public day-pass windows from the two exact products", () => {
  const [group] = replay().hours;
  const interval = (start, end) => ({ start, end, restricted: true, publicBookable: true });
  assert.deepEqual(group.week[0], [interval(510,690), interval(720,900), interval(1140,1320)]);
  assert.deepEqual(group.week[6], group.week[0]);
  const changedWeekend = weekend.replace("12.00–15.00", "12.30–15.30");
  assert.deepEqual(replay(weekday, changedWeekend).hours[0].week[6], [interval(510,690), interval(750,930), interval(1140,1320)]);
  assert.equal(group.week[5].length, 2);
  assert.throws(() => replay(weekday, weekday), /Unverified/u);
  assert.throws(() => replay(weekday, weekend, weekday), /Unverified/u);
  assert.throws(() => replay(weekday.replace("11.30","12.45"), weekend), /Unverified/u);
});

test("Elisefarm retires only the exact old property-hours signature on an outage", () => {
  const old = { url: "https://elisefarm.se/dagspa/", checkedAt: source.checkedAt };
  const photos = [{ url: "https://example.test/keep.jpg" }];
  const venueData = { sections: [{ id: venue.id, photos, sources: { hours: old },
    hours: [{ label: "Spa", kind: "swim", source: old, week: Array.from({ length: 7 }, () => [{ start: 510, end: 1320 }]) }] }] };
  const fallback = forgetElisefarmPropertyHours(venueData, venue);
  assert.deepEqual(fallback.sections[0].hours, []);
  assert.equal(fallback.sections[0].photos, photos);
  assert.equal(fallback.sections[0].sources.hours.checkedAt, "");
  const fresh = { sections: [{ ...venueData.sections[0], hours: replay().hours, sources: { hours: source } }] };
  assert.equal(forgetElisefarmPropertyHours(fresh, venue), fresh);
  const narrowlyScoped = structuredClone(venueData);
  narrowlyScoped.sections[0].hours[0].week[0][0].publicBookable = true;
  assert.equal(forgetElisefarmPropertyHours(narrowlyScoped, venue), narrowlyScoped);
});

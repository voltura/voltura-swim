import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { registerHooks } from "node:module";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { urheiluhallitPools } from "../scripts/urheiluhallit-pool-hours.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const shared = [
  "24.12. jouluaatto Hallit suljettu", "25.12. joulupäivä Hallit suljettu",
  "26.12. tapaninpäivä Pasila suljettu. Muilla halleilla sunnuntain aukioloaika.",
  "31.12. uudenvuodenaatto Hallit suljetaan klo 17", "2027", "1.1.2027 uudenvuodenpäivä Hallit suljettu",
  "6.1. ke loppiainen Pasila avoinna klo 14.00-22.00 Muilla halleilla su aukioloaika",
  "26.3. pe pitkäperjantai Hallit suljettu",
  "27.3. la pääsiäislauantai Halleilla la aukioloaika",
  "28.3. su pääsiäispäivä Mäkelänrinne, Töölö ja Vuosaari avoinna su aukioloajoin. Muut hallit suljettu.",
  "29.3. ma 2. pääsiäispäivä Halleilla su aukioloaika Pasila avoinna klo 14.00-22.00",
];
const rows = new Map([
  ["fi-urheiluhallit-kallio", ["KALLION", "ma–ti 6.15–21.00 ke–pe 6.15–9.00 ja 14.00–21.00 la–su 8.00–21.00",
    "Uimahalli on koululaisten käytössä ke-pe klo 8.30-14.00. Joululomalla 21.12.2026 – 6.1.2027 ei ole koululaisuinteja.",
    "Uintiaika päättyy 30 min ennen uimahallin sulkemista. Pesu- ja saunatilat suljetaan 15 min ennen uimahallin sulkemista"]],
  ["fi-kontulan-uimahalli", ["KONTULAN", "ma–pe 6.15–21.00 la–su 7.00–21.00",
    "Koululaisuinnit Uimahalli on koululaisten käytössä keskiviikkoisin klo 8.45-13.45. Joululomalla 21.12.-6.1.2027 ei ole koululaisuinteja.",
    "Koululaisuintien aikana muiden asiakkaiden käytössä on isossa altaassa yksi uintirata ja yksi vesijuoksurata."]],
  ["fi-malmin-uimahalli", ["MALMIN", "ma–pe 6.15–22.00 la–su 7.00–21.00"]],
  ["fi-makelanrinteen-uintikeskus", ["MÄKELÄNRINTEEN", "ma–pe 6.15–22.00 la–su 8.00–21.00"]],
  ["fi-toolon-uimahalli", ["TÖÖLÖN", "ma–pe 6.15–22.00 la 7.00–21.00 su 8.00–21.00"]],
]);
const paragraph = txt => "<p>" + txt + "</p>";
function fixture(id) {
  const [title, hours, ...scope] = rows.get(id);
  const ownCutoff = id === "fi-urheiluhallit-kallio" ? [] : ["Uintiaika päättyy 30 min ennen sulkemista."];
  return '<h1>' + title + ' AUKIOLOAJAT</h1><div class="elementor-tab-content">' +
    '<p><strong>Juhlapyhät ja poikkeuspäivät:</strong> asiakaspalvelu sulkeutuu puoli tuntia ennen hallin sulkemista. Uintiaika päättyy 30 min ennen hallin sulkeutumista.</p>' +
    shared.map(paragraph).join("") + '</div>' +
    '<div class="elementor-widget-heading">Uimahalli</div><div class="elementor-widget-text-editor"><div class="elementor-widget-container">' +
    [hours, ...scope, ...ownCutoff].map(paragraph).join("") + '</div></div>' +
    '<div class="elementor-widget-heading">Kuntosali</div><div class="elementor-widget-text-editor"><div class="elementor-widget-container"><p>ma–su 0.00–24.00</p></div></div>';
}
const seed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(venue => rows.has(venue.id)) };
};
const now = new Date("2026-12-10T12:00:00Z");
const collect = (snapshot, at = now, mut = html => new Response(html)) =>
  refreshNordicCatalogue(snapshot, { now: at, report: () => {}, fetchImpl: async url => {
    const venue = urheiluhallitPools.find(v => v.url === url);
    assert.ok(venue);
    return mut(fixture(venue.id), venue.id);
  } });
const get = (snapshot, id) => snapshot.facilities.find(v => v.id === id);
const plan = (venue,date,minute,duration=1) => {
  const section = venue.sections[0];
  return plannedSwimWindows(section, section.hours[0], now, {date,minute,duration});
};

test("Urheiluhallit shares six holiday rules without promoting gym, admission or pool length", async () => {
  const result = await collect(await seed());
  assert.equal(result.facilities.length, 5);
  for (const venue of result.facilities) {
    const section = venue.sections[0];
    assert.deepEqual(section.hours.map(group => group.kind), ["swim"]);
    assert.equal(section.hours[0].poolLength, undefined);
    assert.equal(section.hours[0].facilityOnly, true);
    assert.equal(section.sources.hours.checkedAt, now.toISOString());
    for (const date of ["2026-12-24","2026-12-25","2027-01-01"]) {
      assert.deepEqual(hoursFor(section, section.hours[0], date), []);
      assert.deepEqual(plan(venue,date,780),[]);
    }
    // 23.12 is unlisted in the operator holiday list (no
    // unlisted=normal rule): unconfirmed at every hall, preserving
    // the Kontula seed row across refresh.
    assert.deepEqual(section.exceptions.filter(e=>e.from==="2026-12-23"),
      [{from:"2026-12-23",to:"2026-12-23",kind:"swim",unconfirmed:true}]);
    assert.equal(plan(venue,"2026-12-31",989)[0].end,990);
    assert.equal(plan(venue,"2026-12-31",989)[0].lastEntry,undefined);
    assert.deepEqual(plan(venue,"2026-12-31",990),[]);
    assert.equal(availability(venue, now, true, [section], {date:"2027-01-18",minute:780}).kind,"open");
  }
  assert.equal(plan(get(result,"fi-kontulan-uimahalli"),"2026-12-26",420)[0].start,420);
  assert.deepEqual(plan(get(result,"fi-toolon-uimahalli"),"2026-12-26",420),[]);
  assert.equal(plan(get(result,"fi-toolon-uimahalli"),"2027-01-06",480)[0].start,480);
  assert.equal(plan(get(result,"fi-toolon-uimahalli"),"2026-12-19",420)[0].start,420);
});

test("The venue-specific school boundary keeps Kallio conservative and Kontula generally open", async () => {
  const result = await collect(await seed());
  const kallio = get(result,"fi-urheiluhallit-kallio");
  assert.equal(plan(kallio,"2026-12-16",509)[0].end,510);
  assert.deepEqual(plan(kallio,"2026-12-16",510),[]);
  assert.equal(plan(kallio,"2026-12-16",840)[0].start,840);
  // 23.12 unconfirmed (unlisted): no confirmed window at all.
  assert.deepEqual(plan(kallio,"2026-12-23",600),[]);
  assert.deepEqual(plan(kallio,"2026-12-23",840),[]);
  for (const date of ["2026-12-30", "2026-12-31"]) {
    assert.deepEqual(plan(kallio,date,600),[]);
    assert.equal(plan(kallio,date,840)[0].start,840);
  }
  assert.equal(plan(kallio,"2027-01-06",600)[0].start,480);
  assert.deepEqual(plan(kallio,"2027-01-07",600),[]);
  assert.equal(plan(get(result,"fi-kontulan-uimahalli"),"2026-12-16",600).length,1);
});

test("The actual directory does not turn general public hours into pool-specific access", async () => {
  const result = await collect(await seed());
  for (const [id, length, date, minute] of [
    ["fi-urheiluhallit-kallio",12,"2026-12-14",570],
    ["fi-kontulan-uimahalli",8,"2026-12-16",600],
  ]) {
    const venue = get(result,id);
    const plan = { date, minute, duration: 15 };
    const search = (filters = {}) => findFacilities([venue], { ...initialFilters(), ...filters }, "availability", undefined, now, true);
    assert.equal(search({plan}).length,1);
    assert.equal(search({plan,length}).length,0);
    assert.equal(search({plan:{...plan,length}}).length,0);
    assert.equal(search({length}).length,1);
  }
});

test("Urheiluhallit retains last good on withheld school scope, fixture conflict, expiry and HTTP failure", async () => {
  const prior = await collect(await seed());
  const retry = new Date("2026-12-11T12:00:00Z");
  const kallio = "fi-urheiluhallit-kallio";
  for (const changed of [
    html => new Response(html.replace("8.30-14.00","8.15-14.00")),
    html => new Response(html.replace("Hallit suljetaan klo 17","Hallit suljetaan klo 18")),
    html => new Response(html.replace("30 min ennen uimahallin sulkemista","20 min ennen uimahallin sulkemista")),
    html => new Response(html.replace("<p>2027</p>","<p>2028</p>")),
    () => new Response(null,{status:404}),
  ]) {
    const next = await collect(prior,retry,(html,id) => id === kallio ? changed(html) : new Response(html));
    assert.deepEqual(get(next,kallio),get(prior,kallio));
    assert.equal(get(next,"fi-kontulan-uimahalli").sections[0].sources.hours.checkedAt,retry.toISOString());
  }
  const expired = await collect(prior,new Date("2027-01-31T22:00:00Z"));
  assert.deepEqual(expired.facilities,prior.facilities);
});

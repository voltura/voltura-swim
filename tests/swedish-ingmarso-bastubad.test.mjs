import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { ingmarsoSaunaId as id, ingmarsoSaunaOperator as operator,
  ingmarsoSaunaBooking as booking } from "../scripts/swedish-ingmarso-bastubad.mjs";

const config = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url))).find(venue => venue.id === id);
const today = "2026-12-14";
const stamp = today + "T02:37:00Z";
const title = "Ingmarsö Bastubad";
const everyone = "Öppen för alla, båtgäst som öbo, som förbipasserande.";
const privateGroup = "Bastun bokas endast för privata sällskap.";
const operatorHtml = `<head><link rel="canonical" href="${operator}"></head><body>
  <p>Vår fina bastuavdelning hittar ni i samma byggnad som Ingmarsö Gästhamns hamnkontor, nära bryggan.
    Bokning sker via <a href="${booking}">bokadirekt</a>, via telefon eller på hamnkontoret.</p>
  <p>Bastun är uppvärmd vid den bokade tiden, oavsett hur ni bokar.</p></body>`;
const offers = [
  [1276441, "Bastu 1 tim max 4 pers.", 3600, 300],
  [1276462, "Bastu 1 tim grupp (5 pers och uppåt)", 3600, 350],
  [1276662, "Bastu 2 tim max 4 pers.", 7200, 400],
  [1276663, "Bastu 2 tim grupp (5 pers och uppåt)", 7200, 550],
];
function state() {
  return {
    ssrPlace: { id: 38090, about: { active: true, name: title, description: everyone, welcomeText: privateGroup },
      program: Object.fromEntries(Array.from({ length: 7 }, (_, index) => [index, { from: 39600, to: 79200 }])) },
    services: {
      ids: offers.map(([id]) => id), all: Object.fromEntries(offers.map(([id, name, duration, price]) => [
        id, { id, name, duration, price, place: 38090, extra: { inactive: false } },
      ])),
    },
  };
}

function checkout(value = state(), displayed = everyone) {
  return `<head><link rel="canonical" href="${booking}"></head><body><h1>${title}</h1>
   <div id="description">${displayed}</div>
   ${offers.map(([, name]) => `<header><h3><button>${name}</button></h3></header>`).join("")}
   <script>window.__PRELOADED_STATE__ = ${JSON.stringify(value)}
   throw Error("this is not executable input");</script></body>`;
}
const replay = (source = operatorHtml, calendar = checkout()) =>
  parseRegistered(config, source, source, today, stamp, undefined, undefined, calendar).sections[0];

test("Ingmarsö verifies public private-group reservations without inferring access at booking-provider hours", () => {
  const section = replay();
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours, []);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.deepEqual(section.sources.booking, { url: booking, checkedAt: stamp });
  assert.deepEqual(section.booking.map(link => link.url), [booking]);
  assert.equal(section.visit.notes.filter(note => note.endsWith("kr per sällskap.")).length, 4);
  assert.equal(section.admission, undefined);
  const updated = state();
  updated.services.all[1276441].price = 325;
  assert.ok(replay(operatorHtml, checkout(updated)).visit.notes.includes("1 timme för upp till fyra personer: 325 kr per sällskap."));
});

test("Ingmarsö requires both exact sources, a public audience and active exact group products", () => {
  const error = /Unverified Ingmarsö public sauna booking evidence/u;
  assert.throws(() => replay(operatorHtml.replace(booking, "https://example.test/"), checkout()), error);
  assert.throws(() => replay(operatorHtml, checkout(state(), "Endast båtgäster.")), error);
  assert.throws(() => replay(operatorHtml, checkout().replace(booking, booking + "-other")), error);
  assert.throws(() => replay(operatorHtml, ""), error);
  for (const mutate of [
    value => { value.ssrPlace.id = 38000; },
    value => { value.ssrPlace.about.welcomeText = "Privata eller öppna sällskap."; },
    value => { value.services.all[1276441].place = 38000; },
    value => { value.services.all[1276441].extra.inactive = true; },
  ]) {
    const changed = state();
    mutate(changed);
    assert.throws(() => replay(operatorHtml, checkout(changed)), error);
  }
});

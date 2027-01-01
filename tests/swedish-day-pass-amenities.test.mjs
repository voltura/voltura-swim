import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import rules from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";

const now = "2026-12-13T04:30:00Z";
const later = "2026-12-13T05:30:00Z";
const today = now.slice(0, 10);
const find = id => venues.find(value => value.id === id);
const safe = async (_label, go) => { try { return await go(); } catch { return undefined; } };
const page = (url, body) => `<link rel="canonical" href="${url}">${body}`;

test("Åkerblads normalizes the scoped weekday typo only with the full verified adult and child tariff", async () => {
  const id = "akerblads-spa", venue = find(id), config = rules[id][0];
  const html = `<main><h1>Spa-paket utan logi</h1><h3>Entré till Spa</h3><p>Dagspa utan logi</p><p>Priser</p>` +
    `<ul><li>måndag-fredag 295-/person</li><li>lördag &amp; söndag 495:-/person</li>` +
    `<li>röda dagar 495:-/person</li><li>150:-/barn upp till 15år.</li></ul>` +
    `<h3>Dagspaket med lunch</h3><p>795 kr</p></main>`;
  const section = { id, amenities: {} }, facilities = [{ name: id, sections: [section] }];
  await refreshAdmission(facilities, { [id]: rules[id] }, new Map(), async () => html, safe, now, today);
  assert.deepEqual(section.admission[0].prices, ["måndag-fredag 295:-/person", "lördag & söndag 495:-/person", "röda dagar 495:-/person", "150:-/barn upp till 15år."]);
  const before = structuredClone(section);
  await refreshAdmission(facilities, { [id]: rules[id] }, new Map([[id, before]]), async () => html.replace("295-/person", "Kontakta receptionen"), safe, later, today);
  assert.deepEqual(section.admission, before.admission);
  await refreshAdmission(facilities, { [id]: [{ ...config, swedishBarePricePerPerson: false }] }, new Map(), async () => html, safe, later, today);
  assert.equal(section.admission, undefined);
  assert.ok(venue.pools.some(p => p.name === "Hydromassagepool"));
  assert.ok(!venue.visitPages.some(p => p.title === "Pris för spaentré utan logi"));
});

test("Ästad minimum age and Riviera resort restaurant do not change public swim admission", async () => {
  const astad = find("astad-vingard-sinnenas-spa"), riviera = find("hotel-riviera-strand-poolhus");
  const a = astad.spaAmenityPages.find(page => page.keys.includes("babysim")).url;
  const r = riviera.spaAmenityPages.find(page => page.keys.includes("cafe")).url;
  const ae = page(a, '<main id="main-content"><div id="en-avkopplande-miljo"><div class="two-magic-cols__text__inner"><p>Sinnenas Spa en åldergräns på 13 år.</p></div></div></main>');
  const re = page(r, '<main><p>Varmt välkommen till dig som besöker oss enkom för en god lunch eller middag.</p></main>');
  const seen = new Map([[a, ae], [r, re]]);
  const read = async url => { if (!seen.has(url)) throw Error("HTTP 503"); return seen.get(url); };
  const zero = { amenities: {}, hours: [], sources: { facts: {} } };
  assert.equal((await refreshSpaAmenities(zero, undefined, astad, read, safe, now)).babysim.available, false);
  assert.equal((await refreshSpaAmenities(zero, undefined, riviera, read, safe, now)).cafe.available, true);
  const section = { ...zero, pools: structuredClone(riviera.pools) }, temp = riviera.poolTemperatures;
  const water = '<main><ul><li>Två varma japanska utomhusbad. Ca 37 grader. Stilla vatten.</li></ul></main>';
  refreshNamedPoolTemperatures(section, undefined, temp, water, { url: temp.url, checkedAt: now });
  assert.equal(section.pools[1].temperatureApproximate, 37);
  assert.equal(section.pools[1].quantity, 2);
  assert.equal(section.amenities.hotTub, undefined);
  assert.deepEqual(section.hours, []);
});

test("Pajala and Kangos import standalone admission only and keep the last complete tariff", async () => {
  const pajala = "pajala-badhus", kangos = "kangos-utebad";
  const a = rules[pajala][0].url, b = rules[kangos][0].url;
  const tariff = ['<table class="table table-bordered"><tr><th>Ålder</th><th>Enkel</th><th>10-kort</th><th></th><th>12 mån</th></tr>',
    ...[["Barn under 7 år",25],["Ungdom",35],["Vuxen",45],["Pensionär",35]].map(([label, amount]) =>
      `<tr><td>${label}</td><td>${amount} kr</td><td>300 kr</td><td></td><td>2050 kr</td></tr>`),
    "</table>"].join("");
  const pool = "<ul><li>Dagkort ungdom t.o.m 16 år 30:-</li><li>Dagkort vuxen 50:-</li><li>Säsongskort vuxen 400:-</li></ul>" +
    "<ul><li>Bastu vuxen 150:-</li></ul>";
  const sections = [pajala, kangos].map(id => ({ id }));
  const facilities = sections.map(section => ({ name:section.id, sections:[section] }));
  const get = async url => url === a ? page(a, tariff) : page(b, pool);
  await refreshAdmission(facilities, rules, new Map(), get, safe, now, today);
  assert.deepEqual(sections[0].admission[0].prices, ["Barn under 7 år (Enkel) – 25 kr", "Ungdom (Enkel) – 35 kr",
    "Vuxen (Enkel) – 45 kr", "Pensionär (Enkel) – 35 kr"]);
  assert.deepEqual(sections[1].admission[0].prices, ["Dagkort ungdom t.o.m 16 år 30:-", "Dagkort vuxen 50:-"]);
  const previous = new Map(sections.map(section => [section.id, structuredClone(section)]));
  const changed = async url => url === a ? page(a, tariff.replace("<td>45 kr</td>", "<td>Se receptionen</td>"))
    : page("https://example.test/", pool);
  await refreshAdmission(facilities, rules, previous, changed, safe, later, today);
  assert.deepEqual(sections, [...previous.values()]);
});

test("Söderköping nonresident tariffs and basin temperatures stay separate from hotel guests and unnamed pools", async () => {
  const id="soderkopings-brunn-spa", v=find(id), rule=rules[id][0];
  const html = page(rule.url,'<main><div class="fusion-layout-column"><h2>Entré</h2><p><b>Boende</b></p><p>Fredag–Söndag: 350 kr/person</p></div>' +
    '<div class="fusion-layout-column"><h2>Entré</h2><p><b>Ej boende</b></p>' +
    '<p>ERBJUDANDE: Måndag–Torsdag: 350 kr/person mellan kl. 08:00-15:00. Övrig tid 450 kr/person.</p><p>Fredag–Söndag: 550 kr/person</p></div>' +
    '<div class="fusion-text"><p>Vi har bubbelpool, sittpool, stor utomhuspool 28 grader, liten sittpool utomhus 35 grader, ångbastu.</p></div></main>');
  const section={ id,pools:structuredClone(v.pools) }, facilities=[{id,name:id,sections:[section]}];
  await refreshAdmission(facilities,rules,new Map(),async()=>html,safe,now,today);
  assert.deepEqual(section.admission[0].prices,["ERBJUDANDE: Måndag–Torsdag: 350 kr/person mellan kl. 08:00-15:00. Övrig tid 450 kr/person.","Fredag–Söndag: 550 kr/person"]);
  refreshNamedPoolTemperatures(section,undefined,v.poolTemperatures,html,{url:rule.url,checkedAt:now});
  assert.deepEqual(section.pools.map(p=>[p.name,p.temperature]),[
    ["Stor utomhuspool",[28,28]],["Sittpool",undefined],["Liten sittpool utomhus",[35,35]],["Bubbelpool",undefined],
  ]);
  const prior=structuredClone(section);
  await refreshAdmission(facilities,rules,new Map([[id,prior]]),async()=>{throw Error("HTTP 503");},safe,later,today);
  assert.deepEqual(section.admission,prior.admission);
});

test("Badhotellet bare day-spa prices do not include meal packages and both named temperatures can refresh", async () => {
  const id="badhotellet-tranas-spa",v=find(id),rule=rules[id][0];
  const html=page(rule.url,'<main><div class="wp-block-media-text__content"><p><strong>Dagspa</strong></p><p>Entré till SPA<br>fredag 795 kr<br>lördag 795 kr</p>' +
    '<p>tisdag/onsdag/torsdag 695 kr (kl- 16-19)<br>fredag 895 kr (kl. 17-20)</p>' +
    '<a href="https://bokning.badhotellet.com/sv/extras/964ca56c-3a1c-4d62-b142-335548514040">Boka</a></div>' +
    '<div class="wp-block-media-text__content"><p><strong>Dagspa med lunch</strong></p><p>fredag 1295 kr</p></div></main>');
  const section={id,pools:structuredClone(v.pools)}, facilities=[{id,name:id,sections:[section]}];
  await refreshAdmission(facilities,rules,new Map(),async()=>html,safe,now,today);
  assert.deepEqual(section.admission[0].prices,["fredag 795 kr","lördag 795 kr","tisdag/onsdag/torsdag 695 kr (kl- 16-19)","fredag 895 kr (kl. 17-20)"]);
  const temp=v.poolTemperatures;
  refreshNamedPoolTemperatures(section,undefined,temp,page(temp.url,'<main><h1>Familjepaket under lov</h1><p><em>Inomhus finner ni en pool på 35° och utomhus har ni en underbar utomhuspool – Champagnepoolen på 38°, där kan ni även slå på bubblor!</em></p></main>'),{url:temp.url,checkedAt:now});
  assert.deepEqual(section.pools[0].temperature,[35,35]);
  assert.deepEqual(section.pools[1].temperature,[38,38]);
});

test("Åkerblads keeps the package amenities alongside the separate visitor and café sources", async () => {
  const venue = find("akerblads-spa");
  const html = page(venue.url, "<main><h1>Åkerblads Spa</h1><p>Inomhuspool, hydromassagepool, bastu och relax i spaloungen. För dig som önskar träna finns ett fullutrustat gym.</p></main>");
  const initial = { amenities: {} };
  const amenities = await refreshSpaAmenities(initial, undefined, venue, async url => {
    assert.equal(url, venue.url);
    return html;
  }, safe, now);
  for (const key of ["sauna", "hotTub", "gym"]) {
    assert.equal(amenities[key]?.available, true, key);
    assert.deepEqual(amenities[key].source, { url: venue.url, checkedAt: now });
  }
  const offline = await refreshSpaAmenities(initial, { amenities }, venue, async () => { throw Error("offline"); }, safe, later);
  assert.deepEqual(offline, amenities);
});

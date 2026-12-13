import test from "node:test";
import assert from "node:assert/strict";
import { municipalWinterPools } from "../scripts/fi-municipal-winter.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };

const [luumaki,kauniainen] = municipalWinterPools;
const now = new Date("2026-12-11T19:00:00Z");
const parse = (pool, html, stamp = now.toISOString()) => pool.parse(html, {url:pool.url, checkedAt:stamp}, pool.id);
const luumakiHtml = `<title>Allasosasto - Luumäki</title><link rel="canonical" href="${luumaki.url.replace("www.", "")}">
<main><h1>Allasosasto</h1><h2>Allasosaston uutiset</h2><p>YLEISET VUOROT 2026</p>
<p>MAANANTAI, TIISTAI, KESKIVIIKKO, TORSTAI klo 14.00 - 19.00</p>
<p>PERJANTAI klo 10.00 - 17.00</p><p>LAUANTAI klo 8.30 - 13.00</p><p>SUNNUNTAI klo 10.00 - 14.00</p>
<p>Kertalippu yleisille uintivuoroille</p><p>Poistu pukuhuoneesta vuoron loppumisajankohtaan mennessä.</p></main>`;
const tr = (day, slot) => `<tr><td>${day}</td><td>${slot}</td></tr>`;
const early = "suljetaan klo 15.00 (ovet ja kassa klo 14.00)";
const kauniainenHtml = `<title>Uimahalli - Kauniainen</title><link rel="canonical" href="${kauniainen.url}">
<main><h1>Uimahalli</h1>
<p>Uintiaika päätyy arkisin klo 20.40 ja hallista tulee poistua klo 21.00 mennessä. Viikonloppuisin uintiaika päättyy klo 17.40 ja hallista tulee poistua klo 18.00 mennessä.</p>
<details><summary>Aukioloajat ja poikkeavat aukioloajat</summary>
<table>${tr("Päivä","Aukioloajat")}${["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai"].map((day,i) =>
  tr(day, "klo " + (i===2 ? "9" : "6") + ".00-21.00 (ovet ja kassa klo 20.00)")).join("")}
${tr("Lauantai ja sunnuntai","klo 10.00-18.00 (ovet ja kassa klo 17.00)")}</table>
<h2>Poikkeavat aukioloajat 1.1-31.12.2026</h2><table>
${tr("Itsenäisyyspäivä 6.12.","SULJETTU")}
${tr("23.12.",early)}${tr("Joulu 24.-26.12.","SULJETTU")}
${tr("Uudenvuodenaatto 31.12.",early)}${tr("Uudenvuodenpäivä 1.1.2027","SULJETTU")}
</table></details></main>`;

test("Luumäki reuses the municipal week only through the reviewed term", () => {
  const {hours} = parse(luumaki,luumakiHtml.replace("8.30","8.15"));
  assert.equal(hours[0].validTo,"2026-12-22");
  assert.deepEqual(hours[0].week[5],[{start:495,end:780}]);
  assert.throws(()=>parse(luumaki,luumakiHtml,"2026-12-22T22:00:00Z"));
  assert.throws(()=>parse(luumaki,luumakiHtml.replace("PERJANTAI","LAUANTAI")));
  assert.throws(()=>parse(luumaki,luumakiHtml.replace("YLEISET","Suljettu 15.12. YLEISET")));
});

test("Kauniainen separates last admission, swim exit and unknown early holiday pool exit", () => {
  const {hours:[swim,entry],exceptions} = parse(kauniainen,kauniainenHtml);
  assert.deepEqual(swim.week[6],[{start:600,end:1060}]);
  assert.deepEqual(entry.week[2],[{start:540,end:1200}]);
  assert.equal(exceptions[0].unconfirmed,true);
  assert.deepEqual(exceptions[1].intervals,[{start:540,end:840}]);
  assert.deepEqual(exceptions[4].intervals,[]);
  // 6.1 is unlisted in the 2026 exception table: unconfirmed both
  // kinds, edition capped there so ownsPrevious accepts the seed's
  // 6.1 unconfirmed rows instead of freezing refresh.
  assert.equal(swim.validTo,"2027-01-06");
  assert.deepEqual(exceptions.filter(e=>e.from==="2027-01-06"),
    [{from:"2027-01-06",to:"2027-01-06",kind:"swim",unconfirmed:true},
     {from:"2027-01-06",to:"2027-01-06",kind:"entry",unconfirmed:true}]);
  const seedSection = seed.facilities.find(f=>f.id===kauniainen.id).sections[0];
  assert.equal(kauniainen.ownsPrevious(seedSection,{hours:[swim,entry],exceptions},now),true);
  assert.throws(()=>parse(kauniainen,kauniainenHtml,"2027-01-06T22:00:00Z"));
  assert.throws(()=>parse(kauniainen,kauniainenHtml.replace("24.-26.","23.-26.")));
  assert.throws(()=>parse(kauniainen,kauniainenHtml.replace("6.12.","16.12.")));
  assert.throws(()=>parse(kauniainen,kauniainenHtml.replace("20.40","20.50")));
  assert.throws(()=>parse(kauniainen,kauniainenHtml.replace("<table>","<table hidden>")));
});

test("municipal winter routes keep the entire section on conflicting notices or failure", async () => {
  const facilities = seed.facilities.filter(f=>municipalWinterPools.some(pool=>pool.id===f.id));
  const snapshot = {...seed,facilities};
  assert.equal(facilities.length,2);
  const responses = new Map([[luumaki.url,luumakiHtml],[kauniainen.url,kauniainenHtml]]);
  const run = initial => refreshNordicCatalogue(initial,{now,fetchImpl:async url=>new Response(responses.get(String(url)) ?? "", {status:responses.has(String(url))?200:404}),report:()=>{}});
  const result = await run(snapshot);
  for (const f of result.facilities) assert.equal(f.sections[0].sources.hours.checkedAt,now.toISOString());
  responses.delete(luumaki.url);
  responses.set(kauniainen.url,kauniainenHtml.replace("Joulu","Poikkeus"));
  const kept=(await run(snapshot)).facilities;
  // Hours keep last-good on conflict/failure; the Kauniainen filter
  // collector (classes/accessible, wired 2026-12-12) may still advance
  // amenities from the same page, and the reviewed-photo collector may
  // append gallery photos, so compare everything except those.
  const strip=facilities=>facilities.map(f=>({...f,sections:f.sections.map(({amenities:_amenities,photos:_photos,...section})=>section)}));
  assert.deepEqual(strip(kept),strip(snapshot.facilities));
  assert.equal(kept[0].sections[0].amenities.classes.available,true);
  assert.equal(kept[0].sections[0].amenities.accessible.available,true);
});

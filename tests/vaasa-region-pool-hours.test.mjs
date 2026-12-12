import test from "node:test";
import assert from "node:assert/strict";
import { parseNorrvalla, parseKristiina, parseLaihia, parseVesiVeijari, parsePietarsaari, norrvallaUrl, kristiinaUrl, laihiaUrl, vesiveijariUrl, pietarsaariUrl } from "../scripts/vaasa-region-pool-hours.mjs";
const src = url => ({ url, checkedAt: "2026-12-12T10:00:00Z" });
const page = (h1, body, canonical) => `<head>${canonical ? `<link rel="canonical" href="${canonical}">` : ""}</head><main><h1>${h1}</h1><p>${body}</p></main>`;

test("Norrvalla week and Christmas programme", () => {
  const body = "Norrvallan uimahalli sijaitsee Campus Norrvallassa maanantaista perjantaihin: klo 15-21 lauantaisin: klo 12-16 aamu-uinti: maanantaisin ja keskiviikkoisin klo 6.30-9.00. Uima-allas suljetaan 30 minuuttia ennen sulkemisaikaa. Suljettu 23.12.–27.12.2026 28.12.–31.12.2026 avoinna klo 10–16 Suljettu 1.–3.1.2027 4.–5.1.2027 avoinna klo 10–16 Suljettu 6.1.";
  const r = parseNorrvalla(page("Säännöt", body), src(norrvallaUrl), "fi-norrvallan-uimahalli");
  assert.deepEqual(r.hours[0].week[0], [{ start: 390, end: 510 }, { start: 900, end: 1230 }]);
  assert.throws(() => parseNorrvalla(page("Säännöt", body.replace("15-21", "15-22")), src(norrvallaUrl), "fi-norrvallan-uimahalli"));
});

test("Kristiinankaupunki SV week and avvikande exceptions", () => {
  const body = "Välkommen till Ankdammen - Kristinestads simhall! Öppettider Måndag - fredag kl. 15.00–20.30 Lördag kl. 11.00–17.00 Söndagar stängt Morgonsimning tisdagar och torsdagar kl. 6.30–9.00 Kassan och cafét stänger 1 timme före simhallens stängning. Bassängerna stänger 30 minuter före simhallens stängning.";
  const rows = ["23.12.2026 öppet kl. 14.00-20.30", "24.12.2026 stängt", "25.12.2026 stängt", "26.12.2026 stängt", "27.12.2026 stängt",
    "28.12.2026 öppet kl. 15.00-20.30", "Tisdag 29.12.2026 ingen morgonsimning, stängt 6.30-9.00 Tisdag 29.12.2026 öppet kl. 14.00-20.30",
    "30.12.2026 öppet kl. 14.00-20.30", "31.12.2026 stängt", "1.1.2027 stängt", "2.1.2027 öppet kl. 11.00-17.00",
    "4.1.2027 öppet kl. 15.00-20.30", "5.1.2027 öppet kl. 6.30-9.00 & 14.00-20.30", "6.1.2027 stängt"].join(" ");
  const r = parseKristiina(page("Simhallen", body), src(kristiinaUrl), "fi-kristiinankaupungin-uimahalli", page("Avvikande öppettider", rows));
  assert.deepEqual(r.hours[0].week[0], [{ start: 900, end: 1200 }]);
  assert.throws(() => parseKristiina(page("Simhallen", body.replace("15.00–20.30", "14.00–20.30")), src(kristiinaUrl), "fi-kristiinankaupungin-uimahalli", page("Avvikande öppettider", rows)));
});

test("Laihia week and exceptions news", () => {
  const body = "Uimahallin aukioloajat 1.10.2026 alkaen ma klo 6 – 21 ti – to klo 8 – 21 pe klo 12 – 20 la – su klo 9 – 16 Lipunmyynti päättyy tunti ennen sulkemisaikaa! Uintiaika päättyy ja kahvio sulkeutuu puoli tuntia ennen sulkemisaikaa!";
  const rows = ["22.12.2026 Suljetaan klo 18", "23.12.2026 – 27.12.2026 Suljettu", "31.12.2026 Suljetaan klo 15",
    "1.1.2027 Suljettu", "5.1.2027 Suljetaan klo 18", "6.1.2027 Suljettu",
    "2.4.2027 Suljettu", "3.4.2027 Suljettu", "4.4.2027 Suljettu"].join(" ");
  const extra = `<head><link rel="canonical" href="https://laihia.fi/2026/10/30/uimahalli-poikkeukselliset-aukioloajat-syksy-joulu-uusi-vuosi-2026/"></head><main><h1>Uimahalli poikkeusaukiolot</h1><p>${rows}</p></main>`;
  const r = parseLaihia(page("Vesiliikunta / Uimahalli", body, laihiaUrl), src(laihiaUrl), "fi-laihian-uimahalli", extra);
  assert.deepEqual(r.hours[0].week[0], [{ start: 360, end: 1230 }]);
  assert.throws(() => parseLaihia(page("Vesiliikunta / Uimahalli", body, laihiaUrl), src(laihiaUrl), "fi-laihian-uimahalli", null));
});

test("VesiVeijari and Pietarsaari week + Christmas", () => {
  const vv = "VesiVeijarin aukioloajat 31.8.2026 – 16.5.2027 Maanantai 8-21 Tiistai 6-21.30 Keskiviikko 8-21 Torstai 6-21.30 Perjantai 8-21 Lauantai 8-18 Sunnuntai 10-18 Kassa ja sisäänkäyntiportti suljetaan tuntia ennen uintikeskuksen sulkemisaikaa. Uintiaika päättyy puoli tuntia ennen sulkemista. Ke 23.12. Avoinna klo 8–16, talviuinti klo 12–16 To–Pe 24.–25.12. Suljettu La 26.12. Avoinna klo 10–18, talviuinti klo 11–18 To 31.12. Avoinna klo 6–16, talviuinti klo 12–16 Pe 1.1.2027 Suljettu Ke 6.1.2027 Avoinna klo 10–18, talviuinti klo 12–18 (Loppiainen)";
  const r = parseVesiVeijari(page("Aukioloajat", vv, vesiveijariUrl), src(vesiveijariUrl), "fi-uintikeskus-vesiveijari");
  assert.deepEqual(r.hours[0].week[1], [{ start: 360, end: 1260 }]);
  assert.deepEqual(r.hours[1].week[1], [{ start: 360, end: 1230 }]);
  assert.throws(() => parseVesiVeijari(page("Aukioloajat", vv.replace("8-21", "8-22"), vesiveijariUrl), src(vesiveijariUrl), "fi-uintikeskus-vesiveijari"));
  const ps = "Aukioloajat 1.9 – 31.5 Viikonpäivä Allasosasto auki Kassa palvelee Maanantai 6:30-21:00 8:00-19:45 Tiistai 8:00-22:00 20:00-21:30 Kynttiläuinti 8:00-20:45 Keskiviikko 6:30-21:00 8:00-19:45 Torstai 8:00-22:00 20:00-21:30 Kynttiläuinti 8:00-20:45 Perjantai 6:30-20:00 8:00-18:45 Lauantai 11:00-18:00 11:00-16:45 Sunnuntai 11:00-18:00 11:00-16:45 Lipunmyynti lopetetaan 1 tunti ja 15 minuuttia ennen sulkemista. Uintiaika päättyy puoli tuntia ennen sulkemista. ke 23.12 auki 6.30-14.00, Uudenvuodenaatto 31.12 auki 8.00-14.00, Tiistai 5.1.27 auki 8.00-18.00 Suljettu – pyhäpivät; Joulupyhä 24-26.12, Uudenvuoden päivä 1.1.27, Loppiainen 6.1.27.";
  const html = `<head><link rel="canonical" href="${pietarsaariUrl}"></head><main><h1>Pietarsaari</h1><h1>Pietarsaari</h1><h1>Uimahalli</h1><p>${ps}</p></main>`;
  const q = parsePietarsaari(html, src(pietarsaariUrl), "fi-pietarsaaren-uimahalli");
  assert.deepEqual(q.hours[0].week[0], [{ start: 390, end: 1230 }]);
  assert.equal(q.hours.length, 1);
});

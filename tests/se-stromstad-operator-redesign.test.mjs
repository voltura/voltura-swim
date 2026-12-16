import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const stamp = "2026-12-16T11:46:00Z";
const today = "2026-12-16";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const slots = ["06.30-19.00 (Vuxensim kl: 18-19)", "06.30-18.00", "06.30-19.00", "06.30-18.00",
  "08.00-19.00", "08.00-16.00", "12.00-17.00"];
const page = (path, title, h1, body) => '<link rel="canonical" href="https://stromstad-bad.se/' + path +
  '"><title>' + title + '</title><main><h1>' + h1 + '</h1>' + body + '</main>';
const rows = (values, table) => days.slice(0, values.length).map((day, i) => table
  ? '<tr data-day="' + i + '"><th scope="row">' + day + '</th><td>' + values[i] + '</td></tr>'
  : '<div data-day="' + i + '"><dt>' + day + '</dt><dd>' + values[i] + '</dd></div>').join("");
const tariff = '<section aria-labelledby="prislista-rubrik"><h2>Prislista</h2><h3>Vuxen (20+)</h3><dl>'
  + '<div><dt>Engångsbad</dt> <dd>75 kr</dd></div><div><dt>10-kort</dt> <dd>595 kr</dd></div></dl>'
  + '<h3>Pensionär</h3><dl><div><dt>Engångsbad</dt> <dd>60 kr</dd></div></dl></section>';
const simhall = mobile => page("simhall", "Simhall med saltvatten i Strömstad – Badanstalten", "Simhall med saltvatten",
  '<section aria-labelledby="oppettider-rubrik"><table><tbody>' + rows(slots, true) + '</tbody></table><dl>' + rows(mobile, false)
  + '</dl></section>' + tariff);
const section = (id, html) => parseRegistered(venues.find(v => v.id === id), html, html, today, stamp).sections[0];

test("Strömstad swim hours require agreement between the two layouts and preserve adult-only access", () => {
  const decoded = section("stromstads-badanstalt", simhall(slots));
  assert.deepEqual(decoded.hours[0].week[0],
    [{ start: 390, end: 1080 }, { start: 1080, end: 1140, restricted: true, note: "Vuxensim" }]);
  assert.deepEqual(decoded.hours[0].week[1], [{ start: 390, end: 1080 }]);
  assert.throws(() => section("stromstads-badanstalt", simhall([...slots.slice(0, -1), "11–17"])), /Unverified/u);
});

test("Strömstad's new adult single admission does not pick pass or pensioner prices", async () => {
  const safe = async (_, read) => {
    try { return await read(); } catch { return undefined; }
  };
  const id = "stromstads-badanstalt";
  const facility = { name: "Strömstads Badanstalt", sections: [{ id }] };
  await refreshAdmission([facility], admission, new Map(), async () => simhall(slots), safe, stamp, today);
  assert.deepEqual(facility.sections[0].admission?.[0]?.prices, ["Vuxen (20+) – Engångsbad 75 kr"]);
  const prior = structuredClone(facility.sections[0]);
  await refreshAdmission([facility], admission, new Map([[id, prior]]),
    async () => { throw Error("offline"); }, safe, "2026-12-16T12:15:00Z", today);
  assert.deepEqual(facility.sections[0].admission, prior.admission);
});

test("Strömstad rehab requires explicit restricted admission", () => {
  const rehab = page("rehabbassang", "Rehab", "Rehabbassäng",
    '<section><h2>Välkommen till Rehabbassängen!</h2><p>Bassängen är tillgänglig för dig med särskilda behov'
    + ' av vattenträning och rehabilitering.</p></section><section><div><h3>Öppettider:</h3><dl>'
    + rows(["08–11", "15–18", "08–11", "13–16", "08–11"], false).replace(/(\d{2})–(\d{2})/g, "$1.00–$2.00")
    + '</dl></div></section>');
  const decoded = section("stromstads-rehabbassang", rehab);
  assert.equal(decoded.hours[0].week.flat().every(slot => slot.restricted), true);
  assert.deepEqual(decoded.hours[0].week[5], []);
  assert.throws(() => section("stromstads-rehabbassang", rehab.replace("särskilda behov", "intresse")), /Admission|admission/u);
});

test("Strömstad cold bath accepts reviewed new public cards and leaves holidays unknown", () => {
  const html = page("kallbadhus", "Kallbadhus i Strömstad – Strömstads Badanstalt", "Kallbadhus",
    '<section aria-labelledby="oppettider-priser-rubrik"><div><h3>Sommarbad</h3><p>Öppet juni – juli – augusti</p>'
    + '<ul><li>Mån–fre 10.00–18.00</li><li>Lördag 10.00–18.00</li><li>Söndag 10.00–18.00</li></ul><p>Fri entré!</p></div>'
    + '<div><h3>Vinterbad med bastu</h3><p>Uppehåll under juni – juli – augusti</p><p>Bastu med salta bad!</p><p>Alkoholförbud råder.</p>'
    + '<ul><li>Tisdagar kl. 15.00–20.00</li><li>Torsdagar kl. 15.00–20.00</li><li>Söndagar kl. 11.00–16.00</li></ul>'
    + '<p>Pris: 60 kr / Alt. årskort 500 kr</p></div></section>');
  const decoded = section("stromstads-kallbadhus", html);
  assert.equal(decoded.hours.length, 2);
  assert.equal(decoded.exceptions.length, 6);
  assert.equal(decoded.exceptions.every(row => row.unconfirmed), true);
});

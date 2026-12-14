import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import {
  parseTervakoskiClosure, tervakoskiClosureUrl, tervakoskiId,
} from "../scripts/fi-tervakoski-closure.mjs";

// Family A urgent Christmas/New Year integration (2026-12-14): seed rows
// for venues that asserted normal hours over the holidays, plus the
// Tervakoski indefinite closure. Official anchors are in the worker
// reports; parsers already encoded most rows, the seed was stale.
const catalogue = JSON.parse(await readFile(
  new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const section = (id, sectionId) => {
  const facility = catalogue.facilities.find(f => f.id === id);
  assert.ok(facility, id);
  return sectionId
    ? facility.sections.find(s => s.id === sectionId)
    : facility.sections[0];
};
const exc = (id, date, kind, sectionId) => section(id, sectionId).exceptions
  .find(e => e.from <= date && e.to >= date && e.kind === kind);

test("Tervakoski closure parser fails closed and registry wires it", () => {
  const source = { url: tervakoskiClosureUrl, checkedAt: "2026-12-14T02:57:00.000Z" };
  const html = `<main><h1>Tervakosken uimahalli avataan halkeamien korjaamisen jälkeen</h1>
<p>Tervakosken uimahalli suljettiin 13.11.2026 turvallisuussyistä allasalueen rakenteissa havaittujen halkeamien vuoksi.</p>
<p>Uimahalli avataan jälleen asiakkaiden käyttöön, kun havaitut halkeamat on korjattu.</p>
<p>Uimahallin tarkemmasta avaamisajankohdasta ja aukioloajoista tiedotetaan, kun korjaukset on tehty.</p></main>`;
  const parsed = parseTervakoskiClosure(html, source, tervakoskiId);
  assert.equal(parsed.closure.from, "2026-11-13");
  assert.deepEqual(parsed.hours[0].week, Array.from({ length: 7 }, () => []));
  assert.throws(() => parseTervakoskiClosure(
    html.replace("suljettiin 13.11.2026", "suljettiin 14.11.2026"), source, tervakoskiId));
  const wired = finnishPools.filter(entry => entry.id === tervakoskiId);
  assert.equal(wired.length, 1);
  assert.equal(wired[0].url, tervakoskiClosureUrl);
  const seed = section(tervakoskiId);
  assert.equal(seed.closure.url, tervakoskiClosureUrl);
  assert.ok(seed.hours.every(h => h.week.every(day => day.length === 0)));
});

test("urgent Christmas seed rows no longer assert normal hours", () => {
  // Closed on Christmas Eve/Day where the seed previously rendered open.
  for (const id of [
    "fi-kaarinan-uimahalli", "fi-karkolan-uimahalli",
    "fi-kempeleen-uimahalli-zimmari", "fi-kitinvaparin-uimahalli",
    "fi-kristiinankaupungin-uimahalli", "fi-kuntokeidas-vesipekka",
    "fi-norrvallan-uimahalli", "fi-vesiliikuntakeskus-aaltoalvari",
    "fi-aanekosken-uimahalli-vesivelho", "fi-suolahden-uimahalli",
    "fi-alavuden-uimahalli", "fi-sysman-uimahalli",
    "fi-mustasaaren-uimahalli", "fi-lapuan-virkistysuimala-sateenkaari",
    "fi-pieksamaen-uimahalli", "fi-haapaveden-uimahalli",
  ]) {
    assert.deepEqual(exc(id, "2026-12-25", "swim")?.intervals, [], id + " 25.12 swim");
  }
  // Hyvinkää Sveitsi is open on the holidays, shorter than normal.
  assert.deepEqual(exc("fi-hyvinkaan-sveitsin-uimala", "2026-12-24", "swim").intervals,
    [{ start: 630, end: 1110 }]);
  assert.deepEqual(exc("fi-hyvinkaan-sveitsin-uimala", "2026-12-24", "entry").intervals,
    [{ start: 630, end: 1080 }]);
  // Siuntio 1.1 closed; 23.12/6.1 stay unconfirmed, never guessed.
  assert.deepEqual(exc("fi-siuntion-uimahalli", "2027-01-01", "swim").intervals, []);
  assert.equal(exc("fi-siuntion-uimahalli", "2027-01-06", "swim").unconfirmed, true);
  // Kaarina January and Karhula/Katariina 6.1 stay unconfirmed.
  assert.equal(exc("fi-kaarinan-uimahalli", "2027-01-01", "swim").unconfirmed, true);
  assert.deepEqual(exc("fi-karhulan-uimahalli", "2027-01-01", "swim").intervals, []);
  assert.equal(exc("fi-karhulan-uimahalli", "2027-01-06", "swim").unconfirmed, true);
  assert.equal(exc("fi-kotkan-uimala-katariina", "2027-01-06", "swim").unconfirmed, true);
  // Levi 24.12 concrete borrowed offsets are withdrawn to unconfirmed.
  assert.equal(exc("fi-levi-hotel-spa", "2026-12-24", "swim").unconfirmed, true);
  assert.equal(exc("fi-levi-hotel-spa", "2026-12-24", "entry").unconfirmed, true);
  // Kasnäs Christmas break covers 7-27.12, not only 23-27.12.
  assert.deepEqual(exc("fi-saaristokylpyla-kasnas", "2026-12-14", "swim").intervals, []);
  // Valkeala rantasauna section has its own dated rows.
  assert.deepEqual(
    exc("fi-valkealatalon-uimahalli", "2026-12-24", "swim", "fi-valkealatalon-rantasauna").intervals,
    []);
  // Missing programmes are seeded (Mustasaari/Saaga/Lapua/Pieksämäki).
  for (const id of [
    "fi-mustasaaren-uimahalli", "fi-lapland-hotels-saagan-kylpyla",
    "fi-lapuan-virkistysuimala-sateenkaari", "fi-pieksamaen-uimahalli",
  ]) assert.ok(section(id).hours.length > 0, id + " hours");
  // Yyteri and Olari closures are explicit, with no open programme.
  for (const id of ["fi-virkistyshotelli-yyteri", "fi-olarin-uimahalli"]) {
    assert.ok(section(id).closure?.text, id + " closure");
    assert.equal(section(id).hours.length, 0, id + " hours");
  }
});

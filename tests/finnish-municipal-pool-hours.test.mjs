// Municipal pool-hour tests — fixtures reproduce the lines captured from
// the live raw HTML 2026-12-09 (see
// ~/workspace/voltura-swim-work/raw-html-validation-2026-12-09/finland.md).
// One venue per city parser, with value assertions; full 14-venue coverage
// is via the local-only validation runner against the saved raw HTML.
import assert from "node:assert/strict";
import test from "node:test";
import {
  lahtiPoolUrl, parseLahtiPool,
  kuopioPoolUrl, parseKuopioPool,
  poriPoolUrl, parsePoriPool,
  tamperePoolUrl, parseTamperePool,
  jyvaskylaPoolUrl, parseJyvaskylaPool,
} from "../scripts/finnish-municipal-pool-hours.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// ------------------------------------------------------------------- Lahti
const lahtiHtml = `<main>
<p>Uintiaika päättyy puoli tuntia kassan sulkemisen jälkeen. Hallista poistuttava 1 h kassan sulkemisen jälkeen.</p>
<h2>Sisäänpääsyajat</h2><ul>
<li>ma klo 13.30-20</li><li>ti klo 6-20</li><li>ke klo 13-20</li>
<li>to-pe klo 6-20</li><li>la-su klo 11-17</li></ul>
<h2>Poikkeusaukioloajat</h2><ul>
<li>6.12. suljettu</li><li>23.12. kassa suljetaan klo 16</li>
<li>24.12. suljettu</li><li>25.12. suljettu</li>
<li>31.12. kassa suljetaan klo 16</li><li>1.1. suljettu</li><li>6.1. suljettu</li>
<li>9.1. suljettu ( Lahden uimaseuran uintikisat)</li>
<li>25.3. kassa suljetaan klo 16</li><li>26.3. suljettu</li>
<li>30.4. kassat suljetaan klo 16</li><li>1.5. suljettu</li><li>6.5. suljettu</li>
<li>17.5. halli aukeaa klo 16 ( alakoulujen kisat)</li></ul></main>`;

test("Lahti URL helpers map the four reviewed halls", () => {
  assert.equal(lahtiPoolUrl("fi-lahden-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/lahden-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-kivimaan-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/kivimaan-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-nastolan-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/nastolan-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-saksalan-uimahalli"), "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/saksalan-uimahalli/");
  assert.equal(lahtiPoolUrl("fi-tampereen-uintikeskus"), undefined);
  assert.equal(kuopioPoolUrl("fi-kuntolaakson-uimahalli"), "https://www.kuopio.fi/kohteet/kuntolaakson-uimahalli/");
  assert.equal(poriPoolUrl("fi-porin-keskustan-uimahalli"), "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/keskustan-uimahalli/");
  assert.equal(tamperePoolUrl("fi-pyynikin-uimahalli"), "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/pyynikin-uimahalli");
  assert.equal(jyvaskylaPoolUrl("fi-aaltoalvari"), "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari");
});

test("Lahti parser applies the +30 min swim exit and dated Christmas exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseLahtiPool(lahtiHtml, source, "fi-lahden-uimahalli");
  assert.equal(swim.kind, "swim");
  assert.equal(entry.kind, "entry");
  assert.deepEqual(swim.week[0], [{ start: 810, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1050 }]);
  assert.deepEqual(entry.week[0], [{ start: 810, end: 1200 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-02-28");
  assert.equal(entry.validTo, "2027-02-28");
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 780, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 780, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-26", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-26", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2027-01-09", "swim").intervals, []);
  assert.equal(exceptions.length, 16);
});

test("Lahti parser fails closed without the exit rule", () => {
  const html = `<main><p>– ma-pe 6.00-20.00</p></main>`;
  assert.throws(() => parseLahtiPool(html, source, "fi-lahden-uimahalli"), /Lahti swim exit rule/u);
});

test("Lahti parser fails closed after the edition window", () => {
  // February is claimed (C 1117 r9); March is not.
  assert.equal(parseLahtiPool(lahtiHtml,
    { ...source, checkedAt: "2027-02-28T10:00:00Z" }, "fi-lahden-uimahalli").hours[0].validTo,
    "2027-02-28");
  const late = { ...source, checkedAt: "2027-03-01T10:00:00Z" };
  assert.throws(() => parseLahtiPool(lahtiHtml, late, "fi-lahden-uimahalli"), /needs review for the next edition/u);
});

// Kivimaa (C r13): exception list spans Dec-May with no February row,
// so Kivimaa runs to 2027-02-28. Lahden/Nastolan/Saksalan joined it
// in C 1117 r9 (own lists below); each hall's pin is per-venue.
const kivimaaHtml = `<main>
<p>Uintiaika päättyy puoli tuntia kassan sulkemisen jälkeen. Hallista poistuttava 1 h kassan sulkemisen jälkeen.</p>
<h2>Sisäänpääsyajat</h2><ul>
<li>ma-ke klo 6–20</li><li>to-pe klo 13–20</li><li>la-su klo 8–14</li></ul>
<h2>Poikkeusaukioloajat</h2><ul>
<li>6.12. suljettu</li><li>23.12. kassa suljetaan klo 16</li>
<li>24.12. suljettu</li><li>25.12. suljettu</li>
<li>31.12. kassa suljetaan klo 16</li><li>1.1. suljettu</li><li>6.1. suljettu</li>
<li>25.3. kassa suljetaan klo 16</li><li>26.3. suljettu</li>
<li>30.4. kassat suljetaan klo 16</li><li>1.5. suljettu</li><li>6.5. suljettu</li></ul>
<h3>Kivimaan uimahallin poikkeuksellinen aukioloaika su 20.12.</h3>
<p>Kassa suljetaan klo 11.30</p></main>`;

test("Kivimaa February gate is per-venue, spring rows pinned exact", () => {
  const { hours: [swim, entry], exceptions } = parseLahtiPool(kivimaaHtml, source, "fi-kivimaan-uimahalli");
  assert.equal(swim.validTo, "2027-02-28");
  assert.equal(entry.validTo, "2027-02-28");
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1200 }]);
  assert.deepEqual(swim.week[3], [{ start: 780, end: 1230 }]);
  assert.deepEqual(entry.week[6], [{ start: 480, end: 840 }]);
  assert.equal(findException(exceptions, "2026-12-26", "swim").unconfirmed, true);
  assert.equal(exceptions.some(i => i.from >= "2027-02-01"), false);
  // The pin is per-venue: Kivimaa's list is not Nastola's list
  // (26.12/29.3 missing), so a sibling parse throws instead of
  // borrowing Kivimaa's February proof.
  assert.throws(() => parseLahtiPool(kivimaaHtml, source, "fi-nastolan-uimahalli"),
    /exceptions changed/u);
  // Edition gate: 28.2 still parses, 1.3 throws (March not claimed).
  assert.equal(parseLahtiPool(kivimaaHtml,
    { ...source, checkedAt: "2027-02-28T10:00:00Z" }, "fi-kivimaan-uimahalli").hours[0].validTo, "2027-02-28");
  assert.throws(() => parseLahtiPool(kivimaaHtml,
    { ...source, checkedAt: "2027-03-01T10:00:00Z" }, "fi-kivimaan-uimahalli"),
    /needs review for the next edition/u);
  // A new February row in the list, a moved spring row, an opens row,
  // or a February event notice below the list all throw.
  assert.throws(() => parseLahtiPool(kivimaaHtml.replace(
    "<li>25.3. kassa suljetaan klo 16</li>",
    "<li>15.2. suljettu</li><li>25.3. kassa suljetaan klo 16</li>"),
    source, "fi-kivimaan-uimahalli"), /exceptions changed/u);
  assert.throws(() => parseLahtiPool(kivimaaHtml.replace(
    "25.3. kassa suljetaan klo 16", "24.3. kassa suljetaan klo 16"),
    source, "fi-kivimaan-uimahalli"), /exceptions changed/u);
  assert.throws(() => parseLahtiPool(kivimaaHtml.replace(
    "<li>6.5. suljettu</li>", "<li>6.5. suljettu</li><li>17.5. halli aukeaa klo 12</li>"),
    source, "fi-kivimaan-uimahalli"), /exceptions changed/u);
  assert.throws(() => parseLahtiPool(kivimaaHtml.replace(
    "aukioloaika su 20.12.", "aukioloaika su 14.2."),
    source, "fi-kivimaan-uimahalli"), /February exception/u);
});

// Lahden/Nastolan/Saksalan February gates (C 1117 r9): each hall's
// Dec-May exception list has no February row, so each runs to
// 2027-02-28 with its full list pinned; swim = entry + 30 min.
const nastolaHtml = `<main>
<p>Uintiaika päättyy puoli tuntia kassan sulkemisen jälkeen. Hallista poistuttava 1 h kassan sulkemisen jälkeen.</p>
<h2>Sisäänpääsyajat</h2><ul>
<li>ma klo 6-20</li><li>ti klo 13-20</li><li>ke klo 6-20</li>
<li>to klo 13-20</li><li>pe klo 6-20</li><li>la klo 8-14</li><li>su klo 12-18</li></ul>
<h2>Poikkeusaukioloajat</h2><ul>
<li>6.12. suljettu</li><li>23.12. kassa suljetaan klo 16</li>
<li>24.12. suljettu</li><li>25.12. suljettu</li><li>26.12. suljettu</li>
<li>31.12. kassa suljetaan klo 16</li><li>1.1. suljettu</li><li>6.1. suljettu</li>
<li>25.3. kassa suljetaan klo 16</li><li>26.3. suljettu</li><li>29.3. suljettu</li>
<li>30.4. kassat suljetaan klo 16</li><li>1.5. suljettu</li><li>6.5. suljettu</li></ul>
<h3>Nastolan uimahallin tunnelmauinnit</h3>
<p>perjantai 18.12. klo 17-20, maanantai 21.12. klo 6-9</p></main>`;
const saksalaHtml = nastolaHtml
  .replace("<li>ma klo 6-20</li><li>ti klo 13-20</li><li>ke klo 6-20</li>\n<li>to klo 13-20</li><li>pe klo 6-20</li><li>la klo 8-14</li><li>su klo 12-18</li>",
    "<li>ma klo 13-20</li><li>ti-to klo 6-20</li><li>pe klo 13-20</li><li>la-su klo 12-18</li>")
  .replace("Nastolan uimahallin tunnelmauinnit", "Saksalan uimahallin tunnelmauinti")
  .replace("perjantai 18.12. klo 17-20, maanantai 21.12. klo 6-9", "ke 23.12. klo 6-9");

test("Lahti trio February gates are per-venue, full lists pinned exact", () => {
  const cases = [
    ["fi-lahden-uimahalli", lahtiHtml, [810, 1200], [660, 1020]],
    ["fi-nastolan-uimahalli", nastolaHtml, [360, 1200], [480, 840]],
    ["fi-saksalan-uimahalli", saksalaHtml, [780, 1200], [720, 1080]],
  ];
  for (const [id, html, monEntry, satEntry] of cases) {
    const { hours: [swim, entry], exceptions } = parseLahtiPool(html, source, id);
    assert.equal(swim.validTo, "2027-02-28", id);
    assert.equal(entry.validTo, "2027-02-28", id);
    assert.deepEqual(entry.week[0], [{ start: monEntry[0], end: monEntry[1] }], id);
    assert.deepEqual(swim.week[0], [{ start: monEntry[0], end: monEntry[1] + 30 }], id);
    assert.deepEqual(entry.week[5], [{ start: satEntry[0], end: satEntry[1] }], id);
    assert.equal(exceptions.some(i => i.from >= "2027-02-01"), false, id);
    // Edition gate: 28.2 parses, 1.3 throws (March not claimed).
    assert.equal(parseLahtiPool(html,
      { ...source, checkedAt: "2027-02-28T10:00:00Z" }, id).hours[0].validTo, "2027-02-28", id);
    assert.throws(() => parseLahtiPool(html,
      { ...source, checkedAt: "2027-03-01T10:00:00Z" }, id),
      /needs review for the next edition/u, id);
    // A new February row, a moved spring row, or a February event
    // notice below the list all throw.
    assert.throws(() => parseLahtiPool(html.replace(
      "<li>25.3. kassa suljetaan klo 16</li>",
      "<li>15.2. suljettu</li><li>25.3. kassa suljetaan klo 16</li>"),
      source, id), /exceptions changed/u, id);
    assert.throws(() => parseLahtiPool(html.replace(
      "25.3. kassa suljetaan klo 16", "24.3. kassa suljetaan klo 16"),
      source, id), /exceptions changed/u, id);
    assert.throws(() => parseLahtiPool(html.replace("</main>",
      "<p>Poikkeuksellinen aukiolo 14.2. ilmoitetaan myöhemmin.</p></main>"),
      source, id), /February exception/u, id);
  }
  // Per-venue specifics: Lahden 26.12 stays unconfirmed (unlisted),
  // Nastolan/Saksalan 26.12 is a listed closure; Lahden 9.1 closed.
  const lahden = parseLahtiPool(lahtiHtml, source, "fi-lahden-uimahalli");
  assert.equal(findException(lahden.exceptions, "2026-12-26", "swim").unconfirmed, true);
  assert.deepEqual(findException(lahden.exceptions, "2027-01-09", "entry").intervals, []);
  for (const [id, html] of [["fi-nastolan-uimahalli", nastolaHtml],
                            ["fi-saksalan-uimahalli", saksalaHtml]]) {
    const parsed = parseLahtiPool(html, source, id);
    assert.deepEqual(findException(parsed.exceptions, "2026-12-26", "swim").intervals, [], id);
    // Dropping the 29.3 spring row breaks the full-list pin.
    assert.throws(() => parseLahtiPool(
      html.replace("<li>29.3. suljettu</li>", ""), source, id),
      /exceptions changed/u, id);
  }
  // Dropping Lahden's 17.5 late-opening row breaks its pin too.
  assert.throws(() => parseLahtiPool(lahtiHtml.replace(
    "<li>17.5. halli aukeaa klo 16 ( alakoulujen kisat)</li>", ""),
    source, "fi-lahden-uimahalli"), /exceptions changed/u);
});

test("Kuopio parser rejects a non-Kuopio venue", () => {
  assert.throws(() => parseKuopioPool(lahtiHtml, source, "fi-lahden-uimahalli"), /Not a Kuopio pool/u);
});

// ------------------------------------------------------------------ Kuopio
const kuntolaaksoHtml = `<main>
<h2>Aukioloajat</h2>
<p>Avoinna ma – pe klo 6.00 – 21.00.</p>
<p>(Kassa palvelee klo 6.00 – 20.00, uinti- ja kuntosaliaika klo 20.30 asti, hallista poistuttava klo 21.00 mennessä)</p>
<p>Avoinna la – su klo 9.00 – 19.00.</p>
<p>(Kassa palvelee klo 9.00 – 18.00, uinti- ja kuntosaliaika klo 18.30 asti, hallista poistuttava klo 19.00 mennessä)</p>
<h2>Poikkeus aikataulut</h2>
<p>Pe 4.12. – Ma 7.12.2026, poikkeusaukioloajoista johtuen ei Wibittiä altaassa.</p>
<p>To 17.12.2026, ilmainen joulu-uinti!</p>
<p>Ke 23.12.2026 jouluaaton aatto, avoinna klo 6.00–14.00. Kassa palvelee klo 6.00–13.00, uinti- ja kuntosaliaika klo 13.30 asti, hallista poistuttava klo 14.00 mennessä.</p>
<p>To 24.12.– Pe 25.12.2026, jouluaatto ja joulupäivä: SULJETTU.</p>
<p>La 26.12.2026, Tapaninpäivä: avoinna klo 9.00–19.00. Kassa palvelee klo 9.00–18.00, uinti- ja kuntosaliaika klo 18.30 asti, hallista poistuttava klo 19.00 mennessä.</p>
<p>To 31.12.2026, uudenvuoden aatto: avoinna klo 6.00–14.00. Kassa palvelee klo 6.00–13.00, uinti- ja kuntosaliaika klo 13.30 asti, hallista poistuttava klo 14.00 mennessä.</p>
<p>Pe 1.1.2027, uudenvuodenpäivä: SULJETTU.</p>
<p>Ke 6.1.2027, loppiainen: avoinna klo 9.00–19.00. Kassa palvelee klo 9.00–18.00, uinti- ja kuntosaliaika klo 18.30 asti, hallista poistuttava klo 19.00 mennessä.</p></main>`;

test("Kuopio parser applies the Kuntolaakso prose week and dated exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseKuopioPool(kuntolaaksoHtml, source, "fi-kuntolaakson-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1110 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1200 }]);
  assert.deepEqual(entry.week[5], [{ start: 540, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 810 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 360, end: 780 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 540, end: 1110 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 810 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 540, end: 1110 }]);
  assert.equal(exceptions.length, 14);
});

// Lippumäki lines verified live 2026-12-12 (kuopio.fi). Week 3/2027 is
// 18.–24.1: open through Sun 17.1, unconfirmed 18.–24.1 (exact closure
// day unpublished), closed 25.–31.1. Expected rows are byte-equal to the
// catalogue seed rows (23.12–6.1) plus the conditional January rows the
// coordinator seeds with the validTo 2027-01-31 extension.
const lippumakiHtml = `<main>
<h2>Uimahallin aukioloajat</h2>
<p>MA, KE, PE klo 8–22 (kassa auki klo 8–21)</p>
<p>TI, TO klo 6–22 (kassa auki klo 6–21)</p>
<p>LA, SU klo 8–21 (kassa auki klo 8–20)</p>
<p>Uintiaika jatkuu 30 min kassan sulkemisen jälkeen. Arkisin hallista on poistuttava 22.00 mennessä ja viikonloppuisin 21.00 mennessä.</p>
<h2>Poikkeusaikataulut:</h2>
<p>Ke 23.12.2026, jouluaaton aatto: Avoinna klo 8.00–14.00. Kassa ja kuntosali palvelee klo 8.00–13.00, uintiaika klo 13.30 asti, hallista poistuttava klo 14.00 mennessä.</p>
<p>To 24.12.– pe 25.12.2026, jouluaatto ja joulupäivä: SULJETTU.</p>
<p>La 26.12.2026, Tapaninpäivä: Avoinna klo 13.00–21.00. Kassa ja kuntosali palvelee klo 13.00–20.00, uintiaika klo 20.30 asti, hallista poistuttava klo 21.00 mennessä.</p>
<p>To 31.12.2026, uudenvuoden aatto: avoinna klo 6.00–14.00. Kassa ja kuntosali palvelee klo 6.00–13.00, uintiaika klo 13.30 asti, hallista poistuttava klo 14.00 mennessä.</p>
<p>Pe 1.1.2027, uudenvuodenpäivä: SULJETTU.</p>
<p>Ke 6.1.2027, loppiainen: Avoinna klo 13.00–21.00. Kassa ja kuntosali palvelee klo 13.00–20.00, uintiaika klo 20.30 asti, hallista poistuttava klo 21.00 mennessä.</p>
<p>Uimahalli suljetaan remontin ajaksi viikolla 3 (2027), ja se avautuu asiakkaille viimeistään 1.7.2027.</p></main>`;

test("Kuopio parser: Lippumäki open through 17.1, unconfirmed week 3, closed 25.–31.1", () => {
  const { hours: [swim, entry], exceptions } = parseKuopioPool(lippumakiHtml, source, "fi-lippumaen-uimahalli");
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(entry.validTo, "2027-01-31");
  assert.deepEqual(swim.week, [
    [{ start: 480, end: 1290 }], [{ start: 360, end: 1290 }], [{ start: 480, end: 1290 }],
    [{ start: 360, end: 1290 }], [{ start: 480, end: 1290 }], [{ start: 480, end: 1230 }],
    [{ start: 480, end: 1230 }],
  ]);
  assert.deepEqual(entry.week, [
    [{ start: 480, end: 1260 }], [{ start: 360, end: 1260 }], [{ start: 480, end: 1260 }],
    [{ start: 360, end: 1260 }], [{ start: 480, end: 1260 }], [{ start: 480, end: 1200 }],
    [{ start: 480, end: 1200 }],
  ]);
  const seedRows = kind => [
    { from: "2026-12-23", to: "2026-12-23", kind, intervals: [{ start: 480, end: kind === "swim" ? 810 : 780 }] },
    { from: "2026-12-24", to: "2026-12-24", kind, intervals: [] },
    { from: "2026-12-25", to: "2026-12-25", kind, intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind, intervals: [{ start: 780, end: kind === "swim" ? 1230 : 1200 }] },
    { from: "2026-12-31", to: "2026-12-31", kind, intervals: [{ start: 360, end: kind === "swim" ? 810 : 780 }] },
    { from: "2027-01-01", to: "2027-01-01", kind, intervals: [] },
    { from: "2027-01-06", to: "2027-01-06", kind, intervals: [{ start: 780, end: kind === "swim" ? 1230 : 1200 }] },
  ];
  const januaryRows = kind => [
    ...[18, 19, 20, 21, 22, 23, 24].map(day => (
      { from: `2027-01-${day}`, to: `2027-01-${day}`, kind, unconfirmed: true })),
    ...[25, 26, 27, 28, 29, 30, 31].map(day => (
      { from: `2027-01-${day}`, to: `2027-01-${day}`, kind, intervals: [] })),
  ];
  assert.equal(JSON.stringify(exceptions), JSON.stringify([
    ...seedRows("swim"), ...januaryRows("swim"),
    ...seedRows("entry"), ...januaryRows("entry"),
  ]));
  // No closure/unconfirmed row before week 3: 12.–17.1 stays standing week.
  assert.equal(exceptions.some(item => item.from >= "2027-01-12" && item.from <= "2027-01-17"), false);
  assert.throws(() => parseKuopioPool(
    lippumakiHtml.replace("viikolla 3 (2027)", "viikolla 2 (2027)"),
    source, "fi-lippumaen-uimahalli"), /Lippumäki renovation closure/u);
});

// -------------------------------------------------------------------- Pori
const poriHtml = `<main>
<p>Uintiaika päättyy puoli tuntia ennen sulkemisaikaa.</p>
<p>Lipunmyynti sulkeutuu tuntia ennen sulkemisaikaa. Kassa on auki laitoksen sulkemiseen saakka, mutta lipunmyynti päättyy tuntia ennen sulkemista.</p>
<h2>Aukioloajat</h2><ul>
<li>ma-ke klo 6.00-20.30</li><li>to klo 10.00-22.00</li><li>pe klo 6.00-20.30</li>
<li>la klo 6.00-18.00</li><li>su klo 10.00-17.00</li></ul>
<h2>Poikkeavat aukioloajat</h2>
<h2>Yhteystiedot</h2></main>`;

test("Pori parser applies the -30 min swim / -60 min entry offsets and leaves holidays unconfirmed", () => {
  const { hours: [swim, entry], exceptions } = parsePoriPool(poriHtml, source, "fi-porin-keskustan-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1200 }]);
  assert.deepEqual(swim.week[3], [{ start: 600, end: 1290 }]);
  assert.deepEqual(swim.week[5], [{ start: 360, end: 1050 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 990 }]);
  assert.deepEqual(entry.week[3], [{ start: 600, end: 1260 }]);
  assert.equal(findException(exceptions, "2026-12-24", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "entry").unconfirmed, true);
  assert.equal(exceptions.length, 14);
});

test("Pori parser throws when an exception line appears", () => {
  const changed = poriHtml.replace("<h2>Yhteystiedot</h2>", "<p>24.12. suljettu</p><h2>Yhteystiedot</h2>");
  assert.throws(() => parsePoriPool(changed, source, "fi-porin-keskustan-uimahalli"), /Pori exception needs review/u);
});

// ----------------------------------------------------------------- Tampere
const hervantaHtml = `<main>
<p>Sisäänpääsy loppuu 1 tunti 15 minuuttia ennen uimahallin sulkemisaikaa. Altailta täytyy lähteä pois 30 minuuttia ennen uimahallin sulkemista.</p>
<h2>Aukiolot:</h2><ul>
<li>Maanantai: 13.00-17.00</li><li>Tiistai: 6.00-21.00</li>
<li>Keskiviikko: 6.00-21.00</li><li>Torstai: 6.00-21.00</li>
<li>Perjantai: 6.00-21.00</li><li>Lauantai: 12.00-18.00</li>
<li>Sunnuntai: 10.00-18.00</li></ul>
<h2>Aukiolot 14.12. - 31.12.2026:</h2><ul>
<li>Maanantai: 13.00-21.00</li><li>Tiistai: 6.00-21.00</li>
<li>Keskiviikko: 6.00-21.00</li><li>Torstai: 6.00-21.00</li>
<li>Perjantai: 6.00-21.00</li><li>Lauantai: 10.00-18.00</li>
<li>Sunnuntai: 10.00-18.00</li></ul>
<h2>Poikkeusaukioloajat</h2><ul>
<li>23.12.2026 6.00–18.00</li>
<li>jouluaatto 24.12.2026 suljettu</li>
<li>joulupäivä 25.12.2026 suljettu</li>
<li>tapaninpäivä 26.12.2026 suljettu</li>
<li>uudenvuodenaatto 31.12.2026 6.00–18.00</li>
<li>uudenvuodenpäivä 1.1.2027 suljettu</li>
<li>loppiainen 6.1.2027 10.00–18.00</li></ul></main>`;

test("Tampere parser applies the Hervanta week, the 14–31.12 override (incl. Sat 19.12) and dated exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseTamperePool(hervantaHtml, source, "fi-hervannan-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 780, end: 990 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 1050 }]);
  assert.deepEqual(entry.week[0], [{ start: 780, end: 945 }]);
  assert.deepEqual(entry.week[1], [{ start: 360, end: 1185 }]);
  assert.deepEqual(findException(exceptions, "2026-12-14", "swim").intervals, [{ start: 780, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-14", "entry").intervals, [{ start: 780, end: 1185 }]);
  assert.deepEqual(findException(exceptions, "2026-12-19", "swim").intervals, [{ start: 600, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-19", "entry").intervals, [{ start: 600, end: 1005 }]);
  assert.deepEqual(findException(exceptions, "2026-12-21", "swim").intervals, [{ start: 780, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 1050 }]);
  assert.equal(exceptions.length, 22);
});

// --------------------------------------------------------------- Jyväskylä
const aaltoalvariHtml = `<main>
<p>Su 6.12. itsenäisyyspäivänä uimahallit AaltoAlvari ja Wellamo suljettu.</p>
<p>Pe 18.12. uimahallit AaltoAlvari ja Wellamo suljettu, henkilökunnan koulutuspäivä.</p>
<p>Ke 23.12. joulun aatonaatto 6.00–14.30 AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 13.00.</p>
<p>To 24.12. jouluaatto, AaltoAlvari ja Wellamo suljettu.</p>
<p>Pe 25.12. joulupäivä, AaltoAlvari ja Wellamo suljettu.</p>
<p>La 26.12. Tapaninpäivä (toinen joulupäivä), AaltoAlvari ja Wellamo suljettu.</p>
<p>To 31.12. uudenvuodenaatto klo 6.00–14.30, AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 13.00.</p>
<p>Pe 1.1.2027 uudenvuodenpäivä, AaltoAlvari ja Wellamo suljettu.</p>
<p>Ke 6.1.2027 loppiainen AaltoAlvari klo 10–18.30 ja Wellamo suljettu. Kassapalvelut suljetaan klo 17.00.</p>
<h2>Aukioloajat</h2><ul>
<li>maanantai klo 6–21</li><li>tiistai klo 6–21</li>
<li>keskiviikko klo 6-21, kuntosali aukeaa keskiviikkoisin klo 9</li>
<li>torstai klo 6–21</li><li>perjantai klo 6–21</li>
<li>lauantai klo 10-18.30</li><li>sunnuntai klo 10-18.30</li></ul>
<p>Sisäänpääsy loppuu ja kassapalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemisaikaa. Allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa ja pesuhuoneista on poistuttava 15 minuuttia ennen sulkeutumista. Uinti- ja kuntosaliaika pukeutumisineen kolme tuntia.</p></main>`;

test("Jyväskylä parser applies the AaltoAlvari week and the shared dated exceptions, with 6.1 open", () => {
  const { hours: [swim, entry], exceptions } = parseJyvaskylaPool(aaltoalvariHtml, source, "fi-aaltoalvari");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1080 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1170 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-18", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 840 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 360, end: 780 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 840 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, [{ start: 600, end: 1020 }]);
  assert.equal(exceptions.length, 16);
});

test("Jyväskylä parser closes Wellamo on 6.1", () => {
  const { exceptions } = parseJyvaskylaPool(aaltoalvariHtml, source, "fi-wellamo");
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, []);
});

test("Hervanta accepts the revised headings but stops at the last published regular week", () => {
  const page = hervantaHtml.replace("Aukiolot:", "Aukioloajat 7.12. - 13.12.2026:")
    .replace("Aukiolot 14.", "Aukioloajat 14.");
  const parse = (input, checkedAt) => parseTamperePool(input, { ...source, checkedAt }, "fi-hervannan-uimahalli");
  const checkedAt = "2026-12-31T21:59:00Z";
  assert.ok(parse(page, checkedAt).hours.every(group => group.validTo === "2026-12-31"));
  assert.throws(() => parse(page, "2026-12-31T22:00:00Z"), /next edition/u);
  assert.throws(() => parse(page.replace("13.12.","15.12."), checkedAt), /override/u);
  assert.throws(() => parse(page.replace("Tiistai: 6.00", "Tiistai: 7.00"), checkedAt), /override/u);
});

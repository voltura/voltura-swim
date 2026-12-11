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
<li>25.3. kassa suljetaan klo 16</li><li>26.3. suljettu</li>
<li>30.4. kassat suljetaan klo 16</li><li>1.5. suljettu</li><li>6.5. suljettu</li>
<li>9.1. suljettu ( Lahden uimaseuran uintikisat)</li></ul></main>`;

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
  assert.equal(swim.validTo, "2027-01-31");
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 780, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 780, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-26", "swim").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2027-01-09", "swim").intervals, []);
  assert.equal(exceptions.length, 16);
});

test("Lahti parser fails closed without the exit rule", () => {
  const html = `<main><p>– ma-pe 6.00-20.00</p></main>`;
  assert.throws(() => parseLahtiPool(html, source, "fi-lahden-uimahalli"), /Lahti swim exit rule/u);
});

test("Lahti parser fails closed after the edition window", () => {
  const late = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseLahtiPool(lahtiHtml, late, "fi-lahden-uimahalli"), /needs review for the next edition/u);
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

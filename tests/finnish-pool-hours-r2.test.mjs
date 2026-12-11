import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  katariinaPoolUrl, parseKatariinaPool,
  pikkuSaimaaPoolUrl, parsePikkuSaimaaPool,
  seinajokiPoolUrl, parseSeinajokiPool,
  someroPoolUrl, parseSomeroPool,
  wintteriPoolUrl, parseWintteriPool,
  savitaipalePoolUrl, parseSavitaipalePool,
  kiteePoolUrl, parseKiteePool,
  ilomantsiPoolUrl, parseIlomantsiPool,
  luumakiPoolUrl, parseLuumakiPool,
} from "../scripts/finnish-pool-hours-r2.mjs";
import { finnishRound2PoolIds } from "../scripts/finnish-pool-hours-r2-registry.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce the lines captured from the live raw HTML 2026-12-09
// (see ~/workspace/voltura-swim-work/raw-html-validation-2026-12-09/).
// Katariina and Kitee are UNVALIDATED: kotka.fi is unreachable from the
// validation VM and kitee.fi serves a JS shell with no hours — their
// fixtures still reproduce the 2026-12-08 research notes.
const katariinaHtml = `<main>
<p>Aukioloajat Ma-ti klo 6.30–21.00 Ke klo 12.00–20.00 To-pe klo 6.30–21.00 La-su klo 11.00–18.00</p>
<p>Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista. Kuntosali suljetaan 45 min ennen uimahallin sulkeutumista. Arkisin omalla rannekkeella pääsee kulkemaan sisälle jo 30 min ennen kassojen avautumista (pl.keskiviikko).</p>
<h3>Poikkeusaukioloajat 2026:</h3>
<p>6.12. Suljettu (Itsenäisyyspäivä)</p>
<p>24.12.-25.12. Suljettu (Jouluaatto ja joulupäivä)</p>
<p>26.12. klo 11-18 (Tapaninpäivä)</p>
<p>Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.</p></main>`;

const pikkuSaimaaHtml = `<main>
<p>Lipunmyynti lopetetaan 30 min ennen uintiajan päättymistä, uintiaika on 2 h.</p>
<p>Aukioloajat (uintiaika)</p>
<ul><li>ma klo 6.00-19.45</li><li>ti klo 13.30-19.45</li><li>ke klo 6.00-19.45</li><li>to klo 13.30-19.45</li><li>pe klo 6.00-19.45</li><li>la klo 11.00-17.00</li><li>su klo 11.00-17.00</li></ul>
<p>ke 23.12.-25.12. joulutauko, suljettu</p><p>to 31.12. Uudenvuodenaatto klo 13.30-18.00</p><p>pe 1.1.2027 Uudenvuodenpäivä , suljettu</p>
<p>Kuntosali</p><p>Varatut ajat yleisövuoroilla ke 9.9. alkaen:</p><p>ke klo 10.00-12.45</p></main>`;

const seinajokiHtml = `<main>
<p>Uimahallin ja kuntosalin aukioloajat</p>
<p>Maanantai, keskiviikko, perjantai</p>
<p>8–21, sisään 20.15 asti</p>
<p>Tiistai, torstai</p>
<p>6.30–20.15, sisään 19.30 asti</p>
<p>Lauantai, sunnuntai</p>
<p>10–18, sisään 17.15 asti</p>
<p>Muutoksia aukioloaikoihin</p>
<p>Liikuntapaikkojen kiinniolopäivät 2026 (pdf)</p>
<p>Liikuntapaikkojen kiinniolopäivät 2027 (pdf)</p>
<p>2026</p>
<p>Pe 11.12. klo 18-20 Kynttiläuinti ja Kauneimmat Joululaulut. Huom. Hyppytorni ja vesiliukumäki eivät ole käytössä tapahtuman aikana.</p>
<p>Ke 23.12. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.</p>
<p>To 24.- la 26.12. Uimahalli-Urheilutalo suljettu, joulu</p>
<p>To 31.12. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.</p>
<p>2027</p>
<p>Pe 1.1. Uimahalli-Urheilutalo suljettu, uudenvuodenpäivä</p>
<p>Ti 5.1. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.</p>
<p>Ke 6.1. Uimahalli-Urheilutalo suljettu, loppiainen</p>
<p>To 25.3. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.</p>
<p>Pe 26.- ma 29.3. Uimahalli-Urheilutalo suljettu, pääsiäinen</p>
<p>Pe 30.4. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.</p>
<p>La 1.5. Uimahalli-Urheilutalo suljettu, vappu</p>
<p>Ke 5.5. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.</p>
<p>To 6.5. Uimahalli-Urheilutalo suljettu, helatorstai</p>
<p>Liikuntapaikkojen kiinniolopäivät vuonna 2026</p></main>`;

const someroHtml = `<main>
<p>Uimahallin aukioloajat</p>
<p>Maanantai</p><p>12.00-21.00</p>
<p>Tiistai, keskiviikko ja perjantai</p><p>6.00-21.00*</p>
<p>*Huom! Kulku uimahalliin klo 6.00-8.00 vain ennakkoon ostetulla sarjarannekkeella.</p>
<p>Torstai</p><p>9.00-21.00</p>
<p>Lauantai ja sunnuntai</p><p>12.00-18.00</p>
<p>Poikkeusaukioloajat</p>
<p>Vappu 2026</p>
<p>Vappuaatto to 30.4. uimahalli suljetaan klo 16.00</p>
<p>Vappu pe 1.5. uimahalli on suljettu</p>
<p>Helatorstai 2026</p>
<p>Helatorstai 14.5.2026 uimahalli on suljettu</p>
<p>Uimahallin kesäsulku</p>
<p>Uimahallin kesähuolto alkaa ma 8.6.2026. Kesähuollon päättymisajankohta ilmoitetaan myöhemmin.</p>
<p>Uimahallin asiakaspalvelun ja kahvion aukioloajat</p>
<p>maanantai</p>
<p>tiistai, keskiviikko ja perjantai</p>
<p>torstai</p>
<p>lauantai ja sunnuntai</p>
<p>Kulku uimahalliin klo 6.00-8.00 vain ennakkoon ostetulla sarjarannekkeella.</p>
<p>Lipunmyynti päättyy 30 minuuttia ennen asiakaspalvelun sulkemisaikaa.</p>
<p>Asiakaspalvelu / allastila suljetaan 30 minuuttia ennen sulkemisaikaa.</p></main>`;

const wintteriHtml = `<main>
<p>Aukiolot</p>
<p>Ma: 8:00–21:30</p><p>Ti: 6:00–21:30</p><p>Ke: 12:00–21:30</p><p>To: 6:00–21:30</p><p>Pe: 8:00–21:30</p><p>La: 9:00–17:30</p><p>Su: 12:00–17:30</p>
<p>Poikkeusaukiolot</p>
<p>ma, ti klo 8.00-19.30</p><p>ke klo 9.30-19.30</p><p>to, pe klo 8.00-19.30</p><p>la klo 8.45-16.00</p><p>su klo 11.45-16.00</p>
<p>Lipunmyynnin ollessa suljettuna, uimaan pääsee ainoastaan sarjarannekkeella.</p>
<p>Uintiaika allasosastolla on 2 tuntia.</p>
<p>Allasosasto sulkee 30 min ennen aukiolon päättymistä.</p>
<p>Uimahalli auki poikkeusajoin syksy 2026:</p>
<p>26.12. 12.00 - 17.30</p>
<p>Uimahalli suljettu:</p>
<p>23.-25.12. Joulunaika</p>
<p>31.12. Uudenvuodenaatto</p>
<p>1.1. Uudenvuodenpäivä</p></main>`;

const savitaipaleHtml = `<main>
<p>Savitaipaleen uimahallin aukioloajat 31.8.2026-13.6.2027</p>
<ul><li>Maanantai klo 15.00-19.00</li><li>Tiistai klo 6.00 - 9.00</li><li>Keskiviikko klo 15.00 - 20.00</li><li>Torstai klo 6.00 - 9.00</li><li>Perjantai klo 15.00 - 19.00</li><li>Lauantai klo 12.00 - 18.00</li></ul>
<p>Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa. Uintiaika on 1,5 tuntia.</p>
<p>to-pe 24.-25.12.2026 suljettu, joulu</p>
<p>la 26.12.2026 tapaninpäivä, avoinna klo 12-16</p>
<p>pe 1.1.2026 suljettu, uudenvuodenpäivä</p>
<p>ke 6.1.2027 suljettu, loppiainen</p>
<p>pe 26.3.2027 suljettu, pitkäperjantai</p>
<p>ma 29.3.2027 suljettu, 2.pääsiäispäivä</p>
<p>la 1.5.2027 suljettu, vappu</p>
<p>to 6.5.2027 suljettu, helatorstai</p></main>`;

const kiteeHtml = `<main>
<p>Ma–to 14.30–20</p>
<p>Aamu-uinti ti ja to 6.15–8</p>
<p>La 11–17</p>
<p>Su suljettu</p>
<p>Perjantain yleisövuoro on suljettu loppuvuoden 2026 henkilöstövajeen vuoksi.</p>
<p>Lipunmyynti päättyy klo 19.00 arkisin.</p>
<p>Allas suljetaan 30 minuuttia ennen sulkemisaikaa.</p>
<p>24.12. suljettu</p><p>25.12. suljettu</p><p>26.12. suljettu</p><p>1.1.2027 suljettu</p></main>`;

const ilomantsiHtml = `<main>
<p>Uimahallin aukioloajat 14.9.2026-9.5.2027</p>
<p>ma, ke, pe 14.00-20.00 ti ja to 7.00-14.00 la 11.00-17.00</p>
<p>Jouluviikolla avoinna: ma 21.12. klo 14.00-20.00 ti 22.12. klo 7.00-14.00 ke 23.12. klo 14.00-18.00 (lipun myynti sulkeutuu klo 17.00) to ja pe 24.-25.12. suljettu la 26.12. klo 11.00-17.00</p>
<p>Suljettu itsenäisyyspäivänä, uudenvuodenpäivänä, loppiaisena, vapunpäivänä ja helatorstaina.</p>
<p>Uimahallia huolletaan 11.1.-17.1.2027 (suljettu)</p>
<p>Uintiaika on 1½ h. Lipunmyynti päättyy tuntia ennen uimahallin sulkeutumista. Suljemme allasosaston 30 min ja saunatilat 15 min ennen aukioloajan päättymistä.</p></main>`;

const luumakiHtml = `<main>
<h2>YLEISET VUOROT 2026</h2>
<p>MAANANTAI, TIISTAI, KESKIVIIKKO, TORSTAI klo 14.00 - 19.00</p>
<p>PERJANTAI klo 10.00 - 17.00</p>
<p>LAUANTAI klo 8.30 - 13.00</p>
<p>SUNNUNTAI klo 10.00 - 14.00</p>
<p>Noudata aikataulua! Jos vuoro alkaa klo 10, mene pukuhuoneeseen aikaisintaan klo 10! Poistu pukuhuoneesta vuoron loppumisajankohtaan mennessä.</p></main>`;

test("URL helpers map the nine round-2 venues", () => {
  assert.equal(katariinaPoolUrl("fi-kotkan-uimala-katariina"), "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/");
  assert.equal(pikkuSaimaaPoolUrl("fi-uimahalli-pikkusaimaa"), "https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/");
  assert.equal(seinajokiPoolUrl("fi-seinajoen-uimahalli"), "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/");
  assert.equal(someroPoolUrl("fi-someron-uimahalli-loiske"), "https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/aukioloajat/");
  assert.equal(wintteriPoolUrl("fi-wintterin-uimahalli"), "https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli");
  assert.equal(savitaipalePoolUrl("fi-savitaipaleen-uimahalli"), "https://savitaipale.fi/uimahalli");
  assert.equal(kiteePoolUrl("fi-kiteen-uimahalli-vespeli"), "https://www.kitee.fi/vespeli");
  assert.equal(ilomantsiPoolUrl("fi-ilomantsin-uimahalli"), "https://www.ilomantsi.fi/vapaa-aika/liikunta/uimahalli/");
  assert.equal(luumakiPoolUrl("fi-luumaen-palvelukeskuksen-allasosasto"), "https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto");
  assert.equal(katariinaPoolUrl("fi-karhulan-uimahalli"), undefined);
  assert.deepEqual(finnishRound2PoolIds, [
    "fi-kotkan-uimala-katariina",
    "fi-uimahalli-pikkusaimaa",
    "fi-seinajoen-uimahalli",
    "fi-someron-uimahalli-loiske",
    "fi-wintterin-uimahalli",
    "fi-savitaipaleen-uimahalli",
    "fi-kiteen-uimahalli-vespeli",
    "fi-ilomantsin-uimahalli",
    "fi-luumaen-palvelukeskuksen-allasosasto",
  ]);
});

test("Katariina applies the -30 min swim offset and the eve-rule 18:00 closes", () => {
  const { hours: [swim], exceptions } = parseKatariinaPool(katariinaHtml, source, "fi-kotkan-uimala-katariina");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 720, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1050 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim"), { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 390, end: 1050 }]);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Katariina throws when the exit-rule guard changes", () => {
  assert.throws(() => parseKatariinaPool(katariinaHtml.replace("30 min ennen", "20 min ennen"), source, "fi-kotkan-uimala-katariina"), /Katariina exit rule/);
  assert.throws(() => parseKatariinaPool(katariinaHtml.replace("Aukioloajat Ma-ti", "Aukiolo Ma-ti"), source, "fi-kotkan-uimala-katariina"), /Katariina week not found/);
});

test("PikkuSaimaa week is swim time; entry ends 30 min earlier; 31.12 short day", () => {
  const { hours: [swim, entry], exceptions } = parsePikkuSaimaaPool(pikkuSaimaaHtml, source, "fi-uimahalli-pikkusaimaa");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1185 }]);
  assert.deepEqual(swim.week[1], [{ start: 810, end: 1185 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1020 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1155 }]);
  assert.deepEqual(entry.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 810, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, [{ start: 810, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-26", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Seinäjoki encodes printed hours as swim hours and printed entry cutoffs", () => {
  const { hours: [swim, entry], exceptions } = parseSeinajokiPool(seinajokiHtml, source, "fi-seinajoen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 1215 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1080 }]);
  assert.deepEqual(entry.week[0], [{ start: 480, end: 1215 }]);
  assert.deepEqual(entry.week[1], [{ start: 390, end: 1170 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 1035 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 480, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 480, end: 1035 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 390, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Somero applies the -30 min swim offset; no Christmas exceptions are published", () => {
  const { hours: [swim], exceptions } = parseSomeroPool(someroHtml, source, "fi-someron-uimahalli-loiske");
  assert.deepEqual(swim.week[0], [{ start: 720, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 540, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-25", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Wintteri parses the verbatim week, ticket-sales week and 26.12 exception", () => {
  const { hours: [swim, entry], exceptions } = parseWintteriPool(wintteriHtml, source, "fi-wintterin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 720, end: 1260 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1020 }]);
  assert.deepEqual(swim.week[6], [{ start: 720, end: 1020 }]);
  assert.deepEqual(entry.week[0], [{ start: 480, end: 1170 }]);
  assert.deepEqual(entry.week[2], [{ start: 570, end: 1170 }]);
  assert.deepEqual(entry.week[5], [{ start: 525, end: 960 }]);
  assert.deepEqual(entry.week[6], [{ start: 705, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 1020 }]);
  assert.equal(findException(exceptions, "2026-12-26", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, []);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
});

test("Savitaipale handles Sunday closed, the 26.12 free swim and the 1.1 typo", () => {
  const { hours: [swim], exceptions } = parseSavitaipalePool(savitaipaleHtml, source, "fi-savitaipaleen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 900, end: 1110 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 510 }]);
  assert.deepEqual(swim.week[2], [{ start: 900, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 930 }]);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  // Out-of-window 2027 exceptions are allow-listed but never emitted.
  assert.equal(exceptions.some(item => item.from >= "2027-02-01"), false);
});

test("Kitee closes Friday, ends the edition 2027-01-01, and keeps morning swims", () => {
  const { hours: [swim], exceptions } = parseKiteePool(kiteeHtml, source, "fi-kiteen-uimahalli-vespeli");
  assert.deepEqual(swim.week[0], [{ start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 375, end: 450 }, { start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[3], [{ start: 375, end: 450 }, { start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[4], []);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(swim.week[6], []);
  assert.equal(swim.validTo, "2027-01-01");
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.throws(() => parseKiteePool(kiteeHtml, { url: source.url, checkedAt: "2027-01-02T09:00:00Z" }, "fi-kiteen-uimahalli-vespeli"), /needs review for the next edition/);
});

test("Ilomantsi encodes the Christmas week, the 23.12 ticket cutoff and the maintenance closure", () => {
  const { hours: [swim, entry], exceptions } = parseIlomantsiPool(ilomantsiHtml, source, "fi-ilomantsin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 420, end: 810 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[0], [{ start: 840, end: 1140 }]);
  assert.deepEqual(entry.week[1], [{ start: 420, end: 780 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 840, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 840, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-11", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-17", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-14", "entry").intervals, []);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
});

test("Ilomantsi throws when the Christmas week drifts from the normal week", () => {
  assert.throws(() => parseIlomantsiPool(ilomantsiHtml.replace("ma 21.12. klo 14.00-20.00", "ma 21.12. klo 12.00-20.00"), source, "fi-ilomantsin-uimahalli"), /drifted from normal week/);
});

test("Luumäki week is the swim week with no offset", () => {
  const { hours: [swim], exceptions } = parseLuumakiPool(luumakiHtml, source, "fi-luumaen-palvelukeskuksen-allasosasto");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1140 }]);
  assert.deepEqual(swim.week[4], [{ start: 600, end: 1020 }]);
  assert.deepEqual(swim.week[5], [{ start: 510, end: 780 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 840 }]);
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(findException(exceptions, "2026-12-25", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
});

test("Teuva image transcription is kept and records the 21.12–4.1 closure", () => {
  const text = readFileSync(new URL("./fixtures/teuva-christmas-2026.txt", import.meta.url), "utf8");
  for (const day of ["21.12.2026", "24.12.2026", "31.12.2026", "1.1.2027", "4.1.2027"]) {
    assert.match(text, new RegExp(day.replaceAll(".", "\\.") + ": Suljettu"));
  }
  assert.match(text, /5\.1\.2027: Suljetaan klo 18/);
  assert.match(text, /6\.1\.2027: Suljettu \(Loppiainen/);
});

test("Savitaipale corroborates the free swim and only closes New Year with explicit 2027 evidence", () => {
  const page = savitaipaleHtml.replace("tapaninpäivä,", "tapaninpäivän maksuton uinti,")
    .replace("</main>", "<p>La 26.12. kunta tarjoaa maksuttoman yleisöuinnin klo 12-16.</p></main>");
  const parse = input => parseSavitaipalePool(input,source,"fi-savitaipaleen-uimahalli").exceptions;
  assert.equal(findException(parse(page), "2027-01-01", "swim").unconfirmed, true);
  assert.deepEqual(findException(parse(page.replace("1.1.2026", "1.1.2027")), "2027-01-01", "swim").intervals, []);
  assert.throws(() => parse(page.replace("yleisöuinnin klo 12-16", "yleisöuinnin klo 12-18")), /Christmas/u);
});

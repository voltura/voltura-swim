import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  katariinaPoolUrl, parseKatariinaPool,
  pikkuSaimaaPoolUrl, parsePikkuSaimaaPool,
  seinajokiPoolUrl, parseSeinajokiPool,
  someroPoolUrl, parseSomeroPool, vierumakiPoolUrl, parseVierumakiPool,
  wintteriPoolUrl, parseWintteriPool,
  savitaipalePoolUrl, parseSavitaipalePool,
  kiteePoolUrl, parseKiteePool,
  ilomantsiPoolUrl, parseIlomantsiPool,
  luumakiPoolUrl, parseLuumakiPool,
  parseIlopisaraPool, parseSampolaPool,
  parseKiuruvesiPool, parsePieksamakiPool,
  parseLinnoitusPool, parseTanhuvaaraPool,
  parseHyvinkaaPool, parseKirkkonummiPool, parseRajamakiPool, parseNeidonkeidasPool,
  parseVihtiPool, parseSaukkoPool, parseHollolaPool, parseHeinolaPool,
  parseHuittinenPool, parseKokemakiPool, parseMerikarviaPool,
  parseKannusPool, parseLiperiPool, parseOutokumpuPool, parseKuortanePool, parseKiannonPool,
  parseVeteliPool, parseLylynPool, parseTropiclandiaPool, parseKeuruuClosure, parseIvaloClosure,
  siilashalliPoolUrl, parseSiilashalliPool,
  karkolaPoolUrl, parseKarkolaPool, lieksaPoolUrl, parseLieksaPool,
  parseTervakoskiPool, parseManttaPool, parseVuokattiPool,
  parseKaarinaPool, parseKangasalaPool, parseNivalaPool, parseOrimattilaPool, parsePyhajarviPool, parseOulainenPool,
  kuhmoPoolUrl, parseKuhmoPool, louhiPoolUrl, parseLouhiPool,
} from "../scripts/finnish-pool-hours-r2.mjs";
import { finnishRound2PoolIds } from "../scripts/finnish-pool-hours-r2-registry.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce the lines captured from the live raw HTML 2026-12-09
// (see ~/workspace/voltura-swim-work/raw-html-validation-2026-12-09/).
// Katariina is UNVALIDATED: kotka.fi is unreachable from the validation
// VM; its fixture still reproduces the 2026-12-08 research notes. Kitee
// was validated live 2026-12-12 (hours subpage + Friday-closure news).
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
<p>Ma 21.12. kynttiläuinti klo 15 - 19, normaali uimahallimaksu.</p>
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
  <p>VesPelin aukioloajat:</p>
  <p>VesPelin perjantain yleisövuoro suljettu loppuvuoden ajan - Uutiset - kitee.fi</p>
  <p>Ma-To klo 14.30 -20.00</p>
  <p>Aamu-uinnit: Ti ja To klo 6.15 - 8.00</p>
  <p>La klo 11.00 -17.00</p>
  <p>Su SULJETTU</p>
  <p>Vesijuoksu</p>
  <p>Ma klo 12.00 -13-15, Ke klo 12.00-13.15 ja Pe klo 12.00-13.15</p>
  <p>Lipunmyynti uimahalliin arkisin klo 19.00 saakka ja kuntosalille klo 19.45 saakka.</p>
  <p>Altaalta poistuttava puoli tuntia ennen sulkemisaikaa, peseytymis- ja pukutiloista sulkemisaikaan mennessä.</p></main>`;
  const kiteeClosureHtml = `<main>
  <p>VesPelin perjantain yleisövuoro on suljettu henkilöstöresurssien puutteen vuoksi 23.10. alkaen klo 14.30–20.00. Järjestely jatkuu loppuvuoden 2026 ajan. Poikkeuksena on perjantai 30.10., jolloin yleisövuoro järjestetään normaalisti.</p></main>`;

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
  assert.equal(kiteePoolUrl("fi-kiteen-uimahalli-vespeli"), "https://www.kitee.fi/vespelin-aukioloajat");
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

const someroParentHtml = `<main>
<p>Someron uimahalli Loiske</p>
<p>Lauantaina 12.12.2026 Suljettu, asiakaspalvelu avoinna klo 9.00-17.30 (säästöpankki uinnit 2026)</p>
<p>Keskiviikkona 23.12.2026 Suljetaan klo 16.00, asiakaspalvelu sulkeutuu klo 15.30 (jouluaaton aatto)</p>
<p>Torstai 24.12.2026 Suljettu (jouluaatto)</p>
<p>Perjantai 25.12.2026 Suljettu (joulupäivä)</p>
<p>Lauantai 26.12.2026 Suljettu (tapaninpäivä)</p>
<p>Torstaina 31.12.2026 Suljetaan klo 16.00, asiakaspalvelu sulkeutuu klo 15.30 (uudenvuoden aatto)</p>
<p>Perjantaina 1.1.2027 Suljettu (uudenvuoden päivä)</p>
<p>Keskiviikkona 6.1.2027 Suljettu (loppiainen)</p></main>`;

test("Somero applies the -30 min swim offset and the parent-page Christmas exceptions", () => {
  const { hours: [swim], exceptions } = parseSomeroPool(someroHtml, source, "fi-someron-uimahalli-loiske", someroParentHtml);
  assert.deepEqual(swim.week[0], [{ start: 720, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 540, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-12", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-12", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 930 }]);
  assert.equal(findException(exceptions, "2026-12-23", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 540, end: 930 }]);
  assert.equal(findException(exceptions, "2026-12-31", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.throws(() => parseSomeroPool(someroHtml, source, "fi-someron-uimahalli-loiske"), /Somero Christmas page missing/);
  assert.throws(() => parseSomeroPool(someroHtml, source, "fi-someron-uimahalli-loiske",
    someroParentHtml.replace("24.12.2026 Suljettu", "24.12.2026 Avoinna")), /Somero exception/);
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
  // 21.12 candle swim: unconfirmed, never the normal Monday session.
  assert.equal(findException(exceptions, "2026-12-21", "swim").unconfirmed, true);
  assert.throws(() => parseSavitaipalePool(
    savitaipaleHtml.replace("kynttiläuinti klo 15 - 19", "kynttiläuinti klo 15 - 20"),
    source, "fi-savitaipaleen-uimahalli"), /21\.12 candle/u);
  // February gate: season heading + Dec-May exception list with no
  // February row carry the edition to 2027-02-28; spring rows are
  // allow-listed but never emitted, and a February row throws.
  assert.equal(swim.validTo, "2027-02-28");
  assert.equal(exceptions.some(item => item.from >= "2027-02-01"), false);
  assert.throws(() => parseSavitaipalePool(
    savitaipaleHtml.replace("</main>", "<p>ma 15.2.2027 suljettu, talviloma</p></main>"),
    source, "fi-savitaipaleen-uimahalli"), /unlisted dated line "ma 15\.2\.2027/u);
  assert.throws(() => parseSavitaipalePool(
    savitaipaleHtml.replace("31.8.2026-13.6.2027", "31.8.2026-31.1.2027"),
    source, "fi-savitaipaleen-uimahalli"), /season heading/u);
  assert.equal(parseSavitaipalePool(savitaipaleHtml,
    { ...source, checkedAt: "2027-02-28T10:00:00Z" },
    "fi-savitaipaleen-uimahalli").hours[0].validTo, "2027-02-28");
  assert.throws(() => parseSavitaipalePool(savitaipaleHtml,
    { ...source, checkedAt: "2027-03-01T10:00:00Z" },
    "fi-savitaipaleen-uimahalli"), /needs review/u);
});

test("Kitee closes Friday, ends the edition 2026-12-31, and keeps morning swims", () => {
  const { hours: [swim], exceptions } = parseKiteePool(kiteeHtml, source, "fi-kiteen-uimahalli-vespeli", kiteeClosureHtml);
  assert.deepEqual(swim.week[0], [{ start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 375, end: 450 }, { start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[3], [{ start: 375, end: 450 }, { start: 870, end: 1170 }]);
  assert.deepEqual(swim.week[4], []);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 990 }]);
  assert.deepEqual(swim.week[6], []);
  assert.equal(swim.validTo, "2026-12-31");
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  for (const day of ["2026-12-23", "2026-12-24", "2026-12-26", "2026-12-31"]) {
    assert.equal(findException(exceptions, day, "swim").unconfirmed, true, day);
  }
  assert.equal(exceptions.some(item => item.from >= "2027-01-01"), false);
  assert.throws(() => parseKiteePool(kiteeHtml, source, "fi-kiteen-uimahalli-vespeli"), /Friday closure page missing/);
  assert.throws(() => parseKiteePool(kiteeHtml, source, "fi-kiteen-uimahalli-vespeli",
    kiteeClosureHtml.replace("loppuvuoden 2026", "loppuvuoden 2027")), /Kitee Friday closure/);
  assert.throws(() => parseKiteePool(kiteeHtml.replace("<p>La klo", "<p>Pe klo 14.30 -20.00</p><p>La klo"),
    source, "fi-kiteen-uimahalli-vespeli", kiteeClosureHtml), /Kitee Saturday not found/);
  assert.throws(() => parseKiteePool(kiteeHtml.replace("</main>", "<p>24.12. suljettu</p></main>"),
    source, "fi-kiteen-uimahalli-vespeli", kiteeClosureHtml), /Christmas\/New Year notice/);
  assert.throws(() => parseKiteePool(kiteeHtml, { url: source.url, checkedAt: "2027-01-01T09:00:00Z" },
    "fi-kiteen-uimahalli-vespeli", kiteeClosureHtml), /needs review for the next edition/);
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

test("Luumäki week is the swim week with no offset, capped at the seeded 22.12 proof", () => {
  const id = "fi-luumaen-palvelukeskuksen-allasosasto";
  const { hours: [swim], exceptions } = parseLuumakiPool(luumakiHtml, source, id);
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1140 }]);
  assert.deepEqual(swim.week[4], [{ start: 600, end: 1020 }]);
  assert.deepEqual(swim.week[5], [{ start: 510, end: 780 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 840 }]);
  // Seed/collector mismatch closed (worker-c-1117-r1 flag): the
  // "YLEISET VUOROT 2026" week has no Christmas/2027 proof, so the
  // parser itself stops at 2026-12-22 instead of editionUntil
  // 2027-01-31 — on every path, not only the municipal-winter
  // wrapper. No holiday exception is invented past the cap.
  assert.equal(swim.validTo, "2026-12-22");
  assert.deepEqual(exceptions, []);
  // A refresh after the cap throws fail-closed (last-good kept),
  // and a page flipped to a 2027 heading throws for review instead
  // of silently rolling the 2026 week into January.
  assert.throws(() => parseLuumakiPool(luumakiHtml,
    { ...source, checkedAt: "2026-12-23T09:00:00Z" }, id), /next edition/);
  assert.throws(() => parseLuumakiPool(
    luumakiHtml.replace("YLEISET VUOROT 2026", "YLEISET VUOROT 2027"), source, id),
    /Luumäki shifts heading/);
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

const ilopisaraHtml = `<main>
<h2>Jäähallit ja luistelupaikat</h2><p>23.-25.12.2026 JÄÄHALLIT OVAT SULJETTU</p>
<h2>Uimahalli Ilopisara</h2>
<p>Ahlströminkatu 11, 78250 Varkaus</p>
<p>Uimahallissa järjestetään ohjattuja vesijumppia, koulujen uinninopetusta, lasten uimakouluja, vauvauintia ja tekniikkakursseja aikuisille.</p>
<p>Vesiliikuntaseurat hyödyntävät hallia myös uimahallin aukioloaikojen ulkopuolella.</p>
<p>Poikkeukselliset aukioloajat</p>
<table>
<tr><td>22.12.</td> <td>suljetaan klo 18.00</td></tr>
<tr><td>23.-26.12.</td> <td>SULJETTU</td></tr>
<tr><td>30.12.</td> <td>suljetaan klo 18.00</td></tr>
<tr><td>31.12.2026-1.1.2027</td> <td>SULJETTU</td></tr>
<tr><td>6.1.</td> <td>avoinna klo 10.00-16.00</td></tr>
<tr><td>30.1.</td> <td><strong>UINTIKILPAILUT</strong><br>allas-ja saunaosastot <strong>suljettu</strong>kuntosali ja kahvio avoinna klo 15.30 saakka</td></tr>
<tr><td>25.3.</td> <td>suljetaan klo 18.00</td></tr>
<tr><td>26.3.</td> <td>SULJETTU</td></tr>
<tr><td>27.-29.3.</td> <td>avoinna klo 10.00-16.30</td></tr>
</table>
<p>31.8.2026 - 25.4.2027</p>
<table>
<tr><td>UIMAHALLIMaanantai10.00 - 19.30</td></tr>
<tr><td>Tiistai</td> <td>06.30 - 19.30</td></tr>
<tr><td>Keskiviikko</td> <td>10.00 - 19.30</td></tr>
<tr><td>Torstai</td> <td>06.30 - 19.30</td></tr>
<tr><td>Perjantai</td> <td>10.00 - 19.30</td></tr>
<tr><td>Lauantai</td> <td>10.00 - 16.00</td></tr>
<tr><td>Sunnuntai</td> <td>10.00 -16.00</td></tr>
</table>
<table><tr><td>KUNTOSALIMaanantai08.00 - 20.00</td></tr></table>
</main>`;

const sampolaHtml = `<main>
<h2>Aukioloajat</h2>
<div>Liput &amp; kahvio</div><div>13-20</div><div>13-20</div><div>13-20</div><div>13-20</div><div>11-18</div><div>11-17</div><div>11-17</div>
<div>Allasosasto</div><div>13-20</div><div>13-20</div><div>13-20</div><div>13-20</div><div>11-18</div><div>11-17</div><div>11-17</div>
<div>Aamu-uinnit</div><div>-</div><div>6-8</div><div>-</div><div>6-8</div><div>-</div><div>-</div><div>-</div>
<div>Vauva- ja perheuinti</div><div>-</div><div>-</div><div>-</div><div>-</div><div>-</div><div>-</div><div>9-11</div>
<div>Kuntosali</div><div>5-22</div><div>5-22</div><div>5-22</div><div>5-22</div><div>5-22</div><div>5-22</div><div>5-22</div>
<p>Aamu-uinti loppuu 7.45. Hallista täytyy olla ulkona 8.00.</p>
<p>Uintiaika loppuu 30 min ennen hallin sulkeutumista.</p>
<h2>Joulun ja uudenvuoden poikkeusaukioloajat</h2>
<p>6.12. Suljettu</p>
<p>23.12. Avoinna 11.00 - 17.00</p>
<p>24. - 25.12. Suljettu</p>
<p>26. - 27.12. Avoinna 11.00 - 17.00</p>
<p>31.12. Avoinna 11.00 - 17.00</p>
<p>1.1. Suljettu</p>
<p>6.1. Avoinna 11.00 - 17.00</p>
</main>`;
const sampolaHinnastoHtml = `<main><p>Lipunmyynti loppuu tuntia ennen ja uintiaika puoli tuntia ennen hallin sulkeutumista.</p></main>`;

test("Ilopisara scopes to its section; printed hours are swim hours; Christmas closed 23-26.12", () => {
  const { hours: [swim], exceptions } = parseIlopisaraPool(ilopisaraHtml, source, "fi-varkauden-uimahalli-ilopisara");
  assert.deepEqual(swim.week[0], [{ start: 600, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 960 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-22", "swim").intervals, [{ start: 390, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-30", "swim").intervals, [{ start: 600, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2027-01-30", "swim").intervals, []);
  assert.equal(exceptions.some(item => item.unconfirmed), false);
  assert.throws(() => parseIlopisaraPool(ilopisaraHtml.replace("23.-26.12.", "24.-26.12."), source, "fi-varkauden-uimahalli-ilopisara"), /Ilopisara 23-26.12/);
});

test("Sampola applies -30 swim / -60 entry, morning swim to 7.45, published Christmas", () => {
  const { hours: [swim, entry], exceptions } = parseSampolaPool(sampolaHtml, source, "fi-vesiliikuntakeskus-sampola", sampolaHinnastoHtml);
  assert.deepEqual(swim.week[0], [{ start: 780, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 465 }, { start: 780, end: 1170 }]);
  assert.deepEqual(swim.week[4], [{ start: 660, end: 1050 }]);
  assert.deepEqual(swim.week[6], [{ start: 660, end: 990 }]);
  assert.deepEqual(entry.week[0], [{ start: 780, end: 1140 }]);
  assert.deepEqual(entry.week[1], [{ start: 780, end: 1140 }]);
  assert.deepEqual(entry.week[5], [{ start: 660, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 660, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 660, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-27", "swim").intervals, [{ start: 660, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 660, end: 990 }]);
  assert.equal(exceptions.some(item => item.unconfirmed), false);
  assert.throws(() => parseSampolaPool(sampolaHtml, source, "fi-vesiliikuntakeskus-sampola", "<main></main>"), /ticket cutoff/);
  assert.throws(() => parseSampolaPool(sampolaHtml.replace("24. - 25.12. Suljettu", "24.12. Suljettu"), source, "fi-vesiliikuntakeskus-sampola", sampolaHinnastoHtml), /Sampola 24-25.12/);
});

const kiuruvesiHtml = `<main>
<h2>UIMAHALLIN AUKIOLOAJAT</h2>
<p>MA 15.00 – 21.00</p><p>TI 15.00 – 21.00</p><p>KE 15.00 – 21.00</p>
<p>TO 15.00-21.00</p><p>PE 15.00-21.00</p><p>LA 10-15</p><p>SU SULJETTU</p>
<p>Kassa avoinna arkisin klo 15-20 ja lauantaisin klo 10-14.</p>
<p>Uintiaika päättyy arkisin klo 20.30 ja lauantaisin klo 14.30.</p>
<p>La 19.12. on uimahallin viimeinen lauantain aukiolopäivä klo 10–15, kassa klo 10–14. Tämän jälkeen joulukuun lauantait uimahalli suljettu.</p>
<p>Viikolla 51 päättyvät syyskauden aamu-uinnit ja aamuvesijumpat. Viimeinen aamu-uintipäivä on pe 18.12. klo 6.45–8.00 ja aamuvesijumppa klo 7.10–7.30.</p>
<p>TIAamu-uinti klo 6.45-8.00</p><p>PEAamu-uinti klo 6.45-8.00</p>
</main>`;

const pieksamakiHtml = `<main>
<h1>Aukioloajat</h1><p>PIEKSÄMÄEN UIMAHALLI</p><p>SYKSY</p>
<img src="https://sport.pieksamaki.fi/wp-content/uploads/2026/08/syksy2026_Aukiolo.png">
<p>Lipunmyynnin aukioloaikojen ulkopuolisina aikoina kuntosalille ja allasosastolle kulkemiseen tarvitset ennalta ostetut lipputuotteet.</p>
<p>Poikkeukset aukioloajoissa</p><p>LIPUNMYYNTI</p><p>ALLASOSASTO</p>
<p>ke 23.12.</p><p>12:00 – 17:00</p><p>12:00 – 18:00</p>
<p>to 24.12 Jouluaatto</p><p>SULJETTU</p><p>SULJETTU</p>
<p>pe 25.12. Joulupäivä</p><p>SULJETTU</p><p>SULJETTU</p>
<p>la 26.12. Tapaninpäivä</p><p>12:00 – 17:00</p><p>12:00 – 18:00</p>
<p>to 31.12.</p><p>12:00 – 17:00</p><p>12:00 – 18:00</p>
<p>pe 1.1. Uudenvuodenpäivä</p><p>SULJETTU</p><p>SULJETTU</p>
</main>`;

test("Kiuruvesi: Sat 26.12 closed proven, weekday Christmas unconfirmed, morning swim ends 18.12", () => {
  const { hours, exceptions } = parseKiuruvesiPool(kiuruvesiHtml, source, "fi-kiuruveden-uimahalli");
  const [swim, entry, morning] = hours;
  assert.deepEqual(swim.week[0], [{ start: 900, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 870 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[0], [{ start: 900, end: 1200 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 840 }]);
  assert.equal(morning.label, "Aamu-uinti");
  assert.equal(morning.validTo, "2026-12-18");
  assert.deepEqual(morning.week[1], [{ start: 405, end: 480 }]);
  assert.deepEqual(morning.week[4], [{ start: 405, end: 480 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "entry").intervals, []);
  for (const day of ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-06"]) {
    assert.equal(findException(exceptions, day, "swim").unconfirmed, true, day);
    assert.equal(findException(exceptions, day, "entry").unconfirmed, true, day);
  }
  const later = parseKiuruvesiPool(kiuruvesiHtml,
    { url: source.url, checkedAt: "2026-12-20T00:00:00Z" }, "fi-kiuruveden-uimahalli");
  assert.deepEqual(later.hours.map(item => item.label), ["Yleisöuinti", "Kassa"]);
  assert.throws(() => parseKiuruvesiPool(
    kiuruvesiHtml.replace("joulukuun lauantait uimahalli suljettu", "joulukuun lauantait auki"),
    source, "fi-kiuruveden-uimahalli"), /December Saturdays/);
});

test("Pieksämäki: image-anchored week to 2026-12-31, text exceptions, no unconfirmed", () => {
  const { hours: [swim, entry], exceptions } = parsePieksamakiPool(pieksamakiHtml, source, "fi-pieksamaen-uimahalli");
  assert.equal(swim.validTo, "2026-12-31");
  assert.equal(entry.validTo, "2026-12-31");
  assert.deepEqual(swim.week[0], [{ start: 720, end: 1110 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1110 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1050 }]);
  assert.deepEqual(entry.week[1], [{ start: 720, end: 1080 }]);
  assert.deepEqual(entry.week[6], [{ start: 720, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 720, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "entry").intervals, []);
  assert.equal(exceptions.some(item => item.unconfirmed), false);
  assert.throws(() => parsePieksamakiPool(
    pieksamakiHtml.replace("syksy2026_Aukiolo.png", "kevat2027_Aukiolo.png"),
    source, "fi-pieksamaen-uimahalli"), /image changed/);
});

const linnoitusHtml = `<main>
<p>Poikkeusaukioloajat 2026 (ulkoaltaiden aukiolo ilmoitettu suluissa)</p>
<p>5.12. Lauantai 9.00-14.00 (10.00-13.00)</p><p>6.12. Sunnuntai SULJETTU</p>
<p>23.12. Keskiviikko 6.30-14.00 (9.00-13.00)</p><p>24.-26.12. to-la SULJETTU</p>
<p>31.12. Torstai 6.30-14.00 (9.00-13.00)</p><p>1.1. Perjantai SULJETTU</p>
<p>Aukioloajat</p>
<p>ma 12.00-21.00</p><p>ti-pe 6.30-21.00</p><p>la 11.00-19.00</p><p>su 10.00-17.00</p>
<p>Ulkoallasalueen aukioloajat (säävaraus)</p>
<p>ma 14.00-20.00</p><p>ti-pe 9.00-20.00</p><p>la 12.00-18.00</p><p>su 11.00-16.00</p>
<p>Kassa suljetaan tuntia ennen hallin sulkemista.</p>
<p>Uintiaika on kaksi tuntia ja se päättyy 30 min ennen sulkemisaikaa.</p>
</main>`;

const tanhuvaaraHtml = `<main>
<p>Aukioloajat:</p>
<p>Ma-pe klo 16:00-20:30</p><p>La klo 12:00-20:00</p><p>Su klo 11:00-17:30</p>
<p>Joulunajan aukioloajat:</p>
<p>to 24.12. klo 10:00-16:00</p><p>pe 25.12. klo 12:00-20:00</p><p>la 26.12. klo 12:00-20:00</p>
<p>Vuodenvaihteen aukioloajat:</p>
<p>To 31.12. klo 11:00-17:30</p><p>Pe 1.1.2027 klo 11:00-17:30</p>
<p>Kynttiläuinnit:</p>
<p>ke 23.12. klo 19.15-20.30 (altailta poistuminen 20.30)</p>
<p>Sport Spa suljettuna 11.-12.1.2027 huoltotöiden vuoksi.</p>
<p>Uintiaika päättyy 30 minuuttia ennen sulkemista.</p>
</main>`;

test("Linnoitus: hall week minus swim/entry cutoffs, Christmas closed, 6.1 unconfirmed", () => {
  const { hours: [swim, entry], exceptions } = parseLinnoitusPool(linnoitusHtml, source, "fi-linnoituksen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 720, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1110 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 990 }]);
  assert.deepEqual(entry.week[0], [{ start: 720, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 390, end: 810 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 390, end: 780 }]);
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, [], day);
  }
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "entry").unconfirmed, true);
  assert.throws(() => parseLinnoitusPool(
    linnoitusHtml.replace("24.-26.12. to-la SULJETTU", "24.-26.12. to-la auki"),
    source, "fi-linnoituksen-uimahalli"), /Linnoitus Christmas/);
});

test("Tanhuvaara: open Christmas, 23.12 candle swim to 20:30, 6.1 unconfirmed, maintenance closure", () => {
  const { hours, exceptions } = parseTanhuvaaraPool(tanhuvaaraHtml, source, "fi-tanhuvaara-sport-spa");
  assert.equal(hours.length, 1);
  assert.deepEqual(hours[0].week[0], [{ start: 960, end: 1200 }]);
  assert.deepEqual(hours[0].week[5], [{ start: 720, end: 1170 }]);
  assert.deepEqual(hours[0].week[6], [{ start: 660, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 600, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 720, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, [{ start: 660, end: 1020 }]);
  // Byte-equal to the catalogue seed row: standing Wed opening 16:00,
  // candle swim extends pool exit to 20:30 (normal swim ends 20:00).
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim"),
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 960, end: 1230 }] });
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2027-01-11", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-12", "swim").intervals, []);
  assert.throws(() => parseTanhuvaaraPool(
    tanhuvaaraHtml.replace("ke 23.12. klo 19.15-20.30 (altailta poistuminen 20.30)", "ke 23.12. klo 19.15-20.00"),
    source, "fi-tanhuvaara-sport-spa"), /Tanhuvaara candle swim/u);
});

const hyvinkaaHtml = `<main><p>Teerimäenkatu 6, 05900 Hyvinkää</p><p>Aukioloajat</p>
<p>Ma, ti, to &amp; pe klo 6.30-21.00</p><p>Ke klo 12.30-21.00</p><p>La-su klo 10.30-19.00</p>
<p>Uintiaika päättyy 30 min ennen uimalan sulkemista.</p><p>Kassa suljetaan 1 h ennen uimalan sulkemista.</p>
<p>Ulkoaltaat (pl. ulkokylmäallas) on suljettu.</p><p>Poikkeusaukioloajat</p>
<p>24.12.2026 Jouluaatto klo 10.30-19.00 (18.00)</p><p>25.12.2026 Joulupäivä klo 10.30-19.00 (18.00)</p>
<p>26.12.2026 Tapaninpäivä klo 10.30-19.00 (18.00)</p><p>31.12.2026 Uudenvuodenaatto klo 6.30-21.00 (20.00)</p>
<p>1.1.2027 Uudenvuodenpäivä klo 10.30.19.00 (18.00)</p><p>6.1.2027 Loppiainen klo 10.30-19.00 (18.00)</p></main>`;
{
  const { hours: [swim, entry], exceptions } = parseHyvinkaaPool(hyvinkaaHtml, source, "fi-hyvinkaan-sveitsin-uimala");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 750, end: 1230 }]);
  assert.deepEqual(entry.week[5], [{ start: 630, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 750, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 630, end: 1110 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "entry").intervals, [{ start: 630, end: 1080 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, [{ start: 630, end: 1110 }]);
  assert.equal(exceptions.some(item => item.unconfirmed), false);
  assert.throws(() => parseHyvinkaaPool(hyvinkaaHtml.replace("(18.00)</p><p>25.12", "(17.00)</p><p>25.12"), source, "fi-hyvinkaan-sveitsin-uimala"), /kassa close drifted/);
}

const kirkkonummiHtml = `<main><p>Gesterbyntie 41, 02400 Kirkkonummi</p><p>Aukioloajat</p>
<p>Ma 7.00 – 21.00</p><p>Ti 6.00 – 21.00</p><p>Ke 10.00 – 21.00</p><p>To 6.00 – 21.00</p>
<p>Pe 7.00 – 21.00</p><p>La 10.00 – 18.00</p><p>Su 10.00 – 18.00</p>
<p>Kassa sulkeutuu tuntia ennen hallin sulkeutumista. Uintiaika päättyy puolituntia ennen hallin sulkeutumista.</p>
<p>Poikkeavat aukioloajat</p><p>23.12. Vuosihuolto SULJETTU</p><p>24.–25.12. Jouluaatto ja -päivä SULJETTU</p>
<p>26.12. Tapaninpäivä 10.00–18.00</p><p>31.12. Uudenvuodenaatto 6.00–15.00 (kassa sulkeutuu klo 14.00)</p>
<p>1.1.2027 Uudenvuodenpäivä SULJETTU</p></main>`;
{
  const { hours: [swim, entry], exceptions } = parseKirkkonummiPool(kirkkonummiHtml, source, "fi-kirkkonummen-uimahalli");
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(entry.week[2], [{ start: 600, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, [{ start: 360, end: 840 }]);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
  assert.throws(() => parseKirkkonummiPool(kirkkonummiHtml.replace("Vuosihuolto SULJETTU", "Vuosihuolto auki"), source, "fi-kirkkonummen-uimahalli"), /exceptions changed/);
}

const rajamakiHtml = `<main><p>Aukioloajat</p><p>Voimassa 3.8.2026 alkaen</p><p>Aukioloajat</p>
<p>Maanantai, tiistai ja keskiviikko</p><p>6:00 – 21:00</p><p>Torstai</p><p>10:00 – 21:00</p>
<p>Perjantai</p><p>6:00 – 21:00</p><p>Lauantai ja sunnuntai</p><p>10:00 – 19:00</p>
<p>Allasosasto sulkeutuu 15 min. ennen uimahalli sulkeutumista.</p>
<p>Saunat käytössä vain allasosaston aukioloaikoina.</p><p>Poikkeusaukioloajat</p>
<p>24.12.2026</p><p>Jouluaatto</p><p>6:00 – 10:00</p>
<p>25 – 26.12.2026</p><p>Joulupäivät</p><p>Suljettu</p>
<p>31.12.2026</p><p>Uudenvuodenaatto</p><p>10:00 – 16:00</p>
<p>1.1.2027</p><p>Uudenvuodenpäivä</p><p>Suljettu</p></main>`;
{
  const { hours, exceptions } = parseRajamakiPool(rajamakiHtml, source, "fi-rajamaen-uimahalli");
  assert.equal(hours.length, 1);
  assert.deepEqual(hours[0].week[3], [{ start: 600, end: 1245 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 360, end: 585 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, []);
  assert.equal(findException(exceptions, "2027-01-06", "swim").unconfirmed, true);
  assert.throws(() => parseRajamakiPool(rajamakiHtml.replace("25 – 26.12.2026", "25.12.2026"), source, "fi-rajamaen-uimahalli"), /exception changed/);
}

const neidonkeidasHtml = `<main><p>Aukioloajat</p><p>Aukioloajat</p><p>31.8.2026 alkaen</p>
<p>ma klo 8.00 – 21.00</p><p>ti klo 6.00 – 21.00*</p><p>ke klo 6.00 – 21.00**</p>
<p>to klo 6.00 – 21.00**</p><p>pe klo 6.00 – 21.00**</p><p>la klo 10.00 – 18.00</p><p>su klo 10.00 – 18.00</p>
<p>* allastilat aukeavat klo 6.15</p><p>** allastilat aukeavat klo 6.15, kassa aukeaa klo 8.00</p>
<p>Kassa sulkeutuu tuntia ennen sulkemisaikaa, allastilat 15 min. ennen sulkemisaikaa.</p>
<p>Poikkeavat aukioloajat</p><p>ke 23.12. 6.00 – 18.00**</p><p>to 24.12. suljettu</p>
<p>pe 25.12. suljettu</p><p>to 31.12. 6.00 – 18.00**</p><p>pe 1.1. suljettu</p>
<p>ti 5.1. klo 6.00 – 18.00*</p><p>ke 6.1. klo 10.00 – 18.00</p>
<p>Runokatu 1, 08100 Lohja</p><p>31.8.2026 alkaen</p>
<p>ma klo 8.00 – 20.00</p><p>ti klo 6.00 – 20.00</p><p>ke klo 8.00 – 20.00</p>
<p>to klo 8.00 – 20.00</p><p>pe klo 8.00 – 20.00</p><p>la klo 10.00 – 17.00</p><p>su klo 10.00 – 17.00</p></main>`;
{
  const { hours: [swim, entry], exceptions } = parseNeidonkeidasPool(neidonkeidasHtml, source, "fi-virkistysuimala-neidonkeidas");
  assert.deepEqual(swim.week[1], [{ start: 375, end: 1245 }]);
  assert.deepEqual(entry.week[2], [{ start: 480, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 600, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "entry").intervals, [{ start: 360, end: 1020 }]);
  assert.equal(exceptions.some(item => item.unconfirmed), false);
  assert.throws(() => parseNeidonkeidasPool(neidonkeidasHtml.replace("ke 6.1. klo 10.00 – 18.00", "ke 6.1. suljettu"), source, "fi-virkistysuimala-neidonkeidas"), /exceptions changed/);
}

const vihtiHtml = `<main><p>Hiidenvedentie 3, 03100 Nummela</p>
<p>Yleisöuinti ja kassa ma 3.8.2026 – to 24.6.2027</p>
<p>Maanantai klo 13.00-19.30 ja kassa klo 13.00-19.00</p>
<p>Tiistai klo 6.00-8.00 ja 13.00-19.45 ja kassa klo 13.00-19.00</p>
<p>Keskiviikko klo 13.00-19.45 ja kassa klo 13.00-19.00</p>
<p>Torstai klo 6.00-8.00 ja 13.00-19.45 ja kassa klo 13.00-19.00</p>
<p>Perjantai klo 13.00-19.45 ja kassa klo 13.00-19.00</p>
<p>Lauantai klo 9.00-16.45 ja kassa klo 9.00-16.00</p>
<p>Sisään pääsee vain etukäteen ladatulla rannekkeella ma-ti ja to-pe klo 12.00-13.00</p>
<p>Sunnuntaisin uimahalli on suljettu yleisövuoroilta</p>
<p>Poikkeavat aukioloajat</p>
<p>ke 23.12. klo 10.00-15.00</p><p>to 24. – su 27.12. suljettu</p>
<p>to 31.12. klo 6.00-8.00 ja 10.00-15.00</p><p>pe 1.1. suljettu</p>
<p>ke 6.1. klo 10.00-17.00</p><p>to 25.3. klo 6.00-8.00 ja 12.00-17.00</p>
<p>pe 26.3. suljettu</p><p>ma 29.3. suljettu</p><p>pe 30.4. klo 12.00-15.00</p>
<p>la 1.5. suljettu</p><p>to 6.5. klo 10.00-17.00</p><p>to 24.6. klo 10.00-15.00</p></main>`;
{
  const { hours: [swim, entry], exceptions } = parseVihtiPool(vihtiHtml, source, "fi-vihdin-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 780, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 480 }, { start: 780, end: 1185 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[5], [{ start: 540, end: 960 }]);
  assert.deepEqual(findException(exceptions, "2026-12-27", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals,
    [{ start: 360, end: 480 }, { start: 600, end: 900 }]);
  assert.equal(findException(exceptions, "2026-12-23", "entry").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "swim").intervals[0].end, 1020);
  const trimmed=vihtiHtml.replace("<p>ke 23.12. klo 10.00-15.00</p><p>to 24. – su 27.12. suljettu</p>","");
  const current={...source,checkedAt:"2026-12-31T10:00:00Z"};
  assert.deepEqual(parseVihtiPool(trimmed,current,"fi-vihdin-uimahalli").exceptions,exceptions);
  assert.throws(()=>parseVihtiPool(trimmed,source,"fi-vihdin-uimahalli"),/exceptions changed/);
  assert.throws(()=>parseVihtiPool(trimmed.replace("ke 6.1. klo 10.00-17.00","ke 6.1. suljettu"),current,"fi-vihdin-uimahalli"),/exceptions changed/);
  assert.throws(() => parseVihtiPool(vihtiHtml.replace("ke 6.1. klo 10.00-17.00", "ke 6.1. suljettu"), source, "fi-vihdin-uimahalli"), /exceptions changed/);
}

test("Saukko, Hollola and Heinola hours anchor on official pages", () => {
const saukkoHtml=`<main><p>SAUKKO – Iisalmen uimahalli</p>
<p>Uimahallin ja kuntosalin aukioloajat</p><p>Joukolankatu 15, 74120 Iisalmi</p>
<p>maanantai klo 9–21</p><p>tiistai klo 6–21</p><p>keskiviikko klo 9–21</p>
<p>torstai klo 6–21</p><p>perjantai klo 9–21</p><p>lauantai klo 11–18</p><p>sunnuntai klo 11–18</p>
<p>Katso joulun ja uuden vuoden aukioloajat alempaa.</p>
<p>Uimahallin ja kuntosalin lipunmyynti sekä ovet sulkeutuvat tunti ennen sulkemisaikaa. Uintiaika päättyy puoli tuntia ennen sulkemisaikaa.</p>
<p>Kuntosali auki sarjarannekkeella joka päivä klo 5–23, paitsi keskiviikkoisin klo 6–23. Kuntosalin ulko-ovi sulkeutuu klo 22.30.</p>
<p>Joulun ja uuden vuoden aukioloajat</p><p>Joulun ja uuden vuoden aukioloajat</p>
<p>maanantai 21.12. klo 9–21</p><p>tiistai 22.12. klo 6–21</p><p>keskiviikko 23.12. klo 9–18</p>
<p>torstai 24.12. suljettu</p><p>perjantai 25.12. suljettu</p><p>lauantai 26.12. klo 11–18</p>
<p>sunnuntai 27.12. klo 11–18</p><p>maanantai 28.12. klo 9–21</p><p>tiistai 29.12. klo 6–21</p>
<p>keskiviikko 30.12. klo 9–21</p><p>torstai 31.12. klo 6–18</p><p>perjantai 1.1. suljettu</p>
<p>lauantai 2.1. klo 11–18</p><p>sunnuntai 3.1. klo 11–18</p><p>maanantai 4.1. klo 9–21</p>
<p>tiistai 5.1. klo 9–21</p><p>keskiviikko 6.1. klo 11–18</p><p>torstai 7.1. klo 6–21</p></main>`;
{
  const {hours:[swim,entry],exceptions}=parseSaukkoPool(saukkoHtml,source,"fi-saukko-iisalmen-uimahalli");
  assert.deepEqual(swim.week[1],[{start:360,end:1230}]);
  assert.deepEqual(entry.week[5],[{start:660,end:1020}]);
  assert.deepEqual(findException(exceptions,"2026-12-23","swim").intervals,[{start:540,end:1050}]);
  assert.deepEqual(findException(exceptions,"2026-12-24","entry").intervals,[]);
  assert.deepEqual(findException(exceptions,"2027-01-05","swim").intervals,[{start:540,end:1230}]);
  assert.equal(exceptions.some(i=>i.unconfirmed),false);
  assert.throws(()=>parseSaukkoPool(saukkoHtml.replace("tiistai 5.1. klo 9–21","tiistai 5.1. klo 6–21"),source,"fi-saukko-iisalmen-uimahalli"),/Christmas programme changed/);
  
}

const hollolaBlock=[
  "Hollolan uimahallin aukioloajat",
  "Maanantai","klo 8-21","Tiistai","klo 6-21","Keskiviikko","klo 8-21",
  "Torstai","klo 6-21","Perjantai","klo 14-21","Lauantai","klo 11-17","Sunnuntai","klo 11-17",
  "Lipunmyynti puh. 044 780 1714",
  "Lipunmyynti suljetaan 1 tunti ennen sulkeutumista.",
  "Uintiaika päättyy 30 minuuttia ennen sulkeutumista.",
  "Uimahallin kahvio palvelee lipunmyynnin aukioloaikoina.",
  "Uimahallin poikkeavat aukioloajat 2026",
  "itsenäisyyspäivä su 6.12.","suljettu","aatonaatto ke 23.12.","klo 8-15",
  "jouluaatto to 24.12.","suljettu","joulupäivä pe 25.12.","suljettu",
  "tapaninpäivä la 26.12.","klo 11–17","uudenvuodenaatto to 31.12.","klo 6–15",
  "uudenvuodenpäivä pe 1.1.","suljettu","loppiainen ke 6.1.","11-17",
  "pitkäperjantai 26.3.","suljettu","lankalauantai 27.3.","klo 11-17",
  "pääsiäispäivä su 28.3.","klo 11-17 (klo 10-11 erityisryhmien uintivuoro)",
  "2. pääsiäispäivä ma 29.3.","klo 11-17","vappuaatto pe 30.4.","suljettu",
  "vappupäivä la 1.5.","suljettu","helatorstai 6.5.","klo 11-17",
  "kesätauko, uimahalli suljettu","ma 14.6.- su 8.8.",
];
const hollolaHtml=`<main><p>Salpakankaan kuntakeskuksessa sijaitseva Hollolan uimahalli (Terveystie 8, 15870 Hollola) on valoisa.</p>${
  [...hollolaBlock,...hollolaBlock].map(line=>`<p>${line}</p>`).join("")}</main>`;
{
  const {hours:[swim,entry],exceptions}=parseHollolaPool(hollolaHtml,source,"fi-hollolan-uimahalli");
  assert.deepEqual(swim.week[4],[{start:840,end:1230}]);
  assert.deepEqual(entry.week[0],[{start:480,end:1200}]);
  assert.deepEqual(findException(exceptions,"2026-12-31","swim").intervals,[{start:360,end:870}]);
  assert.deepEqual(findException(exceptions,"2027-01-01","entry").intervals,[]);
  assert.equal(exceptions.some(i=>i.unconfirmed),false);
  assert.throws(()=>parseHollolaPool(hollolaHtml.replace("klo 14-21","klo 13-21"),source,"fi-hollolan-uimahalli"),/diverge/);
  
}

const heinolaHtml=`<main><p>Uimahallin yhteystiedot</p><p>Urheilukatu 3</p><p>18100 Heinola</p>
<p>uimahalli@heinola.fi</p><p>Uimahallin aukioloajat</p>
<p>Allastiloissa tunnelmallista kynttiläuintia 14.-30.12.2026.</p>
<p>31.8.2026-2.5.2027</p>
<p>ma 12-19.30</p><p>ti 8-20</p><p>ke 8-20</p><p>to 8-20</p><p>pe 12-19.30</p>
<p>la 10-16</p><p>su 10-16</p>
<p>Aamu-uinti tiistaisin ja torstaisin klo 6-8 sarjakortilla.</p>
<p>Uimahallin ulko-ovi ja kassa suljetaan tuntia ennen ja allastiloista on poistuttava puoli tuntia ennen hallin sulkeutumista.</p>
<p>Poikkeusajat</p>
<p>21.-22.12. klo 12-19.30 (ei aamu-uintia)</p><p>23.-25.12. suljettu</p>
<p>26.-27.12. klo 10-16</p><p>28.-30.12. klo 12-19.30 (ei aamu-uintia)</p>
<p>31.12.2026-1.1.2027 suljettu</p><p>6.1. klo 10-16</p>
<p>26.3. suljettu</p><p>29.3. klo 10-16</p><p>30.4. suljettu</p><p>1.5. suljettu</p>
<p>3.5.-30.5.2027</p>
<p>ma 12-19.30</p><p>ti 8-14</p><p>ke 12-19.30</p><p>to 8-14</p><p>pe suljettu</p>
<p>la 10-16</p><p>su 10-16</p>
<p>Aamu-uinti tiistaisin ja torstaisin klo 6-8 sarjakortilla.</p>
<p>Uimahallin ulko-ovi ja kassa suljetaan tuntia ennen ja allastiloista on poistuttava puoli tuntia ennen hallin sulkeutumista.</p>
<p>Poikkeusajat</p><p>9.5. suljettu</p></main>`;
{
  const {hours:[swim,entry],exceptions}=parseHeinolaPool(heinolaHtml,source,"fi-heinolan-uimahalli");
  assert.deepEqual(swim.week[0],[{start:720,end:1140}]);
  assert.deepEqual(swim.week[1],[{start:480,end:1170}]); // aamu-uinti 6-8 sarjakortti excluded
  assert.deepEqual(entry.week[5],[{start:600,end:900}]);
  assert.deepEqual(findException(exceptions,"2026-12-22","swim").intervals,[{start:720,end:1140}]);
  assert.deepEqual(findException(exceptions,"2026-12-25","entry").intervals,[]);
  assert.equal(exceptions.some(i=>i.unconfirmed),false);
  // February gate (C r12): season to 2.5.2027 + exception list spans it
  // with no February row, so validity runs to 2027-02-28 only; spring
  // rows are pinned, never emitted.
  assert.equal(swim.validTo,"2027-02-28");
  assert.equal(entry.validTo,"2027-02-28");
  assert.equal(exceptions.some(i=>i.from>="2027-02-01"),false);
  assert.throws(()=>parseHeinolaPool(heinolaHtml.replace("sarjakortilla","yleisölle"),source,"fi-heinolan-uimahalli"),/aamu-uinti/);
  // A new February row in the list, appended past it, or a moved spring
  // row all throw.
  assert.throws(()=>parseHeinolaPool(heinolaHtml.replace("<p>26.3. suljettu</p>","<p>15.2. suljettu</p><p>26.3. suljettu</p>"),source,"fi-heinolan-uimahalli"),/exceptions changed/);
  assert.throws(()=>parseHeinolaPool(heinolaHtml.replace("</main>","<p>15.2. suljettu</p></main>"),source,"fi-heinolan-uimahalli"),/February exception/);
  assert.throws(()=>parseHeinolaPool(heinolaHtml.replace("29.3. klo 10-16","29.3. suljettu"),source,"fi-heinolan-uimahalli"),/exceptions changed/);
  // Edition gate: 28.2 still parses, 1.3 throws (March not claimed).
  assert.equal(parseHeinolaPool(heinolaHtml,{...source,checkedAt:"2027-02-28T10:00:00Z"},"fi-heinolan-uimahalli").hours[0].validTo,"2027-02-28");
  assert.throws(()=>parseHeinolaPool(heinolaHtml,{...source,checkedAt:"2027-03-01T10:00:00Z"},"fi-heinolan-uimahalli"),/needs review/);

}
});

test("Huittinen, Kokemäki and Merikarvia hours anchor on official pages", () => {
const huittinenHtml=`<main><p>Uimahalli</p><p>Uimahallin aukioloajat</p>
<p>Maanantai: klo 14.00 – 21.00</p><p>Tiistai: klo 6.00 – 8.00 ja 14.00 – 21.00</p>
<p>Keskiviikko: klo 14.00 – 21.00</p><p>Torstai: klo 6.00 – 8.00 ja 14.00 – 21.00</p>
<p>Perjantai: klo 14.00 – 21.00</p><p>Lauantai: klo 12.00 – 18.00</p>
<p>Sunnuntai : suljettu</p>
<p>Sisäänpääsymaksu oikeuttaa 2 tunnin oleskeluun uimahallin tiloissa. Lipunmyynti lopetetaan ja kahvio sulkeutuu 1 h ennen uimahallin sulkemisaikaa. Uintiaika loppuu 30 min ennen uimahallin sulkemisaikaa. Pesutiloilta ja kuntosalilta on poistuttava 15 min ennen sulkemisaikaa.</p>
<p>Poikkeusaukioloajat:</p>
<p>23.-27.12.2026 suljettu</p><p>To 31.12.2026 klo 6.00 – 8.00 ja 12.00 – 18.00</p>
<p>Pe 1.1.2027 suljettu</p><p>Ti 5.1.2027 6.00 – 8.00 ja 12.00 – 18.00</p>
<p>Ke 6.1.2027 suljettu</p><p>To 7.1.2027 16.00 – 21.00</p>
<p>To 25.3.2027 6.00 – 8.00 ja 12.00 – 18.00</p><p>26.-29.3.2027 suljettu</p>
<p>Pe 30.4.2027 12.00 – 18.00</p><p>La 1.5.2027 suljettu</p>
<p>Ke 5.5.2027 12.00 – 18.00</p><p>To 6.5.2027 suljettu</p>
<p>25.-26.6.2027 suljettu</p><p>Pe 5.11.2027 12.00 – 18.00</p>
<p>La 6.11.2027 suljettu</p><p>23.-26.12.2027 suljettu</p>
<p>Pe 31.12.2027 12.00 – 18.00</p>
<p>OsoiteSärkimyskoskenkatu 1, 32700 Huittinen</p></main>`;
{
  const {hours:[swim,entry],exceptions}=parseHuittinenPool(huittinenHtml,source,"fi-huittisten-uimahalli");
  assert.deepEqual(swim.week[1],[{start:360,end:450},{start:840,end:1230}]);
  assert.deepEqual(entry.week[5],[{start:720,end:1020}]);
  assert.deepEqual(swim.week[6],[]);
  assert.deepEqual(findException(exceptions,"2026-12-26","swim").intervals,[]);
  assert.deepEqual(findException(exceptions,"2026-12-31","entry").intervals,[{start:360,end:420},{start:720,end:1020}]);
  assert.deepEqual(findException(exceptions,"2027-01-07","swim").intervals,[{start:960,end:1230}]);
  assert.equal(exceptions.some(i=>i.unconfirmed),false);
  assert.throws(()=>parseHuittinenPool(huittinenHtml.replace("23.-27.12.2026","24.-27.12.2026"),source,"fi-huittisten-uimahalli"),/exceptions changed/);
}

const kokemakiHtml=`<main><p>Uimahalli</p>
<p>Kokemäen uimahalli tarjoaa monipuolisen uintikokemuksen.</p>
<p>Ajankohtaista</p>
<p>Joulutauko, halli kiinni 20.12.- 28.12.</p>
<p>Uudenvuoden aattona to 31.12. halli auki klo 12–18 (aamu-uinti normaalisti)</p>
<p>Uudenvuoden päivänä pe 1.1. halli kiinni</p>
<p>Loppiaisena ke 6.1. halli kiinni</p>
<p>Aukioloajat</p>
<p>Maanantai</p><p>Suljettu</p><p>Tiistai</p><p>14:00 – 20:00</p>
<p>Keskiviikko</p><p>14:00 – 20:00</p><p>Torstai</p><p>14:00 – 20:00</p>
<p>Perjantai</p><p>15:00 – 20:00</p><p>Lauantai</p><p>12:00 – 17:00</p>
<p>Sunnuntai</p><p>Suljettu</p>
<p>Erikoisvuorot</p>
<p>Aamu-uinti tiistaisin ja torstaisin klo 06:00 – 08:00</p>
<p>Liikuntarajoitteisten ja eläkeläisten vuoro perjantaisin klo 13.30 –15.00</p>
<p>Uimahallimaksu normaalisti.</p><p>Uintiaika on 1,5 tuntia kerralla.</p>
<p>Uimahallin yhteystiedot</p><p>Osoite: Koulupolku 5, 32800 Kokemäki</p>
<p>uimahalli@kokemaki.fi</p></main>`;
{
  const {hours,exceptions}=parseKokemakiPool(kokemakiHtml,source,"fi-kokemaen-uimahalli");
  assert.equal(hours.length,1); // no entry cutoff published, swim only
  assert.deepEqual(hours[0].week[1],[{start:360,end:480},{start:840,end:1200}]);
  assert.deepEqual(hours[0].week[4],[{start:900,end:1200}]); // restricted Fri 13.30-15 excluded
  assert.deepEqual(findException(exceptions,"2026-12-28","swim").intervals,[]);
  assert.deepEqual(findException(exceptions,"2026-12-31","swim").intervals,[{start:360,end:480},{start:720,end:1080}]);
  assert.equal(exceptions.some(i=>i.unconfirmed),false);
  assert.throws(()=>parseKokemakiPool(kokemakiHtml.replace("13.30 –15.00","13.30 –16.00"),source,"fi-kokemaen-uimahalli"),/erikoisvuorot/);
}

const merikarviaHtml=`<main><p>Uimahalli</p>
<p>Uimahallin pääsymaksuun kuuluu oikeus käyttää kuntosalia. Uimahallin lipunmyynti sulkeutuu tuntia ennen uimahallin sulkeutumista. Uintiaika päättyy 30 minuuttia ennen sulkeutumista.</p>
<p>Vapaa-aikakeskus Rysä/uimahalli</p><p>Onnentie 1, 29900 Merikarvia</p>
<p>AUKIOLOAJAT</p><p>Uimahallin aukioloajat:</p>
<p>maanantaisin 15-21</p><p>tiistaisin 16-21</p>
<p>keskiviikkoisin 6-9 ja 12-21</p><p>torstaisin 14-21</p>
<p>perjantaisin 6-9 ja 15-21</p><p>lauantaisin 12-18</p>
<p>sunnuntaisin suljettu</p>
<p>Tarkista joulunajan, sekä uudenvuoden aukioloajat poikkeavat aukioloajat kohdasta.</p>
<p>Lipunmyynti päättyy 1 h ja uintiaika 30 min ennen hallin sulkeutumista.</p>
<p>Palvelupisteen aukioloajat:</p>
<p>maanantaisin 15-20</p><p>tiistaisin 16-20</p><p>keskiviikkoisin 12-20</p>
<p>torstaisin 14-20</p><p>perjantaisin 15-20</p><p>lauantaisin 12-17</p>
<p>sunnuntaisin suljettu</p>
<p>POIKKEAVAT AUKIOLOAJAT</p><p>Joulunajan, sekä uudenvuoden aukioloajat:</p>
<p>ma 21.12. 11-19</p><p>ti 22.12. 11-19</p><p>ke 23.12. suljettu</p>
<p>to 24.12. suljettu</p><p>pe 25.12. suljettu</p><p>la 26.12. suljettu</p>
<p>su 27.12. suljettu</p><p>ma 28.12. 11-19</p><p>ti 29.12. 11-19</p>
<p>ke 30.12. 11-19</p><p>to 31.12. suljettu</p><p>pe 1.1. suljettu</p>
<p>la 2.1. 11-19</p><p>su 3.1. suljettu</p><p>ma 4.1. 11-19</p>
<p>ti 5.1. 11-19</p><p>ke 6.1. 11-19</p><p>to 7.1. suljettu</p>
<p>pe 8.1. 6-9 ja 15-21</p><p>la 9.1. 12-18</p><p>su 10.1. suljettu</p></main>`;
{
  const {hours:[swim,entry],exceptions}=parseMerikarviaPool(merikarviaHtml,source,"fi-vapaa-aikakeskus-rysan-uimahalli");
  assert.deepEqual(swim.week[2],[{start:360,end:510},{start:720,end:1230}]);
  assert.deepEqual(entry.week[0],[{start:900,end:1200}]);
  assert.deepEqual(findException(exceptions,"2026-12-21","swim").intervals,[{start:660,end:1110}]);
  assert.deepEqual(findException(exceptions,"2026-12-31","entry").intervals,[]);
  assert.deepEqual(findException(exceptions,"2027-01-08","swim").intervals,[{start:360,end:510},{start:900,end:1230}]);
  assert.equal(exceptions.some(i=>i.unconfirmed),false);
  assert.throws(()=>parseMerikarviaPool(merikarviaHtml.replace("ke 6.1. 11-19","ke 6.1. suljettu"),source,"fi-vapaa-aikakeskus-rysan-uimahalli"),/Christmas programme changed/);
  assert.throws(()=>parseMerikarviaPool(merikarviaHtml.replace("maanantaisin 15-20","maanantaisin 15-21"),source,"fi-vapaa-aikakeskus-rysan-uimahalli"),/service lines/);
}
});

test("Kannus, Liperi, Outokumpu, Kuortane and Kiannon Kuohut hours anchor on official pages", () => {
const kannusHtml = `<main>${["KitinVapari","Viimeksi päivitetty 7.12.2026","Vapaa-aikakeskus, uimahalli, kuntosali, liikuntasalit, kahvio","Liikuntatie 2","69100 Kannus","KitinVaparin kahvion ja asiakaspalvelupisteen puhelinnumero 044 4745 450.","verkkokauppa.kannus.fi","tilainfo.kannus.fi","Aukioloajat","Uimahalli","ma — pe 14–20.30","pe 6.30–9.30 & 14–20.30","la 13–18","su 12–16","Uintiaika loppuu 30 min ennen sulkemista.","Lipunmyynti (uimahalli) lopetetaan 60 min ennen sulkemisaikaa.","Kuntosali","ma–su avoinna kassan aukioloaikoina","ma–su 05–22 (kulkunapilla+ voimassaolevalla kausikortilla)","Kuntosali, painisali ja juoksusuora suljettu ma 14.12. klo 7 ti 15.12. klo 18 saakka siivouksen vuoksi kaikilta käyttäjiltä.","Kahvio","ma — to 14–20","pe 6.30–10 ja 14–20","la 10–18","su 12–16","Poikkeukset aukioloajoissa","Vuoden viimeinen aamu-uinti 19.12. klo 6.30–9.30 & Aamu-pala klo 7.30–10. Aamu-uinti jatkuu 15.1.","21.12. klo 14–20.30","22.12. klo 14–20.30","23.–27.12. Suljettu / Joulu","28.12. klo 12–20.30","29.12. klo 12–20.30","30.12. klo 12–20.30","31.12. klo 12–18","1.1. Suljettu","2.1. klo 10–18","3.1. klo 12–16","4.1. klo 12–20.30","5.1. klo 12–18","6.1. Suljettu / Loppiainen","7.1. klo 14–20.30","8.1. klo 14–20.30","9.1. klo 10–18","10.1. klo 12–16"].map(line=>`<p>${line}</p>`).join('')}</main>`;
const liperiHtml = `<main>${["Tervetuloa virkistymään Liperin uimahalli ja kuntosali Liprakkaan!","Hinnat ja tietoa lipun ostamisesta löydät hieman alempaa tältä sivulta, saapumisohjeiden jälkeen.","Information in English is provided here.","Uimahallin puolella on kaksi allasta, joista isompi on 25 metriä pitkä ja syvästä päästä 1,70 metriä syvä. Isossa altaassa on kolme rataa, kaksi vesihierontapistettä sekä vapaassa käytössä oleva allasjumppanäyttö.","Pienempi allas on tenava-allas, josta löytyy pieni liukumäki. Molempien uima-altaiden lämpötila on +27 astetta. Kuntosalilta löydät monipuolisesti laitteita kunnon treeniin.","Liprakan ohjatut allas- ja kuntosaliryhmät löydät Liiku ja harrasta ‑oppaasta sekä ohjattujen liikuntaryhmien sivultamme.","Muunsukupuolisen uimahallikävijän pukuhuonetila-asioissa yhteys Liprakan uimavalvojiin p. 040 679 3632 tai [email protected].","Aukioloajat:","Uimahalli 1.9.2026 alkaen","Huomaa joulunajan poikkeusaukiolot alempana!","Ma suljettu (vesiliikuntaryhmät)","Ti klo 13–20.30","Ke klo 13–19.30","To klo 13–20.30","Pe klo 13–19.30","La yleisövuoro klo 12–17, erityisryhmien uintivuoro klo 10–11 (5.9. alkaen), allasjumppa klo 11.15–11.55 (5.9. alkaen)","Su klo 12–17","Uintiaika päättyy 20 minuuttia ennen uimahallin sulkeutumista, pesu- ja pukutiloista on poistuttava sulkemisaikaan mennessä.","Uima-allas ryhmäkäytössä 1.9.2026 alkaen keskiviikkoisin klo 14–15.45 ja 17–18.30 ja torstaisin klo 16.30–17.30. Ryhmäliikunnan aikoina muiden asiakkaiden käytössä yksi uintirata sekä lasten allas.","Joulun ja vuodenvaihteen poikkeusaukioloajat uimahallissa","Viikko 51:","Ma 14.12. 11–17.30","Ti 15.12. 9–20.30","Ke 16.12. 9–19.30","To 17.12. 13–20.30","Pe 18.12. 13–20 Kynttiläuinti","La 19.12. 13–17","Su 20.12. 13–17","Viikko 52:","Ma 21.12. 11–17.30","Ti 22.12. 9–20.30","Ke 23.12. 9–15.30","To-la 24.–26.12. suljettu","Su 27.12. 13–17","Viikko 53:","Ma 28.12. 9–17.30","Ti 29.12. 9–20.30","Ke 30.12. 9–19.30","To-pe 31.12.–1.1. suljettu","La 2.1. 13–17","Su 3.1. 13–17","Viikko 1 / 2027:","Ma 4.1. Yleisövuoro 9–13 ja vesipeuhupäivä 13–18.30","Ti 5.1. 9–20.30","Ke 6.1. suljettu","Kuntosali 1.9.2026 alkaen","Ma klo 9–18.30","Ti klo 9–20.30","Ke klo 9–19.30","To klo 9–20.30","Pe klo 9–19.30","La-su klo 10–17","Kuntosali ryhmäkäytössä 7.9.2026 alkaen keskiviikkoisin klo 12.45–13.45 ja perjantaisin klo 14–15.15.","Joulun ja vuodenvaihteen poikkeusaukioloajat kuntosalilla","Ma 14.12. 10–18","Ke 23.12. 9–15.30","To-la 24.–26.12. suljettu","Ma 28.12. 10–18","To-pe 31.12.–1.1. suljettu","Ma 4.1. 10–18","Ke 6.1. suljettu","Muina päivinä kuntosali avoinna normaalien aukioloaikojen mukaan.","Saapuminen ja pysäköinti+","Asiakkaiden pysäköintialue on Vaiviontieltä saavuttaessa Silmutien oikealla puolella ennen uimahallin rakennusta. Parkkipaikalta on opastus invaparkkipaikoille uimahallin sisäänkäynnin lähelle. Jätä pelastustiet vapaaksi.","Sisäänkäynnin oikean puolen päädyssä, toisen invaparkin vieressä on esteetön sisäänkäynti, joka avautuu sähköpainikkeella. Alakerran sisääntuloaulassa on inva-wc ja hissi pukuhuonekerrokseen. Inva-wc:t löytyvät myös molemmista suihkutiloista.","Uimahallin yhteydessä ei ole kahviota.","Huomaathan, että Liprakassa ei ole omaa lipunmyyntipistettä."].map(line=>`<p>${line}</p>`).join('')}</main>`;
const outokumpuHtml = `<main>${["Uimahalli","Outokummun liikuntapalvelut Facebook-sivu","Kynttiläuinnit","23.12. keskiviikkona klo 15.00 alkaen","5.1. tiistaina klo 15.00 alkaen","Kynttiläuintiaika on rauhallinen uintihetki, jolloin liukumäki ja niskahierontapiste eivät ole käytössä, eikä hyppiminen ole sallittua. Osallistuminen uintimaksulla.","Joulunajan vesitreenit","28.12. maanantaina ALLASRÄÄKKI ‑CIRCUIT 60min, klo 11.00","Erittäin kovatehoinen kiertoharjoittelu, jossa käytetään allasosaston kaikkia altaita ja eri välineitä.","31.12. torstaina SYVÄN VEDEN VESIJUMPPA 30min, klo 11.30","Maksu: uintimaksu + vesijumppamaksu 1,10€","Lipunmyynti alkaa 20min ennen ryhmän alkua.","Aukioloajat+","Aukioloajat","ma–pe14.30–19.30","ti ja to6.00–8.15","la11.00–17.00","susuljettu","Uintiaika loppuu 15 minuuttia ennen sulkemisaikaa.","Pukuhuoneista on poistuttava aukioloajan loppuun mennessä.","POIKKKEAVAT AUKIOLOAJAT","21.12. maanantai 12.00–19.30","22.12. tiistai 6.00–8.15 ja 12.00–19.30","23.12. keskiviikko 12.00–17.30, kynttiläuinti 15.00 alkaen","jouluna 24.–27.12. suljettu","28.12. maanantai 12.00–19.30","29.12. tiistai 6.00–8.15 ja 12.00–19.30","30.12. keskiviikko 12.00–19.30","31.12. torstai 6.00–8.15 ja 12.00–17.30","1.1.2027 perjantai suljettu","2.1. lauantai 11.00–17.00","3.1. sunnuntai 12.00–16.00","4.1. maanantai 12.00–19.30","5.1. tiistai 6.00–8.15 ja 12.00–17.30, kynttiläuinti 15.00 alkaen","6.1. keskiviikko suljettu","Lipunmyynti/kassa sulkeutuu aina puoli tuntia ennen illan aukioloajan päättymistä.","Uimahalli palvelee elokuun ajan, sekä toukokuusta juhannukseen asti aina arkisin maanantaista perjantaihin. Syyskuusta vuoden lopuun ja viikosta 11 huhtikuuhun uimahalli on avoinna maanantaista lauauntaihin, sunnuntait suljettu. Sunnuntaiaukiolot tammikuun alusta viikolle 10 saakka. Uimahalli kesätauolla, suljettuna, aina juhannuksesta elokuun puoleen väliin.","Outolamminkatu 1"].map(line=>`<p>${line}</p>`).join('')}</main>`;
const kuortaneHtml = `<main>${["Kuortaneen Uintikeskus eli Kuortaneen Sporttikylpylä on uusi ja ainutlaatuinen vesiliikuntakeskus, joka kutsuu kaikenikäiset nauttimaan vedestä, liikunnasta ja hyvinvoinnista Kuortaneen Urheiluopistolle. Moderni keskus tarjoaa monipuoliset puitteet perheiden yhteisiin hetkiin, lasten turvallisiin ensikosketuksiin vedessä, aikuisten ja senioreiden kuntoliikuntaan, treenaamiseen sekä rauhalliseen rentoutumiseen keskellä arkea.","AUKIOLOAJAT","MAANANTAI ​8:00-11:00 ja 17:00-21:00","TIISTAI ​8:00-11:00 ja 17:00-21:00","​​KESKIVIIKKO 7:00-11:00 ja 17:00-21:00","​​TORSTAI 8:00-11:00 ja 17:00-21:00","PERJANTAI ​8:00-11:00 ja 17:00-21:00","​LAUANTAI 11:00-21:00","SUNNUNTAI 11:00-16:00","Uintiaika päättyy aina 15min ennen yleisövuoron tai ryhmävarauksen päättymistä.","KESKIVIIKKO 9.12. Yleisövuoro 15:00-21:00","JOULUN POIKKEAVAT AUKIOLOT UINTIKESKUKSESSA:","6.12. uintikeskus on yleisövuorolta suljettu","24.12. klo 8:00-11:00","25.12. suljettu","26.12. klo 13:00-17:00","27.12. klo 11:00-16:00","31.12.2026 -1.1.2027 suljettu","6.1. yleisövuoro & wibit 11:00-16:00"].map(line=>`<p>${line}</p>`).join('')}</main>`;
const kiannonHtml = `<main>${["Aukioloajat","Kylpylän aukioloajat joulun, uudenvuoden ja loppiaisen aikaan","Keskiviikko 23.12.","10.00-18.00","Torstai 24.12.","SULJETTU","Perjantai 25.12.","SULJETTU","Lauantai 26.12.","10.00-18.00","Torstai 31.12.","10.00-18.00","Perjantai 1.1.2027","SULJETTU","Tiistai 5.1.","12.00-20.30","Keskiviikko 6.1.","10.00-18.00","Lippukassa, kahvio ja altaat suljetaan puoli tuntia ennen kylpylän sulkemisaikaa.","Kylpylän talviaukioloajat 31.8.2026-23.5.2027:","Maanantai","12.00-20.30","Tiistai","8.00-20.30","Keskiviikko","12.00-20.30","Torstai","8.00-20.30","Perjantai","12.00-20.30","Lauantai","12.00-20.30","Sunnuntai","10.00-18.00","Lippukassa, kahvio ja altaat suljetaan puoli tuntia ennen kylpylän sulkemisaikaa.","Kylpylä on suljettu itsenäisyyspäivänä 6.12. sekä jouluaattona ja joulupäivänä 24.-25.12.2026.","Kuntosali avoinna ennakkoon ostetuilla kulkukorteilla:","Aukioloajat","Maanantai","12.00-23.00","Tiistai-sunnuntai","5.00-23.00"].map(line=>`<p>${line}</p>`).join('')}</main>`;
  const kannus = parseKannusPool(kannusHtml, source, "fi-kitinvaparin-uimahalli");
  assert.deepEqual(kannus.hours[0].week[4], [{start:390,end:540},{start:840,end:1200}]);
  assert.deepEqual(findException(kannus.exceptions, "2026-12-19", "swim").intervals,
    [{start:390,end:540},{start:780,end:1050}]);
  assert.deepEqual(findException(kannus.exceptions, "2026-12-24", "entry").intervals, []);
  assert.throws(() => parseKannusPool(kannusHtml.replace("31.12. klo 12–18", "31.12. klo 12–19"), source, "fi-kitinvaparin-uimahalli"), /Christmas programme changed/);
  const liperi = parseLiperiPool(liperiHtml, source, "fi-liperin-uimahalli-liprakka");
  assert.equal(liperi.hours.length, 1);
  assert.deepEqual(liperi.hours[0].week[0], []);
  assert.deepEqual(liperi.hours[0].week[5], [{start:720,end:1000}]);
  assert.deepEqual(findException(liperi.exceptions, "2027-01-04", "swim").intervals, [{start:540,end:1090}]);
  assert.throws(() => parseLiperiPool(liperiHtml.replace("Ke 6.1. suljettu", "Ke 6.1. 9–17"), source, "fi-liperin-uimahalli-liprakka"), /Christmas programme changed/);
  const outokumpu = parseOutokumpuPool(outokumpuHtml, source, "fi-outokummun-uimahalli");
  assert.deepEqual(outokumpu.hours[0].week[1], [{start:360,end:480},{start:870,end:1155}]);
  assert.equal(findException(outokumpu.exceptions, "2027-01-17", "swim").unconfirmed, true);
  assert.throws(() => parseOutokumpuPool(outokumpuHtml.replace("3.1. sunnuntai 12.00–16.00", "3.1. sunnuntai 12.00–17.00"), source, "fi-outokummun-uimahalli"), /Christmas programme changed/);
  const kuortane = parseKuortanePool(kuortaneHtml, source, "fi-kuortaneen-uintikeskus-oy");
  assert.deepEqual(kuortane.hours[0].week[2], [{start:420,end:645},{start:1020,end:1245}]);
  assert.equal(findException(kuortane.exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.throws(() => parseKuortanePool(kuortaneHtml.replace("24.12. klo 8:00-11:00", "24.12. klo 8:00-12:00"), source, "fi-kuortaneen-uintikeskus-oy"), /Christmas programme changed/);
  const kiannon = parseKiannonPool(kiannonHtml, source, "fi-virkistyskylpyla-kiannon-kuohut");
  assert.deepEqual(kiannon.hours[0].week[6], [{start:600,end:1050}]);
  assert.deepEqual(findException(kiannon.exceptions, "2026-12-25", "entry").intervals, []);
  assert.throws(() => parseKiannonPool(kiannonHtml.replace("Keskiviikko 6.1.", "Torstai 6.1."), source, "fi-virkistyskylpyla-kiannon-kuohut"), /exception changed/);
});

test("Veteli, Lylyn Pisara and Tropiclandia hours + Keuruu/Ivalo closures anchor on official pages", () => {
  const veteliHtml = `<main>${["Vetelin liikuntakeskus ja uimahalli","Liikuntakeskus avoinna:",
    "MA klo 6.30-8.30, 16-19.30","TI klo 16-20","KE klo 6.30-8.30, 16-20","TO klo 16-19.30",
    "PE-LA suljettu","SU klo 10-13","Vuodenvaihteen poikkeusaukioloajat:","Itsenäisyyspäivä 6.12. suljettu",
    "Tiistaihin 22.12. saakka avoinna normaalisti","KE 23.12. – SU 27.12. suljettu",
    "MA 28.12. – KE 30.12. klo 14-18","TO 31.1. – SU 3.1. suljettu",
    "MA 4.1. alkaen normaalit aukioloajat (HUOM! Ke 6.1. suljettu loppiaisen vuoksi)"]
    .map(l=>`<p>${l}</p>`).join("")}</main>`;
  const veteli = parseVeteliPool(veteliHtml, source, "fi-vetelin-uimahalli");
  assert.deepEqual(veteli.hours[0].week[4], []);
  assert.deepEqual(findException(veteli.exceptions, "2026-12-28", "swim").intervals, [{start:840,end:1080}]);
  assert.throws(() => parseVeteliPool(veteliHtml.replace("SU klo 10-13","SU klo 10-14"), source, "fi-vetelin-uimahalli"), /timetable changed/);
  const lylynHtml = `<main>${["AVOINNA","MA-PE KLO 9.00-20.30","LA KLO 12.00-18.00",
    "AUKIOLOAJAT","MA-PE KLO 8.00-20.30","LA KLO 12.00-18.00","Lylyntie 30, 69410 SYKÄRÄINEN"]
    .map(l=>`<p>${l}</p>`).join("")}</main>`;
  const lylynHome = `<main>${["Joulun & uudenvuoden ajan aukioloajat","la 19.12. suljettu",
    "21-22.12. klo 8.00-20.30","23-27.12. suljettu","28-30.12. klo 8.00-20.30",
    "31.12. klo 8.00-15.00 (uimahalli klo 9-15.00)","1-2.1. suljettu"]
    .map(l=>`<p>${l}</p>`).join("")}</main>`;
  const lylyn = parseLylynPool(lylynHtml, source, "fi-lylyn-pisara", lylynHome);
  assert.equal(lylyn.hours[0].week[6], null);
  assert.deepEqual(findException(lylyn.exceptions, "2026-12-31", "swim").intervals, [{start:540,end:900}]);
  assert.equal(findException(lylyn.exceptions, "2027-01-06", "swim").unconfirmed, true);
  assert.throws(() => parseLylynPool(lylynHtml, source, "fi-lylyn-pisara",
    lylynHome.replace("23-27.12. suljettu","23-26.12. suljettu")), /Christmas programme changed/);
  const tropHtml = `<main>${["Kylpylä avoinna ma-pe klo 8-20, la-su klo 10-20.",
    "Allasosasto suljetaan puoli tuntia ennen kylpylän sulkemista",
    "HUOM. Kylpylä avoinna 24-25.12. klo 11-15. Uintiaika päättyy klo 14.30."]
    .map(l=>`<p>${l}</p>`).join("")}</main>`;
  const tropCal = JSON.stringify([
    {title:"Opened",start:"21/12/2026",end:"23/12/2026",color:"#88c4e1"},
    {title:"Opened",start:"24/12/2026",end:"25/12/2026",color:"#d0681c"},
    {title:"Opened",start:"26/12/2026",end:"27/12/2026",color:"#fee700"},
    {title:"Opened",start:"28/12/2026",end:"31/12/2026",color:"#88c4e1"},
    {title:"Opened",start:"01/01/2027",end:"03/01/2027",color:"#fee700"},
    {title:"Opened",start:"06/01/2027",end:"06/01/2027",color:"#fee700"}]);
  const trop = parseTropiclandiaPool(tropHtml, source, "fi-tropiclandia", tropCal);
  assert.deepEqual(findException(trop.exceptions, "2026-12-24", "swim").intervals, [{start:660,end:870}]);
  assert.throws(() => parseTropiclandiaPool(tropHtml, source, "fi-tropiclandia",
    tropCal.replace("#d0681c","#fee700")), /calendar changed/);
  const keuruu = parseKeuruuClosure(`<main><p>Remontoimme uimahallin allastiloja 18.6.2026 alkaen. Remontin on arvioitu valmistuvan elokuussa 2027.</p><p>Syys-kevätkausi 2026-2027 uimahallin allastilat ovat remontissa ja avautuvat elokuussa 2027.</p></main>`,
    source, "fi-keuruun-uimahalli");
  assert.equal(keuruu.closure.to, "2027-07-31");
  const ivalo = parseIvaloClosure(`<main><p>IVALON UIMAHALLI, toistaiseksi suljettu remontin vuoksi</p><p>peruskorjaus käynnistyi helmikuussa 2026. Arvion mukaan uimahalli avataan uudelleen käyttäjille loppukesästä 2027.</p></main>`,
    source, "fi-ivalon-uimahalli");
  assert.equal(ivalo.closure.from, undefined);
});

test("Siilashalli resident sessions Tue-Sat, holidays unconfirmed", () => {
  const body = `<main><p>Vuorot jatkuvat 1.9.2026 alkaen.</p>
    <p>Sodankylän kunta vuokraa Jääkäriprikaatin omistamaa uimahallia (Siilashalli). Kuntalaisille on varattu tiistaista lauantaihin uintivuorot.</p>
    <p>Uintiaika on 1,5 tuntia.</p>
    <p>Aamu-uinnit 1.9.2026 alkaen tiistai klo 7.00-8.30 torstai klo 7.00-8.30 Iltauinnit 1.9.2026 alkaen tiistai klo 18.00-20.30 keskiviikko klo 17.00-20.00 torstai klo 17.00-20.00 perjantai klo 17.00-20.30 lauantai klo 13.00-16.00</p>
    <p>Elo perheiden uintivuoro ti klo 17-18</p>
    <p>Ulkomaalaisten tulee aina anoa vierailulupa sotilaskohteeseen</p></main>`;
  const r = parseSiilashalliPool(body, { ...source, url: siilashalliPoolUrl("fi-siilashallin-uimahalli") }, "fi-siilashallin-uimahalli");
  assert.deepEqual(r.hours[0].week[1], [{ start: 420, end: 510 }, { start: 1080, end: 1230 }]);
  assert.deepEqual(r.hours[0].week[0], []);
  assert.ok(r.exceptions.every(e => e.unconfirmed));
  assert.throws(() => parseSiilashalliPool(body.replace("Uintiaika on 1,5 tuntia.", ""), source, "fi-siilashallin-uimahalli"));
  assert.throws(() => parseSiilashalliPool(body.replace("</main>", "<p>Jouluna suljettu</p></main>"), source, "fi-siilashallin-uimahalli"));
});

const karkolaHtml = `<main>
<p>AUKIOLOAJAT26.8.2025 alkaenPoikkeukset 2026</p>
<p>TI-TO12.00-20.30Uimahalli avautuu 25.8.</p>
<p>PE9.30-18.0031.10. Suljettu (pyhäinpäivä)</p>
<p>LA12.00-18.0011.12 Avoinna klo 9:30-16</p>
<p>SU-MAsuljettu12.12 Suljettu</p>
<p>23.-26.12. Suljettu (joulutauko)</p>
<p>31.12. Avoinna klo 12.00-16.00. (uudenvuodenaatto)</p>
<p>1.1. – 2.1. Suljettu</p>
<p>5.1. Avoinna klo 12.00-18.00.</p>
<p>6.1. Suljettu</p>
<p>Lipunmyynti päättyy 1 h ennen sulkemista.</p>
<p>Allasaika ja kuntohuoneen käyttö päättyvät 1/2 h ennen sulkemista.</p></main>`;

test("Kärkölä encodes swim -30, entry -60 and the dated exceptions", () => {
  assert.equal(karkolaPoolUrl("fi-karkolan-uimahalli"), "https://karkola.fi/vapaa-aika/liikunta/uimahalli/");
  const { hours: [swim, entry], exceptions } = parseKarkolaPool(karkolaHtml, source, "fi-karkolan-uimahalli");
  assert.deepEqual(swim.week, [[], [{ start: 720, end: 1200 }], [{ start: 720, end: 1200 }],
    [{ start: 720, end: 1200 }], [{ start: 570, end: 1050 }], [{ start: 720, end: 1050 }], []]);
  assert.deepEqual(entry.week[1], [{ start: 720, end: 1170 }]);
  assert.deepEqual(entry.week[4], [{ start: 570, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-11", "swim").intervals, [{ start: 570, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-12", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 720, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-02", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-05", "entry").intervals, [{ start: 720, end: 1020 }]);
  assert.equal(exceptions.some(e => e.unconfirmed), false);
});

test("Kärkölä throws when cutoffs or the Christmas closure drift", () => {
  assert.throws(() => parseKarkolaPool(karkolaHtml.replace("päättyy 1 h", "päättyy 2 h"), source, "fi-karkolan-uimahalli"), /ticket cutoff/);
  assert.throws(() => parseKarkolaPool(karkolaHtml.replace("23.-26.12.", "23.-25.12."), source, "fi-karkolan-uimahalli"), /Christmas closure/);
  assert.throws(() => parseKarkolaPool(karkolaHtml, source, "fi-lieksan-uimahalli"), /Not a Kärkölä pool/);
});

const lieksaHtml = `<main>
<p>Uimahallin aukioloajat</p>
<p>Maanantai 12 — 20</p><p>Tiistai 6 — 20</p><p>Keskiviikko 8 — 20</p>
<p>Torstai 8 — 20</p><p>Perjantai 6 — 20</p><p>Lauantai 9 — 17</p>
<p>Sunnun\u00adtai suljettu</p>
<p>Juhlapyhien aattona uimahalli suljetaan klo 17.</p>
<p>Uintiaika on 2 tuntia.</p></main>`;
const lieksaChristmasHtml = `<main>
<p>Uimahalli</p><p>Kainuuntie 7</p>
<p>keskiviikko 23.12.</p><p>klo 8 – 20</p>
<p>torstai 24.12 jouluaatto</p><p>suljettu</p>
<p>perjantai 25.12. joulupäivä</p><p>suljettu</p>
<p>lauantai 26.12. tapaninpäivä</p><p>klo 11 – 17</p>
<p>torstai 31.12.2026 uudenvuodenaatto</p><p>klo 8 – 17</p>
<p>perjantai 1.1.2027 uudenvuodenpäivä</p><p>suljettu</p>
<p>tiistai 5.1. loppiaisaatto</p><p>klo 6 – 17</p>
<p>keskiviikko 6.1. loppiainen</p><p>suljettu</p></main>`;

test("Lieksa encodes the swim week (no entry programme) and Christmas block", () => {
  assert.equal(lieksaPoolUrl("fi-lieksan-uimahalli"), "https://www.lieksa.fi/uimahalli/");
  const { hours, exceptions } = parseLieksaPool(lieksaHtml, source, "fi-lieksan-uimahalli", lieksaChristmasHtml);
  assert.equal(hours.length, 1);
  assert.deepEqual(hours[0].week, [[{ start: 720, end: 1200 }], [{ start: 360, end: 1200 }],
    [{ start: 480, end: 1200 }], [{ start: 480, end: 1200 }], [{ start: 360, end: 1200 }],
    [{ start: 540, end: 1020 }], []]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 480, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 360, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.equal(exceptions.some(e => e.unconfirmed), false);
});

test("Lieksa throws without the Christmas page or when it drifts", () => {
  assert.throws(() => parseLieksaPool(lieksaHtml, source, "fi-lieksan-uimahalli"), /Christmas page missing/);
  assert.throws(() => parseLieksaPool(lieksaHtml, source, "fi-lieksan-uimahalli",
    lieksaChristmasHtml.replace("klo 11", "klo 12")), /Christmas block changed/);
  assert.throws(() => parseLieksaPool(lieksaHtml.replace("<p>Sunnun\u00adtai suljettu</p>", ""),
    source, "fi-lieksan-uimahalli", lieksaChristmasHtml), /Incomplete Lieksa/);
});

const tervakoskiHtml = `<main>
<p>Uimahallin aukioloajat Ma 31.8.2026- Su 30.5.2027</p>
<p>Ma 15.00- 20.30</p><p>Ti 6.00- 20.30</p>
<p>Ke 15.00- 20.30, vesijumpat klo 9:30 – 10:00 ja 10:15-10:45</p>
<p>To 6.00- 20.30</p><p>Pe 6.00- 20.30</p><p>La 11.00- 16.00</p>
<p>Sisäänpääsy päättyy tuntia ennen sulkemisaikaa, uinti-, kuntosali- ja kahvioaika päättyy puoli tuntia ennen sulkemisaikaa.</p>
<p>POIKKEUS- JA ERIKOISPÄIVÄT kaudella 2026-2027</p>
<p>To 24.12- Su 27.12. suljettu</p><p>Ma-Ke 28.-30.12. aukiolo 14.00-20.00</p>
<p>To 31.12. aukiolo 12.00-18.00</p><p>Pe 1.1. 2027 suljettu</p>
<p>Ti 5.1.2027 aukiolo 6.00- 18.00</p><p>Ke 6.1.2027 suljettu</p>
<p>Pe 19.2.2027 Vesidisko</p>
<p>Vko 9 1.3.- 7.3.2027 koululaisten talviloma, poikkeavat aukioloajat mahdollisia.</p>
<p>Viikon aikana uimahallikäynnin yhteydessä maksuton uimamatkamerkkien suoritus ja maksuttomat merkit, hyppytunnit ke klo 18.30-19.30 & pe klo 18.00-19.00</p>
<p>To 25.3.2027 aukiolo 6.00- 18.00</p><p>Pe 26.3.- Ma 29.3.2027 suljettu</p>
<p>Ke 31.3.2027 ohjaustoiminta peruttu 8.00-12.00, huoltotyöt.</p>
<p>Ke 5.5.2027 aukiolo 15-18.00</p><p>To 6.5.2027 suljettu</p>
<p>Kesäsulku alkaa ke 23.6.2027-></p></main>`;
const manttaHtml = `<main>
<p>Aukioloajat (ei koske poikkeusaukioloaikoja):</p>
<p>MAANANTAI (Suljettu)*</p><p>TIISTAI 6.30 – 20.00 (21)</p>
<p>KESKIVIIKKO14.00 – 20.00 (21)</p><p>TORSTAI 6.30 – 20.00 (21)</p>
<p>PERJANTAI 14.00 – 20.00 (21)</p><p>LAUANTAI 12.00 – 17.00 (18)</p>
<p>SUNNUNTAI Suljettu</p>
<p>Lipunmyynti suljetaan tunti ennen uimahallin sulkemista</p>
<p>Allastilat suljetaan 30 minuuttia ennen uimahallin sulkemista</p>
<a href="https://manttavilppula.fi/wp-content/uploads/2026/12/Vuodenvaihteen-26-27-viikkojen-aukioloajat.docx">Vuodenvaihde</a></main>`;
const vuokattiAukiHtml = `<main><p>AREENA</p><p>MA-PE 8:00-21:00</p><p>LA-SU 9:00-21:00</p>
<p>UIMAHALLI</p><p>31.8.2026 – 31.5.2027</p>
<p>MA-PE klo 8:00-21:00</p><p>LA klo 11:00-19:00</p><p>SU klo 10:00 – 18:00</p>
<p>POIKKEUKSET:</p><p>24.12. Jouluaatto – suljettu</p>
<p>25.12. Joulupäivä klo 10.00–18.00</p><p>26.12. Tapaninpäivä klo 11.00–19.00</p>
<p>31.12. Uudenvuodenaatto klo 8.00–18.00</p>
<p>1.1.2027 Uudenvuodenpäivä klo 10.00–18.00</p>
<p>6.1.2027 Loppiainen klo 10.00–18.00</p></main>`;
const vuokattiHallHtml = `<main><p>Katso aukioloajat TÄÄLTÄ</p>
<p>Altaat suljetaan 30min ennen sulkemisaikaa.</p></main>`;

test("Tervakoski swim/entry split, Sunday closed, 23.12 unconfirmed", () => {
  const { hours, exceptions } = parseTervakoskiPool(tervakoskiHtml, source, "fi-tervakosken-uimahalli");
  assert.deepEqual(hours[0].week[0], [{ start: 900, end: 1200 }]);
  assert.deepEqual(hours[0].week[6], []);
  assert.deepEqual(hours[1].week[5], [{ start: 660, end: 900 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-28", "swim").intervals, [{ start: 840, end: 1170 }]);
  assert.throws(() => parseTervakoskiPool(tervakoskiHtml.replace("La 11.00- 16.00", "La 11.00- 16.00</p><p>Su 11.00- 16.00"), source, "fi-tervakosken-uimahalli"));
  // February gate (C r12): season to 30.5.2027, only February item is
  // 19.2 vesidisko inside ordinary hours, talviloma starts 1.3 — so
  // validity runs to 2027-02-28 only, spring rows pinned not emitted.
  assert.equal(hours[0].validTo, "2027-02-28");
  assert.equal(hours[1].validTo, "2027-02-28");
  assert.equal(exceptions.some(i => i.from >= "2027-02-01"), false);
  // Nested-list rendering (talviloma note merged into the Vko 9 line)
  // parses identically.
  const merged = tervakoskiHtml.replace(
    "mahdollisia.</p>\n<p>Viikon aikana", "mahdollisia. Viikon aikana");
  assert.equal(parseTervakoskiPool(merged, source, "fi-tervakosken-uimahalli").hours[0].validTo, "2027-02-28");
  // A new February row, a moved spring row, or a changed vesidisko row
  // all throw.
  assert.throws(() => parseTervakoskiPool(tervakoskiHtml.replace(
    "<p>Pe 19.2.2027 Vesidisko</p>", "<p>Ma 15.2.2027 suljettu</p><p>Pe 19.2.2027 Vesidisko</p>"),
    source, "fi-tervakosken-uimahalli"), /February exception/);
  assert.throws(() => parseTervakoskiPool(tervakoskiHtml.replace(
    "</main>", "<p>Ma 15.2.2027 suljettu</p></main>"),
    source, "fi-tervakosken-uimahalli"), /February exception/);
  assert.throws(() => parseTervakoskiPool(tervakoskiHtml.replace(
    "To 25.3.2027 aukiolo 6.00- 18.00", "To 25.3.2027 suljettu"),
    source, "fi-tervakosken-uimahalli"), /spring exceptions changed/);
  assert.throws(() => parseTervakoskiPool(tervakoskiHtml.replace(
    "Pe 19.2.2027 Vesidisko", "Pe 19.2.2027 suljettu"),
    source, "fi-tervakosken-uimahalli"), /spring exceptions changed|February exception/);
  // Edition gate: 28.2 still parses, 1.3 throws (talviloma not claimed).
  assert.equal(parseTervakoskiPool(tervakoskiHtml,
    { ...source, checkedAt: "2027-02-28T10:00:00Z" }, "fi-tervakosken-uimahalli").hours[0].validTo, "2027-02-28");
  assert.throws(() => parseTervakoskiPool(tervakoskiHtml,
    { ...source, checkedAt: "2027-03-01T10:00:00Z" }, "fi-tervakosken-uimahalli"), /needs review/);
});
test("Mänttä parenthesis is hall closing; .docx Mondays open", () => {
  const { hours, exceptions } = parseManttaPool(manttaHtml, source, "fi-mantan-uimahalli");
  assert.deepEqual(hours[0].week[1], [{ start: 390, end: 1230 }]); // swim to 20.30
  assert.deepEqual(hours[1].week[1], [{ start: 390, end: 1200 }]); // tickets to 20.00
  assert.deepEqual(hours[0].week[0], []);
  assert.deepEqual(findException(exceptions, "2026-12-21", "swim").intervals, [{ start: 600, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.throws(() => parseManttaPool(manttaHtml.replace("20.00 (21)", "20.00 (22)"), source, "fi-mantan-uimahalli"));
  assert.throws(() => parseManttaPool(manttaHtml.replace("26-27-viikkojen", "27-28-viikkojen"), source, "fi-mantan-uimahalli"));
});
test("Vuokatti UIMAHALLI block only, swim only, AREENA values throw", () => {
  const { hours, exceptions } = parseVuokattiPool(vuokattiAukiHtml, source, "fi-vuokatin-uimahalli", vuokattiHallHtml);
  assert.equal(hours.length, 1);
  assert.deepEqual(hours[0].week[0], [{ start: 480, end: 1230 }]);
  assert.deepEqual(hours[0].week[5], [{ start: 660, end: 1110 }]);
  assert.deepEqual(hours[0].week[6], [{ start: 600, end: 1050 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 600, end: 1050 }]);
  assert.throws(() => parseVuokattiPool(vuokattiAukiHtml.replace("26.12. Tapaninpäivä klo 11.00–19.00", "26.12. Tapaninpäivä klo 9.00–21.00"), source, "fi-vuokatin-uimahalli", vuokattiHallHtml));
});

const kaarinaHtml = `<main>
<p>Maanantaisin, keskiviikkoisin ja perjantaisin kello 6.00-20.00</p>
<p>Tiistaisin kello 10.00-20.00</p><p>Torstaisin kello 8.00-20.00</p>
<p>Uintiaika päättyy kello 20.30. Uimahallista on oltava ulkona kello 21.00.</p>
<p>Lauantaisin ja sunnuntaisin kello 12.00-17.00</p>
<p>Uima-aika kello 12.00-17.30. Uimahallista on oltava ulkona kello 17.45.</p></main>`;
const kaarinaExceptionsHtml = `<main><p>Kaarinan uimahalli ja Kuntokoulu</p>
<p>ti 22.12. Uimahalli ja Kuntokoulu avautuu vasta klo 12</p>
<p>ke 23.12. Jouluaaton aatto, kassa avoinna klo 6-15</p>
<p>to 24.12.-la 26.12. Joulu, suljettu</p>
<p>to 31.12. Uudenvuoden aatto, kassa avoinna klo 8-15</p>
<p>Keskusliikuntapuisto</p><p>ke 23.12. Avoinna klo 8-15</p></main>`;
test("Kaarina kassa entry, swim = kassa + 30, 1.1/6.1 unconfirmed", () => {
  const { hours, exceptions } = parseKaarinaPool(kaarinaHtml, source, "fi-kaarinan-uimahalli", kaarinaExceptionsHtml);
  assert.deepEqual(hours[0].week[1], [{ start: 600, end: 1230 }]);
  assert.deepEqual(hours[1].week[5], [{ start: 720, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-22", "entry").intervals, [{ start: 720, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.equal(findException(exceptions, "2027-01-01", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "entry").unconfirmed, true);
  assert.throws(() => parseKaarinaPool(kaarinaHtml, source, "fi-kaarinan-uimahalli",
    kaarinaExceptionsHtml.replace("ke 23.12. Jouluaaton aatto, kassa avoinna klo 6-15", "ke 23.12. suljettu")));
});

const kangasalaHtml = `<main>
<p>Sisäänpääsy päättyy 75 minuuttia ennen sulkemista. Allasosasto, kahvila ja lipunmyynti sulkeutuvat 30 minuuttia ennen sulkemista.</p>
<p>Aukioloajat:</p><p>Maanantaina klo 6.00–21.00</p><p>Tiistaina klo 6.00–21.00</p>
<p>Keskiviikkona klo 11.00–21.00</p><p>Torstaina klo 6.00–21.00</p>
<p>Perjantaina klo 6.00–21.00</p><p>Lauantaina klo 10.00–18.00</p>
<p>Sunnuntai klo 10.00-18.00</p>
<p>Aukioloajat kesäkuussa pl. huoltotauko (yleensä juhannukselta heinäkuun loppuun):</p>
<p>Maanantaina klo 6.00–19.30</p><p>Tiistaina klo 6.00–19.30</p>
<p>Keskiviikkona klo 11.00–19.30</p><p>Torstaina klo 6.00–19.30</p>
<p>Perjantaina klo 6.00–19.30</p><p>Lauantaina klo 10.00–18.00</p>
<p>Sunnuntaina suljettu</p><p>Poikkeavat aukioloajat</p>
<p>Arkipyhien aattopäivät: Kuohu suljetaan klo 18.</p>
<p>Pääsiäinen to-ma: Aukiolo klo 10-18.</p>
<p>Helatorstai, tapaninpäivä, loppiainen: Aukiolo klo 10-18.</p>
<p>Kesäkuu: Aukiolo ark. klo 19:30 saakka, la klo 10-18, su suljettu. Huoltotauko yleensä juhannukselta alkaen 5-7 vko.</p>
<p>Uudenvuodenpäivä, vappupäivä, juhannusaatto, juhannuspäivä, itsenäisyyspäivä, jouluaatto, joulupäivä: Kuohu on suljettu.</p></main>`;
test("Kangasala entry -75, swim -30, June kept out, 23.12 unconfirmed", () => {
  const { hours, exceptions } = parseKangasalaPool(kangasalaHtml, source, "fi-kangasalan-uimahalli-kuohu");
  assert.deepEqual(hours[0].week[2], [{ start: 660, end: 1230 }]);
  assert.deepEqual(hours[1].week[0], [{ start: 360, end: 1185 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 600, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, [{ start: 360, end: 1005 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 360, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.throws(() => parseKangasalaPool(
    kangasalaHtml.replace("Sunnuntaina suljettu", "Sunnuntaina klo 10.00–18.00"),
    source, "fi-kangasalan-uimahalli-kuohu"));
});

const nivalaHtml = `<main><p>Uimalan aukioloajat</p>
<p>Ma-ti 14.00-21.00</p><p>Ke 8.00-21.00</p><p>To 14.00-21.00</p>
<p>Pe 6.00-20.00</p><p>La 11.00-18.00</p><p>Su 12.00-17.00</p>
<p>Uintiaika loppuu 30min ennen sulkemista!</p>
<p>Kahvion ja kuntosalin aukioloajat</p><p>Ma-Ti 10.00-21.00</p></main>`;
const nivalaHallHtml = `<main><p>Uintiaika päättyy puolituntia ennen varsinaista sulkemisaikaa. Lipunmyynti lopetetaan tunti ennen sulkemisaikaa.</p></main>`;
test("Nivala Uimala block only, Christmas unconfirmed", () => {
  const { hours, exceptions } = parseNivalaPool(nivalaHtml, source, "fi-nivalan-uimahalli-uikko", nivalaHallHtml);
  assert.deepEqual(hours[0].week[4], [{ start: 360, end: 1170 }]);
  assert.deepEqual(hours[1].week[6], [{ start: 720, end: 960 }]);
  assert.equal(findException(exceptions, "2026-12-24", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "entry").unconfirmed, true);
  assert.throws(() => parseNivalaPool(nivalaHtml.replace("</main>", "<p>Jouluna suljettu</p></main>"),
    source, "fi-nivalan-uimahalli-uikko", nivalaHallHtml));
});

const orimattilaHtml = `<main><p>Uimahalli</p></main><aside>
<p><strong>Uimahallin aukioloajat 1.1.-14.6. ja 10.8.-31.12.2026</strong></p>
<p><strong>Ma </strong>klo <strong>14–21</strong><br /><strong>Ti </strong>klo <strong>8–20</strong><br />
<strong>Ke</strong> klo <strong>7</strong><strong>–20</strong><br /><strong>To </strong>klo <strong>9–20</strong><br />
<strong>Pe</strong> klo <strong>7–20</strong><br /><strong>La</strong> klo <strong>10–17</strong><br />
<strong>Su </strong>klo <strong>9–17</strong></p>
<p>Uintiaika päättyy 30min ennen uimahallin sulkeutumista.</p>
<p><em>Kahvio sulkeutuu tuntia ennen uimahallin sulkeutumista!</em></p>
<p><strong>Poikkeavat aukioloajat uimahallissa:</strong></p>
<p><strong>ke 23.12.- la 26.12. Joulu</strong>, SULJETTU<br />
<strong>ke 31.12. Uuden vuoden aatto</strong>, SULJETTU</p>
<p><strong>Uimahallin huoltotauko 15.6.-9.8.2026</strong></p></aside>`;
test("Orimattila sidebar block, swim only, edition ends 31.12.2026", () => {
  const { hours, exceptions } = parseOrimattilaPool(orimattilaHtml, source, "fi-orimattilan-uimahalli");
  assert.equal(hours.length, 1);
  assert.equal(hours[0].validTo, "2026-12-31");
  assert.deepEqual(hours[0].week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(hours[0].week[2], [{ start: 420, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, []);
  assert.equal(findException(exceptions, "2027-01-01", "swim"), undefined);
  assert.throws(() => parseOrimattilaPool(orimattilaHtml,
    { ...source, checkedAt: "2027-01-01T10:00:00Z" }, "fi-orimattilan-uimahalli"));
});

const pyhajarviHtml = `<main>
<p>Huom. Poikkeusaukioloajat löydät Ajankohtaista- välilehdeltä.</p>
<p>UIMAHALLIN AUKIOLOAJAT</p><p>Maanantai 14:00 - 21:00</p>
<p>Tiistai 14:00 - 20:00</p><p>Keskiviikko 14:00 - 20:00</p>
<p>Torstai 14:00 - 20:00</p><p>Perjantai 14:00 - 20:00</p>
<p>Lauantai 10:00 - 15:00</p><p>Sunnuntai SULJETTU</p>
<p>Lipunmyynti sulkeutuu (1) tuntia aikaisemmin.</p>
<p>KUNTOSALIN AUKIOLOAJAT</p><p>Maanantai 07:30 - 22:00</p></main>`;
test("Pyhäjärvi printed week is swim, entry -60, Christmas unconfirmed", () => {
  const { hours, exceptions } = parsePyhajarviPool(pyhajarviHtml, source, "fi-pyhajarven-uimahalli");
  assert.deepEqual(hours[0].week[0], [{ start: 840, end: 1260 }]);
  assert.deepEqual(hours[0].week[6], []);
  assert.deepEqual(hours[1].week[5], [{ start: 600, end: 840 }]);
  assert.equal(findException(exceptions, "2026-12-25", "swim").unconfirmed, true);
  assert.throws(() => parsePyhajarviPool(pyhajarviHtml.replace("</main>", "<p>Jouluaatto suljettu</p></main>"),
    source, "fi-pyhajarven-uimahalli"));
});

const oulainenHtml = `<main><img src="/sites/oulainen.fi/files/Uimahalli%20L%C3%A4hde/JOULU%202026%20(1).jpg"><p>Aukioloajat</p><p>7.9 - 13.12.2026</p>
<p>MA14.00-21.00</p><p>TI6.30-21.00</p><p>KE14.00-21.00</p>
<p>TO*6.30-8.00</p><p>14.00-21.00</p><p>PE14.00-20.00</p>
<p>LA11.00-18.00</p><p>SUSULJETTU</p>
<p>*Torstain aamu-uinti vain omalla rannekkeella.</p>
<p>Lipunmyynti ja kahvio suljetaan tuntia ennen, uintiaika päättyy puoli tuntia ennen sulkemisaikaa.</p>
<p>Arkipyhien aattoina suljemme 20.00. Juhlapyhät olemme kiinni.</p></main>`;
test("Oulainen Thu morning wristband-only, poster weeks to 10.1.2027", () => {
  const { hours, exceptions } = parseOulainenPool(oulainenHtml, source, "fi-uimahalli-lahde");
  assert.equal(hours.length, 10);
  assert.equal(hours[0].validTo, "2026-12-13");
  assert.deepEqual(hours[0].week[3], [{ start: 390, end: 450 }, { start: 840, end: 1230 }]);
  assert.deepEqual(hours[1].week[3], [{ start: 840, end: 1200 }]);
  // Poster weeks: no morning swim; Christmas closures are empty slots.
  assert.deepEqual([hours[2].validFrom, hours[2].validTo], ["2026-12-14", "2026-12-20"]);
  assert.deepEqual(hours[2].week[1], [{ start: 840, end: 1230 }]);
  assert.deepEqual(hours[4].week[2], [{ start: 660, end: 1050 }]);
  assert.deepEqual(hours[5].week[2], [{ start: 660, end: 1020 }]);
  assert.deepEqual(hours[4].week.slice(3), [[], [], [], []]);
  assert.deepEqual(hours[6].week[4], []);
  assert.deepEqual(hours[8].week[2], []);
  assert.deepEqual(hours[8].week[5], [{ start: 660, end: 1050 }]);
  assert.equal(hours[9].validTo, "2027-01-10");
  assert.deepEqual(exceptions, []);
  assert.throws(() => parseOulainenPool(oulainenHtml,
    { ...source, checkedAt: "2027-01-11T10:00:00Z" }, "fi-uimahalli-lahde"));
  assert.throws(() => parseOulainenPool(oulainenHtml.replace("JOULU%202026%20(1).jpg", "JOULU%202027.jpg"),
    source, "fi-uimahalli-lahde"), /Christmas poster changed/);
  assert.throws(() => parseOulainenPool(oulainenHtml.replace("13.12.2026", "20.12.2026"),
    source, "fi-uimahalli-lahde"));
});


const kuhmoHtml = `<main>
<p>Aukioloajat 7.-13.12.</p><p>ma – suljettu</p><p>ti – klo 13.30-20.00</p><p>ke – klo 13.30-20.00</p><p>to – klo 13.30-20.00</p><p>pe – klo 13.30-20.00</p><p>la – klo 10.00-16.00</p><p>su – suljettu</p>
<p>Aukioloajat 14.-20.12.</p><p>ma – klo 13.30-20.00 (tonttu-uinti klo 16.30-19.30)</p><p>ti – klo 13.00-20.00</p><p>ke – klo 13.00-20.00</p><p>to – klo 13.00-20.00</p><p>pe – suljettu (henkilökunnan koulutus)</p><p>la – klo 5-11 (tunnelmallinen joulu-uinti)</p>
<p>Aukioloajat 21.-27.12.</p><p>ma – klo 13.00-20.00</p><p>ti – klo 13.00-20.00</p><p>ke – klo 7.00-13.00</p><p>to – suljettu (jouluaatto)</p><p>pe – suljettu (joulupäivä)</p><p>la – suljettu (tapaninpäivä)</p><p>su – suljettu</p>
<p>Aukioloajat 28.12.26.-3.1.27.</p><p>ma – klo 10.00-20.00</p><p>ti – klo 10.00-20.00</p><p>ke – klo 10.00-20.00</p><p>to – suljettu (uudenvuodenaatto)</p><p>pe – suljettu (uudenvuodenpäivä)</p><p>la – suljettu</p><p>su – suljettu</p>
<p>Aukioloajat 4.1.-10.1.</p><p>ma – klo 13.00-20.00</p><p>ti – klo 10.00-16.00</p><p>ke – suljettu (loppiainen)</p><p>to – klo 13.00-20.00</p><p>pe – klo 13.00-20.00</p><p>la – klo 10.00-16.00</p><p>su – suljettu</p>
<p>Ulko-ovi menee lukkoon puoli tuntia ennen hallin sulkemisaikaa. Samalla sulkeutuu kassa sekä sähköisten avainten koodaukset ja päivitykset.</p>
<p>Allastilasta on poistuttava viimeistään 30 minuuttia ennen sulkemisaikaa ja suihkutiloista 15 minuuttia ennen sulkemista.</p></main>`;

test("Kuhmo encodes five dated week blocks, swim and entry both close-30", () => {
  assert.equal(kuhmoPoolUrl("fi-kuhmon-uimahalli"),
    "https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/");
  const { hours, exceptions } = parseKuhmoPool(kuhmoHtml, source, "fi-kuhmon-uimahalli");
  assert.equal(hours.length, 10);
  assert.deepEqual(hours.map(h => [h.kind, h.validFrom, h.validTo]), [
    ["swim", "2026-12-07", "2026-12-13"], ["entry", "2026-12-07", "2026-12-13"],
    ["swim", "2026-12-14", "2026-12-19"], ["entry", "2026-12-14", "2026-12-19"],
    ["swim", "2026-12-21", "2026-12-27"], ["entry", "2026-12-21", "2026-12-27"],
    ["swim", "2026-12-28", "2027-01-03"], ["entry", "2026-12-28", "2027-01-03"],
    ["swim", "2027-01-04", "2027-01-10"], ["entry", "2027-01-04", "2027-01-10"],
  ]);
  assert.deepEqual(hours[0].week, [[], [{ start: 810, end: 1170 }], [{ start: 810, end: 1170 }],
    [{ start: 810, end: 1170 }], [{ start: 810, end: 1170 }], [{ start: 600, end: 930 }], []]);
  assert.deepEqual(hours[2].week[5], [{ start: 300, end: 630 }]); // joulu-uinti Sat 5-11
  assert.deepEqual(hours[4].week[2], [{ start: 420, end: 750 }]); // 23.12 7-13
  assert.deepEqual(hours[1].week, hours[0].week); // entry end = swim end, both -30
  assert.equal(findException(exceptions, "2026-12-20", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-20", "entry").unconfirmed, true);
  assert.equal(exceptions.length, 2);
});

test("Kuhmo throws on drift and after the 2027-01-10 edition cliff", () => {
  assert.throws(() => parseKuhmoPool(kuhmoHtml.replace("henkilökunnan koulutus", "remontti"),
    source, "fi-kuhmon-uimahalli"), /day note changed/);
  assert.throws(() => parseKuhmoPool(kuhmoHtml.replace("Aukioloajat 4.1.-10.1.", "Aukioloajat 4.1.-17.1."),
    source, "fi-kuhmon-uimahalli"), /week block changed/);
  assert.throws(() => parseKuhmoPool(kuhmoHtml,
    { ...source, checkedAt: "2027-01-11T10:00:00Z" }, "fi-kuhmon-uimahalli"), /needs review/);
  assert.throws(() => parseKuhmoPool(kuhmoHtml, source, "fi-vesimaailma-louhi"), /Not a Kuhmo pool/);
});

const louhiHtml = `<main>
<p>Aukioloajat:</p><p>ma, ke, to ja pe klo 6-20</p><p>ti klo 10-20</p><p>la-su ja arkipyhinä klo 11-18.</p>
<p>Aukioloajat</p><p>Ma, ke, to, pe klo 6–20</p><p>Ti klo 10–20</p><p>La–su klo 11–18</p>
<p>Lipun myynti päättyy 1 h ennen Louhen sulkeutumista.</p>
<p>Altaat sulkeutuvat 30 min ennen Louhen sulkeutumista.</p>
<p>Louhi sulkeutuu klo 18 seuraavina päivinä:</p>
<p>Uudenvuoden aattona</p><p>Juhannusaaton aattona</p><p>Jouluaaton aattona</p>
<p>Suljettu:</p><p>Juhannusaattona</p><p>Juhannuspäivänä</p><p>Jouluaattona</p>
<p>Joulupäivänä</p><p>Uudenvuodenpäivänä</p></main>`;

test("Louhi encodes the standing week, swim -30, entry -60, 23+31.12 held unconfirmed", () => {
  assert.equal(louhiPoolUrl("fi-vesimaailma-louhi"), "https://vesimaailmalouhi.fi/");
  const { hours: [swim, entry], exceptions } = parseLouhiPool(louhiHtml, source, "fi-vesimaailma-louhi");
  assert.deepEqual(swim.week, [[{ start: 360, end: 1170 }], [{ start: 600, end: 1170 }],
    [{ start: 360, end: 1170 }], [{ start: 360, end: 1170 }], [{ start: 360, end: 1170 }],
    [{ start: 660, end: 1050 }], [{ start: 660, end: 1050 }]]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1140 }]);
  assert.deepEqual(entry.week[5], [{ start: 660, end: 1020 }]);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-23", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 1050 }]);
  assert.equal(findException(exceptions, "2026-12-31", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-31", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 660, end: 1050 }]);
  assert.equal(exceptions.filter(e => e.unconfirmed).length, 4);
});

test("Louhi throws when the week or footer rules drift", () => {
  assert.throws(() => parseLouhiPool(louhiHtml.replace("ti klo 10-20", "ti klo 9-20"),
    source, "fi-vesimaailma-louhi"), /body week changed/);
  assert.throws(() => parseLouhiPool(louhiHtml.replace("Joulupäivänä", "Tapaninpäivänä"),
    source, "fi-vesimaailma-louhi"), /footer rules changed/);
  assert.throws(() => parseLouhiPool(louhiHtml, source, "fi-kuhmon-uimahalli"), /Not a Louhi pool/);
});

const vierumakiHtml = `<main>
<p>Uimahalli | Aukioloajat</p>
<p>ma-ti klo 8-20</p><p>ke-pe klo 13-20</p><p>la klo 10-20</p><p>su klo 10-19</p>
<p>Lipunmyynti loppuu puoli tuntia ennen hallin sulkeutumista. Allastilat suljetaan aikataulussa merkityn ajan mukaisesti, jonka jälkeen on puoli tuntia aikaa poistua pukeutumistiloista.</p>
<p>Uimahalli on suljettu 14.–17.12.2026 huoltotoimenpiteiden vuoksi.</p>
<p>Uimahalli avataan jälleen perjantaina 18.12.2026 normaalien aukioloaikojen mukaisesti. Pahoittelemme sulusta aiheutuvaa haittaa ja kiitämme ymmärryksestä.</p>
<p>Uimahallin aukioloajat joulun aikaan:</p>
<p>ke 23.12. klo 13–20</p>
<p>jouluaatto 24.12. klo 8–15</p>
<p>joulupäivä 25.12. klo 11–20</p>
<p>tapaninpäivä 26.12. klo 10-20</p>
<p>su-ke 27.–30.12. klo 10-21</p>
<p>uudenvuodenaatto 31.12. klo 10–21</p>
<p>pe-ma 1.-4.1. klo 10-21</p>
<p>ti 5.1. klo 13-20</p>
<p>loppiainen 6.1. klo 10-17</p>
<p>Uimahallin sisäänpääsy sulkeutuu puoli tuntia ennen uimahallin sulkemista. Pukuhuoneet sulkeutuvat puoli tuntia uimahallin sulkemisajan jälkeen.</p></main>`;

test("Vierumäki printed hours are swim hours; entry ends 30 min earlier; maintenance + Christmas exact", () => {
  assert.equal(vierumakiPoolUrl("fi-vierumaen-uimahalli"),
    "https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli");
  const { hours: [swim, entry], exceptions } =
    parseVierumakiPool(vierumakiHtml, source, "fi-vierumaen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1200 }]);
  assert.deepEqual(swim.week[2], [{ start: 780, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1200 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 1140 }]);
  assert.deepEqual(entry.week[0], [{ start: 480, end: 1170 }]);
  assert.deepEqual(entry.week[6], [{ start: 600, end: 1110 }]);
  for (const day of ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"]) {
    assert.deepEqual(findException(exceptions, day, "swim").intervals, []);
    assert.deepEqual(findException(exceptions, day, "entry").intervals, []);
  }
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 780, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 480, end: 900 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "entry").intervals, [{ start: 480, end: 870 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 660, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-27", "swim").intervals, [{ start: 600, end: 1260 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, [{ start: 600, end: 1260 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 780, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 1020 }]);
  assert.equal(exceptions.some(item => item.unconfirmed), false);
  assert.throws(() => parseVierumakiPool(
    vierumakiHtml.replace("14.–17.12.2026", "14.–16.12.2026"), source, "fi-vierumaen-uimahalli"),
    /Vierumäki maintenance closure/);
});

test("Louhi accepts only the matching repeated public holiday hours in the footer", () => {
  const page = louhiHtml.replace("Louhi sulkeutuu klo 18", "Arkipyhinä klo 11-18</p><p>Louhi sulkeutuu klo 18");
  const id = "fi-vesimaailma-louhi";
  assert.deepEqual(parseLouhiPool(page,source,id),parseLouhiPool(louhiHtml,source,id));
  assert.throws(()=>parseLouhiPool(page.replace("Arkipyhinä klo 11-18","Arkipyhinä klo 11-19"),source,id));
});

import {louhiCurrentHolidayRoute,finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
test("Louhi updated official article resolves New Year's Eve conflict without borrowing the mood-swim clock for water or ticket closing",()=>{
  const id="fi-vesimaailma-louhi",url=louhiPoolUrl(id),source={url,checkedAt:"2026-12-31T12:00:00Z"};
  const main="<title>Louhi</title>"+louhiHtml,article="<title>Holiday update</title><article>31.12. 6–18</article>";
  const route=louhiCurrentHolidayRoute({id,url,parse:parseLouhiPool},{main:winterDocument(main).digest,article:winterDocument(article).digest});
  const result=route.parse(main,source,id,article);
  assert.deepEqual(findException(result.exceptions,"2026-12-31","swim").intervals,[{start:360,end:1050}]);
  assert.deepEqual(findException(result.exceptions,"2026-12-31","entry").intervals,[{start:360,end:1020}]);
  assert.equal(findException(result.exceptions,"2026-12-23","swim").unconfirmed,true);
  assert.equal(result.hoursSupplement.url,route.extraUrl);
  const prior={...parseLouhiPool(main,source,id),sources:{hours:source}};
  assert.equal(finnishPreviousProgramme(prior),"ada1ada2525a5ee91d2d384adad0d55a6542b0b541b7994bf5f0f21410304e06");
  assert.ok(route.ownsPrevious(prior,result,new Date(source.checkedAt)));
  const current={...result,sources:{hours:source,hoursSupplement:result.hoursSupplement}};
  assert.ok(route.ownsPrevious(current,result,new Date(source.checkedAt)));
  assert.throws(()=>route.parse(main,source,id,article.replace("6–18","6–20")));
  assert.throws(()=>route.parse(main.replace("Lipun myynti","Kahvila"),source,id,article));
});

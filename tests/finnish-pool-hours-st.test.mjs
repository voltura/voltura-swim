import assert from "node:assert/strict";
import test from "node:test";
import {
  tuusulaPoolUrl, parseTuusulaPool,
  saloPoolUrl, parseSaloPool,
  siuntioPoolUrl, parseSiuntioPool,
  suonenjokiPoolUrl, parseSuonenjokiPool,
  sysmaPoolUrl, parseSysmaPool,
  tornioPoolUrl, parseTornioPool, tornioExceptionsUrl,
} from "../scripts/finnish-pool-hours-st.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce ONLY the lines captured from the live pages 2026-12-08
// (rendered text). The parsers were corrected 2026-12-09 against live raw HTML
// (see ../raw-html-validation-2026-12-09/finland.md); live validation on Lenovo
// is still outstanding.
const tuusulaHtml = `<main><h2>Yhteystiedot ja aukioloajat</h2><h3>Aukioloajat:</h3><ul>
<li>maanantai kello 6.00−21.00</li><li>tiistai kello 6.00−21.00</li>
<li>keskiviikko kello 11.00−21.00</li><li>torstai kello 6.00−21.00</li>
<li>perjantai kello 6.00−21.00</li><li>lauantai kello 11.00−18.00</li>
<li>sunnuntai kello 11.00−18.00</li></ul>
<h3>Joulun ajan aukioloajat:</h3><ul>
<li>Ke 23.12 klo 11.00-18.00</li><li>To 24.12 suljettu</li><li>Pe 25.12 suljettu</li>
<li>La 26.12 klo 11.00-18.00</li><li>To 31.12 klo 06.00-18.00</li>
<li>Pe 1.1 suljettu</li><li>Ke 6.1 klo 11.00-18.00</li></ul>
<p>Arkipyhinä noudatamme sunnuntain aukioloaikoja. Kahvio on avoinna uimahallin kanssa samaan aikaan.</p>
<p><strong>Lipunmyynti loppuu tunti ennen sulkemisaikaa.</strong> Uintiaika päättyy 20 minuuttia ennen sulkemisaikaa.</p></main>`;

const saloHtml = `<main><h2>Poikkeavat aukioloajat</h2><ul>
<li>6.12. suljettu, itsenäisyyspäivä</li>
<li>18.12. Uimahalli suljetaan klo 17, kassa klo 16. Joulusauna klo 19-22 (liput ennakkoon uimahallin kassalta 1.12 alkaen).</li>
<li>23.12. klo 12-18</li><li>24.-26.12. suljettu, joulu</li>
<li>31.12. avoinna klo 6-14</li><li>1.1.2027 suljettu, uusivuosi</li>
<li>6.1.2027 suljettu loppiainen</li></ul>
<p>Kassa suljetaan aina tuntia ennen sulkemisaikaa.</p>
<h2>Aukioloajat</h2><p>Uimahallin kassa suljetaan tuntia ennen hallin sulkemisaikaa.</p><ul>
<li>Ma, ti, to ja pe 6.00-21.00</li><li>Ke 12.00-20.00</li><li>La ja su 11.00-18.00</li>
<li>Kuntosalilla ja altailla harjoitteluaika päättyy puoli tuntia ennen hallin sulkemista. Harjoitteluaika on 2,5 tuntia.</li></ul>
<h2>Uimahallin esteettömyystiedot</h2>
<ul><li>Ma klo 07.00-07.30</li><li>Ke klo 15.00-15.30</li><li>To klo 08.00-08.30</li></ul>
<p>Tiedote 2.12.2026: Salon uimahallin peseytymistilojen suihkuvesista on löytynyt legionellabakteereja</p></main>`;

const siuntioBlock = `<h3>Palveluajat</h3><h4>Aukioloajat</h4><p>Ma–su 7.00–21.00</p>
<h4>Poikkeavat aukioloajat</h4>
<h4>jouluaatto 24.12.2026</h4><p>To 10.00–16.00</p>
<h4>joulupäivä 25.12.2026</h4><p>Pe 8.00–20.00</p>
<h4>tapaninpäivä 26.12.2026</h4><p>La 7.00–21.00</p>
<h4>uudenvuoden aatto 31.12.2026</h4><p>To 7.00–21.00</p>
<h4>uudenvuodenpäivä 1.1.2027</h4><p>Suljettu</p>
<ul><li><strong>Kassa suljetaan</strong> tuntia ennen uimahallin sulkeutumista.</li>
<li><strong>Uintiaika päättyy</strong> 30 minuuttia ennen sulkemista.</li></ul>`;
const siuntioHtml = `<main>${siuntioBlock}${siuntioBlock}</main>`;

const suonenjokiHtml = `<main><h2>Aukioloajat</h2><p><strong>Uimahalli avoinna</strong></p><ul>
<li>ma-pe klo 11.00-20.00</li><li>la-su klo 12.00-19.00</li>
<li>Aamu-uinnit tiistaisin ja torstaisin klo 6-8. Tiistai aamuina ei ole saunoja lämpimänä.</li></ul>
<p><strong>Liikuntakeskus avoinna</strong> (asiakaspalvelu, kahvio, matkailuinfo ja rannekkeenmyynti)</p><ul>
<li>ma-pe klo 9.00-20.00</li><li>la-su klo 12.00-19.00</li></ul>
<p>Uimahalliin rannekkeenmyynti sulkeutuu arkisin klo 19.15 ja viikonloppuisin klo 18.15. Allastila sulkeutuu 30 minuuttia ennen sulkeutumisaikaa.</p>
<h2>Ajankohtaista</h2>
<p><strong>KYNTTILÄUINTI 2.0</strong> 22.12. Uimahalli ja kahvio auki klo 11-23 (klo 20-23 K16)</p>
<p><strong>ILMAISUINTIPÄIVÄ</strong> 23.12. Uimahalli ja kahvio auki klo 12-19</p>
<p><strong>JOULU</strong> 24.-27.12.2026 Uimahalli ja kahvio on suljettu</p>
<p>29.12.2026 tiistaina ei ole aamu-uintia. Muuten normaalit aukioloajat</p>
<p><strong>UUDENVUODEN AATTO</strong> 31.12.2026 Uimahalli auki klo 6-16, kahvio auki klo 9-16</p>
<p><strong>UUDENVUODENPÄIVÄ</strong> 1.1.2027 Uimahalli ja kahvio auki klo 12-19</p>
<p>5.1.2027 tiistaina ei ole aamu-uintia. Muuten normaalit aukioloajat.</p>
<p><strong>LOPPIAINEN</strong> 6.1.2027 Uimahalli ja kahvio auki klo 12-19</p>
<p>KANSALAISOPISTON RYHMÄLIIKUNTATUNNIT JOULUTAUOLLA <strong>30.11.2026</strong> – 6.1.2027</p>
<p>LIIKUNTAPALVELUIDEN RYHMÄLIIKUNTATUNNIT JOULUTAUOLLA <strong>21.12.2026</strong> – 10.1.2027</p>
<p>Tulevat poikkeusaukioloajat</p>
<h3>Poikkeavat allasvaraukset:</h3>
<p><strong>Lasten opetusallas varattu tonttu-uimakoululle:</strong></p><ul>
<li><strong>Ke 2.12</strong>. klo 16:15 – 17:45</li><li><strong>Ma 7.12.</strong> klo 16:15 – 17:45</li>
<li><strong>Ke 9.12.</strong> klo 16:15 – 17:45</li><li><strong>Ma 14.12.</strong> klo 16:15 – 17:45</li>
<li><strong>Ke 16.12.</strong> klo 16:15 – 17:45</li></ul>
<p>Tulossa olevat päivät: <strong>3.12.2026</strong></p>
<p><strong>7.1.2027 4.2.2027 4.3.2027 1.4.2027</strong></p></main>`;

const sysmaHtml = `<main>
<p>Uintiaika päättyy eli allas sulkeutuu puoli tuntia ennen ovien sulkeutumista eli 19.30 (lauantaisin 14.30).</p>
<p>Uimahallin lipunmyynti päättyy ja kahvio suljetaan tuntia ennen uimahallin sulkeutumista eli 19 (lauantaisin klo 14), silloin sulkeutuu myös ulko-ovi.</p>
<p>Maanantaisin halli on suljettu, silloin ei ole yleisöuintia. Sunnuntaisin ja arkipyhinä halli on suljettu.</p>
<p>Joulunajan aukioloajat</p><p>UIMAHALLI AVOINNA</p>
<table><tr><th>viikonpäivä</th><th>aamulla</th><th>illalla</th></tr>
<tr><td>tiistai</td><td>7-9</td><td>16-20</td></tr>
<tr><td>keskiviikko</td><td>7-9</td><td>13-20</td></tr>
<tr><td>torstai</td><td>7-9</td><td>16-20</td></tr>
<tr><td>perjantai</td><td>7-9</td><td>15-17 ja 18.30-20   hyppytunti 17-18.30 alle 15v.</td></tr>
<tr><td>lauantai</td><td>ei aamu-uintia</td><td>10-15</td></tr></table></main>`;

const tornioHtml = `<main>
<p><strong>Pe 4.12. klo7-19</strong></p><p><strong>La 5.12. klo 10-17</strong></p>
<p><strong>su 6.12. suljettu</strong></p><p><strong>Ke 9.12.klo 10-21</strong></p>
<p>Uimahallin aukioloajat:</p>
<table>
<tr><td>Maanantai</td><td>10-21</td></tr><tr><td>Tiistai</td><td>7-21</td></tr>
<tr><td>Keskiviikko</td><td>7-21</td></tr><tr><td>Torstai</td><td>7-21</td></tr>
<tr><td>Perjantai</td><td>7-21</td></tr><tr><td>Lauantai</td><td>10-17</td></tr>
<tr><td>Sunnuntai</td><td>10-17</td></tr></table>
<p><strong>Huomioithan seuraavat aikarajat:</strong></p>
<p>Kassa sulkeutuu <strong>1 tunti</strong> ennen sulkemisaikaa</p>
<p>Allastilat suljetaan <strong>30 minuuttia</strong> ennen</p>
<p>Peseytymistilat sulkeutuvat <strong>15 minuuttia</strong> ennen</p></main>`;

test("URL helpers map the six batch S–T venues", () => {
  assert.equal(tuusulaPoolUrl("fi-tuusulan-uimahalli"), "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-yhteystiedot-ja-aukioloajat/");
  assert.equal(saloPoolUrl("fi-salon-uimahalli"), "https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/");
  assert.equal(siuntioPoolUrl("fi-siuntion-uimahalli"), "https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/");
  assert.equal(suonenjokiPoolUrl("fi-suonenjoen-uimahalli"), "https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/");
  assert.equal(sysmaPoolUrl("fi-sysman-uimahalli"), "https://sysma.fi/uimahalli/");
  assert.equal(tornioPoolUrl("fi-tornion-uimahalli-kylpyla"), "https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/");
  assert.equal(tuusulaPoolUrl("fi-salon-uimahalli"), undefined);
});

test("Tuusula parser applies the -20 min swim / -60 min entry offsets and dated Christmas exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseTuusulaPool(tuusulaHtml, source, "fi-tuusulan-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1240 }]);
  assert.deepEqual(swim.week[2], [{ start: 660, end: 1240 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1060 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1200 }]);
  assert.deepEqual(entry.week[5], [{ start: 660, end: 1020 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 660, end: 1060 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, [{ start: 360, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 660, end: 1060 }]);
});

test("Tuusula parser fails closed without the exit rule and after the edition window", () => {
  assert.throws(() => parseTuusulaPool("<main><p>maanantai kello 6.00-21.00</p></main>", source, "fi-tuusulan-uimahalli"), /swim exit rule/u);
  const late = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseTuusulaPool(tuusulaHtml, late, "fi-tuusulan-uimahalli"), /needs review for the next edition/u);
});

test("Tuusula parser fails closed on an extra Christmas line", () => {
  const changed = tuusulaHtml.replace("Ke 6.1 klo 11.00-18.00</li>", "Ke 6.1 klo 11.00-18.00</li><li>To 7.1 klo 11.00-18.00</li>");
  assert.throws(() => parseTuusulaPool(changed, source, "fi-tuusulan-uimahalli"), /Incomplete Tuusula Christmas exceptions/u);
});

test("Salo parser applies the -30 min swim / -60 min entry offsets, the 18.12 early close and dated exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseSaloPool(saloHtml, source, "fi-salon-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 720, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1050 }]);
  assert.deepEqual(entry.week[2], [{ start: 720, end: 1140 }]);
  assert.deepEqual(findException(exceptions, "2026-12-18", "swim").intervals, [{ start: 360, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2026-12-18", "entry").intervals, [{ start: 360, end: 960 }]);
  // 23.12 conflict page 12-18 vs decision 6-14: unconfirmed, no winner picked.
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2026-12-23", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 810 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, []);
});

test("Salo parser throws on a legionella CLOSURE, not on the shower-water notice", () => {
  assert.throws(() => parseSaloPool(saloHtml + "<p>Legionellaa todettu suihkuvedessä, uimahalli suljettu toistaiseksi.</p>", source, "fi-salon-uimahalli"), /legionella/u);
  // The 2.12.2026 shower-water notice is already in the fixture: pool stays
  // open, so the parser must NOT throw on it.
  assert.doesNotThrow(() => parseSaloPool(saloHtml, source, "fi-salon-uimahalli"));
  const changed = saloHtml.replace("24.-26.12. suljettu, joulu</li>", "24.-26.12. suljettu, joulu</li><li>27.12. klo 12-18</li>");
  assert.throws(() => parseSaloPool(changed, source, "fi-salon-uimahalli"), /Salo exceptions block changed/u);
});

test("Siuntio parser accepts the duplicated service-hours block only when both copies agree", () => {
  const { hours: [swim, entry], exceptions } = parseSiuntioPool(siuntioHtml, source, "fi-siuntion-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 420, end: 1230 }]);
  assert.deepEqual(entry.week[6], [{ start: 420, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, [{ start: 600, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, [{ start: 480, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.equal(findException(exceptions, "2026-12-23", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "entry").unconfirmed, true);
});

test("Siuntio parser fails closed when the two copies disagree", () => {
  const changed = siuntioHtml.replace("To 7.00–21.00</p>", "To 7.00–20.00</p>");
  assert.throws(() => parseSiuntioPool(changed, source, "fi-siuntion-uimahalli"), /Conflicting Siuntio exception/u);
});

test("Suonenjoki parser includes the Tue/Thu morning swim, the news exceptions and the no-morning-swim days", () => {
  const { hours: [swim, entry], exceptions } = parseSuonenjokiPool(suonenjokiHtml, source, "fi-suonenjoen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 660, end: 1170 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 450 }, { start: 660, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1110 }]);
  assert.deepEqual(entry.week[0], [{ start: 660, end: 1155 }]);
  assert.deepEqual(entry.week[5], [{ start: 720, end: 1095 }]);
  assert.deepEqual(findException(exceptions, "2026-12-22", "swim").intervals, [{ start: 660, end: 1350 }]);
  assert.equal(findException(exceptions, "2026-12-22", "entry").unconfirmed, true);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-29", "swim").intervals, [{ start: 660, end: 1170 }]);
  assert.equal(findException(exceptions, "2026-12-29", "entry"), undefined);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 720, end: 1110 }]);
});

test("Suonenjoki parser fails closed on a new news line", () => {
  const changed = suonenjokiHtml.replace("LOPPIAINEN", "POIKKEUS 7.1.2027 Uimahalli auki klo 12-19</p><p>LOPPIAINEN");
  assert.throws(() => parseSuonenjokiPool(changed, source, "fi-suonenjoen-uimahalli"), /news changed/u);
});

test("Sysmä parser applies the table, the Friday diving-hour gap and the public-holiday rule", () => {
  const { hours: [swim, entry], exceptions } = parseSysmaPool(sysmaHtml, source, "fi-sysman-uimahalli");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 420, end: 510 }, { start: 960, end: 1170 }]);
  assert.deepEqual(swim.week[4], [{ start: 420, end: 510 }, { start: 900, end: 990 }, { start: 1110, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 870 }]);
  assert.deepEqual(swim.week[6], []);
  assert.deepEqual(entry.week[1], [{ start: 960, end: 1140 }]);
  assert.deepEqual(entry.week[4], [{ start: 900, end: 960 }, { start: 1110, end: 1140 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 840 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, []);
  // Christmas 2026 news 9.12.2026: 23.12 door 7-9 + 13-16, 24-27.12 and
  // 31.12-3.1 closed, 28.12 + 4.1 cafe only (no swim).
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals,
    [{ start: 420, end: 510 }, { start: 780, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals,
    [{ start: 780, end: 900 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-28", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-02", "swim").intervals, []);
});

test("Sysmä parser fails closed when the Friday diving hour does not fill the gap", () => {
  const changed = sysmaHtml.replace("hyppytunti 17-18.30", "hyppytunti 17-18.00");
  assert.throws(() => parseSysmaPool(changed, source, "fi-sysman-uimahalli"), /diving hour does not fill the gap/u);
});

test("Tornio parser applies the week table and the 9.12 dated override, and leaves holidays unconfirmed", () => {
  const { hours: [swim, entry], exceptions } = parseTornioPool(tornioHtml, source, "fi-tornion-uimahalli-kylpyla");
  assert.deepEqual(swim.week[0], [{ start: 600, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 420, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 990 }]);
  assert.deepEqual(entry.week[1], [{ start: 420, end: 1200 }]);
  assert.deepEqual(findException(exceptions, "2026-12-09", "swim").intervals, [{ start: 600, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-09", "entry").intervals, [{ start: 600, end: 1200 }]);
  assert.equal(findException(exceptions, "2026-12-24", "swim").unconfirmed, true);
  assert.equal(findException(exceptions, "2027-01-06", "entry").unconfirmed, true);
});

test("Tornio parser fails closed on a new dated notice", () => {
  const changed = tornioHtml.replace("Ke 9.12.klo 10-21", "Ke 9.12.klo 10-21</p><p><strong>To 10.12. klo 10-21</strong>");
  assert.throws(() => parseTornioPool(changed, source, "fi-tornion-uimahalli-kylpyla"), /dated notice needs review/u);
});

test("Tornio Christmas week requires the whole notice and applies the two exit cutoffs", () => {
  const notice = ["MA 21.12. klo 10-21","TI 22.12. klo 7-21","KE 23.12 klo 7-15",
    "TO 24.12. SULJETTU","PE 25.12. SULJETTU","LA 26.12. SULJETTU","SU 27.12. SULJETTU",
    "TO 31.12. KLO 7-15","1.1.2027 SULJETTU","*Muina aikoina normaalit aukioloajat"];
  const page = tornioHtml.replace("Ke 9.12.klo 10-21", notice.join("<br>"));
  const parse = input => parseTornioPool(input, source, "fi-tornion-uimahalli-kylpyla").exceptions;
  const exceptions = parse(page);
  assert.deepEqual(findException(exceptions,"2026-12-23","swim").intervals,[{start:420,end:870}]);
  assert.deepEqual(findException(exceptions,"2026-12-31","entry").intervals,[{start:420,end:840}]);
  assert.deepEqual(findException(exceptions,"2026-12-27","swim").intervals,[]);
  assert.deepEqual(findException(exceptions,"2027-01-01","entry").intervals,[]);
  assert.throws(() => parse(page.replace("SU 27.12. SULJETTU","")), /incomplete/u);
  assert.throws(() => parse(page.replace("1.1.2027 SULJETTU","1.1.2027 10-17")), /dated notice/u);
  assert.throws(() => parse(page.replace("</main>","<p>KE 6.1. SULJETTU</p></main>")), /dated notice/u);
  assert.throws(() => parse(page.replace("</main>","<p>Torstai 17.12. suljettu</p></main>")), /dated notice/u);
});

test("Tornio needs its current hall page and the approved city decision after the holiday banner disappears", () => {
  const id = "fi-tornion-uimahalli-kylpyla";
  const current = { url: tornioPoolUrl(id), checkedAt: "2026-12-30T14:03:19.802Z" };
  const page = "<title>Uimahalli - Tornio</title><main>" + tornioHtml.slice(tornioHtml.indexOf("<p>Uimahallin"));
  const proposal = "<title>Elämänlaatulautakunta</title><p>6.1.2027 Loppiainen suljettu</p>";
  assert.equal(tornioExceptionsUrl,
    "https://tornio.oncloudos.com/cgi/DREQUEST.PHP?page=meetingitem&id=F479F959XAB06X444EX9F14X3A69578DFA4C-7");
  assert.throws(() => parseTornioPool(page, current, id), /Missing Tornio holiday decision/u);
  assert.throws(() => parseTornioPool(page, current, id, proposal), /holiday decision changed/u);
  assert.throws(() => parseTornioPool(page, current, id, '<meta http-equiv="refresh" content="0">' + proposal), /refresh/u);
  assert.throws(() => parseTornioPool(page, { ...current, checkedAt: "2027-01-31T22:00:00Z" }, id, proposal), /edition/u);
});

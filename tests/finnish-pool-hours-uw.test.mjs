import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {valkealaRantasaunaRoute} from "../scripts/valkeala-rantasauna-current.mjs";
import {
  vaasaPoolUrl, parseVaasaPool,
  ylivieskaPoolUrl, parseYlivieskaPool,
  ylojarviPoolUrl, parseYlojarviPool,
  valkeakoskiPoolUrl, parseValkeakoskiPool,
  kouvolaPoolUrl, kouvolaExceptionsUrl, parseKouvolaPool,
  parseValkealaRantasauna,
} from "../scripts/finnish-pool-hours-uw.mjs";

const source = { url: "https://example.test/fi", checkedAt: "2026-12-08T17:00:00Z" };
const findException = (exceptions, day, kind) => exceptions.find(item => item.from === day && item.kind === kind);

// Fixtures reproduce ONLY the lines captured from the live pages 2026-12-08
// (rendered text). The parsers were corrected 2026-12-09 against live raw HTML
// (see ../raw-html-validation-2026-12-09/finland.md); live validation on Lenovo
// is still outstanding.
const vaasaHtml = `<main>
<p>Uimahalli on talvikaudella (syyskuu-toukokuu) avoinna viikon jokaisena päivänä.</p>
<p>Uintiaika on kolme tuntia. Huom! Uinti- ja kuntosaliaika loppuu puoli tuntia ennen uimahallin sulkemisaikaa.</p>
<h2>Aukioloajat 1.9.2026-31.5.2027</h2><ul>
<li>maanantai klo 6.30-21  (kassa auki klo 6.30-19.45)</li>
<li>tiistai klo 8-21 (kassa auki klo 8-19.45)</li>
<li>keskiviikko klo 6.30-21 (kassa auki klo 6.30-19.45)</li>
<li>torstai klo 8-21 (kassa auki klo 8-18.45)</li>
<li>perjantai klo 6.30-21 (kassa auki klo 8-18.45)</li>
<li>lauantai klo 10-18 (kassa auki klo 10-16.45)</li>
<li>sunnuntai klo 10-18 (kassa auki klo 10-16.45)</li>
<li>merkintä A ratanumeron perässä tarkoittaa 25 metrin mittaista syvän pään rataa.</li>
<li>merkintä B ratanumeron perässä tarkoittaa 25 metrin mittaista rataa matalassa päässä.</li>
<li>merkintä AB ratanumeron perässä tarkoittaa 50 metrin mittaista rataa</li></ul>
<p>Huom. 17.8.-31.12.2026 50 m altaassa on vain 25 m ratoja.</p>
<p><strong>Ke 16.12.</strong></p><ul>
<li>Uimahalli suljetaan klo 16 (altaat, kuntosali klo 15.30 ja kassa 14.45)</li>
<li>Lyhyen radan SM-kisat.</li></ul>
<p><strong>To-Su 17.-20.12.</strong></p><ul>
<li>Uimahalli ja kuntosali on suljettu.</li><li>Lyhyen radan SM-kisat.</li></ul>
<p><strong>Ke 23.12.</strong></p><ul>
<li>Uimahalli suljetaan klo 18 (altaat, kuntosali klo 17.30 ja kassa klo 16.45).</li></ul>
<p><strong>To-La 24.-26.12.</strong></p><ul><li>Suljettu (Joulun pyhäpäivät).</li></ul>
<p><strong>To 31.12.</strong></p><ul>
<li>Uimahalli suljetaan klo 18. (altaat, kuntosali klo 17.30 ja kassa klo 16.45).</li>
<li>Uudenvuodenaatto.</li></ul>
<p><strong>Pe 1.1.2027</strong></p><ul><li>Suljettu (Uudenvuodenpäivä)</li></ul>
<p><strong>Ti 5.1.</strong></p><ul>
<li>Uimahalli suljetaan klo 18. (altaat, kuntosali klo 17.30 ja kassa klo 16.45).</li></ul>
<p><strong>Ke 6.1.</strong></p><ul><li>Suljettu (Loppiainen)</li></ul>
<p><strong>La-Su 13-14.2.</strong></p><ul>
<li>Uimahalli ja kuntosali on suljettu.</li><li>Wasa winter games.</li></ul>
<p><strong>Ma-Pe 1.3.-5.3.</strong></p><ul>
<li>Koulujen hiihtolomalla seikkaillaan Wibit-vesiesteradalla 50 m altaassa, radat 1A-4A.</li>
<li>Alkaen ma 1.3. klo 10 ja loppuu pe 5.3. klo 18.</li><li>Sisäänpääsymaksulla.</li></ul>
<p><strong>Pe 12.3.</strong></p><ul>
<li>Klo 18.30-20.30, 25 m allas syvä pää, on varattu Folkhälsans förbund rf kurssille.</li>
<li>Uimahyppyaika klo 18.30-18.50 on peruttu.</li></ul>
<p><strong>Su 14.3.</strong></p><ul>
<li>Klo 10.15-12.15, 25 m allas syvä pää, on varattu Folkhälsans förbund rf kurssille.</li></ul>
<p><strong>To 25.3.</strong></p><ul>
<li>Uimahalli suljetaan klo 18. (altaat, kuntosali klo 17.30 ja kassa klo 16.45).</li></ul>
<p><strong>Pe 26.3.</strong></p><ul><li>Suljettu (Pitkäperjantai).</li></ul>
<p><strong>Ma 29.3.</strong></p><ul><li>Suljettu (Pääsiäismaanantai).</li></ul>
<p><strong>La-Su 24-25.4.</strong></p><ul>
<li>Uimahalli ja kuntosali on suljettu</li><li>Kvarken games.</li></ul>
<p><strong>Pe 30.4.</strong></p><ul>
<li>Uimahalli suljetaan klo 18 (altaat, kuntosali klo 17.30 ja kassa klo 16.45).</li></ul>
<p><strong>La 1.5.</strong></p><ul><li>Suljettu (Vappu).</li></ul>
<p><strong>Ke 5.5.</strong></p><ul>
<li>Uimahalli suljetaan klo 18 (altaat, kuntosali klo 17.30 ja kassa klo 16.45).</li></ul>
<p><strong>To 6.5.</strong></p><ul><li>Suljettu (Helatorstai).</li></ul>
<p><strong>Su 23.5.</strong></p><ul><li>Toukokuun uinnit</li></ul>
<p>Ratojen varaustilanne+</p><p>Uimaratojen reaaliaikaisen varaustilanteen voit tarkistaa Timmi-varausjärjestelmästä.</p>
<h2>Vaasan uimahalli</h2>
<p>Puhelin</p><p>Sähköposti</p><p>Osoite</p><p>Hietalahdenkatu 8, 65100 Vaasa</p>
<p>Aukioloajat</p><p>ma, ke ja pe klo 6.30–21</p><p>ti ja to klo 8–21</p><p>la–su klo 10–18</p>
</main>`;

const ylivieskaHtml = `<main>
<h2>Uimahallin aukioloajat (viikolle 51 saakka)</h2>
<table>
<tr><td>Maanantai</td><td>14:00-21:00</td></tr><tr><td>Tiistai</td><td>14:00-21:00</td></tr>
<tr><td>Keskiviikko</td><td>6:30-8:30   14:00-21:00</td></tr><tr><td>Torstai</td><td>14:00-21:00</td></tr>
<tr><td>Perjantai</td><td>6:30-8:30   14:00-20:00</td></tr><tr><td>Lauantai</td><td>12:00-18:00</td></tr>
<tr><td>Sunnuntai</td><td>12:00-16:00</td></tr></table>
<p><strong>AAMU-UINNIT</strong> TAUOLLA VIIKOT 52-1</p>
<p>Huomioithan, että koululaisten lomien aikana ei ole ohjattuja ryhmiä eikä aamu-uintia. Poikkeukset ilmoitetaan erikseen.</p>
<p><strong>Pyhäpäivien aattona</strong> (esimerkiksi pitkäperjantaita edeltävä torstai, helatorstaita edeltävä keskiviikko) uimahalli suljetaan kello 18:00.</p>
<p>Allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.</p>
<h2>Joulun ja uudenvuoden ajan aukioloajat (viikot 52-1)</h2>
<h2>Viikko 52</h2><table>
<tr><td>21.12.</td><td>12:00-21:00</td></tr><tr><td>22.12.</td><td>12:00-21:00</td></tr>
<tr><td>23.12.</td><td>12:00-18:00</td></tr><tr><td>24.12.</td><td>suljettu</td></tr>
<tr><td>25.12.</td><td>suljettu</td></tr><tr><td>26.12.</td><td>suljettu</td></tr>
<tr><td>27.12.</td><td>12:00-16:00</td></tr></table>
<h2>Viikko 53</h2><table>
<tr><td>28.12.</td><td>12:00-21:00</td></tr><tr><td>29.12.</td><td>12:00-21:00</td></tr>
<tr><td>30.12.</td><td>12:00-21:00</td></tr><tr><td>31.12.</td><td>12:00-18:00</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td></tr><tr><td>2.1.</td><td>12:00-18:00</td></tr>
<tr><td>3.1.</td><td>12:00-16:00</td></tr></table>
<h2>Viikko 1</h2><table>
<tr><td>4.1.</td><td>12:00-21:00</td></tr><tr><td>5.1.</td><td>12:00-18:00</td></tr>
<tr><td>6.1.</td><td>suljettu</td></tr><tr><td>7.1.</td><td>14:00-21:00</td></tr>
<tr><td>8.1.</td><td>14:00-20:00</td></tr><tr><td>9.1.</td><td>12:00-18:00</td></tr>
<tr><td>10.1.</td><td>12:00-16:00</td></tr></table>
<p><strong>Aukioloajat koulujen loma-aikoina</strong><br><strong>(viikot 10 &amp; 43)</strong></p>
<table>
<tr><td>Maanantai</td><td>12:00-21:00</td></tr><tr><td>Tiistai</td><td>12:00-21:00</td></tr>
<tr><td>Keskiviikko</td><td>12:00-21:00</td></tr><tr><td>Torstai</td><td>12:00-21:00</td></tr>
<tr><td>Perjantai</td><td>12:00-20:00</td></tr><tr><td>Lauantai</td><td>12:00-18:00</td></tr>
<tr><td>Sunnuntai</td><td>12:00-16:00</td></tr></table></main>`;

const ylojarviHtml = `<main>
<p>Lipunmyynti aukeaa maanantaina klo 14.00 ja muina arkipäivinä kello 8.00. Viikonloppuisin lipunmyynti aukeaa klo 10.00. Uimaan pääsee sarja- ja kausikorteilla sekä ennakkoon ostetuilla kertalipuilla aamuisin aukioloaikojen puitteissa.</p>
<p>Sisäänpääsy loppuu 1 tunti 15 minuuttia ennen sulkemista, ja allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa. Uintiaika on enimmillään 2,5 tuntia.</p>
<h2>Aukioloajat</h2><ul>
<li>Ma 14.00-21.00</li><li>Ti 8.00-21.00</li><li>Ke 6.00-21.00</li><li>To 6.00-21.00</li>
<li>Pe 6.00-20.00</li><li>La 10.00-17.00</li><li>Su 10.00-17.00</li></ul>
<h3>Poikkeusaukioloajat:</h3><ul>
<li>Pe 9.10. Avoinna 6.00-16.00</li><li>Su-Ma 6.-7.12. Suljettu</li>
<li>Ke 23.12. Avoinna 6.00-16.00</li><li>To 24.12.- la 26.12. Suljettu</li>
<li>To 31.12. Avoinna 6.00-16.00</li></ul>
<p><strong>2027</strong>:</p><ul>
<li>Pe 1.1. Suljettu</li><li>Ti 5.1. Avoinna 8.00-21.00</li><li>Ke 6.1. Avoinna klo 10.00-17.00</li>
<li>To 25.3. Avoinna 6.00-18.00</li><li>Pe 26.3. Suljettu</li>
<li>La-Su 27.-28.3. Avoinna 10.00-17.00</li><li>Ma 29.3. Suljettu</li>
<li>Pe 30.4. Avoinna 6.00-18.00</li><li>La 1.5. Suljettu</li>
<li>Ke 5.5. Avoinna 6.00-21.00</li><li>To 6.5. Avoinna 10.00-17.00</li></ul>
<h2>Uimahallin hinnasto</h2></main>`;

const valkeakoskiHtml = `<main>
<p>Uimahallissa tehdään huoltotöitä joka kuukauden 1. maanantai. Uimahalli on suljettuna huoltopäivinä klo 8-12 välisen ajan.</p>
<p>Avoinna elokuun toisesta maanantaista – 15.6. saakka. Kesäkuun viikonloput suljettu.</p><ul>
<li>ma, ke, pe klo 8 – 20.30 Yleisövuoro</li><li>ti, to klo 6 – 20.30 Yleisövuoro</li>
<li>la klo 12 – 17 Yleisövuoro</li><li>su klo 9 – 17 Yleisövuoro.</li></ul>
<p>Lippukassa suljetaan 1 h ennen yleisövuoron päättymistä. Altailta on poistuttava 15 min ennen vuoron päättymistä.</p>
<p>Uimahalli on suljettu uudenvuodenpäivänä, loppiaisena, pitkäperjantaina, I ja II pääsiäispäivinä, vapunpäivänä, äitienpäivänä, helatorstaina, pyhäinpäivänä, itsenäisyyspäivänä, jouluaattona, joulupäivänä ja tapaninpäivänä sekä kesäkuun lauantait ja sunnuntait. Vappuaaton, jouluaatonaaton sekä uudenvuodenaaton ollessa arkena halli suljetaan klo 18. Viikonloppuisin ja muiden pyhäpäivien aattoina halli on avoinna normaalien aikataulujen mukaisesti.</p></main>`;

const kouvolaExceptionsHtml = `<main>
<p>Tilavarausyksikkö on suljettu 21.-27.12.2026</p>
<h2>Inkeroisten uimahalli</h2><table>
<tr><th>Päivä</th><th>Avoinna/suljettu</th></tr>
<tr><td>6.12.2026</td><td>suljettu</td></tr><tr><td>23.12.2026</td><td>klo 6-16</td></tr>
<tr><td>24.12.2026</td><td>suljettu</td></tr><tr><td>25.12.2026</td><td>suljettu</td></tr>
<tr><td>26.12.2026</td><td>klo 10-17</td></tr><tr><td>31.12.2026</td><td>klo 6-16</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td></tr><tr><td>6.1.2027</td><td>klo 10-17</td></tr></table>
<h2>Kuusankosken uimahalli</h2><table>
<tr><th>Päivä</th><th>Avoinna/suljettu</th></tr>
<tr><td>6.12.2026</td><td>suljettu</td></tr><tr><td>23.12.2026</td><td>klo 6-16</td></tr>
<tr><td>24.12.2026</td><td>suljettu</td></tr><tr><td>25.12.2026</td><td>suljettu</td></tr>
<tr><td>26.12.2026</td><td>klo 11-18</td></tr><tr><td>31.12.2026</td><td>klo 6-16</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td></tr><tr><td>6.1.2027</td><td>klo 11-18</td></tr></table>
<h2>Valkealan uimahalli ja rantasauna</h2><table>
<tr><th>Päivä</th><th>Uimahalli</th><th>Rantasauna</th></tr>
<tr><td>6.12.2026</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>23.12.2026</td><td>klo 6-16</td><td>klo 11-15.30</td></tr>
<tr><td>24.12.2026</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>25.12.2026</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>26.12.2026</td><td>klo 11-18</td><td>klo 13-17.30 (18-20.30)</td></tr>
<tr><td>31.12.2026</td><td>klo 8-16</td><td>klo 11-15.30</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>6.1.2027</td><td>klo 11-18</td><td>klo 13-17.30</td></tr></table>
<p>La–su klo 18.00 alkaen saunaa lämmittävät Likolammen talviuimarit, jolloin käynti tapahtuu P-paikan puoleisesta ovesta.</p>
<h2>Kuusankosken Urheilutalo</h2>
<h3>Vuosittain toistuvat käyttöaikarajoitukset</h3>
<p>Koulujen liikuntasalit ovat suljettu koulujen loma-aikoina (talviloma vk 9, kesäloma, syysloma vk 43, joululoma)</p>
<p><strong>uudenvuodenpäivä</strong>: kaikki tilat suljettu</p>
<p><strong>loppiainen:</strong> sunnuntaiaukioloajat</p>
<p><strong>pitkäperjantai</strong>: kaikki tilat suljettu</p>
<p><strong>lauantai</strong>: sunnuntaiaukioloajat</p>
<p><strong>pääsiäissunnuntai</strong>: sunnuntaiaukioloajat</p>
<p><strong>toinen pääsiäispäivä:</strong> kaikki tilat suljettu</p>
<p><strong>vapunaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p><strong>vapunpäivä:</strong> kaikki tilat suljettu</p>
<p><strong>helatorstai:</strong> sunnuntaiaukioloajat</p>
<p><strong>juhannuksen aatonaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p><strong>juhannus (pe-su):</strong> kaikki tilat suljettu</p>
<p><strong>pyhäinpäivä:</strong> sunnuntaiaukioloajat</p>
<p><strong>itsenäisyyspäivä:</strong> kaikki tilat suljettu</p>
<p><strong>jouluaatonaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p><strong>jouluaatto ja joulupäivä:</strong> kaikki tilat suljettu</p>
<p><strong>tapaninpäivä:</strong> sunnuntaiaukioloajat</p>
<p><strong>uudenvuodenaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p>Päivitetty 27.11.2026</p></main>`;

const kouvolaHall = (week, extra = "") => `<main><h2>Aukioloajat</h2>
${week.map(line => `<p>${line}</p>`).join("")}
<p><a>Poikkeavat aukioloajat liikuntatilojen käyttöaikarajoitukset -sivulla</a></p>
<ul><li>Kassa menee kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista.</li>
<li>Uintiaika pukeutumisineen on 1,5 tuntia.</li></ul>${extra}</main>`;
const inkeroinenHallHtml = kouvolaHall(["ma 13.00 – 21.00", "ti 6.00 – 21.00", "ke 6.00 – 21.00", "to 6.00 – 21.00", "pe 13.00 – 21.00", "la 10.00 – 17.00", "su 10.00 – 17.00"]);
const kuusankoskiHallHtml = kouvolaHall(["ma 6.00 – 21.00", "ti 13.00 – 21.00", "ke 6.00 – 21.00", "to 6.00 – 21.00", "pe 14.00 – 21.00", "la 10.00 – 18.00", "su 11.00 – 18.00"]);
const valkealaHallHtml = kouvolaHall(
  ["ma 6.00 – 21.00", "ti 13.00 – 21.00", "ke 6.00 – 21.00", "to 13.00 – 21.00", "pe 6.00 – 21.00", "la 10.00 – 18.00", "su 11.00 – 18.00"],
  `<h3>Rantasauna</h3><p>Valkealatalon rantasaunan aukioloajat 10.10.2026 – 30.4.2027</p>
<p>ma, ke ja pe klo 13.00–20.30</p><p>ti ja to klo 15.00–20.30</p>
<p>la ja su klo 13.00–17.30 (18.00–20.30)</p><p>Hinta: uimahallimaksu + 3,50 €</p>
<p>La–su klo 18.00 alkaen saunaa lämmittävät Likolammen talviuimarit, jolloin käynti tapahtuu P-paikan puoleisesta ovesta.</p>
<p>Hinnat la-su klo 18–20.30: Jäsenet 4 € ja muut 6 €</p>`,
);

test("URL helpers map the five batch U–Ö/K–M venues and the Kouvola halls", () => {
  assert.equal(vaasaPoolUrl("fi-vaasan-uimahalli"), "https://www.vaasa.fi/liikunta/uimahalli/aukioloajat-ja-yhteystiedot/");
  assert.equal(ylivieskaPoolUrl("fi-ylivieskan-liikuntakeskuksen-uimahalli"), "https://www.ylivieska.fi/vapaa-ajan-palvelut/liikuntapalvelut/uimahalli/");
  assert.equal(ylojarviPoolUrl("fi-ylojarven-urheilutalon-uimahalli"), "https://www.ylojarvi.fi/urheilutalo-uimahalli/");
  assert.equal(valkeakoskiPoolUrl("fi-valkeakosken-uimahalli"), "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/");
  assert.equal(kouvolaPoolUrl("fi-inkeroisten-uimahalli"), "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/inkeroisten-uimahalli/");
  assert.equal(kouvolaPoolUrl("fi-kuusankosken-uimahalli"), "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/kuusankosken-uimahalli/");
  assert.equal(kouvolaPoolUrl("fi-valkealatalon-uimahalli"), "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/valkealatalon-uimahalli/");
  assert.equal(kouvolaExceptionsUrl, "https://www.kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/");
  assert.equal(kouvolaPoolUrl("fi-urheilupuiston-uimahalli"), undefined);
  assert.equal(vaasaPoolUrl("fi-ylivieskan-liikuntakeskuksen-uimahalli"), undefined);
});

test("Vaasa parser uses the explicit per-day kassa hours, the -30 min swim rule and all dated blocks", () => {
  const { hours: [swim, entry], exceptions } = parseVaasaPool(vaasaHtml, source, "fi-vaasan-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 480, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1050 }]);
  assert.deepEqual(entry.week[0], [{ start: 390, end: 1185 }]);
  assert.deepEqual(entry.week[3], [{ start: 480, end: 1125 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 1005 }]);
  assert.deepEqual(findException(exceptions, "2026-12-16", "swim").intervals, [{ start: 390, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-16", "entry").intervals, [{ start: 390, end: 885 }]);
  assert.deepEqual(findException(exceptions, "2026-12-18", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 390, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 480, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2027-01-05", "entry").intervals, [{ start: 480, end: 1005 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Vaasa parser fails closed on an unknown exception body line", () => {
  const changed = vaasaHtml.replace("Toukokuun uinnit", "Toukokuun erikoisuinnit");
  assert.throws(() => parseVaasaPool(changed, source, "fi-vaasan-uimahalli"), /Vaasa exception changed/u);
});

test("Ylivieska parser applies the week-51 table and the dated weeks 52, 53 and 1, and expires 10.1.2027", () => {
  const { hours: [swim], exceptions } = parseYlivieskaPool(ylivieskaHtml, source, "fi-ylivieskan-liikuntakeskuksen-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 480 }, { start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 390, end: 480 }, { start: 840, end: 1170 }]);
  assert.deepEqual(swim.week[6], [{ start: 720, end: 930 }]);
  assert.equal(swim.validTo, "2027-01-10");
  assert.deepEqual(findException(exceptions, "2026-12-21", "swim").intervals, [{ start: 720, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 720, end: 1050 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-07", "swim").intervals, [{ start: 840, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2027-01-10", "swim").intervals, [{ start: 720, end: 930 }]);
  // Entry-closed rows only: seeded entry exceptions survive refresh, but
  // no entry times are invented for open days (no kassa rule printed).
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"])
    assert.deepEqual(findException(exceptions, day, "entry").intervals, [], day);
  assert.equal(findException(exceptions, "2026-12-23", "entry"), undefined);
  const late = { ...source, checkedAt: "2027-01-11T10:00:00Z" };
  assert.throws(() => parseYlivieskaPool(ylivieskaHtml, late, "fi-ylivieskan-liikuntakeskuksen-uimahalli"), /needs review for the next edition/u);
});

test("Ylivieska parser fails closed when a dated row is out of order", () => {
  const changed = ylivieskaHtml.replace("<td>23.12.</td><td>12:00-18:00</td>", "<td>24.12.</td><td>12:00-18:00</td>");
  assert.throws(() => parseYlivieskaPool(changed, source, "fi-ylivieskan-liikuntakeskuksen-uimahalli"), /table changed/u);
});

test("Ylöjärvi parser applies the -75 min entry / -30 min swim offsets, the sales-open times and the dated exceptions", () => {
  const { hours: [swim, entry], exceptions } = parseYlojarviPool(ylojarviHtml, source, "fi-ylojarven-urheilutalon-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 990 }]);
  assert.deepEqual(entry.week[0], [{ start: 840, end: 1185 }]);
  assert.deepEqual(entry.week[2], [{ start: 480, end: 1185 }]);
  assert.deepEqual(entry.week[4], [{ start: 480, end: 1125 }]);
  assert.deepEqual(entry.week[5], [{ start: 600, end: 945 }]);
  // 6.-7.12. is before the edition window (2026-12-08): counted, but not published.
  assert.equal(findException(exceptions, "2026-12-07", "swim"), undefined);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 480, end: 885 }]);
  assert.deepEqual(findException(exceptions, "2026-12-25", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-05", "swim").intervals, [{ start: 480, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, [{ start: 600, end: 990 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "entry").intervals, [{ start: 600, end: 945 }]);
});

test("Ylöjärvi parser fails closed on an unknown exception line", () => {
  const changed = ylojarviHtml.replace("Ke 6.1. Avoinna klo 10.00-17.00", "Ke 6.1. Auki 10.00-17.00");
  assert.throws(() => parseYlojarviPool(changed, source, "fi-ylojarven-urheilutalon-uimahalli"), /Ylöjärvi exceptions changed/u);
});

test("Valkeakoski parser applies the named-holiday rule, the eve 18.00 rule and the first-Monday maintenance", () => {
  const { hours: [swim, entry], exceptions } = parseValkeakoskiPool(valkeakoskiHtml, source, "fi-valkeakosken-uimahalli");
  assert.deepEqual(swim.week[0], [{ start: 480, end: 1215 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1215 }]);
  assert.deepEqual(swim.week[5], [{ start: 720, end: 1005 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 1005 }]);
  assert.deepEqual(entry.week[1], [{ start: 360, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "swim").intervals, [{ start: 480, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "entry").intervals, [{ start: 480, end: 1020 }]);
  assert.deepEqual(findException(exceptions, "2026-12-24", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-26", "entry").intervals, []);
  assert.deepEqual(findException(exceptions, "2026-12-31", "swim").intervals, [{ start: 360, end: 1065 }]);
  assert.deepEqual(findException(exceptions, "2027-01-01", "swim").intervals, []);
  assert.deepEqual(findException(exceptions, "2027-01-04", "swim").intervals, [{ start: 720, end: 1215 }]);
  assert.deepEqual(findException(exceptions, "2027-01-04", "entry").intervals, [{ start: 720, end: 1170 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "swim").intervals, []);
});

test("Valkeakoski parser fails closed when the holiday rule sentence changes", () => {
  const changed = valkeakoskiHtml.replace("Vappuaaton, jouluaatonaaton sekä uudenvuodenaaton", "Vappuaaton sekä uudenvuodenaaton");
  assert.throws(() => parseValkeakoskiPool(changed, source, "fi-valkeakosken-uimahalli"), /holiday rule/u);
});

test("Kouvola parser covers all three open halls from the shared exceptions table", () => {
  const inkeroinen = parseKouvolaPool(inkeroinenHallHtml, kouvolaExceptionsHtml, source, "fi-inkeroisten-uimahalli");
  assert.deepEqual(inkeroinen.hours[0].week[0], [{ start: 780, end: 1230 }]);
  assert.deepEqual(inkeroinen.hours[0].week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(inkeroinen.hours[1].week[5], [{ start: 600, end: 960 }]);
  assert.deepEqual(findException(inkeroinen.exceptions, "2026-12-23", "swim").intervals, [{ start: 360, end: 930 }]);
  assert.deepEqual(findException(inkeroinen.exceptions, "2026-12-26", "swim").intervals, [{ start: 600, end: 990 }]);
  assert.deepEqual(findException(inkeroinen.exceptions, "2027-01-06", "entry").intervals, [{ start: 600, end: 960 }]);
  const kuusankoski = parseKouvolaPool(kuusankoskiHallHtml, kouvolaExceptionsHtml, source, "fi-kuusankosken-uimahalli");
  assert.deepEqual(kuusankoski.hours[0].week[1], [{ start: 780, end: 1230 }]);
  assert.deepEqual(kuusankoski.hours[0].week[4], [{ start: 840, end: 1230 }]);
  assert.deepEqual(findException(kuusankoski.exceptions, "2026-12-26", "swim").intervals, [{ start: 660, end: 1050 }]);
  const valkeala = parseKouvolaPool(valkealaHallHtml, kouvolaExceptionsHtml, source, "fi-valkealatalon-uimahalli");
  assert.deepEqual(valkeala.hours[0].week[3], [{ start: 780, end: 1230 }]);
  assert.deepEqual(findException(valkeala.exceptions, "2026-12-31", "swim").intervals, [{ start: 480, end: 930 }]);
  assert.deepEqual(findException(valkeala.exceptions, "2027-01-06", "swim").intervals, [{ start: 660, end: 1050 }]);
});

test("Kouvola parser fails closed when the Epiphany cross-check breaks", () => {
  const changed = kouvolaExceptionsHtml.replace("<td>6.1.2027</td><td>klo 10-17</td>", "<td>6.1.2027</td><td>klo 11-18</td>");
  assert.throws(() => parseKouvolaPool(inkeroinenHallHtml, changed, source, "fi-inkeroisten-uimahalli"), /Epiphany hours disagree/u);
});

test("Valkeala rantasauna parser returns kind sauna hours, including the winter-swimmers evening session", () => {
  const { hours: [sauna], exceptions } = parseValkealaRantasauna(valkealaHallHtml, kouvolaExceptionsHtml, source);
  assert.equal(sauna.kind, "sauna");
  assert.deepEqual(sauna.week[0], [{ start: 780, end: 1230 }]);
  assert.deepEqual(sauna.week[1], [{ start: 900, end: 1230 }]);
  assert.deepEqual(sauna.week[5], [{ start: 780, end: 1050 }, { start: 1080, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-23", "sauna").intervals, [{ start: 660, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2026-12-26", "sauna").intervals, [{ start: 780, end: 1050 }, { start: 1080, end: 1230 }]);
  assert.deepEqual(findException(exceptions, "2026-12-31", "sauna").intervals, [{ start: 660, end: 930 }]);
  assert.deepEqual(findException(exceptions, "2027-01-06", "sauna").intervals, [{ start: 780, end: 1050 }]);
});

test("Vaasa candlelight event preserves the separate public closing times", () => {
  const page = vaasaHtml.replace("Ke 23.12.</strong></p><ul>", "Ke 23.12.</strong></p><ul><li>Kynttiläuinti klo 06.30-8.</li>");
  const parse = input => parseVaasaPool(input, source, "fi-vaasan-uimahalli");
  assert.deepEqual(parse(page), parse(vaasaHtml));
  assert.throws(() => parse(page.replace("06.30-8.", "06.00-8.")), /exception changed/u);
  assert.throws(() => parse(page.replace("Kynttiläuinti", "Suljettu")), /exception changed/u);
});

test("Kouvola renewal permits expired rows to disappear but never a future holiday or adjacent pool", () => {
  const old = kouvolaExceptionsHtml;
  const current = old.replace(/<p>Tilavarausyksikkö[^<]*<\/p>/u, "")
    .replace(/<tr><td>(?:6|23|24|25|26)\.12\.2026<\/td>[\s\S]*?<\/tr>/gu, "");
  const today = {...source,checkedAt:"2026-12-31T08:30:00Z"};
  const result = parseKouvolaPool(inkeroinenHallHtml,current,today,"fi-inkeroisten-uimahalli");
  assert.deepEqual(findException(result.exceptions,"2026-12-31","swim").intervals,[{start:360,end:930}]);
  assert.deepEqual(findException(result.exceptions,"2027-01-01","swim").intervals,[]);
  assert.equal(findException(result.exceptions,"2026-12-23","swim").unconfirmed,true);
  assert.throws(() => parseKouvolaPool(inkeroinenHallHtml,current,source,"fi-inkeroisten-uimahalli"),/Incomplete Kouvola exceptions/u);
  const missing = current.replace(/<tr><td>1\.1\.2027<\/td><td>suljettu<\/td><\/tr>/u,"");
  assert.throws(() => parseKouvolaPool(inkeroinenHallHtml,missing,today,"fi-inkeroisten-uimahalli"),/Incomplete Kouvola exceptions/u);
  const adjacent = current.replace(/(<h2>Inkeroisten uimahalli<\/h2>)<table>[\s\S]*?<\/table>/u,"$1");
  assert.throws(() => parseKouvolaPool(inkeroinenHallHtml,adjacent,today,"fi-inkeroisten-uimahalli"),/exceptions table changed/u);
  const hidden = current.replace("<tr><td>31.12.2026","<tr hidden><td>31.12.2026");
  assert.throws(() => parseKouvolaPool(inkeroinenHallHtml,hidden,today,"fi-inkeroisten-uimahalli"),/exceptions table changed/u);
});

test("Valkeala updates only the dedicated lakeside sauna with independently proved hours",()=>{
  const id="fi-valkealatalon-uimahalli",url=kouvolaPoolUrl(id),source={url,checkedAt:"2026-12-31T12:00:00Z"};
  const hall="<title>Valkeala hall</title>"+valkealaHallHtml;
  const extra="<title>Kouvola exceptions</title>"+kouvolaExceptionsHtml.replace(/<tr><td>(?:6|23|24|25|26)\.12\.2026<\/td>[\s\S]*?<\/tr>/gu,"");
  const base={id,url,extraUrl:kouvolaExceptionsUrl,parse:(html,stamp,key,page)=>parseKouvolaPool(html,page,stamp,key)};
  const route=valkealaRantasaunaRoute(base,winterDocument(hall).digest,winterDocument(extra).digest);
  const old=seed.facilities.find(f=>f.id===id);
  const result=route.parse(hall,source,id,extra);
  assert.equal(result.rantasauna.hours[0].validTo,"2027-04-30");
  assert.deepEqual(findException(result.rantasauna.exceptions,"2026-12-31","swim").intervals,[{start:660,end:930}]);
  assert.deepEqual(findException(result.exceptions,"2026-12-31","swim").intervals,[{start:480,end:930}]);
  assert.deepEqual(findException(result.rantasauna.exceptions,"2027-01-06","swim").intervals,[{start:780,end:1050}]);
  assert.ok(findException(result.rantasauna.exceptions,"2027-03-26","swim").unconfirmed);
  const facility=structuredClone(old),main=facility.sections[0],before=structuredClone(main);
  route.applyDetails(facility,main,result);
  const sauna=facility.sections[1];
  assert.deepEqual(main,before);
  assert.equal(sauna.sources.hours.checkedAt,source.checkedAt);
  assert.equal(sauna.sources.hoursSupplement.url,kouvolaExceptionsUrl);
  assert.deepEqual(sauna.hours[0].week[6],[{start:780,end:1050},{start:1080,end:1230}]);
  assert.match(sauna.visit.notes.join(" "),/Ei uinninvalvontaa/u);
  assert.equal(sauna.sources.facts.checkedAt,old.sections[1].sources.facts.checkedAt);
  const next={...source,checkedAt:"2026-12-31T12:30:00Z"};
  route.applyDetails(facility,main,route.parse(hall,next,id,extra));
  assert.equal(sauna.sources.hours.checkedAt,next.checkedAt);
  for(const mutate of [s=>{s.name="Wrong sauna";},s=>{s.hours[0].week[0][0].start=900;},s=>{s.sources.specialHours={url:"https://other.invalid"};}]){
    const changed=structuredClone(old);mutate(changed.sections[1]);const copy=structuredClone(changed.sections[1]);
    route.applyDetails(changed,changed.sections[0],result);
    assert.deepEqual(changed.sections[1],copy);
  }
  const different=route.parse(hall.replace("13.00–20.30","12.00–20.30"),source,id,extra);
  assert.equal(different.rantasauna,undefined);
  assert.deepEqual(different.hours,result.hours);
});

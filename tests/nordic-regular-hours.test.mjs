import assert from "node:assert/strict";
import test from "node:test";
import { hoursFor } from "../src/availability.ts";
import { aarhusHoursUrl, parseAarhusPool } from "../scripts/nordic-public-hours.mjs";
import { ouluDirectoryUrl, ouluPoolUrl, parseOuluPool } from "../scripts/finnish-icelandic-pool-hours.mjs";

const current = "2026-12-30T12:00:00Z";
const after = "2027-01-07T10:00:00Z";
const span = (data, i, date, market = "dk") => hoursFor({ holidays: [], ...data }, data.hours[i], date, market);
const head = url => `<link rel="canonical" href="${url}">`;
const stadium = "dk-aarhus-svoemmestadion";
const christmas = `<h4>Juleåbningstider</h4><ul>
  <li>23. december kl. 9-17</li><li>24.-26. december LUKKET</li>
  <li>27.-30. december kl. 9-17</li><li>31. december LUKKET</li><li>1. januar LUKKET</li></ul>`;
const stadiumHtml = `${head(aarhusHoursUrl(stadium))}<main>
  <p>Billetsalget lukker 45 min. før lukketid. Vi kalder dig op af bassinerne 20 min.</p>
  <p>Ændringer:</p><ul>
    <li>22. december er svømmehallen åben fra 07-10 samt 15-21, da broen skal repareres</li>
    <li>10. januar er svømmehallen lukket pga. Midt Øst Cup</li>
    <li>15. og 16. januar er bassinet der omlagt til kortbaner pga. AGF klubmesterskaber.</li></ul>
  <h4>Normale åbningstider</h4><p>Mandag-fredag kl. 07.00-14.00 + 15.00-21.00<br>
    Lørdag kl. 08.00-17.00<br>Søndag kl. 09.00-17.00</p>${christmas}
  <p>Mandag samt torsdag-søndag svømmes der i bassinet fulde længde (langbane) mens bassinet er delt i to tirsdag og onsdag og dermed svømmes der på 25m (kortbane).</p>
</main>`;

test("Aarhus applies dated closures and short-course days to the regular schedule without extending Christmas", () => {
  const parse = (html, checkedAt = current) => parseAarhusPool(html, { url: aarhusHoursUrl(stadium), checkedAt }, stadium);
  const data = parse(stadiumHtml);
  assert.deepEqual(span(data, 1, "2026-12-22"), [{start:420,end:580},{start:900,end:1240}]);
  assert.deepEqual(span(data, 1, "2026-12-30"), [{start:540,end:1000}]);
  assert.deepEqual(span(data, 0, "2026-12-30"), [{start:540,end:975}]);
  for (const date of ["2026-12-31","2027-01-01","2027-01-10"]) {
    for (const i of [0,1,2]) assert.deepEqual(span(data, i, date), []);
  }
  assert.deepEqual(span(data, 2, "2027-01-04"), [{start:420,end:820},{start:900,end:1240}]);
  assert.deepEqual(span(data, 1, "2027-01-04"), []);
  assert.deepEqual(span(data, 2, "2027-01-15"), []);
  assert.deepEqual(span(data, 1, "2027-01-16"), [{start:480,end:1000}]);
  assert.deepEqual(span(data, 2, "2027-01-17"), [{start:540,end:1000}]);
  const ordinary = stadiumHtml.replace(christmas, "");
  assert.throws(() => parse(ordinary), /Christmas timetable/u);
  const resumed = parse(ordinary, after);
  assert.deepEqual(span(resumed, 2, "2027-01-10"), []);
  assert.deepEqual(span(resumed, 2, "2027-01-17"), [{start:540,end:1000}]);
  assert.equal(span(resumed, 2, "2026-12-31"), null);
  assert.throws(() => parse(ordinary.replace("</main>", "<p>13. januar lukket</p></main>"), after), /winter notice/u);
  assert.throws(() => parse(ordinary.replace("Midt Øst Cup", "nye tider"), after), /winter notice/u);
  assert.throws(() => parse(stadiumHtml.replace("aarhus-svoemmestadion", "lyseng-svoemmebad")), /venue/u);
});

const raatin = "fi-raatin-uimahalli";
const name = "Raatin uimahalli";
const oulu = `${head(ouluPoolUrl(raatin))}<main><h1>${name}</h1><h3>Aukioloajat:</h3><table>
  ${["ma","ti","ke","to","pe","la","su"].map((day, i) => `<tr><td>${day}</td>
    <td>klo ${i > 4 ? "8.00 - 21.00" : i === 1 ? "7.00 - 22.00" : "6.15 - 22.00"}</td>
    <td>${i === 3 ? "31.12. klo 6.15-15" : i === 4 ? "1.1. Suljettu" : ""}</td></tr>`).join("")}</table>
  <p>to 31.12.2026 avoinna klo 6.15 - 15.00, kassa suljetaan klo 14.00<br>
  pe 1.1.2027 suljettu<br>ke 6.1.2027 avoinna klo 8.00-15.30, kassa suljetaan klo 14.30<br>
  Palvelupiste suljetaan ja sisäänpääsy päättyy tuntia ennen hallin sulkeutumista. Uinti- ja kuntoiluaika päättyy 30 minuuttia ennen hallin sulkemista.</p></main>`;
const directory = `${head(ouluDirectoryUrl(raatin))}<main><h1>${name}</h1>
  <div class="service-hours-item"><div>maanantai 6.15–22.00</div><div>tiistai 7.00–22.00</div>
    <div>keskiviikko-perjantai 6.15–22.00</div><div>lauantai-sunnuntai 8.00–21.00</div></div>
  <div class="service-hours-item"><span class="service-hours-item-title">6.1.2027 loppiainen</span>
    <div>7.00–15.30</div></div></main>`;

test("Oulu distinguishes weekday rows from holiday annotations and respects the venue's explicit Epiphany hours", () => {
  const parse = (html = oulu, service = directory, checkedAt = current) =>
    parseOuluPool(html, {url:ouluPoolUrl(raatin),checkedAt}, service);
  const data = parse();
  assert.deepEqual(data.hoursSupplement, {url:ouluDirectoryUrl(raatin),checkedAt:current});
  assert.deepEqual(span(data, 1, "2026-12-31", "fi"), [{start:375,end:840}]);
  assert.deepEqual(span(data, 0, "2027-01-01", "fi"), []);
  assert.deepEqual(span(data, 0, "2027-01-06", "fi"), [{start:480,end:900}]);
  assert.deepEqual(span(data, 1, "2027-01-06", "fi"), [{start:480,end:870}]);
  assert.match(data.hours[0].notes.join(" "), /Suomi\.fi/u);
  assert.deepEqual(span(data, 0, "2027-01-07", "fi"), [{start:375,end:1290}]);
  assert.deepEqual(span(data, 1, "2027-01-08", "fi"), [{start:375,end:1260}]);
  assert.throws(() => parse(oulu.replace("6.15-15", "6.15-16")), /needs review/u);
  assert.throws(() => parse(oulu.replace("14.30", "15.00")), /needs review/u);
  assert.throws(() => parse(oulu, directory.replace("7.00–15.30","8.15–15.30")), /needs review/u);
  assert.throws(() => parse(oulu, directory.replace(name, "Linnanmaan uimahalli")), /destination/u);
  const noHoliday = oulu.replace("31.12. klo 6.15-15", "").replace("1.1. Suljettu", "")
    .replace(/<p>to 31[\s\S]+?Palvelupiste/u, "<p>Palvelupiste");
  const noHolidayDirectory = directory.replace(/<div class="service-hours-item"><span[\s\S]+?<\/div><\/div>/u, "");
  assert.throws(() => parse(noHoliday,noHolidayDirectory), /needs review/u);
  const next = parse(noHoliday,noHolidayDirectory,after);
  assert.deepEqual(next.exceptions, []);
  assert.deepEqual(span(next, 0, "2027-01-14", "fi"), [{start:375,end:1290}]);
  assert.equal(span(next, 0, "2027-01-01", "fi"), null);
});

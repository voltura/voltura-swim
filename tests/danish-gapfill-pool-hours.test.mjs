import { availability } from "../src/availability.ts";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import {
  alsikPoolUrl, borupPoolUrl, durupPoolUrl, erritsoePoolUrl, fredericiaPoolUrl,
  gapfillVenues, haderslevPoolUrl, hasleVandlandUrl, kcsBadelandUrl, kurbadLimfjordenUrl,
  mariboPoolUrl, oerestadPoolUrl, parseAlsikPool, parseBorupPool, parseDurupPool,
  parseErritsoePool, parseFredericiaPool, parseHaderslevPool, parseHasleVandland,
  parseKcsBadeland, parseKurbadLimfjorden, parseMariboPool, retainMariboHoliday, parseOerestadPool,
  parseStribPool, parseTangsoePool, refreshDanishGapfillPools, stribPoolUrl, tangsoePoolUrl,
} from "../scripts/danish-gapfill-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
const openDaySource = { url: "https://example.test/dk", checkedAt: "2026-12-14T10:00:00Z" };

// Fixtures mirror the live raw HTML (fetched 2026-12-09, see
// ../raw-html-validation-2026-12-09/denmark.md), trimmed to the
// timetable blocks. Nothing is invented: where the operator page
// omits a day, the fixture omits it too.

const durupHtml = `<div><h1>DURUP IDRÆTS- &amp; SVØMMEHAL</h1><h2>Faciliteter</h2><p>Sportsbassin på 25 x 12,5 meter, med 6 baner</p><p>Lille bassin med vanddybde på 0,80 meter vandtemperatur 30 grader (lørdag 33-34° undtagen december måned)</p><div><h2><span>Åbningstider</span></h2></div><div><p><span>Mandag 18:30 - 20:00</span></p><p><span>Tirsdag 05:30 - 07:30</span></p><p><span>Onsdag 09:30 - 11:00 + 18:30 - 20:00</span></p><p><span>Torsdag 05:30 - 07:30</span></p><p><span>Lørdag 12:30 - 15:00</span></p><p><span>Søndag 12:30 - 15:00</span></p></div><div><p><span><span>Bemærk:</span> Der kan være ændrede åbningstider i forbindelse med skoleferier og helligdage.</span></p></div><div><p>Enkelt billetter</p><p>Voksen: 35,-</p></div><h2>Priser</h2><p>Enkelt billetter, Voksen: 35,-</p></div>`;

const erritsoeHtml = `<div><h1>Erritsø Idrætscenter</h1><div class="elementor-element elementor-widget elementor-widget-heading"><div class="elementor-widget-container"><h2>Åbningstider OFF. SVØMNING</h2></div></div><div class="elementor-element elementor-widget elementor-widget-text-editor"><div class="elementor-widget-container"><p><strong>TIRSDAG</strong><br><em>06.00 – 08.00</em></p><p><strong>ONSDAG</strong><br><em>18.30 – 20.30 </em><em>(ikke for børn under 15 år)</em></p><p><strong>TORSDAG</strong><br><em>06.00 – 08.00</em></p><p><strong>FREDAG</strong><br><em>10.00 – 12.00 </em><em>(ikke for børn under 15 år)</em><br><em>18.30 – 20.00</em></p><p><strong>SØNDAG</strong><br><em>10.00 – 12.30</em></p></div></div><footer><h2>Om os</h2><p>FIND OS</p></footer></div>`;

const fredericiaHtml = `<main><h1>Fredericia Idrætscenter - Sport, kultur og erhverv</h1><h2>Generelle åbningstider</h2><p>Her på siden kan du finde information om Fredericia Idrætscenters åbningstider.</p><h2><div>Tropisk Badeland</div></h2><div class="paragraph-50-50-description"><table><tr><th>Mandag</th><td>13.00-16.00</td></tr><tr><th>Tirsdag</th><td>13.00-21.00</td></tr><tr><th>Onsdag</th><td>13.00-16.00</td></tr><tr><th>Torsdag</th><td>13.00-21.00</td></tr><tr><th>Fredag</th><td>13.00-16.00</td></tr><tr><th>Lørdag</th><td>10.00-18.00</td></tr><tr><th>Søndag</th><td>10.00-18.00</td></tr></table></div><h2><div>Svømmehal</div></h2><div class="paragraph-50-50-description"><table><tr><th>Mandag</th><td>06.00-08.00<br>13.00-16.00</td></tr><tr><th>Tirsdag</th><td>06.00-07.45<br>13.00-16.00<br>18.30-21.00</td></tr><tr><th>Onsdag</th><td>06.00-08.00<br>13.00-16.00</td></tr><tr><th>Torsdag</th><td>06.00-07.45<br>13.00-16.00<br>18.30-21.00*</td></tr><tr><th>Fredag</th><td>06.00-08.00<br>13.00-16.00</td></tr><tr><th>Lørdag</th><td>10.00-18.00</td></tr><tr><th>Søndag</th><td>10.00-18.00</td></tr></table></div><p>*Torsdag aften i svømmehallen er med 50 meter baner, og der er kun adgang for voksne, +15 år.</p><h2>Træningscenter</h2><table><tr><th>Mandag</th><td>05.00-22.00</td></tr></table></main>`;

const kurbadHtml = `<main><h1>Kurbad Limfjorden</h1><h2>Åbningstider &amp; praktisk information</h2><table><tr><td>Mandag</td><td>kl. 19.00 – 22.00 (AftenRo, skal forudbestilles)</td></tr><tr><td>Tirsdag</td><td>kl. 17.00 – 21.00</td></tr><tr><td>Onsdag</td><td>kl. 17.00 – 21.00</td></tr><tr><td>Torsdag</td><td>kl. 14.00 – 21.00</td></tr><tr><td>Fredag</td><td>kl. 14.00 – 22.00</td></tr><tr><td>Lørdag</td><td>kl. 10.00 – 21.00</td></tr><tr><td>Søndag</td><td>kl. 10.00 – 16.00</td></tr></table><p>Åbningstider i julen</p><table><tr><td>Onsdag den 23. december</td><td>kl. 17.00–21.00</td></tr><tr><td>Torsdag den 24. december</td><td>LUKKET</td></tr><tr><td>Fredag den 25. december</td><td>LUKKET</td></tr><tr><td>Lørdag den 26. december</td><td>kl. 10.00–15.00</td></tr><tr><td>Torsdag den 31. december</td><td>LUKKET</td></tr><tr><td>Fredag den 1. januar</td><td>LUKKET</td></tr></table><p>Fra den 27. til og med onsdag den 30. december har vi åbent som normalt.</p><h2>Praktisk information</h2><p>Adgang til Kurbad Limfjorden er for personer over 18 år.</p></main>`;

const kcsHtml = `<main><h1>KCS Badeland - Badeland i Skive</h1><p><strong>Åbningstider</strong></p><p><strong>Badelands åbningstider:</strong></p><p>Mandag – torsdag kl. 06.00 – 21.00</p><p>Fredag kl. 06.00 – 19.00</p><p>Lørdag kl. 07.00 – 17.00</p><p>Søndag og helligdage kl. 07.00 – 17.00</p><p><strong>Julens åbningstider:</strong></p><p>Onsdag 23. december 06.00-19.00</p><p>Torsdag 24. december 07.00-13.00</p><p>Fredag 25. december 10.00-15.00</p><p>Lørdag 26. december 07.00-17.00</p><p>Søndag 27. december 07.00-17.00</p><p>Mandag 28. december 06.00 – 21.00</p><p>Tirsdag 29. december 06.00 – 21.00</p><p>Onsdag 30. december 06.00 – 21.00</p><p>Torsdag 31. december 07.00-13.00</p><p>Fredag 1. Januar 12.00-17.00</p><p><strong>KCS Badeland &amp; Motion har åbent alle dage hele året rundt.</strong></p><p><strong>Entré til badeland kan senest ske en time før lukketid</strong>.</p></main>`;

test("URL helpers map the gap-fill venues", () => {
  assert.equal(durupPoolUrl("dk-durup-svoemmehal"), "https://durup-hallen.dk/svommehal");
  assert.equal(erritsoePoolUrl("dk-erritsoe-idraetscenter"), "https://eic.dk/svoemmehal-aabningstider/");
  assert.equal(fredericiaPoolUrl("dk-fredericia-idraetscenter"), "https://www.fic.dk/da/aabningstider");
  assert.equal(kurbadLimfjordenUrl("dk-kurbad-limfjorden"), "https://kurbadlimfjorden.dk/abningstider/");
  assert.equal(kcsBadelandUrl("dk-skive-badeland"), "https://kcskive.dk/badeland/");
  assert.equal(tangsoePoolUrl("dk-tangsoe-idraetscenter-svoemmehal"), "https://tangsoecentret.dk/aabningstider/");
  assert.equal(stribPoolUrl("dk-strib-svoemme-og-motionscenter"), "https://lsok.dk/lsok-sport-kultur/organisation/aabningstider/");
  assert.equal(alsikPoolUrl("dk-alsik"), "https://alsik.dk/alsik-spa/aabningstider/");
  assert.equal(oerestadPoolUrl("dk-oerestad-svoemmehal"), "https://svoemkbh.kk.dk/en/swimming-facilities/swimming-centres/orestad-svommehal");
  assert.equal(haderslevPoolUrl("dk-haderslev-svoemmehal"), "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal");
  assert.equal(hasleVandlandUrl("dk-hasle-vandland"), "https://www.haslecamping.dk/index.php/haslecamping/pladsen/vandland");
  assert.equal(borupPoolUrl("dk-borup-varmtvandsbassin"), "https://svoemmeland.dk/borup");
  assert.equal(mariboPoolUrl("dk-maribo-svoemmehal"), "https://maribohallerne.dk/svoemmehallen/");
  assert.equal(durupPoolUrl("dk-erritsoe-idraetscenter"), undefined);
  assert.equal(gapfillVenues.length, 13);
});

test("Durup parser treats a missing Friday as closed and ignores the facilities paragraph that mentions Saturday", () => {
  const { hours: [swim], exceptions } = parseDurupPool(durupHtml, source, "dk-durup-svoemmehal");
  assert.equal(swim.kind, "swim");
  assert.deepEqual(swim.week[0], [{ start: 1110, end: 1200 }]);
  assert.deepEqual(swim.week[2], [{ start: 570, end: 660 }, { start: 1110, end: 1200 }]);
  assert.deepEqual(swim.week[4], []);
  assert.deepEqual(swim.week[6], [{ start: 750, end: 900 }]);
  assert.deepEqual(exceptions, []);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
});

test("Durup parser throws if Friday hours appear or the school-holiday note disappears", () => {
  const fridayHours = durupHtml.replace("<p><span>Torsdag 05:30 - 07:30</span></p>", "<p><span>Fredag 10:00 - 12:00</span></p><p><span>Torsdag 05:30 - 07:30</span></p>");
  assert.throws(() => parseDurupPool(fridayHours, source, "dk-durup-svoemmehal"), /closed in the reviewed timetable/u);
  const noNote = durupHtml.replace("<p><span><span>Bemærk:</span> Der kan være ændrede åbningstider i forbindelse med skoleferier og helligdage.</span></p>", "");
  assert.throws(() => parseDurupPool(noNote, source, "dk-durup-svoemmehal"), /school-holiday note needs review/u);
});

test("Erritsø parser returns the reviewed week with the two under-15 restrictions and Mon/Sat closed", () => {
  const { hours: [swim], exceptions } = parseErritsoePool(erritsoeHtml, source, "dk-erritsoe-idraetscenter");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 480 }]);
  assert.deepEqual(swim.week[2], [{ start: 1110, end: 1230, restricted: true, note: "Ingen børn under 15 år" }]);
  assert.deepEqual(swim.week[4], [
    { start: 600, end: 720, restricted: true, note: "Ingen børn under 15 år" },
    { start: 1110, end: 1200 },
  ]);
  assert.deepEqual(swim.week[5], []);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 750 }]);
  assert.deepEqual(exceptions, []);
});

test("Erritsø parser throws if Monday hours appear or an extra time is added to the page", () => {
  const mondayHours = erritsoeHtml.replace("<p><strong>TIRSDAG</strong>", "<p><strong>MANDAG</strong><br><em>06.00 – 08.00</em></p><p><strong>TIRSDAG</strong>");
  assert.throws(() => parseErritsoePool(mondayHours, source, "dk-erritsoe-idraetscenter"), /closed that day/u);
  const extraTime = erritsoeHtml.replace("</div></div><footer>", "<p>Priser 10.00 – 12.00</p></div></div><footer>");
  assert.throws(() => parseErritsoePool(extraTime, source, "dk-erritsoe-idraetscenter"), /timetable changed/u);
});

test("Fredericia parser returns the swim hall and the Badeland, with Thursday evening 50 m / 15+ restricted", () => {
  const { hours, exceptions } = parseFredericiaPool(fredericiaHtml, source, "dk-fredericia-idraetscenter");
  assert.equal(hours.length, 2);
  const [swim, badeland] = hours;
  assert.deepEqual(swim.week[0], [{ start: 360, end: 480 }, { start: 780, end: 960 }]);
  assert.deepEqual(swim.week[3], [
    { start: 360, end: 465 }, { start: 780, end: 960 },
    { start: 1110, end: 1260, restricted: true, note: "50 meter baner, kun adgang for voksne, +15 år" },
  ]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1080 }]);
  assert.deepEqual(badeland.week[1], [{ start: 780, end: 1260 }]);
  assert.deepEqual(badeland.week[6], [{ start: 600, end: 1080 }]);
  assert.deepEqual(exceptions, []);
});

test("Fredericia parser throws if the Thursday footnote disappears", () => {
  const noFootnote = fredericiaHtml.replace("<p>*Torsdag aften i svømmehallen er med 50 meter baner, og der er kun adgang for voksne, +15 år.</p>", "");
  assert.throws(() => parseFredericiaPool(noFootnote, source, "dk-fredericia-idraetscenter"), /Thursday 50 m \/ 15\+ rule needs review/u);
});

test("Kurbad Limfjorden parser returns the spa week with Monday AftenRo pre-book only and the Christmas dates", () => {
  const { hours: [spa], exceptions } = parseKurbadLimfjorden(kurbadHtml, source, "dk-kurbad-limfjorden");
  assert.deepEqual(spa.week[0], [{ start: 1140, end: 1320, restricted: true, note: "AftenRo, skal forudbestilles" }]);
  assert.deepEqual(spa.week[4], [{ start: 840, end: 1320 }]);
  assert.deepEqual(spa.week[6], [{ start: 600, end: 960 }]);
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
  assert.deepEqual(exceptions[1], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[3].intervals, [{ start: 600, end: 900 }]);
});

test("Kurbad Limfjorden parser throws if a Christmas weekday does not match its date", () => {
  const wrongWeekday = kurbadHtml.replace("Torsdag den 24. december", "Fredag den 24. december");
  assert.throws(() => parseKurbadLimfjorden(wrongWeekday, source, "dk-kurbad-limfjorden"), /weekday does not match/u);
});

test("KCS Badeland parser returns the swim week, a 60-minute entry cutoff, and the 10 Christmas dates", () => {
  const { hours, exceptions } = parseKcsBadeland(kcsHtml, source, "dk-skive-badeland");
  assert.equal(hours.length, 2);
  const [swim, entry] = hours;
  assert.equal(swim.label, "Offentlig svømning");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 1140 }]);
  assert.deepEqual(swim.week[6], [{ start: 420, end: 1020 }]);
  assert.equal(entry.label, "Sidste indgang");
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1200 }]);
  assert.deepEqual(entry.week[6], [{ start: 420, end: 960 }]);
  assert.equal(exceptions.length, 20);
  const christmasEve = exceptions.find(item => item.from === "2026-12-24" && item.kind === "swim");
  assert.deepEqual(christmasEve.intervals, [{ start: 420, end: 780 }]);
  const newYearEntry = exceptions.find(item => item.from === "2027-01-01" && item.kind === "entry");
  assert.deepEqual(newYearEntry.intervals, [{ start: 720, end: 960 }]);
});

test("KCS Badeland parser throws if a Christmas line is missing", () => {
  const missing = kcsHtml.replace("<p>Fredag 1. Januar 12.00-17.00</p>", "");
  assert.throws(() => parseKcsBadeland(missing, source, "dk-skive-badeland"), /expected 10 dated lines/u);
});

const tangsoeHtml = `<div><p>Tangsø Idrætscenter</p><h1>Åbningstider</h1><h3><a href="https://tangsoecentret.dk/svoemmehal/">Offentlig svømning</a></h3><p><strong>Mandag: </strong>Lukket<br /> <strong>Tirsdag:</strong> 18.00-20.30<br /> <strong>Onsdag: </strong>Lukket<br /> <strong>Torsdag:</strong> 18.00-20.30<br /> <strong>Fredag: </strong>Lukket<br /> <strong>Lørdag:</strong> 13.00-16.00<br /> <strong>Søndag:</strong> 13.00-16.00</p><h3>Offentlig Babysvømning</h3><p><strong>Torsdag:</strong> 11.00-11.45<br /> <strong>Lørdag:</strong> 10.00-12.00<br /> <strong>Søndag:</strong> 10.00-12.00</p><h3>Wellness(min. 16 år)</h3><p><strong>Mandag: </strong>Lukket<br /> <strong>Tirsdag:</strong> 13.00-20.30<br /> <strong>Onsdag: </strong>Lukket<br /> <strong>Torsdag:</strong> 13.00-20.30<br /> <strong>Fredag: </strong>13.00-20.30<br /> <strong>Lørdag:</strong> 13.00-20.30<br /> <strong>Søndag:</strong> 13.00-20.30</p><h3>Motionscentret</h3><p><strong>Mandag:</strong> 7.00-22.00</p></div>`;

const stribHtml = `<div><h1>Åbningstider - Lillebælt Sport og Kultur</h1><p>Åbningstider Alle dage kl. 05.00 – 22.30</p><h2>Åbningstider for Administrationen</h2><p>Specielle lukkedage Vi holder lukket fra d. 23. December til den 1. Januar.</p><ul><li><a href="https://lsok.dk/lsok-sport-kultur/sport/svoemmehal/svom-praktisk/babysvoemning/">Babysvømning</a></li></ul><div class="et_pb_blurb"><div class="et_pb_blurb_content"><div class="et_pb_blurb_container"><h2><span>Åbningstider for Lillebælt Svømmehal</span></h2><div class="et_pb_blurb_description"><p class="p1">Du kan kontakte os på tlf.:<a href="callto:64414447"><b> 64 41 44 47</b></a><b></b></p><p class="p1"><b>Morgensvømning<br /></b>Mandag kl. <b>05.00 <span><strong>–</strong></span> 07.30<br /></b>Tirsdag kl. <b>05.00 <span><strong>–</strong></span> 07.30<br /></b>Onsdag kl. <b>05.00 <span><strong>–</strong></span> 07.30<br /></b>Torsdag kl. <b>05.00 <span><strong>–</strong></span> 09.00<br /></b>Fredag kl. <b>05.00 <span><strong>–</strong></span> 07.30<br /></b></p><p class="p1"><b>Banesvømning</b><br />Banesvømning for alle men INGEN leg i bassinet<b><br /></b>Mandag kl.<b> 09.00 <span><strong>–</strong></span> 12.00</b><b><br /></b>Tirsdag kl.<b> 20.00 <span><strong>–</strong></span> 21.00<br /></b>Onsdag kl.<b> 11.00 <span><strong>–</strong></span> 12.00 </b>&amp;<b> 18.00 <span><strong>–</strong></span> 21.00<br /></b>Fredag kl.<b> 15.00 <span><strong>–</strong></span> 19.00 </b>(kun 2 baner til rådighed)<b><br /></b>Lørdag kl.<b> 08.00 <span><strong>–</strong></span> 10.00* </b>&amp;<b> 14.00 <span><strong>–</strong></span> 15.00<br /></b><em><span>*08.30-10.00 4 baner til rådighed i det store bassin. Lille bassin lejet ud fra 09.00-10.00</span></em><b><br /></b><b></b>Søndag kl.<b> 08.00 <span><strong>–</strong></span> 10.00 </b>&amp;<b> 14.00 <span><strong>–</strong></span> 15.00<br /></b><b></b></p><p class="p1"><b>Leg for alle<br /></b>Onsdag kl.<b> 15.30 <span><strong>–</strong></span> 17.30<br /></b>Fredag kl.<b> 15.00 <span><strong>–</strong></span> 19.00<br /></b>Lørdag kl.<b> 10.00 <span><strong>–</strong></span> 14.00<br /></b>Søndag kl.<b> 10.00 <span><strong>–</strong></span> 14.00</b></p><p><b>Pensionistsvømning<br /></b><b></b>Onsdag kl.<b> 10.00 <span><strong>–</strong></span> 11.00 </b>&amp;<b> 13.00 <span><strong>–</strong></span> 14.00<br /></b>Fredag kl.<b> 10.00 <span><strong>–</strong></span> 11.00</b><b><br /></b></p><p class="p1"><b>Babysvømning<br /></b>Mandag kl.<b> 11.00 <span><strong>–</strong></span> 12.00 </b>(lille bassin - husk tilmelding)<br /><b><br /></b></p></div></div></div></div></div>`;

const alsikHtml = `<main><h1>Spaens åbningstider</h1><h2>SpaDag gæster</h2><h4>Alsik Spa Pool og Alsik Nordisk Spa</h4><p>Alsik Spa Pool: Mandag – søndag 7.30 – 20.30</p><p>Nordisk Spa: Mandag – søndag 07.30 – 20.00</p><h4>Wellness &amp; behandlinger</h4><p>Mandag – torsdag &amp; søndag 9.00 – 17.00</p><p>Fredag – lørdag 9.00 – 18.00</p><h4>Særlige åbningstider jul &amp; nytår 2026/2027</h4><p>21.12 – 23.12 07.00 – 21.00</p><p>24.12 07.00 – 15.00</p><p>25.12 – 26.12 09.00 – 17.00</p><p>27.12 – 30.12 07-00 – 21.00</p><p>31.12 07.00 – 15.00</p><p>01.01 09.00 – 21.00</p><h2>Børn under 16 år (hotelgæster)</h2><p>Alsik Spa Pool</p><p>Mandag – søndag 7.00 – 8.00 &amp; 8.00 – 9.00 (Der kan kun bookes én tid)</p><h2>Hotelgæster</h2><p>Alsik Spa Pool</p><p>Mandag – søndag 7.00 – 20.30</p><h2>Medlemmer</h2><p>Alsik Spa Pool</p><p>Mandag – fredag &amp; søndag 7.00 – 20.30</p></main>`;

const oerestadHtml = `<main><h1>Ørestad Swimming Centre</h1><p>Hannemanns Allé 30A • (Arena Skole) • 2300 København</p><h2>Operational Information</h2><p>Opens to the public on December 14, 2026</p><h2>Hours of Operation Starting December 14, 2026</h2><table><tr><td>Mondag</td><td>09:00 - 18:30</td></tr><tr><td>Tuesday through Friday</td><td>06:00 - 18:30</td></tr><tr><td>Saturday and Sunday</td><td>09:00 - 15:00</td></tr></table></main>`;

const haderslevHtml = `<main><h1>Haderslev Svømmehal</h1><p>Haderslev Svømmehal på Clausensvej 1 er en mindre svømmehal, som benyttes hver dag fra kl. 06.00 – 23.00. Svømmehallen rummer fire baner á 25 meter.</p><h2>Om svømmehallen</h2><p>Svømmehallen på Clausensvej er en lille, ældre svømmehal, som kun tilbyder begrænset mulighed for offentlig svømning, da den primært bliver brugt til foreningsbaseret svømning.</p><h2>Offentlig svømning</h2><p>Der er offentlig svømning i Haderslev Svømmehal på følgende tidspunkter:</p><ul><li>Tirsdage fra kl. 18 - 21</li><li>Onsdage fra kl. 18 - 20</li></ul><p>Der skal købes billet ved indgangen. Billetter sælges enkeltvis eller som ti-turs med rabat. Indgang i kælderen fra hallens sydside.</p><p>I skolernes ferieperioder er der ikke offentlig svømning i Haderslev Svømmehal. Det drejer sig om nedenstående ferier:</p><ul><li>Efterårsferien (uge 42)</li><li>Juleferien</li><li>Vinterferien (uge 7)</li><li>Påskeferien</li><li>Kristi Himmelfartsferien</li><li>Pinsen</li><li>Sommerferien</li></ul><p>Offentlig svømning åbner først op en uge efter skolernes sommerferie slutter.</p></main>`;

const hasleHtml = `<main><h1>Vandland Bornholm | Splash legeplads Bornholm</h1><p>Alle er velkomne i vores vandland - også selvom man ikke bor på campingpladsen, entre billetter købes i vores Cafe Solskin.</p><p>Åben: 11.00 - 19.00 1. juni - 1. september</p><p>Hasle vandland på Bornholm er det perfekte vandland for både børn og voksne. Prøv også vores saunaområde med infrarøde kabiner.</p><p>Vandet er 27 grader varmt, og vi har en pool med massagedyser og vandfontæner.</p></main>`;

const borupHtml = `<main><h1>Borup</h1><p><strong>Offentlig badning i Borup Varmtvandssal</strong></p><p><strong>Åbningstider</strong></p><p>(se lukkedage nf.):</p><table><tr><td><strong>Mandage 07.30-09.00</strong><br><em>Kun for voksne</em></td><td><strong>Onsdage 07.30-09.15</strong><br><em>Kun for voksne</em></td><td><strong>Fredage 07.30-09.30</strong><br><em>Kun for voksne</em></td></tr><tr><td><strong>Mandage 15.00-17.30</strong><br><em>Bemærk *)</em></td><td><strong>Torsdage 14.00-17.30</strong><br><em>Bemærk **)</em></td><td><strong>Søndage 12.00-15.00</strong><br><em>Bemærk ***)</em></td></tr></table><p>*) Mandage 15.00-15.45 er kun for voksne kvinder og i tidsrummet 15.45-17.30 er der også familier i anlægget.</p><p>**) Torsdage kl. 14.00-15.45 er kun for voksne og der er også familier i anlægget kl. 15.45-17.30.</p><p>***) Søndage kl. 12.00-14.00 er der også familier i anlægget, mens tiden kl. 14.00-15.00 kun er for voksne.</p><p>Lukkedage: Uge 8, helligdage, hele juli, uge 42 og juleferien 24. dec. til og med 1. jan.</p><p>Helligdage i 2026: 2.-6. april, 14. maj og 24.-25. maj.</p></main>`;

const mariboHtml = `<div><h1>Svømmehallen – Maribo Hallerne</h1><table><tr><th></th><th>Åbningstid i svømmehallen</th></tr><tr><th>Mandag</th><td>Kl. 6.00 – 8.00* <br>Kl. 18.30 – 21.00</td></tr><tr><th>Tirsdag</th><td>Kl. 6.00 – 8.00* <br>Kl. 13.30 – 16.00</td></tr><tr><th>Onsdag</th><td>Kl. 6.00 – 8.00* <br>Sauna Gus aften***<br>18.00 – 19.00***<br>19.00 – 20.00***</td></tr><tr><th>Torsdag</th><td>Kl. 6.00 – 8.00* <br>Kl. 10.00 – 12.00**<br>Kl. 13.30 – 16.00<br>Kl. 18.00 – 21.00</td></tr><tr><th>Fredag</th><td>Kl. 6.00 – 8.00* <br>Kl. 15.00 – 18.00</td></tr><tr><th>Lørdag</th><td>Kl. 7.00 – 9.00* <br>Kl. 11.00 – 14.00</td></tr><tr><th>Søndag</th><td>Kl. 7.00 – 9.00* <br>Kl. 11.00 – 14.00</td></tr></table><p>* Der må ikke springes fra vipper og al leg skal foregå i det lille bassin</p><p>** Pensionist svømning</p><p>*** SaunaGus aften + 18 år. <strong>Der kan ikke svømmes.</strong></p><p>Billetsalget lukker 30 minutter før der kaldes op.</p><p>Der kaldes op af bassinet – sauna slukker 15 minutter før lukketid</p></div>`;

test("Tangsø parser returns public swim and the 16+ wellness hours, but no baby-swim hours", () => {
  const { hours, exceptions } = parseTangsoePool(tangsoeHtml, source, "dk-tangsoe-idraetscenter-svoemmehal");
  assert.equal(hours.length, 2);
  const [swim, wellness] = hours;
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 1080, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 780, end: 960 }]);
  assert.equal(wellness.label, "Wellness (min. 16 år)");
  assert.deepEqual(wellness.week[0], []);
  assert.deepEqual(wellness.week[4], [{ start: 780, end: 1230 }]);
  assert.deepEqual(wellness.week[6], [{ start: 780, end: 1230 }]);
  assert.deepEqual(exceptions, []);
});

test("Tangsø parser throws if a day is missing from the swim line", () => {
  const missing = tangsoeHtml.replace("<br /> <strong>Søndag:</strong> 13.00-16.00</p><h3>Offentlig Babysvømning</h3>", "</p><h3>Offentlig Babysvømning</h3>");
  assert.throws(() => parseTangsoePool(missing, source, "dk-tangsoe-idraetscenter-svoemmehal"), /expected 7 days/u);
});

test("Strib parser returns the union of morning, lane and play swim — and does NOT apply the administration Christmas closure", () => {
  const { hours: [swim], exceptions } = parseStribPool(stribHtml, source, "dk-strib-svoemme-og-motionscenter");
  assert.deepEqual(swim.week[0], [{ start: 300, end: 450 }, { start: 540, end: 720 }]);
  assert.deepEqual(swim.week[1], [{ start: 300, end: 450 }, { start: 1200, end: 1260 }]);
  assert.deepEqual(swim.week[2], [
    { start: 300, end: 450 }, { start: 660, end: 720 }, { start: 930, end: 1050 }, { start: 1080, end: 1260 },
  ]);
  assert.deepEqual(swim.week[3], [{ start: 300, end: 540 }]);
  assert.deepEqual(swim.week[4], [{ start: 300, end: 450 }, { start: 900, end: 1140 }]);
  assert.deepEqual(swim.week[5], [{ start: 480, end: 900 }]);
  assert.deepEqual(swim.week[6], [{ start: 480, end: 900 }]);
  assert.deepEqual(exceptions, []);
});

test("Strib parser throws if the lane footnote changes or a swim section loses a day", () => {
  const changedFootnote = stribHtml.replace("08.30-10.00 4 baner til rådighed i det store bassin.", "08.00-10.00 4 baner til rådighed i det store bassin.");
  assert.throws(() => parseStribPool(changedFootnote, source, "dk-strib-svoemme-og-motionscenter"), /lane footnote needs review/u);
  const noPlay = stribHtml.replace("Søndag kl.<b> 10.00 <span><strong>–</strong></span> 14.00</b></p><p><b>Pensionistsvømning", "</b></p><p><b>Pensionistsvømning");
  assert.throws(() => parseStribPool(noPlay, source, "dk-strib-svoemme-og-motionscenter"), /does not match the reviewed timetable/u);
});

test("Alsik parser returns SpaDag hours for both pools and Christmas exceptions for the Spa Pool only", () => {
  const { hours, exceptions } = parseAlsikPool(alsikHtml, source, "dk-alsik");
  assert.equal(hours.length, 2);
  const [spaPool, nordisk] = hours;
  assert.equal(spaPool.label, "Alsik Spa Pool");
  assert.ok(spaPool.week.every(day => JSON.stringify(day) === JSON.stringify([{ start: 450, end: 1230 }])));
  assert.ok(nordisk.week.every(day => JSON.stringify(day) === JSON.stringify([{ start: 450, end: 1200 }])));
  const spaExceptions = exceptions.filter(item => item.label === spaPool.label);
  assert.equal(spaExceptions.length, 12);
  assert.deepEqual(spaExceptions[0], { from: "2026-12-21", to: "2026-12-21", kind: "swim", label: spaPool.label,
    intervals: [{ start: 420, end: 1260 }] });
  assert.deepEqual(spaExceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", label: spaPool.label,
    intervals: [{ start: 540, end: 1260 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2026-12-21", to: "2027-01-01", kind: "swim", label: nordisk.label,
    unconfirmed: true });
  assert.ok(exceptions.every(item => item.kind === "swim"));
});

test("Alsik planner cannot extend confirmed Christmas Eve hours with unscoped Nordisk Spa hours", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(facility => facility.id === "dk-alsik");
  const now = new Date("2026-12-10T12:00:00Z");
  const { facilities: [facility] } = await refreshNordicCatalogue(snapshot, { now,
    fetchImpl: async url => {
      if (url === "https://alsik.dk/en/spa/nordicspa/") {
        return new Response("<title>Alsik Nordic Spa | Alsik Hotel &amp; Spa</title><h1>Alsik Nordic Spa</h1><p>Herbal Sauna with delightful aromas, a lounge with infrared chairs</p>");
      }
      assert.equal(url, alsikPoolUrl("dk-alsik"));
      return new Response(alsikHtml);
    },
  });
  assert.equal(availability(facility, now, true, undefined, {date: "2026-12-24", minute: 13 * 60}).kind, "open");
  assert.equal(availability(facility, now, true, undefined, {date: "2026-12-24", minute: 17 * 60}).kind, "unconfirmed");
  assert.equal(availability(facility, now, true, undefined, {date: "2026-12-10", minute: 17 * 60}).kind, "open");
});

test("Alsik parser reads the operator's 07-00 Christmas typo as 07.00 and throws if the SpaDag section is gone", () => {
  const { exceptions } = parseAlsikPool(alsikHtml, source, "dk-alsik");
  assert.deepEqual(exceptions.filter(item => item.from === "2026-12-27")[0].intervals, [{ start: 420, end: 1260 }]);
  const noDayGuests = alsikHtml.replace("<h2>SpaDag gæster</h2>", "<h2>Dagsgæster</h2>");
  assert.throws(() => parseAlsikPool(noDayGuests, source, "dk-alsik"), /Missing Alsik SpaDag section/u);
});

test("Ørestad parser returns the opening-day week and throws before 14 Dec 2026", () => {
  const { hours: [swim], exceptions } = parseOerestadPool(oerestadHtml, openDaySource, "dk-oerestad-svoemmehal");
  assert.equal(swim.validFrom, "2026-12-14");
  assert.deepEqual(swim.week[0], [{ start: 540, end: 1110 }]);
  assert.deepEqual(swim.week[2], [{ start: 360, end: 1110 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 900 }]);
  assert.deepEqual(exceptions, []);
  assert.throws(() => parseOerestadPool(oerestadHtml, source, "dk-oerestad-svoemmehal"), /needs review for the next edition/u);
});

test("Ørestad parser throws if the operator fixes its Mondag typo", () => {
  const fixed = oerestadHtml.replace("<td>Mondag</td>", "<td>Monday</td>");
  assert.throws(() => parseOerestadPool(fixed, openDaySource, "dk-oerestad-svoemmehal"), /expected "Mondag" row/u);
});

test("Haderslev parser returns Tue/Wed public swim only and verifies the school-holiday list", () => {
  const { hours: [swim], exceptions } = parseHaderslevPool(haderslevHtml, source, "dk-haderslev-svoemmehal");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 1080, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 1080, end: 1200 }]);
  assert.deepEqual(swim.week[3], []);
  assert.deepEqual(exceptions, []);
});

test("Haderslev parser throws if the school-holiday rule disappears", () => {
  const noRule = haderslevHtml.replace("<p>I skolernes ferieperioder er der ikke offentlig svømning i Haderslev Svømmehal. Det drejer sig om nedenstående ferier:</p>", "");
  assert.throws(() => parseHaderslevPool(noRule, source, "dk-haderslev-svoemmehal"), /school-holiday rule needs review/u);
});

test("Hasle Vandland parser returns the 2027 season window, daily 11:00–19:00", () => {
  const { hours: [swim], exceptions } = parseHasleVandland(hasleHtml, source, "dk-hasle-vandland");
  assert.equal(swim.validFrom, "2027-06-01");
  assert.equal(swim.validTo, "2027-09-01");
  assert.ok(swim.week.every(day => JSON.stringify(day) === JSON.stringify([{ start: 660, end: 1140 }])));
  assert.deepEqual(exceptions, []);
});

// The live Hasle page has no <main> (raw HTML fetched 2026-12-09):
// the hours sit in an <h6> as entities ("&Aring;ben:&nbsp;11.00").
test("Hasle Vandland parser works without <main> on the live page shape", () => {
  const noMainHtml = `<div><h1>Vandland Bornholm | Splash legeplads Bornholm</h1><h6><span class="bethel-list-arrow">&nbsp; &nbsp; &nbsp; &nbsp;<br /> <strong>&Aring;ben:&nbsp;11.00 - 19.00</strong><br /> &nbsp; &nbsp;1. juni&nbsp;- 1. september<br /></span></h6><p>Hasle vandland på Bornholm er det perfekte vandland for både børn og voksne.</p></div>`;
  const { hours: [swim], exceptions } = parseHasleVandland(noMainHtml, source, "dk-hasle-vandland");
  assert.equal(swim.validFrom, "2027-06-01");
  assert.ok(swim.week.every(day => JSON.stringify(day) === JSON.stringify([{ start: 660, end: 1140 }])));
  assert.deepEqual(exceptions, []);
});

test("Borup parser splits the multi-part sessions per the footnotes and closes Christmas 24 Dec–1 Jan", () => {
  const { hours: [swim], exceptions } = parseBorupPool(borupHtml, source, "dk-borup-varmtvandsbassin");
  assert.equal(swim.validTo, "2027-02-21");
  assert.deepEqual(swim.week[0], [
    { start: 450, end: 540, restricted: true, note: "Kun for voksne" },
    { start: 900, end: 945, restricted: true, note: "Kun for voksne kvinder" },
    { start: 945, end: 1050 },
  ]);
  assert.deepEqual(swim.week[1], []);
  assert.deepEqual(swim.week[2], [{ start: 450, end: 555, restricted: true, note: "Kun for voksne" }]);
  assert.deepEqual(swim.week[3], [
    { start: 840, end: 945, restricted: true, note: "Kun for voksne" },
    { start: 945, end: 1050 },
  ]);
  assert.deepEqual(swim.week[6], [
    { start: 720, end: 840 },
    { start: 840, end: 900, restricted: true, note: "Kun for voksne" },
  ]);
  assert.equal(exceptions.length, 9);
  assert.deepEqual(exceptions[0], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Maribo parser excludes the Wednesday SaunaGus evening, restricts Thursday pensioner swim, and returns a 45-minute entry cutoff", () => {
  const { hours, exceptions } = parseMariboPool(mariboHtml, source, "dk-maribo-svoemmehal");
  assert.equal(hours.length, 2);
  const [swim, entry] = hours;
  assert.deepEqual(swim.week[2], [{ start: 360, end: 480 }]);
  assert.deepEqual(swim.week[3], [
    { start: 360, end: 480 },
    { start: 600, end: 720, restricted: true, note: "Pensionistsvømning" },
    { start: 810, end: 960 },
    { start: 1080, end: 1260 },
  ]);
  assert.deepEqual(swim.week[5], [{ start: 420, end: 540 }, { start: 660, end: 840 }]);
  assert.equal(entry.label, "Sidste indgang");
  assert.deepEqual(entry.week[3], [
    { start: 360, end: 435 }, { start: 600, end: 675 }, { start: 810, end: 915 }, { start: 1080, end: 1215 },
  ]);
  assert.deepEqual(exceptions, []);
});

test("Gap-fill parsers fail closed on an expired edition and a wrong venue id", () => {
  const late = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseDurupPool(durupHtml, late, "dk-durup-svoemmehal"), /needs review for the next edition/u);
  assert.throws(() => parseDurupPool(durupHtml, source, "dk-erritsoe-idraetscenter"), /Not a Durup pool/u);
  assert.throws(() => parseMariboPool(mariboHtml, source, "dk-durup-svoemmehal"), /Not a Maribo pool/u);
});

// ------------------------------------------------------- Batch runner
// Resilience tests (Sweden behaviour, verified in
// ../resilience-sweden-verified.md): one venue's failure must not
// stop the batch, must not wipe last-good hours, and a 429 must be
// retried. The runner is exercised with stub downloads; the real
// fetchNordicSource is used in the 429 test.
const twoVenues = gapfillVenues.filter(venue => ["dk-durup-svoemmehal", "dk-erritsoe-idraetscenter"].includes(venue.id));
const fixtureByUrl = new Map([
  ["https://durup-hallen.dk/svommehal", durupHtml],
  ["https://eic.dk/svoemmehal-aabningstider/", erritsoeHtml],
]);
const priorSection = () => ({
  hours: [{ label: "old", kind: "swim", week: [[{ start: 0, end: 60 }]], validFrom: "2026-12-01", validTo: "2026-12-07", source: { url: "https://example.test/old", checkedAt: "2026-12-01T10:00:00Z" } }],
  exceptions: [],
  sources: { hours: { url: "https://example.test/old", checkedAt: "2026-12-01T10:00:00Z" } },
});

test("Runner: one venue's fetch failure does not stop the other venue", async () => {
  const reports = [];
  const download = async url => {
    if (url === "https://durup-hallen.dk/svommehal") throw new Error("HTTP 500 for https://durup-hallen.dk/svommehal");
    return fixtureByUrl.get(url);
  };
  const { updated, failures, refreshed } = await refreshDanishGapfillPools({
    venues: twoVenues, download, now: new Date("2026-12-08T18:00:00Z"),
    report: msg => reports.push(msg), baseline: 1,
  });
  assert.equal(refreshed, 1);
  assert.equal(updated.has("dk-erritsoe-idraetscenter"), true);
  assert.equal(updated.has("dk-durup-svoemmehal"), false);
  assert.equal(failures.size, 1);
  assert.match(reports[0], /dk-durup-svoemmehal · https:\/\/durup-hallen\.dk\/svommehal · HTTP 500/u);
});

test("Runner: a failed fetch leaves the prior section untouched with its old checkedAt", async () => {
  const prior = new Map([
    ["dk-durup-svoemmehal", priorSection()],
    ["dk-erritsoe-idraetscenter", priorSection()],
  ]);
  const download = async url => {
    if (url === "https://durup-hallen.dk/svommehal") throw new Error("boom");
    return fixtureByUrl.get(url);
  };
  const { merged, failures } = await refreshDanishGapfillPools({
    venues: twoVenues, download, prior, now: new Date("2026-12-08T18:00:00Z"),
    report: () => {}, baseline: 1,
  });
  assert.equal(failures.size, 1);
  assert.equal(merged.get("dk-durup-svoemmehal"), prior.get("dk-durup-svoemmehal"));
  assert.equal(merged.get("dk-durup-svoemmehal").sources.hours.checkedAt, "2026-12-01T10:00:00Z");
  assert.notEqual(merged.get("dk-erritsoe-idraetscenter"), prior.get("dk-erritsoe-idraetscenter"));
  assert.equal(merged.get("dk-erritsoe-idraetscenter").sources.hours.checkedAt, "2026-12-08T18:00:00.000Z");
});

test("Runner: a 429 is retried and then succeeds (real fetchNordicSource, stub fetch)", async () => {
  const { fetchNordicSource } = await import("../scripts/nordic-source-resilience.mjs");
  const attempts = new Map();
  const fetchImpl = async url => {
    const count = (attempts.get(url) ?? 0) + 1;
    attempts.set(url, count);
    if (count === 1) return { ok: false, status: 429, headers: { get: () => null }, text: async () => "" };
    return { ok: true, status: 200, headers: { get: () => null }, text: async () => fixtureByUrl.get(url) };
  };
  const download = url => fetchNordicSource(url, { fetchImpl, sleep: async () => {} });
  const { failures, refreshed } = await refreshDanishGapfillPools({
    venues: twoVenues, download, now: new Date("2026-12-08T18:00:00Z"),
    report: () => {}, baseline: 2,
  });
  assert.equal(refreshed, 2);
  assert.equal(failures.size, 0);
  assert.equal(attempts.get("https://durup-hallen.dk/svommehal"), 2);
  assert.equal(attempts.get("https://eic.dk/svoemmehal-aabningstider/"), 2);
});

test("Runner: a bad run still returns — refreshed venues update, failed venues keep last-good hours", async () => {
  const download = async () => { throw new Error("HTTP 500"); };
  // No percentage threshold: every venue failing still returns a
  // result (nothing refreshed, failures recorded), it does not throw.
  const { updated, merged, failures } = await refreshDanishGapfillPools({
    venues: twoVenues, download, now: new Date("2026-12-08T18:00:00Z"),
    report: () => {},
  });
  assert.equal(updated.size, 0);
  assert.equal(merged.size, 0);
  assert.equal(failures.size, 2);
});

test("Maribo New Year week is dated only, closes Dec 31 and Jan 1, and excludes SaunaGus", async()=>{
  const holidaySource={url:"https://maribohallerne.dk/svoemmehallen/",checkedAt:"2026-12-31T02:20:00Z"};
  const html=await readFile(new URL("./fixtures/maribo-new-year-2026-12-31.html",import.meta.url),"utf8");
  const {hours,exceptions}=parseMariboPool(html,holidaySource,"dk-maribo-svoemmehal");
  assert.deepEqual(hours.map(({validFrom,validTo})=>[validFrom,validTo]),[["2026-12-28","2027-01-03"],["2026-12-28","2027-01-03"]]);
  assert.deepEqual(hours[0].week[1],[{start:420,end:540},{start:540,end:780}]);
  assert.deepEqual(hours[0].week[2],hours[0].week[1]);
  assert.deepEqual(hours[0].week[3],[]);
  assert.deepEqual(hours[0].week[4],[]);
  assert.deepEqual(hours[1].week[2],[{start:420,end:495},{start:540,end:735}]);
  assert.deepEqual(exceptions,["2026-12-31","2027-01-01"].map(day=>({from:day,to:day,kind:"swim",intervals:[]})));
  assert.throws(()=>parseMariboPool(html.replace("Lukket 31. december","Lukket 30. december"),holidaySource,"dk-maribo-svoemmehal"));
  assert.throws(()=>parseMariboPool(mariboHtml,holidaySource,"dk-maribo-svoemmehal"));
  assert.throws(()=>parseMariboPool(html,{...holidaySource,checkedAt:"2027-01-04T10:00:00Z"},"dk-maribo-svoemmehal"));
  assert.ok(parseMariboPool(mariboHtml,{...holidaySource,checkedAt:"2027-01-04T10:00:00Z"},"dk-maribo-svoemmehal").hours.length===2);
});

test("Maribo ordinary schedule can return on January 2 with unchanged historical closures", async()=>{
  const past={url:mariboPoolUrl("dk-maribo-svoemmehal"),checkedAt:"2027-01-01T10:00:00Z"};
  const holiday=parseMariboPool(await readFile(new URL("./fixtures/maribo-new-year-2026-12-31.html",import.meta.url),"utf8"),past,"dk-maribo-svoemmehal");
  const current={...past,checkedAt:"2027-01-02T04:49:48.887Z"};
  const ordinary=parseMariboPool(mariboHtml,current,"dk-maribo-svoemmehal");
  assert.deepEqual(ordinary.hours.map(row=>row.validFrom),["2027-01-02","2027-01-02"]);
  assert.deepEqual(ordinary.hours.map(row=>row.week.slice(5)),holiday.hours.map(row=>row.week.slice(5)));
  const combined=retainMariboHoliday(holiday,ordinary);
  assert.deepEqual(combined.exceptions,holiday.exceptions);
  assert.deepEqual(combined.hours.slice(0,2),holiday.hours.map(row=>({...row,validTo:"2027-01-01"})));
  assert.deepEqual(retainMariboHoliday(combined,ordinary),combined);
  assert.throws(()=>parseMariboPool(mariboHtml.replace("Kl. 15.00 – 18.00","Kl. 15.00 – 19.00"),current,"dk-maribo-svoemmehal"));
});

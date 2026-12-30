import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  agotnesPoolUrl, bakkenteigenPoolUrl, frolandiaPoolUrl, hjeltefjordenPoolUrl,
  hitrahallenPoolUrl, hortenPoolUrl, hoyangerbadetPoolUrl, jessheimbadetPoolUrl,
  kippermoenPoolUrl, langhusbadetPoolUrl, langevagPoolUrl, lofotenArenaPoolUrl,
  lustrabadetPoolUrl, moldebadetPoolUrl, nesPoolUrl, oasenPoolUrl,
  orklandbadetPoolUrl, osbadetPoolUrl, parseAgotnesPool,
  parseBakkenteigenPool, parseFrolandiaPool, parseHjeltefjordenPool,
  parseHitrahallenPool, parseHortenPool, parseHoyangerbadetPool,
  parseJessheimbadetPool, parseKippermoenPool, parseKrakstadPool,
  parseLanghusbadetPool, parseHolmenPool,
  parseLangevagPool, parseLofotenArenaPool, parseLustrabadetPool,
  parseMoldebadetPool, parseNesPool, parseOasenPool, parseOrklandbadetPool,
  parseOsbadetPool, parsePirbadetPool, parseRaaholtPool, parseRingeriksbadetPool,
  parseRisengaPool, parseSofiemyrPool, parseStraumePool, parseTromsobadetPool, parseVenneslaPool, parseVoldabadetPool,
  holmenPoolUrl, krakstadPoolUrl, risengaPoolUrl, sofiemyrPoolUrl,
  pirbadetPoolUrl, raaholtPoolUrl, ringeriksbadetPoolUrl, straumePoolUrl,
  tromsobadetPoolUrl, venneslaPoolUrl, voldabadetPoolUrl,
} from "../scripts/norwegian-municipal-pool-hours.mjs";

const source = { url: "https://example.test/no", checkedAt: "2026-12-08T17:00:00Z" };
// Every fixture below mirrors the REAL raw-HTML shape of the official page,
// as fetched 2026-12-08/09 and validated against live HTML
// (~/workspace/voltura-swim-work/raw-html-validation-2026-12-09/norway/).
// Nothing is invented: a day, slot or label that was not captured does not
// appear here, and the parsers must throw on a live page that differs.
// Fixtures are trimmed to the block each parser reads, keeping the exact
// tags, headings and attributes the selectors depend on.
// Raw-HTML validation status per venue is in norway.md in that directory:
// 24/29 parsers PASS against live raw HTML. The four JS venues below
// (Jessheimbadet, Orklandbadet, Ringeriksbadet, Høyangerbadet) are now
// validated against live RENDERED DOM (VM Chromium 2026-12-09; minimal
// timetable extracts in tests/fixtures/js-venues/, parsed by the tests
// at the end of this file) — their fixtures mirror the real rendered
// shapes. Full DOM dumps are never committed: a live page's scripts can
// carry the operator's API keys. Nes svømmehall is still UNVERIFIED:
// the site refuses the build VM entirely, so its fixture stays in the
// old placeholder form until Lenovo live validation.
const tromsoHtml = `<main><h2>Ordinære åpningstider</h2>
<table><thead><tr><th>Dag</th><th>Tromsøbadet</th><th>Puls treningssenter</th></tr></thead><tbody>
<tr><td>Mandag–torsdag</td><td>06:15–21:00</td><td>06:15–22:00</td></tr>
<tr><td>Fredag</td><td>06:15–21:00</td><td>06:15–21:00</td></tr>
<tr><td>Lørdag</td><td>09:00–18:00</td><td>09:00–20:00</td></tr>
<tr><td>Søndag</td><td>09:00–18:00</td><td>09:00–21:00</td></tr>
</tbody></table></main>`;
// Jessheimbadet fixture: the real rendered shape — THREE tables, no
// <main>: the pool table ("Standard åpningstider | Bassengene Stenger |
// Dørene stenger"), the café table (decoy — 12:00–20:30 must NOT be
// picked), and the special-hours table the Christmas exceptions rest on.
const jessheimHtml = `<table><tr><th>Standard åpningstider</th><th>Bassengene Stenger</th><th>Dørene stenger</th></tr>
<tr><td>Mandag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Tirsdag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Onsdag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Torsdag</td><td>10:00 - 21:30</td><td>10:00 - 22:00</td></tr>
<tr><td>Fredag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Lørdag</td><td>09:00 - 16:30</td><td>09:00 - 17:00</td></tr>
<tr><td>Søndag</td><td>09:00 - 16:30</td><td>09:00 - 17:00</td></tr></table>
<table><tr><th>Kafe</th></tr>
<tr><td>Det er mulig å kjøpe: vafler, kaffe, wraps, toast og andre kioskvarer før åpningstid.</td></tr>
<tr><td>Mandag</td><td>12:00 - 20:30</td></tr>
<tr><td>Tirsdag</td><td>12:00 - 20:30</td></tr>
<tr><td>Onsdag</td><td>12:00 - 20:30</td></tr>
<tr><td>Torsdag</td><td>12:00 - 20:30</td></tr>
<tr><td>Fredag</td><td>12:00 - 20:30</td></tr>
<tr><td>Lørdag</td><td>09:00 - 16:30</td></tr>
<tr><td>Søndag</td><td>09:00 - 16:30</td></tr></table>
<table><tr><th>Spesielle åpningstider</th></tr>
<tr><td>Jul! Fra: 24. desember 2026 Til: 26. desember 2026</td><td>STENGT</td></tr>
<tr><td>Romjul Fra: 27. desember 2026 Til: 31. desember 2026</td><td>09:00 - 17:00</td></tr>
<tr><td>Nyttår 1. januar 2027</td><td>STENGT</td></tr></table>`;
// Moldebadet fixture: the ordinary hours are ONE <p> under the
// "Ordinære åpningstider:" heading (day names in <strong>, <br> lines).
// The morning-swim paragraph after the next heading is kept as a decoy:
// the parser must select the block by heading, not by any weekday line.
const moldeHtml = `<main><h1>Åpningstider Moldebadet</h1>
<section><h3><strong>Ordinære åpningstider:</strong></h3>
<p><strong>Mandag:</strong> kl. 14.00–20.00<br><strong>Tirsdag–fredag:</strong> kl. 11.00–20.00<br><strong>Lørdag–søndag:</strong> kl. 11.00–17.00</p></section>
<section><h2>Ferie og røde dager</h2>
<p>Morgensvømming hver tirsdag og torsdag kl. 06.30 - 09.00 (ingen svømming i skoleferier).</p></section></main>`;
// Bakkenteigen fixture: the hours live in the #aapningstider tab pane as
// <p><strong>Day:</strong><br>times</p> pairs, with the Christmas sentence
// the exceptions rest on. The page has no <main>.
const bakkenteigenHtml = `<div id="aapningstider">
<h4>Åpningstider i svømmehallen</h4>
<p>Siste åpningsdag for svømming før juleferien er 14. desember. Velkommen tilbake 4. januar!</p>
<p><strong>Ordinære åpningstider:</strong></p>
<p><strong>Mandag og onsdag: </strong><br>07.00 - 08.30 og 15.30 - 17.00</p>
<p><strong>Fredag: </strong><br>07.00 - 08.15</p>
</div>`;
// Langevåg fixture: three small tables, one per weekday, weekday in the
// <caption>, rows [time, label]; plus the price table the parser requires.
const langevagHtml = `<main><h2>Langevåg Røde Kors-basseng</h2>
<table><caption><h3>Tirsdager</h3></caption><tbody>
<tr><td>10.00 - 12.00</td><td>Familiebading</td></tr>
<tr><td>19.00 - 20.00</td><td>Familiebading</td></tr>
<tr><td>20.00 - 21.00</td><td>Kun voksne</td></tr>
</tbody></table>
<table><caption><h3>Torsdager</h3></caption><tbody>
<tr><td>06.00 - 07.30</td><td>Morgenbading</td></tr>
<tr><td>17.00 - 18.00</td><td>Småbarnsbading (0-4 år)</td></tr>
<tr><td>18.00 - 20.00</td><td>Familiebading</td></tr>
<tr><td>20.00 - 21.00</td><td>Kun voksne</td></tr>
</tbody></table>
<table><caption><h3>Fredager</h3></caption><tbody>
<tr><td>09.00 - 10.30</td><td>Pensjonistbading</td></tr>
</tbody></table>
<table><caption><h3>Priser</h3></caption><tbody>
<tr><td>Barn/Pensjonist</td><td>kr 65</td></tr>
<tr><td>Voksen</td><td>kr 90</td></tr>
<tr><td>Familie</td><td>kr 250</td></tr>
</tbody></table></main>`;
// Lofoten Arena fixture: a <ul> under "Åpningstider Lofoten Arena"; each
// <li> is a day line plus 1–2 "HH:MM-HH:MM Label." segments. Tuesday
// appears twice (once in the Mon–Fri line, once on its own).
const lofotenHtml = `<main><h2>Lofoten Arena</h2>
<h3>Åpningstider Lofoten Arena</h3>
<ul>
<li><p><strong>Mandag-fredag<br></strong>16:00-19:00 Familiesvømming.<br>19:00-21:00 Kun for svømmere.<br></p></li>
<li><p><strong>Tirsdag</strong><br>14:00–15:30 Honnør-/pensjonistsvømming<br></p></li>
<li><p><strong>Onsdag</strong><br>06:30-08:00 Morgensvømming.<br>19:00-20:00 Vannaerobic.<br></p></li>
<li><p><strong>Fredag</strong><br>06:30-08:00 Morgensvømming.<br></p></li>
<li><p><strong>Lørdager</strong><br>10:00-17:00 Familiesvømming.<br></p></li>
<li><p><strong>Søndager</strong><br>11:00 - 17:00 Familiesvømming.<br></p></li>
</ul></main>`;
// Osbadet fixture: a Wix repeater — each <div role="listitem"> holds a day
// <p> and a time <p> — plus the trailing note item whose paragraphs hold
// zero-width spaces. Nynorsk day names, as on the live page.
const osbadetHtml = `<main><h2>Osbadet</h2>
<div>
<div role="listitem"><p>Måndag, tysdag og torsdag</p><p>08:30 - 21:00</p></div>
<div role="listitem"><p>Onsdag</p><p>06:30 - 21:00</p></div>
<div role="listitem"><p>Fredag</p><p>08:30 - 20:00</p></div>
<div role="listitem"><p>Laurdag</p><p>10:00 - 17:00</p></div>
<div role="listitem"><p>Søndag</p><p>10:00 - 17:00</p></div>
<div role="listitem"><p>Alle må opp av bassenget 15 min før stengetid</p><p>​</p><p>(Vekeplan i mobilversjon er best "vannrett")</p><p>​</p></div>
</div></main>`;
// Voldabadet fixture: ONE <p> under "Opningstider 2026", Nynorsk UPPERCASE
// day names in <strong> on their own <br> lines, "Roleg"/"Action"
// sub-segments inside the Publikumstid slots.
const voldabadetHtml = `<main><h2>Voldabadet</h2>
<h2>Opningstider 2026</h2>
<p><br><strong>MÅNDAG</strong><br><strong>STENGT. </strong>⛔<br><strong>TYSDAG:</strong><br>06.30 – 08.00: Morgonsymjing (symjing i hovudbasseng - 3 baner)<br>17.00 – 20.30: Publikumstid <br>17.00 – 18.30: Roleg <br>18.30 – 20.30: Action <br><strong>ONSDAG:</strong><br>15.30 – 17.30: Publikumstid <br>20.00 – 21.30: Damesymjing (kun for kvinner over 18 år)<br><strong>TORSDAG:</strong><br>06.30 – 08.00: Morgonsymjing (symjing i hovudbasseng - 3 baner)<br>20.30 – 21.45: Karasymjing (kun for menn over 18 år)<br><strong>FREDAG:</strong><br>16.00 – 20.00: Publikumstid<br>16.00 - 18.00: Roleg<br>18.00 – 20.00: Action<br><strong>LAURDAG:</strong><br>11.00 – 15.00: Publikumstid<br>11.00 – 13.00: Roleg<br>13.00 – 15.00: Action<br><strong>SØNDAG</strong><br>11.00 – 17.00: Publikumstid<br>11.00 – 13.00: Roleg<br>13.00 -17.00: Action </p></main>`;
const nesHtml = (await import("node:fs")).readFileSync(new URL("./fixtures/nes-svommehall-2026-12-30.html", import.meta.url), "utf8");
// Orklandbadet fixture: the real rendered shape of the /apningstider
// sub-page — Wix rich-text divs with day-line/time-line <p> pairs. The
// pool block is the one with the "Morgensvømming 06:30 - 08:00" line;
// the café and climbing-hall blocks are decoys with different hours.
const orklandHtml = `<main><h2>ÅPNINGSTIDER</h2>
<div><h2>Orklandbadet</h2></div>
<div><p>Mandag - fredag</p><p>11:00 - 20:00</p><p></p><p>Tirsdag og torsdag</p><p>Morgensvømming 06:30 - 08:00</p><p>(gjelder ikke helligdager, skoleferiene påske, sommer og jul)</p><p></p><p>Lørdag - søndag</p><p>09:00 - 17:00</p><p></p><p>Opp av vannet en halvtime før stenging.</p><p></p><p>Vi gjør oppmerksom på at opplæringsbassengene (hev/senk) er stengt hverdager frem til kl. 13.30 pga. skolesvømming.</p></div>
<div><h2>Gomle kafeteria</h2></div>
<div><p>Mandag - fredag</p><p>08:00 - 20:00</p><p>(varmmat 09:00 - 19:00)</p><p></p><p>Lørdag - søndag</p><p>09:00 - 17:00</p><p>(varmmat 10:00 - 16:00)</p></div>
<div><h2>Klatrehallen</h2></div>
<div><p>Mandag - fredag</p><p>08:00 - 21:00</p><p>(siste inngang 20:00)</p><p></p><p>Tirsdag og torsdag</p><p>Morgenklatring fra 06:30</p><p>(gjelder ikke skoleferiene: påske, sommer og jul)</p><p></p><p>Lørdag - søndag</p><p>09:00 - 17:00</p></div></main>`;
// Ringeriksbadet fixture: the real rendered shape — the timetable <p>
// sits OUTSIDE <main> (day in <strong>, <br>-separated lines) and the
// only weekday-bearing <p> inside <main> is the stale therapy-pool
// notice ("frem til og med 3. desember" — date already passed).
const ringerikeHtml = `<main><h2>Ringeriksbadet åpningstider, priser og aktiviteter</h2>
<p>På grunn av gruppeaktiviteter vil terapibassenget være midlertidig stengt for publikum hver torsdag frem til og med 3. desember. Stengingen gjelder i tidsrommet kl. 12.00–14.00. Utenom dette tidsrommet er terapibassenget åpent.</p></main>
<p><strong>Mandag</strong> 06:00 – 21:00<br><span><strong>Tirsdag</strong> 08:30 – 21:00<br><strong>Onsdag</strong> 7:00 – 21:00<br></span><span><strong>Torsdag</strong> 12:00 – 21:00<br><strong>Fredag</strong> 06:00 – 20:00<br><strong>Lørdag</strong> 10:00 – 17:00<br><strong>Søndag</strong> 10:00 – 17:00<br></span></p>`;
const langhusHtml = `<main>
<h1>Langhusbadet</h1>
<h2>Åpningstider julen 2026</h2>
<p>Langhusbadet holder åpent følgende helger: 19.-20. desember 2.-3. januar</p>
<h2>Åpningstider</h2>
<table>
<tr><th>Dag</th><th>Klokkeslett</th><th>Baner som er åpne</th></tr>
<tr><td>Mandag</td><td>19.00-22.00</td><td>1 til 3</td></tr>
<tr><td>Tirsdag</td><td>16.00-17.25</td><td>Hele bassenget</td></tr>
<tr><td></td><td>17.25-18.00</td><td>5 til 8</td></tr>
<tr><td>Onsdag</td><td>06.30-08.00</td><td>Hele bassenget</td></tr>
<tr><td>Torsdag</td><td>16.00-18.00</td><td>1 til 3</td></tr>
<tr><td>Fredag</td><td>18.30-21.30</td><td>1 til 6</td></tr>
<tr><td>Lørdag</td><td>11.00-14.00</td><td>Hele bassenget</td></tr>
<tr><td>Søndag</td><td>11.00-14.00</td><td>Hele bassenget</td></tr>
</table>
</main>`;
// Sofiemyr fixture: the official Nordre Follo table (Dag | Klokkeslett) as
// captured 2026-12-08, including the restricted Monday slot and the second
// "Åpningstider" heading (no table) that the header-based lookup must ignore.
const sofiemyrHtml = `<main>
<h1>Sofiemyr svømmehall</h1>
<h2>Åpningstider julen 2026</h2>
<p>Sofiemyr bad holder åpent helgen 19.-20. desember og 2.-3. januar.</p>
<h2>Åpningstider</h2>
<table>
<tr><th>Dag</th><th>Klokkeslett</th></tr>
<tr><td>Mandag</td><td>15.30–17.00 (kun for pensjonister og personer med nedsatt funksjonsevne)</td></tr>
<tr><td>Tirsdag</td><td>06.30–08.00</td></tr>
<tr><td>Onsdag</td><td>17.30–20.00</td></tr>
<tr><td>Torsdag</td><td>19.30–22.00</td></tr>
<tr><td>Fredag</td><td>16.00–20.00</td></tr>
<tr><td>Lørdag</td><td>10.00–13.00</td></tr>
<tr><td>Søndag</td><td>10.00–13.00</td></tr>
</table>
<h3>Åpningstider</h3>
<p>Åpningstidene følger normalt skoleåret.</p>
</main>`;
// Kråkstad fixture: the prose Saturday sentence and the Christmas sentence
// from the official Nordre Follo page, as captured 2026-12-08.
const krakstadHtml = `<main>
<h1>Kråkstad bad</h1>
<h2>Åpningstider julen 2026</h2>
<p>Kråkstad bad holder åpent lørdag 19. desember.</p>
<h2>Åpent bad lørdager</h2>
<p>Kråkstad IL organiserer åpent bad på lørdager kl. 11–13.</p>
<p>Åpningstidene følger normalt skoleåret.</p>
</main>`;
// Høyangerbadet fixture: the real rendered shape of the /opningstider/
// sub-page — Nynorsk, one day per <p> ("Mandag: Stengt", "Tysdag:
// 17.00 - 21.00"), <h1> "Opningstider", no "Høyangerbadet" anchor in
// <main>, plus the pool-exit note and the fixed closed-dates line.
const hoyangerHtml = `<main><h1>Opningstider</h1><section>
<p>Åpningstider</p>
<p>Mandag: Stengt</p>
<p>Tysdag: 17.00 - 21.00</p>
<p>Onsdag: 17.00 - 21.00</p>
<p>Torsdag: 17.00 - 21.00</p>
<p>Fredag: 17.00 - 21.00</p>
<p>Laurdag: 10.30 - 16.30</p>
<p>Sundag: 12.00 - 18.00</p>
<p>Alle skal vera ute av bassenget 15 min før stengetid.</p>
<p>Faste datoar vi held stengt:1. januar1. mai17. mai24. desember25. desember26. desember31. desember</p>
</section></main>`;
// Vennesla fixture: the parent page carries NO hours — they are a table
// (Dag | Klokkeslett) on the "Åpningstider og priser" sub-page, which the
// URL helper now points to. "Stengt" Monday, Thursday split in two.
const venneslaHtml = `<main><h2>Vennesla svømmehall</h2>
<table><caption>Ordinære åpningstider</caption>
<tr><th>Dag</th><th>Klokkeslett</th></tr>
<tr><td>Mandag</td><td>Stengt</td></tr>
<tr><td>Tirsdag</td><td>15:00–20:30</td></tr>
<tr><td>Onsdag</td><td>15:00–20:30</td></tr>
<tr><td>Torsdag</td><td>06:00–07:45 og 15:00–20:30</td></tr>
<tr><td>Fredag</td><td>15:00–20:30</td></tr>
<tr><td>Lørdag</td><td>11:00–17:30</td></tr>
<tr><td>Søndag</td><td>11:00–17:30</td></tr>
</table></main>`;
// Pirbadet fixture, resolved 2026-12-08 (round-2 research §1): the visible
// text wins over the stale structured-data block — Sat/Sun 09:00–19:00, not
// 10:00. The contradictory JSON-LD is kept deliberately to prove the parser
// publishes from the visible text and ignores it. The café block is kept to
// prove the heading scoping, and the "Siste inngang" note line to prove a
// non-timetable line under the pool heading does not break the parse.
const pirbadetHtml = `<main><h1>Åpningstider Pirbadet</h1>
<h3>Ordinære åpningstider badet:</h3>
<p>Mandag, onsdag og fredag: kl. 06.30-21.00<br>Tirsdag og torsdag: kl. 12.00-21.00<br>Lørdag - søndag: kl. 09.00-19.00</p>
<p>Siste inngang er 1 time og 15 minutter før stengetid.</p>
<h3>Ordinære åpningstider café:</h3>
<p>Mandag - fredag: kl. 06.30-21.00<br>Lørdag - søndag: kl. 09.00-19.00</p>
<h3>Åpningstider julen 2026:</h3>
<p>23. desember: 06.30-16.00<br>24. desember: Stengt<br>25. desember: Stengt<br>26. desember: 09.00-19.00<br>27. desember: 09.00-19.00<br>28. desember: 06.30-19.00<br>29. desember: 10.00-19.00<br>30. desember: 06.30-19.00<br>31. desember: 10.00-16.00<br>1. januar: Stengt</p>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"SportsActivityLocation","name":"Pirbadet","openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Wednesday","Friday"],"opens":"06:30","closes":"21:00"},{"@type":"OpeningHoursSpecification","dayOfWeek":["Tuesday","Thursday"],"opens":"12:00","closes":"21:00"},{"@type":"OpeningHoursSpecification","dayOfWeek":["Saturday","Sunday"],"opens":"10:00","closes":"19:00"}]}</script></main>`;
// Oasen fixture: the booking page's three-column table (Basseng | Badstuer |
// Boblebad) plus the facility hours and the Christmas note, as captured
// 2026-12-08 from billett.oasennamsos.no. The parser reads $("body").text(),
// so the fixture is a body, not a <main>.
const oasenHtml = `<html><body>
<h1>Oasen svømme- og miljøsenter</h1>
<p>Åpningstider:</p>
<p>Anlegget:<br>Mandag-Fredag: 09.00-20.00<br>Lørdag-Søndag: 10.00-16.00</p>
<p>Basseng: Badstuer: Boblebad:</p>
<p>Mandag 09.00-19.30 09.30-19.45 10.00-19.15<br>Tirsdag 09.00-19.30 09.30-19.45 09.30-19.15<br>Onsdag 09.00-19.30 09.30-19.45 09.30-19.15<br>Torsdag 09.00-19.30 09.30-19.45 09.30-19.15<br>Fredag 09.00-19.30 09.30-19.45 09.30-19.15<br>Lørdag 10.00-15.30 10.30-15.45 09.30-15.15<br>Søndag 10.00-15.30 10.30-15.45 09.30-15.15</p>
<p>Basseng stenger 30 min før anlegget stenger.</p>
<p>Julen 2026: 23. desember: 09.00 - 12.00. 24. - 26. desember: Stengt. 31. desember og 1. januar: Stengt. Ellers holder vi åpent som vanlig.</p>
</body></html>`;
// Horten fixture: the ordinary-hours table and the Christmas table from the
// official Horten kommune page, as captured 2026-12-08. Weekdays in the
// Christmas table are the real 2026/2027 weekdays (24 Dec is a Thursday).
const hortenHtml = `<main>
<h1>Horten svømmehall</h1>
<h2>Åpningstider Horten svømmehall</h2>
<p><em>Åpningstider Horten svømmehall</em></p>
<table>
<tr><th>Dag</th><th>Type bad</th><th>Klokkeslett</th></tr>
<tr><td>Tirsdag</td><td>Morgenbad</td><td>06.00 - 08.30</td></tr>
<tr><td></td><td>Fellesbad</td><td>15.00 - 19.00</td></tr>
<tr><td></td><td>Voksenbad</td><td>19.00 - 21.00</td></tr>
<tr><td>Onsdag</td><td>Morgenbad</td><td>06.00 - 08.30</td></tr>
<tr><td></td><td>Fellesbad</td><td>12.00 - 17.00</td></tr>
<tr><td>Torsdag</td><td>Morgenbad</td><td>06.00 - 08.30</td></tr>
<tr><td></td><td>Fellesbad</td><td>15.00 - 19.00</td></tr>
<tr><td></td><td>Voksenbad</td><td>19.00 - 21.00</td></tr>
<tr><td>Fredag</td><td>Fellesbad</td><td>15.00 - 21.00</td></tr>
<tr><td>Lørdag</td><td>Fellesbad</td><td>10.00 - 15.00</td></tr>
<tr><td>Søndag</td><td>Fellesbad</td><td>10.30 - 15.00</td></tr>
</table>
<h2>Åpningstider jul og nyttår 2026/2027</h2>
<table>
<tr><th>Dag</th><th>Type bad</th><th>Klokkeslett</th></tr>
<tr><td>Torsdag 24. desember (julaften)</td><td></td><td>Stengt</td></tr>
<tr><td>Fredag 25. desember (1. juledag)</td><td></td><td>Stengt</td></tr>
<tr><td>Lørdag 26. desember (2. juledag)</td><td></td><td>Stengt</td></tr>
<tr><td>Søndag 27. desember</td><td>Fellesbad</td><td>10.30 - 15.00</td></tr>
<tr><td>Mandag 28. desember</td><td></td><td>Stengt</td></tr>
<tr><td>Tirsdag 29. desember</td><td>Morgenbad</td><td>06.00 - 08.30</td></tr>
<tr><td></td><td>Fellesbad</td><td>15.00 - 21.00</td></tr>
<tr><td>Onsdag 30. desember</td><td>Morgenbad</td><td>06.00 - 08.30</td></tr>
<tr><td></td><td>Fellesbad</td><td>12.00 - 17.00</td></tr>
<tr><td>Torsdag 31. desember (nyttårsaften)</td><td></td><td>Stengt</td></tr>
<tr><td>Fredag 1. januar (nyttårsdag)</td><td></td><td>Stengt</td></tr>
</table>
</main>`;
// Frolandia fixture: the official Froland kommune table (Ukedag | Morgen |
// Kveld) as captured 2026-12-08, including the Tuesday sub-row.
const frolandiaHtml = `<main>
<h1>Frolandia</h1>
<h2>Åpningstider bad</h2>
<table>
<tr><th>Ukedag</th><th>Morgen</th><th>Kveld</th></tr>
<tr><td>Mandag</td><td>Stengt</td><td>16:00 - 20:00* KUN voksensvømming. Terapi-/varmtvannsbasseng stengt. Badstue åpent.</td></tr>
<tr><td>Tirsdag</td><td>06:30 - 11:00</td><td>15:00 - 20:00** KUN voksensvømming kl.17-20</td></tr>
<tr><td></td><td>** Voksensvømming</td><td>17:00 - 20:00</td></tr>
<tr><td>Onsdag</td><td>09:00 - 11:00</td><td>15:00 - 20:00</td></tr>
<tr><td>Torsdag</td><td>08:30 - 11:00</td><td>15:00 - 20:00</td></tr>
<tr><td>Fredag</td><td></td><td>15:00 - 20:00</td></tr>
<tr><td>Lørdag</td><td>11:00 - 17:00</td><td></td></tr>
<tr><td>Søndag</td><td>11:00 - 17:00</td><td></td></tr>
</table>
</main>`;
// Øygarden fixture: the municipal "Offentleg bading" page as captured
// 2026-12-08, with all four pools — the three with catalogue ids plus
// Stranda symjehall, which has none yet and must not be parsed.
const oygardenHtml = `<main>
<h1>Offentleg bading</h1>
<h2>Hjeltefjorden Arena symjehall</h2>
<ul>
<li>Onsdagar kl. 17.00 - 21.00</li>
<li>Laurdagar kl. 10.00 - 15.00</li>
<li>Søndagar kl. 10.00 - 15.00</li>
</ul>
<p>Ternholmvegen 61, 5337 Rong</p>
<h2>Straume terapibasseng</h2>
<ul>
<li>Fredagar kl. 16.00 - 20.00</li>
<li>Laurdagar kl. 10.00 - 15.00</li>
<li>Søndagar kl. 10.00 - 15.00</li>
</ul>
<p>Blombakkane 7, 5354 Straume</p>
<h2>Symjebasseng på Ågotnes</h2>
<ul>
<li>Tysdagar kl. 17.30 - 20.45</li>
<li>Torsdagar kl. 17.30 - 20.45</li>
</ul>
<p>Hamramyra 10, 5363 Ågotnes</p>
<h2>Stranda symjehall</h2>
<ul>
<li>Tysdagar familiebading kl. 17.00 - 19.00 og vaksenbading kl. 19.00 - 21.00</li>
<li>Torsdagar familiebading kl. 17.00 - 19.00 og vaksenbading kl. 19.00 - 21.00</li>
</ul>
<p>Tveitane 13, 5379 Steinsland</p>
</main>`;
// Råholt fixture: the official Eidsvoll main-page table (Morgensvøm |
// Svømming) as captured 2026-12-08 — the current hours, which differ from
// what round 1 recorded from the same page (see round-2 research §6).
const raaholtHtml = `<main>
<h1>Råholt Bad</h1>
<h3>Åpningstider</h3>
<table>
<tr><th></th><th>Morgensvøm</th><th>Svømming</th></tr>
<tr><td>Mandag</td><td>06.30-08.30</td><td>11.00-20.00</td></tr>
<tr><td>Tirsdag</td><td></td><td>14.00-20.00</td></tr>
<tr><td>Onsdag</td><td>06.30-08.30</td><td>14.00-20.00</td></tr>
<tr><td>Torsdag</td><td></td><td>14.00-20.00</td></tr>
<tr><td>Fredag</td><td>06.30-08.30</td><td>11.00-20.00</td></tr>
<tr><td>Lørdag</td><td></td><td>09.00-17.00</td></tr>
<tr><td>Søndag</td><td></td><td>09.00-17.00</td></tr>
</table>
</main>`;
// Lustrabadet fixture holds the captured week in the real page's own forms:
// day groups with a trailing comma ("Mandag og torsdag, 15.00–20.30") and the
// morning slot labelled "(morgonsvømming)". Christmas (round 3, resolved):
// 21–22 Dec 10–18, 23–25 closed, 26–27 ordinary Sat/Sun 10–17, 28–30 Dec
// 10–18, 31 Dec 10–17. 1 Jan is NOT published.
// Lustrabadet fixture: day/time <p> pairs under the exact heading
// "Opningstider" (Nynorsk); the "(morgonsymjing)" label is kept verbatim.
// The following heading stops the paragraph walk, as on the live page.
const lustrabadetHtml = `<main><h2>Lustrabadet</h2>
<h2>Opningstider</h2>
<p>Måndag og torsdag</p>
<p>15:00 - 20:30</p>
<p>Tysdag</p>
<p>10:00 - 20:30</p>
<p>Onsdag og fredag</p>
<p>06:30 - 08:30 (morgonsymjing)</p>
<p>12:00 - 20:30</p>
<p>Laurdag og søndag</p>
<p>10:00 - 17:00</p>
<h2>Viktig Informasjon</h2>
<p>Alle må ut av bassenget ved stengetid.</p></main>`;
// Hitrahallen fixture: the SVØMMEHALL block of the official hours page, as
// captured 2026-12-08 (abbreviated weekday ranges; the bowling / activity
// hall / gym / solarium blocks are kept to prove the heading scoping).
const hitrahallenHtml = `<main><h1>Åpningstider - Hitrahallen</h1><h3>Våre åpningstider</h3>
<p>Siden vi er en flerbrukshall, vil det forekomme forskjelliger åpningstider på de forskjellige arenane.</p>
<h2>BOWLING</h2><p><b>Man-fre:</b> 16.00 – 20.00<br><b>Lør-søn:</b> 11.00 – 17.00</p>
<h2>SVØMMEHALL</h2><p><b>Man-tirs:</b> Stengt<br><b>Ons-fre:</b> 16.00 – 20.00<br><b>Lør-søn:</b> 11.00 – 17.00</p>
<h2>AKTIVITETSHALL</h2><p><b>Mandag – fredag:</b> 08.00 – 20.00<br><b>Lørdag – søndag:</b> 08.00 – 20.00</p></main>`;
// Kippermoen fixture: the "Åpningstider Kippermoen idrettssenter" list from
// the official Vefsn kommune Christmas news page (1 Dec 2026), as captured
// 2026-12-08. Centre hours with pool hours in brackets; the pool hours are
// what is published.
const kippermoenHtml = `<main><h1>Våre åpningstider i julen</h1>
<h2>Åpningstider Kippermoen idrettssenter:</h2>
<ul>
<li>23. desember: 10:00 – 16:00 (Basseng 11:00 – 15:00)</li>
<li>Julaften: Stengt</li>
<li>25. og 26. desember: Stengt</li>
<li>Søndag 27. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Mandag 28. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Tirsdag 29. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Onsdag 30. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Nyttårsaften: Stengt</li>
<li>1. januar: Stengt</li>
<li>2. januar: Vanlige åpningstider</li>
<li>3. januar: Vanlige åpningstider</li>
<li>4. januar: Stengt for planleggingsdager</li>
<li>5. januar: Stengt for planleggingsdager</li>
</ul></main>`;

// Asker fixture: the "Skolens juleferie, uke 52-53" lists from the official
// "Avvikende åpningstider Askerbadene" page, as captured 2026-12-08 23:02
// UTC. Both halls share the page; each list sits under its own h3, with
// the ticket-sales / obstacle-course notes as <p> siblings after the <ul>.
const askerHtml = `<main><h1>Avvikende åpningstider Askerbadene</h1>
<h2>Skolens juleferie, uke 52-53</h2>
<h3>Risenga svømmehall</h3>
<ul>
<li>21. des kl. 09:00-17:30</li>
<li>22. des kl. 09:00-17:30</li>
<li>23. des kl. 09:00-17:30 (Lille julaften)</li>
<li>24. des Stengt (Julaften)</li>
<li>25. des Stengt (1. juledag)</li>
<li>26. des kl. 09:00-17:30 (2. juledag)</li>
<li>27. des kl. 09:00-17:30</li>
<li>28. des kl. 09:00-17:30</li>
<li>29. des kl. 09:00-17:30</li>
<li>30. des kl. 09:00-17:30</li>
<li>31. des kl. 09:00-15:30 (Nyttårsaften)</li>
<li>01. jan Stengt (1. nyttårsdag)</li>
</ul>
<p>Åpningstidene gjelder for bassengområdet, alle må være ute av bygget til hel. Billettsalg og inngang avsluttes 45 minutter før stenging av bassengområdet.</p>
<p>Hinderløypa ligger ute hele jula! Ingen basseng er opptatt til kurs, trening eller annen aktivitet.</p>
<h3>Holmen svømmehall</h3>
<ul>
<li>21. des kl. 06:00-20:45</li>
<li>22. des kl. 06:00-20:45</li>
<li>23. des kl. 06:00-17:45 (Lille julaften)</li>
<li>24. des Stengt (Julaften)</li>
<li>25. des Stengt (1. juledag)</li>
<li>26. des Stengt (2. juledag)</li>
<li>27. des kl. 09:00-17:45</li>
<li>28. des kl. 09:00-17:45</li>
<li>29. des kl. 09:00-17:45</li>
<li>30. des kl. 09:00-17:45</li>
<li>31. des kl. 09:00-15:45 (Nyttårsaften)</li>
<li>01. jan Stengt (1. nyttårsdag)</li>
</ul>
<p>Åpningstidene gjelder for bassengområdet, alle må være ute av bygget til hel. Billettsalg og inngang avsluttes 45 minutter før stenging av bassengområdet.</p>
<p>Det vil nok foregå noe trening i 25 metersbassenget, timeplaner kommer nærmere.</p>
<h2>Kommende stevner (kun Holmen svømmehall)</h2>
<h3>NM Ungdom 2026 11.-13. desember</h3>
<ul><li>Torsdag 10.: Svømmehallen åpent frem til kl. 15:45, billettsalg avsluttes kl. 15, alle må være ute av hallen til kl. 16:00.</li><li> Fredag - søndag 11.-13.: Svømmehallen stengt.</li></ul>
</main>`;

test("Norwegian URL helpers map the twenty-seven reviewed venues", () => {
  assert.equal(tromsobadetPoolUrl("no-tromsobadet"), "https://www.tromsobadet.no/apningstider");
  assert.equal(jessheimbadetPoolUrl("no-jessheimbadet"), "https://www.jessheimbadet.no/apningstider/");
  assert.equal(moldebadetPoolUrl("no-moldebadet"), "https://www.moldebadet.no/apningstider/");
  assert.equal(bakkenteigenPoolUrl("no-bakkenteigen-svommehall"), "https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold");
  assert.equal(langevagPoolUrl("no-langevag-rode-kors-basseng"), "https://www.rodekors.no/lokalforeninger/more-og-romsdal/langevag/");
  assert.equal(lofotenArenaPoolUrl("no-leknes-svommehall"), "https://www.lofotenarena.com/apningstider");
  assert.equal(osbadetPoolUrl("no-osbadet"), "https://www.osbadet.no/opningstider");
  assert.equal(voldabadetPoolUrl("no-voldabadet"), "https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx");
  assert.equal(nesPoolUrl("no-nes-svommehall"), "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/apningstider/");
  assert.equal(orklandbadetPoolUrl("no-orklandbadet"), "https://www.orklandbadet.no/apningstider");
  assert.equal(ringeriksbadetPoolUrl("no-ringeriksbadet"), "https://ringeriksbadet.no/");
  assert.equal(langhusbadetPoolUrl("no-langhusbadet"), "https://www.nordrefollo.kommune.no/langhusbad");
  assert.equal(hoyangerbadetPoolUrl("no-hoyangerbadet"), "https://www.hoyanger.kommune.no/hoyangerbadet/opningstider/");
  assert.equal(venneslaPoolUrl("no-vennesla-svommehall"), "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/apningstider-og-priser/");
  assert.equal(pirbadetPoolUrl("no-pirbadet"), "https://www.pirbadet.no/apningstider/");
  assert.equal(lustrabadetPoolUrl("no-lustrabadet"), "https://www.lustrabadet.no/opningstider");
  assert.equal(oasenPoolUrl("no-oasen-svomme-og-miljosenter"), "https://billett.oasennamsos.no/");
  assert.equal(hortenPoolUrl("no-horten-svommehall"), "https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/");
  assert.equal(frolandiaPoolUrl("no-frolandia-bad"), "https://www.froland.kommune.no/frolandia/bad/apningstider/");
  assert.equal(hjeltefjordenPoolUrl("no-hjeltefjorden-arena-svommehall"), "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/");
  assert.equal(straumePoolUrl("no-straume-terapibad"), "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/");
  assert.equal(agotnesPoolUrl("no-agotnes"), "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/");
  assert.equal(raaholtPoolUrl("no-raholt-bad"), "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/");
  assert.equal(hitrahallenPoolUrl("no-hitrahallen-svommebasseng"), "https://www.hitrahallen.com/apningstider/");
  assert.equal(kippermoenPoolUrl("no-kippermoen-idrettssenter"), "https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-01-vare-apningstider-i-julen");
  assert.equal(risengaPoolUrl("no-risenga-svommehall"), "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/");
  assert.equal(holmenPoolUrl("no-holmen-svommehall"), "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/");
  assert.equal(risengaPoolUrl("no-holmen-svommehall"), undefined);
  assert.equal(tromsobadetPoolUrl("no-jessheimbadet"), undefined);
});

test("Tromsøbadet parser returns the swim week, a 1 h entry cutoff, and the 24–25 Dec closures", () => {
  const { hours: [swim, entry], exceptions } = parseTromsobadetPool(tromsoHtml, source, "no-tromsobadet");
  assert.equal(swim.kind, "swim");
  assert.deepEqual(swim.week[0], [{ start: 375, end: 1260 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1080 }]);
  assert.deepEqual(entry.week[0], [{ start: 375, end: 1200 }]);
  assert.deepEqual(entry.week[6], [{ start: 540, end: 1020 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(exceptions.length, 4);
  assert.deepEqual(exceptions[0], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[1], { from: "2026-12-24", to: "2026-12-24", kind: "entry", intervals: [] });
});

test("Jessheimbadet parser applies the 24–26 Dec closure and the 27–31 Dec 09–17 Christmas hours", () => {
  const { hours: [swim], exceptions } = parseJessheimbadetPool(jessheimHtml, source, "no-jessheimbadet");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 600, end: 1290 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 990 }]);
  assert.equal(exceptions.length, 9);
  assert.deepEqual(exceptions[0], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[3], { from: "2026-12-27", to: "2026-12-27", kind: "swim", intervals: [{ start: 540, end: 1020 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Moldebadet parser returns the main week without the school-holiday morning swim", () => {
  const { hours: [swim], exceptions } = parseMoldebadetPool(moldeHtml, source, "no-moldebadet");
  assert.deepEqual(swim.week[0], [{ start: 840, end: 1200 }]);
  assert.deepEqual(swim.week[1], [{ start: 660, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1020 }]);
  assert.equal(exceptions.length, 10);
  assert.deepEqual(exceptions[0], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 660, end: 1020 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Bakkenteigen parser treats the four unlisted days as closed and applies the 15 Dec–3 Jan Christmas closure", () => {
  const { hours: [swim], exceptions } = parseBakkenteigenPool(bakkenteigenHtml, source, "no-bakkenteigen-svommehall");
  assert.deepEqual(swim.week[0], [{ start: 420, end: 510 }, { start: 930, end: 1020 }]);
  assert.deepEqual(swim.week[1], []);
  assert.deepEqual(swim.week[2], [{ start: 420, end: 510 }, { start: 930, end: 1020 }]);
  assert.deepEqual(swim.week[3], []);
  assert.deepEqual(swim.week[4], [{ start: 420, end: 495 }]);
  assert.deepEqual(swim.week[5], []);
  assert.deepEqual(swim.week[6], []);
  assert.equal(exceptions.length, 20);
  assert.deepEqual(exceptions[0], { from: "2026-12-15", to: "2026-12-15", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-03", to: "2027-01-03", kind: "swim", intervals: [] });
});

test("Bakkenteigen parser throws if hours appear on a day reviewed as closed", () => {
  // Friday's hours moved onto Tuesday: the pane still has two paragraphs,
  // but the week no longer matches the reviewed one.
  const tuesdayHours = bakkenteigenHtml.replace("<strong>Fredag: </strong>", "<strong>Tirsdag: </strong>");
  assert.throws(() => parseBakkenteigenPool(tuesdayHours, source, "no-bakkenteigen-svommehall"), /hours differ from the reviewed week/u);
  // A "Lukket" line in the pane is not a shape this parser knows: it must
  // throw rather than publish Tuesday as closed on a guess.
  const tuesdayClosed = bakkenteigenHtml.replace("<strong>Fredag: </strong>", "<strong>Tirsdag:</strong><br>Lukket</p><p><strong>Fredag: </strong>");
  assert.throws(() => parseBakkenteigenPool(tuesdayClosed, source, "no-bakkenteigen-svommehall"), /Unrecognised Norwegian time interval/u);
});

test("Langevåg parser keeps the session labels and marks the restricted sessions", () => {
  const { hours: [swim], exceptions } = parseLangevagPool(langevagHtml, source, "no-langevag-rode-kors-basseng");
  assert.deepEqual(swim.week[1], [
    { start: 600, end: 720, note: "Familiebading" },
    { start: 1140, end: 1200, note: "Familiebading" },
    { start: 1200, end: 1260, restricted: true, note: "Voksne" },
  ]);
  assert.deepEqual(swim.week[3], [
    { start: 360, end: 450, note: "Morgensvømming" },
    { start: 1020, end: 1080, restricted: true, note: "Småbarnsbading 0–4 år" },
    { start: 1080, end: 1200, note: "Familiebading" },
    { start: 1200, end: 1260, restricted: true, note: "Voksne" },
  ]);
  assert.deepEqual(swim.week[4], [{ start: 540, end: 630, restricted: true, note: "Pensjonistbading" }]);
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[5], []);
  assert.equal(swim.validTo, "2026-12-20");
  assert.deepEqual(exceptions, []);
});

test("Lofoten Arena parser handles the family / swimmers-only / pensioner / morning sessions", () => {
  const { hours: [swim] } = parseLofotenArenaPool(lofotenHtml, source, "no-leknes-svommehall");
  assert.deepEqual(swim.week[0], [
    { start: 960, end: 1140, note: "Familiebading" },
    { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" },
  ]);
  assert.deepEqual(swim.week[1], [
    { start: 840, end: 930, restricted: true, note: "Pensjonistbading" },
    { start: 960, end: 1140, note: "Familiebading" },
    { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" },
  ]);
  assert.deepEqual(swim.week[2][0], { start: 390, end: 480, note: "Morgensvømming" });
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1020, note: "Familiebading" }]);
  assert.deepEqual(swim.week[6], [{ start: 660, end: 1020, note: "Familiebading" }]);
  assert.equal(swim.validTo, "2026-12-20");
});

test("Osbadet parser handles comma day lists", () => {
  const { hours: [swim] } = parseOsbadetPool(osbadetHtml, source, "no-osbadet");
  assert.deepEqual(swim.week[0], [{ start: 510, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 510, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 1260 }]);
  assert.deepEqual(swim.week[3], [{ start: 510, end: 1260 }]);
  assert.deepEqual(swim.week[4], [{ start: 510, end: 1200 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 1020 }]);
});

test("Voldabadet parser returns the restricted ladies/men evenings and the full 22 Dec–3 Jan Christmas schedule", () => {
  const { hours: [swim], exceptions } = parseVoldabadetPool(voldabadetHtml, source, "no-voldabadet");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 480 }, { start: 1020, end: 1230 }]);
  assert.deepEqual(swim.week[2], [
    { start: 930, end: 1050 },
    { start: 1200, end: 1290, restricted: true, note: "Damer 18+" },
  ]);
  assert.deepEqual(swim.week[3], [
    { start: 390, end: 480 },
    { start: 1230, end: 1305, restricted: true, note: "Herrer 18+" },
  ]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 900 }]);
  assert.equal(swim.validTo, "2027-01-03");
  assert.equal(exceptions.length, 13);
  assert.deepEqual(exceptions[0], { from: "2026-12-22", to: "2026-12-22", kind: "swim", intervals: [{ start: 480, end: 600 }, { start: 840, end: 1080 }] });
  assert.deepEqual(exceptions[4], { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [{ start: 660, end: 840 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-03", to: "2027-01-03", kind: "swim", intervals: [{ start: 660, end: 1020 }] });
});

test("Nes reads the actual ordinary and holiday programme with independent water and ticket cutoffs", () => {
  const id = "no-nes-svommehall", evidence = { ...source, url: nesPoolUrl(id) };
  const { hours: [swim, entry], exceptions } = parseNesPool(nesHtml, evidence, id);
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[1], [{ start: 540, end: 1230 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 1110 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 990 }]);
  assert.deepEqual(entry.week[0], [{ start: 360, end: 1215 }]);
  assert.equal(exceptions.length, 24);
  assert.deepEqual(exceptions[0], { from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [{ start: 360, end: 1230 }] });
  assert.deepEqual(exceptions[4], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 360, end: 990 }] });
  assert.deepEqual(exceptions[5], { from: "2026-12-23", to: "2026-12-23", kind: "entry", intervals: [{ start: 360, end: 975 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "entry", intervals: [] });
  assert.throws(() => parseNesPool(nesHtml.replace("45 minutter", "60 minutter"), evidence, id), /cutoffs changed/u);
  assert.throws(() => parseNesPool(nesHtml.replace("Fredag 1/1: STENGT", ""), evidence, id), /holiday timetable changed/u);
  assert.throws(() => parseNesPool(nesHtml.replace("Nes svømmehall</a>", "Other pool</a>"), evidence, id), /identity changed/u);
  const postHoliday = nesHtml.replace(/<p><strong>&nbsp;Åpningstider julen 2026<\/strong><\/p>\s*<p>Mandag 21\/12:[\s\S]*?<\/p>/u, "");
  const january = parseNesPool(postHoliday, {...evidence,checkedAt:"2027-01-04T10:00:00Z"}, id);
  assert.deepEqual(january.exceptions, []);
  assert.deepEqual(january.hours[0].week, swim.week);
});

test("Orklandbadet parser keeps the Tue/Thu morning swim and the 23 Dec–1 Jan Christmas schedule", () => {
  const { hours: [swim], exceptions } = parseOrklandbadetPool(orklandHtml, source, "no-orklandbadet");
  assert.deepEqual(swim.week[0], [{ start: 660, end: 1200 }]);
  assert.deepEqual(swim.week[1], [
    { start: 390, end: 480, note: "Morgensvømming" },
    { start: 660, end: 1200 },
  ]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1020 }]);
  assert.equal(exceptions.length, 10);
  assert.deepEqual(exceptions[0], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 540, end: 1020 }] });
});

test("Ringeriksbadet parser applies the 14–20 Dec closure before the Christmas week", () => {
  const { hours: [swim], exceptions } = parseRingeriksbadetPool(ringerikeHtml, source, "no-ringeriksbadet");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 510, end: 1260 }]);
  assert.deepEqual(swim.week[3], [{ start: 720, end: 1260 }]);
  assert.equal(exceptions.length, 19);
  assert.deepEqual(exceptions[0], { from: "2026-12-14", to: "2026-12-14", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[6], { from: "2026-12-20", to: "2026-12-20", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[7], { from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [{ start: 360, end: 1260 }] });
  assert.deepEqual(exceptions[9], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 420, end: 900 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Langhusbadet parser reads the lane table, splits Tuesday, and closes 21 Dec–1 Jan", () => {
  const { hours: [swim], exceptions } = parseLanghusbadetPool(langhusHtml, source, "no-langhusbadet");
  assert.deepEqual(swim.week[0], [{ start: 1140, end: 1320 }]);
  assert.deepEqual(swim.week[1], [{ start: 960, end: 1045 }, { start: 1045, end: 1080, note: "Kun bane 5 til 8" }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 480 }]);
  assert.deepEqual(swim.week[4], [{ start: 1110, end: 1290 }]);
  assert.deepEqual(swim.week[6], [{ start: 660, end: 840 }]);
  assert.equal(swim.validTo, "2027-01-03");
  assert.equal(exceptions.length, 12);
  assert.deepEqual(exceptions[0], { from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
  assert.equal(langhusbadetPoolUrl("no-langhusbadet"), "https://www.nordrefollo.kommune.no/langhusbad");
  assert.equal(langhusbadetPoolUrl("no-sofiemyrhallen"), undefined);
});

test("Langhusbadet parser throws on a changed lane column or a changed Tuesday sub-row", () => {
  const changedLanes = langhusHtml.replace("<td>1 til 6</td>", "<td>1 til 8</td>");
  assert.throws(() => parseLanghusbadetPool(changedLanes, source, "no-langhusbadet"), /lane allocation differs/u);
  const changedTue = langhusHtml.replace("<td>17.25-18.00</td>", "<td>17.25-19.00</td>");
  assert.throws(() => parseLanghusbadetPool(changedTue, source, "no-langhusbadet"), /sub-row does not extend/u);
  assert.throws(() => parseLanghusbadetPool(langhusHtml, source, "no-sofiemyrhallen"), /Not a Langhusbadet pool/u);
});

test("Sofiemyr parser publishes the restricted Monday slot and the 22 Dec truncation", () => {
  const { hours: [swim], exceptions } = parseSofiemyrPool(sofiemyrHtml, source, "no-sofiemyrhallen");
  assert.deepEqual(swim.week[0], [{ start: 930, end: 1020, restricted: true, note: "Kun pensjonister og personer med nedsatt funksjonsevne" }]);
  assert.deepEqual(swim.week[1], [{ start: 390, end: 480 }]);
  assert.deepEqual(swim.week[3], [{ start: 1170, end: 1320 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 780 }]);
  assert.equal(swim.validTo, "2027-01-03");
  assert.equal(exceptions.length, 12);
  const dec22 = exceptions.find(item => item.from === "2026-12-22");
  assert.deepEqual(dec22.intervals, [{ start: 960, end: 1020, restricted: true, note: "Kun pensjonister og personer med nedsatt funksjonsevne" }]);
  assert.deepEqual(exceptions.find(item => item.from === "2026-12-21").intervals, []);
  assert.deepEqual(exceptions.find(item => item.from === "2027-01-01").intervals, []);
  assert.equal(sofiemyrPoolUrl("no-sofiemyrhallen"), "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/");
});

test("Sofiemyr parser throws on an unreviewed Monday note or a changed hour", () => {
  const changedNote = sofiemyrHtml.replace("(kun for pensjonister og personer med nedsatt funksjonsevne)", "(kun for voksne)");
  assert.throws(() => parseSofiemyrPool(changedNote, source, "no-sofiemyrhallen"), /Unreviewed Sofiemyr session note/u);
  const changedHour = sofiemyrHtml.replace("<td>19.30–22.00</td>", "<td>19.30–21.00</td>");
  assert.throws(() => parseSofiemyrPool(changedHour, source, "no-sofiemyrhallen"), /hours differ from the reviewed week/u);
});

test("Kråkstad parser publishes Saturday-only 11:00–13:00 with 26 Dec and 2 Jan closed", () => {
  const { hours: [swim], exceptions } = parseKrakstadPool(krakstadHtml, source, "no-krakstad-svommehall");
  assert.deepEqual(swim.week, [[], [], [], [], [], [{ start: 660, end: 780 }], []]);
  assert.equal(swim.validTo, "2027-01-03");
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-26", "2027-01-02"]);
  assert.ok(exceptions.every(item => item.intervals.length === 0));
  assert.equal(krakstadPoolUrl("no-krakstad-svommehall"), "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Krakstad-bad/");
});

test("Kråkstad parser throws when the Saturday sentence or the Christmas sentence changes", () => {
  const changedSat = krakstadHtml.replace("kl. 11–13", "kl. 11–14");
  assert.throws(() => parseKrakstadPool(changedSat, source, "no-krakstad-svommehall"), /Saturday 11–13 sentence not found/u);
  const changedXmas = krakstadHtml.replace("lørdag 19. desember", "lørdag 20. desember");
  assert.throws(() => parseKrakstadPool(changedXmas, source, "no-krakstad-svommehall"), /Christmas Saturday 19 December sentence not found/u);
  assert.throws(() => parseKrakstadPool(krakstadHtml, source, "no-langhusbadet"), /Not a Kråkstad pool/u);
});

test("Høyangerbadet parser treats Monday as closed and applies the five published Christmas closures", () => {
  const { hours: [swim], exceptions } = parseHoyangerbadetPool(hoyangerHtml, source, "no-hoyangerbadet");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 1020, end: 1260 }]);
  assert.deepEqual(swim.week[5], [{ start: 630, end: 990 }]);
  assert.deepEqual(swim.week[6], [{ start: 720, end: 1080 }]);
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
  assert.ok(exceptions.every(item => item.intervals.length === 0));
});

test("Vennesla parser treats Monday as closed", () => {
  const { hours: [swim] } = parseVenneslaPool(venneslaHtml, source, "no-vennesla-svommehall");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 900, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 360, end: 465 }, { start: 900, end: 1230 }]);
  assert.deepEqual(swim.week[6], [{ start: 660, end: 1050 }]);
  assert.equal(swim.validTo, "2026-12-20");
});

test("Pirbadet parser publishes the visible-text week and the full 23 Dec–1 Jan Christmas schedule", () => {
  const { hours: [swim, entry], exceptions } = parsePirbadetPool(pirbadetHtml, source, "no-pirbadet");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 720, end: 1260 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1140 }]);
  assert.deepEqual(entry.week[0], [{ start: 390, end: 1185 }]);
  assert.deepEqual(entry.week[5], [{ start: 540, end: 1065 }]);
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(exceptions.length, 10);
  assert.deepEqual(exceptions[0], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 390, end: 960 }] });
  assert.deepEqual(exceptions[1], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[3], { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [{ start: 540, end: 1140 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Pirbadet parser throws when the pool heading is missing or a pool line changes", () => {
  const noHeading = pirbadetHtml.replace("Ordinære åpningstider badet:", "Åpningstider");
  assert.throws(() => parsePirbadetPool(noHeading, source, "no-pirbadet"), /heading "Ordinære åpningstider badet" not found/u);
  const changedHours = pirbadetHtml.replace("Lørdag - søndag: kl. 09.00-19.00", "Lørdag - søndag: kl. 10.00-19.00");
  assert.throws(() => parsePirbadetPool(changedHours, source, "no-pirbadet"), /Pirbadet timetable changed: hours differ from the reviewed week/u);
  const missingDay = pirbadetHtml.replace("<br>Tirsdag og torsdag: kl. 12.00-21.00", "");
  assert.throws(() => parsePirbadetPool(missingDay, source, "no-pirbadet"), /incomplete/u);
});

test("Oasen parser publishes the pool column and the full 23 Dec–1 Jan Christmas schedule", () => {
  const { hours: [swim], exceptions } = parseOasenPool(oasenHtml, source, "no-oasen-svomme-og-miljosenter");
  assert.deepEqual(swim.week[0], [{ start: 540, end: 1170 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 930 }]);
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(exceptions.length, 10);
  assert.deepEqual(exceptions[0], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 540, end: 690 }] });
  assert.deepEqual(exceptions[3], { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[4], { from: "2026-12-27", to: "2026-12-27", kind: "swim", intervals: [{ start: 600, end: 930 }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Oasen parser throws when a column value changes", () => {
  const changedPool = oasenHtml.replace("Mandag 09.00-19.30 09.30-19.45 10.00-19.15", "Mandag 09.00-19.00 09.30-19.45 10.00-19.15");
  assert.throws(() => parseOasenPool(changedPool, source, "no-oasen-svomme-og-miljosenter"), /Oasen timetable changed: mandag pool/u);
  const changedSauna = oasenHtml.replace("Lørdag 10.00-15.30 10.30-15.45 09.30-15.15", "Lørdag 10.00-15.30 10.30-15.00 09.30-15.15");
  assert.throws(() => parseOasenPool(changedSauna, source, "no-oasen-svomme-og-miljosenter"), /Oasen timetable changed: lørdag sauna/u);
});

test("Horten parser keeps Monday closed and applies the full 24 Dec–1 Jan Christmas schedule", () => {
  const { hours: [swim], exceptions } = parseHortenPool(hortenHtml, source, "no-horten-svommehall");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [
    { start: 360, end: 510, note: "Morgenbad" },
    { start: 900, end: 1140, note: "Fellesbad" },
    { start: 1140, end: 1260, restricted: true, note: "Voksenbad" },
  ]);
  assert.deepEqual(swim.week[4], [{ start: 900, end: 1260, note: "Fellesbad" }]);
  assert.deepEqual(swim.week[6], [{ start: 630, end: 900, note: "Fellesbad" }]);
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(exceptions.length, 9);
  assert.deepEqual(exceptions[0], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions[3], { from: "2026-12-27", to: "2026-12-27", kind: "swim", intervals: [{ start: 630, end: 900, note: "Fellesbad" }] });
  assert.deepEqual(exceptions[5], { from: "2026-12-29", to: "2026-12-29", kind: "swim", intervals: [{ start: 360, end: 510, note: "Morgenbad" }, { start: 900, end: 1260, note: "Fellesbad" }] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Horten parser throws when an ordinary or Christmas row changes", () => {
  const changedOrdinary = hortenHtml.replace("15.00 - 19.00", "15.00 - 18.00");
  assert.throws(() => parseHortenPool(changedOrdinary, source, "no-horten-svommehall"), /Horten timetable changed: ordinary hours differ/u);
  const changedChristmas = hortenHtml.replace("<td>Søndag 27. desember</td><td>Fellesbad</td><td>10.30 - 15.00</td>", "<td>Søndag 27. desember</td><td>Fellesbad</td><td>10.30 - 16.00</td>");
  assert.throws(() => parseHortenPool(changedChristmas, source, "no-horten-svommehall"), /Horten timetable changed: Christmas hours differ/u);
});

test("Frolandia parser splits the Tuesday evening into public and adults-only parts", () => {
  const { hours: [swim], exceptions } = parseFrolandiaPool(frolandiaHtml, source, "no-frolandia-bad");
  assert.deepEqual(swim.week[0], [{ start: 960, end: 1200, restricted: true, note: "KUN voksensvømming" }]);
  assert.deepEqual(swim.week[1], [
    { start: 390, end: 660 },
    { start: 900, end: 1020 },
    { start: 1020, end: 1200, restricted: true, note: "KUN voksensvømming" },
  ]);
  assert.deepEqual(swim.week[2], [{ start: 540, end: 660 }, { start: 900, end: 1200 }]);
  assert.deepEqual(swim.week[4], [{ start: 900, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1020 }]);
  assert.equal(swim.validTo, "2026-12-20");
  assert.deepEqual(exceptions, []);
});

test("Frolandia parser throws when a footnote or an interval changes", () => {
  const changedFootnote = frolandiaHtml.replace("** KUN voksensvømming kl.17-20", "** KUN voksensvømming kl.18-20");
  assert.throws(() => parseFrolandiaPool(changedFootnote, source, "no-frolandia-bad"), /Unreviewed Frolandia timetable footnote/u);
  const changedHours = frolandiaHtml.replace("<td>16:00 - 20:00* KUN voksensvømming. Terapi-/varmtvannsbasseng stengt. Badstue åpent.</td>", "<td>16:00 - 21:00* KUN voksensvømming. Terapi-/varmtvannsbasseng stengt. Badstue åpent.</td>");
  assert.throws(() => parseFrolandiaPool(changedHours, source, "no-frolandia-bad"), /Frolandia timetable changed: hours differ/u);
});

test("Øygarden parsers return the three reviewed weeks from the one municipal page", () => {
  const { hours: [hjeltefjorden] } = parseHjeltefjordenPool(oygardenHtml, source, "no-hjeltefjorden-arena-svommehall");
  assert.deepEqual(hjeltefjorden.week[0], []);
  assert.deepEqual(hjeltefjorden.week[2], [{ start: 1020, end: 1260 }]);
  assert.deepEqual(hjeltefjorden.week[5], [{ start: 600, end: 900 }]);
  assert.equal(hjeltefjorden.validTo, "2026-12-20");
  const { hours: [straume] } = parseStraumePool(oygardenHtml, source, "no-straume-terapibad");
  assert.deepEqual(straume.week[4], [{ start: 960, end: 1200 }]);
  assert.deepEqual(straume.week[6], [{ start: 600, end: 900 }]);
  const { hours: [agotnes] } = parseAgotnesPool(oygardenHtml, source, "no-agotnes");
  assert.deepEqual(agotnes.week[1], [{ start: 1050, end: 1245 }]);
  assert.deepEqual(agotnes.week[3], [{ start: 1050, end: 1245 }]);
  assert.deepEqual(agotnes.week[0], []);
});

test("Øygarden parser throws when a venue's hours change", () => {
  const changed = oygardenHtml.replace("Onsdagar kl. 17.00 - 21.00", "Onsdagar kl. 17.00 - 22.00");
  assert.throws(() => parseHjeltefjordenPool(changed, source, "no-hjeltefjorden-arena-svommehall"), /Øygarden timetable changed: hours differ/u);
});

test("Råholt parser returns the current week with the morning-swim sessions", () => {
  const { hours: [swim], exceptions } = parseRaaholtPool(raaholtHtml, source, "no-raholt-bad");
  assert.deepEqual(swim.week[0], [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 660, end: 1200 }]);
  assert.deepEqual(swim.week[1], [{ start: 840, end: 1200 }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 840, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1020 }]);
  assert.equal(swim.validTo, "2026-12-20");
  assert.deepEqual(exceptions, []);
});

test("Råholt parser throws when a table interval changes", () => {
  const changed = raaholtHtml.replace("<td>11.00-20.00</td>", "<td>10.00-20.00</td>");
  assert.throws(() => parseRaaholtPool(changed, source, "no-raholt-bad"), /Råholt timetable changed: hours differ/u);
});

test("Lustrabadet parser publishes the resolved Christmas week: 26–27 Dec ordinary, 31 Dec 10–17, no 1 Jan", () => {
  const { hours: [swim], exceptions } = parseLustrabadetPool(lustrabadetHtml, source, "no-lustrabadet");
  assert.deepEqual(swim.week[0], [{ start: 900, end: 1230 }]);
  assert.deepEqual(swim.week[2], [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 720, end: 1230 }]);
  assert.deepEqual(swim.week[5], [{ start: 600, end: 1020 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(exceptions.length, 11);
  const byDay = Object.fromEntries(exceptions.map(entry => [entry.from, entry.intervals]));
  assert.deepEqual(byDay["2026-12-21"], [{ start: 600, end: 1080 }]);
  assert.deepEqual(byDay["2026-12-23"], []);
  assert.deepEqual(byDay["2026-12-26"], [{ start: 600, end: 1020 }]);
  assert.deepEqual(byDay["2026-12-27"], [{ start: 600, end: 1020 }]);
  assert.deepEqual(byDay["2026-12-30"], [{ start: 600, end: 1080 }]);
  assert.deepEqual(byDay["2026-12-31"], [{ start: 600, end: 1020 }]);
  assert.equal("2027-01-01" in byDay, false);
});

test("Lustrabadet parser throws when the week changes", () => {
  const changed = lustrabadetHtml.replace("10:00 - 20:30", "10:00 - 20:00");
  assert.throws(() => parseLustrabadetPool(changed, source, "no-lustrabadet"), /Lustrabadet timetable changed: hours differ/u);
});

test("Hitrahallen parser publishes the swim-hall week only, scoped by heading, edition ends 23 Dec", () => {
  const { hours: [swim], exceptions } = parseHitrahallenPool(hitrahallenHtml, source, "no-hitrahallen-svommebasseng");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], []);
  assert.deepEqual(swim.week[2], [{ start: 960, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 660, end: 1020 }]);
  assert.deepEqual(swim.week[6], [{ start: 660, end: 1020 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2026-12-23");
  assert.deepEqual(exceptions, []);
});

test("Hitrahallen parser throws on a changed week and on a morning-swim line", () => {
  const changed = hitrahallenHtml.replace("Ons-fre:</b> 16.00 – 20.00", "Ons-fre:</b> 16.00 – 21.00");
  assert.throws(() => parseHitrahallenPool(changed, source, "no-hitrahallen-svommebasseng"), /Hitrahallen timetable changed: hours differ/u);
  const morningSwim = hitrahallenHtml.replace("Ons-fre:</b> 16.00 – 20.00", "Ons-fre:</b> 06.30 – 08.00<br>Ons-fre:</b> 16.00 – 20.00");
  assert.throws(() => parseHitrahallenPool(morningSwim, source, "no-hitrahallen-svommebasseng"), /Duplicate Norwegian weekday/u);
  const afterChristmas = { ...source, checkedAt: "2026-12-24T10:00:00Z" };
  assert.throws(() => parseHitrahallenPool(hitrahallenHtml, afterChristmas, "no-hitrahallen-svommebasseng"), /needs review for the next edition/u);
});

test("Kippermoen parser publishes Christmas pool exceptions only, no week", () => {
  const { hours, exceptions } = parseKippermoenPool(kippermoenHtml, source, "no-kippermoen-idrettssenter");
  assert.deepEqual(hours, []);
  assert.equal(exceptions.length, 12);
  const byDay = Object.fromEntries(exceptions.map(entry => [entry.from, entry.intervals]));
  assert.deepEqual(byDay["2026-12-23"], [{ start: 660, end: 900 }]);
  assert.deepEqual(byDay["2026-12-24"], []);
  assert.deepEqual(byDay["2026-12-25"], []);
  assert.deepEqual(byDay["2026-12-27"], [{ start: 720, end: 1020 }]);
  assert.deepEqual(byDay["2026-12-30"], [{ start: 720, end: 1020 }]);
  assert.deepEqual(byDay["2026-12-31"], []);
  assert.deepEqual(byDay["2027-01-01"], []);
  assert.deepEqual(byDay["2027-01-04"], []);
  assert.deepEqual(byDay["2027-01-05"], []);
  assert.equal("2027-01-02" in byDay, false);
  assert.equal("2027-01-03" in byDay, false);
});

test("Kippermoen parser throws on a changed line and on a wrong weekday", () => {
  const changed = kippermoenHtml.replace("(Basseng 11:00 – 15:00)", "(Basseng 11:00 – 16:00)");
  assert.throws(() => parseKippermoenPool(changed, source, "no-kippermoen-idrettssenter"), /Kippermoen timetable changed/u);
  const wrongWeekday = kippermoenHtml.replace("Søndag 27. desember", "Mandag 27. desember");
  assert.throws(() => parseKippermoenPool(wrongWeekday, source, "no-kippermoen-idrettssenter"), /is not a Mandag/u);
  const ordinaryBecomesHours = kippermoenHtml.replace("2. januar: Vanlige åpningstider", "2. januar: 10:00 – 18:00 (Basseng 12:00 – 17:00)");
  assert.throws(() => parseKippermoenPool(ordinaryBecomesHours, source, "no-kippermoen-idrettssenter"), /Kippermoen timetable changed/u);
});

test("Norwegian parsers fail closed on a changed page, a missing day, an unknown label, and an expired edition", () => {
  assert.throws(() => parseTromsobadetPool("<main><p>Mandag 06.15–21.00</p></main>", source, "no-tromsobadet"), /expected exactly one table with header Dag \| Tromsøbadet \| Puls treningssenter/u);
  assert.throws(() => parseJessheimbadetPool(jessheimHtml, source, "no-tromsobadet"), /Not a Jessheimbadet pool/u);
  const missingDay = jessheimHtml.replace("<tr><td>Fredag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>", "");
  assert.throws(() => parseJessheimbadetPool(missingDay, source, "no-jessheimbadet"), /expected 7 timetable rows/u);
  const duplicateDay = tromsoHtml.replace("<tr><td>Søndag</td><td>09:00–18:00</td><td>09:00–21:00</td></tr>", "<tr><td>Lørdag</td><td>09:00–18:00</td><td>09:00–21:00</td></tr>");
  assert.throws(() => parseTromsobadetPool(duplicateDay, source, "no-tromsobadet"), /Duplicate Tromsøbadet weekday/u);
  const unknownLabel = langevagHtml.replace("Pensjonistbading", "seniorbading");
  assert.throws(() => parseLangevagPool(unknownLabel, source, "no-langevag-rode-kors-basseng"), /Unreviewed Langevåg swim session label: seniorbading/u);
  const late = { ...source, checkedAt: "2026-12-21T10:00:00Z" };
  assert.throws(() => parseOsbadetPool(osbadetHtml, late, "no-osbadet"), /needs review for the next edition/u);
  const changedHour = jessheimHtml.replace("<tr><td>Fredag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>", "<tr><td>Fredag</td><td>06:00 - 19:30</td><td>06:00 - 20:00</td></tr>");
  assert.throws(() => parseJessheimbadetPool(changedHour, source, "no-jessheimbadet"), /hours differ from the reviewed week/u);
});

test("Risenga parser publishes Christmas exceptions only, no week", () => {
  const { hours, exceptions } = parseRisengaPool(askerHtml, source, "no-risenga-svommehall");
  assert.deepEqual(hours, []);
  assert.equal(exceptions.length, 12);
  const byDay = Object.fromEntries(exceptions.map(({ from, intervals }) => [from, intervals]));
  assert.deepEqual(byDay["2026-12-21"], [{ start: 540, end: 1050 }]);
  assert.deepEqual(byDay["2026-12-23"], [{ start: 540, end: 1050 }]);
  assert.deepEqual(byDay["2026-12-24"], []);
  assert.deepEqual(byDay["2026-12-25"], []);
  assert.deepEqual(byDay["2026-12-26"], [{ start: 540, end: 1050 }]);
  assert.deepEqual(byDay["2026-12-31"], [{ start: 540, end: 930 }]);
  assert.deepEqual(byDay["2027-01-01"], []);
});

test("Holmen remains exceptions-only and publishes the three competition closure days", () => {
  const { hours, exceptions } = parseHolmenPool(askerHtml, source, "no-holmen-svommehall");
  assert.deepEqual(hours, []);
  assert.equal(exceptions.length, 15);
  for (const date of ["2026-12-11", "2026-12-12", "2026-12-13"]) {
    assert.deepEqual(exceptions.find(x => x.from === date), {from: date, to: date, kind: "swim", intervals: []});
  }
  assert.throws(() => parseHolmenPool(askerHtml.replace("Svømmehallen stengt.", "Svømmehallen åpen."), source,
    "no-holmen-svommehall"), /competition closure needs review/u);
  const later = { ...source, checkedAt: "2026-12-14T12:00:00Z" };
  assert.equal(parseHolmenPool(askerHtml, later, "no-holmen-svommehall").exceptions.length, 12);
  const byDay = Object.fromEntries(exceptions.map(({ from, intervals }) => [from, intervals]));
  assert.deepEqual(byDay["2026-12-21"], [{ start: 360, end: 1245 }]);
  assert.deepEqual(byDay["2026-12-23"], [{ start: 360, end: 1065 }]);
  assert.deepEqual(byDay["2026-12-24"], []);
  assert.deepEqual(byDay["2026-12-26"], []);
  assert.deepEqual(byDay["2026-12-27"], [{ start: 540, end: 1065 }]);
  assert.deepEqual(byDay["2026-12-31"], [{ start: 540, end: 945 }]);
  assert.deepEqual(byDay["2027-01-01"], []);
});

test("Asker Christmas parsers throw on a changed line, a missing day, a wrong label, a wrong id, and an expired edition", () => {
  const changed = askerHtml.replace("31. des kl. 09:00-15:30 (Nyttårsaften)", "31. des kl. 09:00-16:30 (Nyttårsaften)");
  assert.throws(() => parseRisengaPool(changed, source, "no-risenga-svommehall"), /Asker Christmas timetable changed/u);
  const missingDay = askerHtml.replace("<li>29. des kl. 09:00-17:45</li>\n", "");
  assert.throws(() => parseHolmenPool(missingDay, source, "no-holmen-svommehall"), /Asker Christmas timetable changed/u);
  const wrongLabel = askerHtml.replace("23. des kl. 06:00-17:45 (Lille julaften)", "23. des kl. 06:00-17:45 (Julaften)");
  assert.throws(() => parseHolmenPool(wrongLabel, source, "no-holmen-svommehall"), /Asker Christmas timetable changed/u);
  assert.throws(() => parseRisengaPool(askerHtml, source, "no-tromsobadet"), /Not an Asker Christmas pool/u);
  assert.throws(() => parseHolmenPool(askerHtml, source, "no-tromsobadet"), /Not an Asker Christmas pool/u);
  const late = { ...source, checkedAt: "2027-01-02T10:00:00Z" };
  assert.throws(() => parseRisengaPool(askerHtml, late, "no-risenga-svommehall"), /needs review for the next edition/u);
});

// --- Rendered-DOM validation (VM Chromium 2026-12-09) ----------------------
// These four fixtures are MINIMAL extracts of the live rendered pages
// (tests/fixtures/js-venues/), captured with the local-forward-proxy
// Playwright harness (see ~/workspace/voltura-swim-work/vm-playwright-fix.md).
// Each fixture holds only the timetable fragment its parser reads — no
// <head>, no scripts, no third-party keys or tracking. Full rendered DOM
// dumps must never be committed: a live page's own scripts can carry the
// operator's public API keys (GitHub secret scanning flagged one in the
// Ringeriksbadet DOM on 2026-12-09). Each parser must parse its fixture
// to exactly the reviewed week — no invented hours, no shape guessing.
// Nes svømmehall has no fixture: the site refuses the build VM entirely,
// so it stays Lenovo-only (see scripts/norwegian-browser-source.mjs).
const jsFixture = file => readFileSync(new URL(`./fixtures/js-venues/${file}`, import.meta.url), "utf8");
const vmSource = { url: "https://example.test/no", checkedAt: "2026-12-09T12:00:00Z" };

test("Jessheimbadet parser parses the live rendered timetable fragment to the reviewed week", () => {
  const { hours: [swim], exceptions } = parseJessheimbadetPool(jsFixture("jessheimbadet.html"), vmSource, "no-jessheimbadet");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1230 }]);
  assert.deepEqual(swim.week[3], [{ start: 600, end: 1290 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 990 }]);
  assert.equal(exceptions.length, 9);
});

test("Jessheimbadet parser throws if the café table is picked or the special-hours table changes", () => {
  const cafeHours = jessheimHtml.replace("<td>06:00 - 20:30</td><td>06:00 - 21:00</td>", "<td>12:00 - 20:30</td><td>12:00 - 21:00</td>");
  assert.throws(() => parseJessheimbadetPool(cafeHours, source, "no-jessheimbadet"), /hours differ from the reviewed week/u);
  const changedSpecial = jessheimHtml.replace("Romjul Fra: 27. desember 2026 Til: 31. desember 2026</td><td>09:00 - 17:00", "Romjul Fra: 27. desember 2026 Til: 31. desember 2026</td><td>10:00 - 17:00");
  assert.throws(() => parseJessheimbadetPool(changedSpecial, source, "no-jessheimbadet"), /special hours differ/u);
});

test("Orklandbadet parser parses the live rendered /apningstider fragment to the reviewed week", () => {
  const { hours: [swim], exceptions } = parseOrklandbadetPool(jsFixture("orklandbadet.html"), vmSource, "no-orklandbadet");
  assert.deepEqual(swim.week[0], [{ start: 660, end: 1200 }]);
  assert.deepEqual(swim.week[1], [
    { start: 390, end: 480, note: "Morgensvømming" },
    { start: 660, end: 1200 },
  ]);
  assert.deepEqual(swim.week[5], [{ start: 540, end: 1020 }]);
  assert.equal(exceptions.length, 10);
});

test("Orklandbadet parser throws if the pool block's hours change", () => {
  const changed = orklandHtml.replace("<p>11:00 - 20:00</p>", "<p>11:00 - 19:00</p>");
  assert.throws(() => parseOrklandbadetPool(changed, source, "no-orklandbadet"), /pool-hours block differs/u);
  const noMorning = orklandHtml.replace("Morgensvømming 06:30 - 08:00", "Morgensvømming 07:30 - 09:00");
  assert.throws(() => parseOrklandbadetPool(noMorning, source, "no-orklandbadet"), /morning-swim line not found/u);
});

test("Ringeriksbadet parser parses the live rendered timetable fragment to the reviewed week", () => {
  const { hours: [swim], exceptions } = parseRingeriksbadetPool(jsFixture("ringeriksbadet.html"), vmSource, "no-ringeriksbadet");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[1], [{ start: 510, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 420, end: 1260 }]);
  assert.deepEqual(swim.week[3], [{ start: 720, end: 1260 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 1020 }]);
  assert.equal(exceptions.length, 19);
});

test("Ringeriksbadet parser throws if the therapy-pool notice is re-issued with a new date", () => {
  // The allow-list is date-gated to "3. desember": a notice running to
  // 3 January must NOT be silently ignored — the parser must throw.
  const reissued = ringerikeHtml.replace("frem til og med 3. desember", "frem til og med 3. januar");
  assert.throws(() => parseRingeriksbadetPool(reissued, source, "no-ringeriksbadet"), /timetable block not found/u);
  const changedHour = ringerikeHtml.replace("<strong>Torsdag</strong> 12:00 – 21:00", "<strong>Torsdag</strong> 13:00 – 21:00");
  assert.throws(() => parseRingeriksbadetPool(changedHour, source, "no-ringeriksbadet"), /hours differ from the reviewed week/u);
});

test("Høyangerbadet parser parses the live rendered /opningstider/ fragment to the reviewed week", () => {
  const { hours: [swim], exceptions } = parseHoyangerbadetPool(jsFixture("hoyangerbadet.html"), vmSource, "no-hoyangerbadet");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 1020, end: 1260 }]);
  assert.deepEqual(swim.week[5], [{ start: 630, end: 990 }]);
  assert.deepEqual(swim.week[6], [{ start: 720, end: 1080 }]);
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
});

test("Høyangerbadet parser throws on a changed Nynorsk weekday line or a missing closed-dates line", () => {
  const changed = hoyangerHtml.replace("Tysdag: 17.00 - 21.00", "Tysdag: 18.00 - 21.00");
  assert.throws(() => parseHoyangerbadetPool(changed, source, "no-hoyangerbadet"), /hours differ from the reviewed week/u);
  const noDates = hoyangerHtml.replace("Faste datoar vi held stengt:1. januar1. mai17. mai24. desember25. desember26. desember31. desember", "Faste datoar vi held stengt: 24. desember");
  assert.throws(() => parseHoyangerbadetPool(noDates, source, "no-hoyangerbadet"), /fixed closed-dates line not found/u);
});

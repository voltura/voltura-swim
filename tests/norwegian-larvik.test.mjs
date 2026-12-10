
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { larvikPools } from "../scripts/norwegian-larvik-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const [farris, hedrum] = larvikPools;
const when = "2026-12-10T20:00:00Z";
const farrisHtml = `<main><h1>Farrishallen</h1>
<div><div><h2>Åpningstider julen 2026</h2></div><div class="factbox__text"><p>Fra og med 21. desember er svømmehallen i Farrishallen kun åpen tirsdag 22. desember og tirsdag 29. desember. Da har vi&nbsp;morgenbad kl. 06.45 til 09.00 (ikke 08.00 som vanlig). Og kveldsbad kl. 17.00 til 22.00. Vi har stengt de andre dagene i julen og åpner igjen tirsdag 5. januar.</p></div></div>
<h2>Badetider</h2><table>
<tr><th>Åpningstider</th><th>Familiebading<br>Barn</th><th>Svøm/trim<br>Voksne</th><th>Morgensvøm/ badstubad</th><th>Svøm/badstubad<br>Pensjonist</th><th>Badstubad</th></tr>
<tr><td>Mandag</td><td colspan="5">Svømmeklubben</td></tr>
<tr><td>Tirsdag Kl. 17.00-22.00</td><td>17.00-19.30</td><td>19.30-21.30</td><td>06.45-08.00</td><td></td><td>17.00-21.45</td></tr>
<tr><td>Onsdag</td><td colspan="5">Svømmeklubben</td></tr>
<tr><td>Torsdag<br>Kl. 18.00-22.00</td><td>18.00-19.30</td><td>19.30-21.30</td><td></td><td></td><td>18.00-21.45</td></tr>
<tr><td>Fredag<br>Kl. 17.00-21.00</td><td>17.00-19.30</td><td>19.30-20.30</td><td>06.45-09.30</td><td>10.30-12.00</td><td>17.00-20.45</td></tr>
<tr><td>Lørdag<br>Kl. 09.00-15.00</td><td>10.00-14.30</td><td>09.00-10.00</td><td></td><td></td><td>09.00-14.45</td></tr>
<tr><td>Søndag</td><td colspan="5">Stengt</td></tr>
</table>
<h2>Praktisk informasjon</h2><ul><li>Barn som kommer alene til svømmehallen må være svømmedyktige! Det er foreldre/foresattes ansvar å passe på barn som ikke kan svømme. Maks to barn per forelder/foresatt.</li><li>Det er én times badetid. Publikum må opp av vannet 30 minutter før stenging, og ut av badsua 15 minutter før stenging.</li><li>Det er 15 års aldersgrense på voksensvømmingen/trim.</li></ul></main>`;
const hedrumHtml = `<main><h1>Gratis svømmetilbud på Brunla og Hedrum</h1>
<p>Det er maks 1 time badetid, og alle som benytter seg av tilbudet må være svømmedyktige eller følges av en voksen.</p>
<h2>Svømmebassenget på Brunla</h2><p>Tirsdager</p><ul><li>Kl. 18.00–20.00 familiebad/alle</li><li>Kl. 20.00–21.00 kun voksenbad</li></ul>
<h2>Svømmebassenget på Hedrum</h2><p>Svømmebassenget på Hedrum holder åpent på følgende torsdager gjennom høsten 2026 og våren 2027:</p>
<ul><li>Fra og med uke 36 til uke 51 (stengt i høstferien uke 41 og uke 52-53).</li>
<li>Fra og med uke 3 til og med uke 25 (stengt i vinterferien uke 8 og påskeferien uke 12, samt 6. mai 2026).</li></ul>
<p><strong>Timeplan</strong></p><ul><li>Kl. 18.00–20.00 familiebad</li></ul></main>`;
const parse = (venue, html, checkedAt = when) => venue.parse(html, { url: venue.url(venue.id), checkedAt }, venue.id);
const windows = (plan, day) => hoursFor({ ...plan, holidays: [] }, plan.hours[0], day);
const edges = slots => slots?.map(({start,end,restricted}) => [start,end,restricted ?? false]);

test("Farrishallen distinguishes public, age-limited and senior sessions from the building and sauna", () => {
  const plan = parse(farris, farrisHtml);
  assert.deepEqual(edges(windows(plan,"2026-12-15")),[[405,480,false],[1020,1170,false],[1170,1290,true]]);
  assert.deepEqual(edges(windows(plan,"2026-12-18")),[[405,570,false],[630,720,true],[1020,1170,false],[1170,1230,true]]);
  assert.deepEqual(edges(windows(plan,"2026-12-19")),[[540,600,true],[600,870,false]]);
  assert.deepEqual(windows(plan,"2026-12-16"),[]);
  assert.equal(plan.hours.some(group => group.kind === "entry"),false);
});

test("Farrishallen applies only the two verified public Christmas editions and stops at pool exit", () => {
  const plan = parse(farris, farrisHtml);
  assert.deepEqual(edges(windows(plan,"2026-12-22")),[[405,540,false],[1020,1170,false],[1170,1290,true]]);
  assert.deepEqual(windows(plan,"2026-12-29"),windows(plan,"2026-12-22"));
  for (const date of ["2026-12-21","2026-12-26","2026-12-31","2027-01-01","2027-01-04"]) assert.deepEqual(windows(plan,date),[]);
  assert.deepEqual(windows(plan,"2027-01-05"),windows(plan,"2026-12-15"));
  assert.equal(windows(plan,"2027-01-12"),null);
  assert.throws(() => parse(farris,farrisHtml,"2027-01-12T10:00:00Z"),/edition expired/u);
});

test("Hedrum uses only its own Thursday school-term hours and leaves the conflicting May date unconfirmed", () => {
  const plan = parse(hedrum, hedrumHtml);
  for (const date of ["2026-12-17","2027-01-21","2027-03-18","2027-06-24"]) assert.deepEqual(edges(windows(plan,date)),[[1080,1200,false]]);
  for (const date of ["2026-12-15","2026-12-24","2027-01-14","2027-02-25","2027-03-25"]) assert.deepEqual(windows(plan,date),[]);
  assert.equal(windows(plan,"2027-05-06"),null);
  assert.equal(windows(plan,"2027-07-01"),null);
  assert.throws(() => parse(hedrum,hedrumHtml.replace("Kl. 18.00–20.00 familiebad</li></ul></main>","Kl. 17.00–20.00 familiebad</li></ul></main>")),/Hedrum term timetable changed/u);
});

test("Larvik collection preserves old verified data on changed terms while updating the other venue", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  catalogue.facilities = catalogue.facilities.filter(f => [farris.id,hedrum.id].includes(f.id));
  const options = { now: new Date(when), report() {}, fetchImpl: async url =>
    new Response(url === farris.url(farris.id) ? farrisHtml : hedrumHtml,{headers:{"content-type":"text/html"}}) };
  const clean = await refreshNordicCatalogue(catalogue,options);
  const scope = (snapshot,id) => snapshot.facilities.find(f=>f.id===id).sections[0];
  assert.equal(scope(clean,farris.id).sources.hours.checkedAt,options.now.toISOString());
  assert.equal(scope(clean,hedrum.id).sources.hours.checkedAt,options.now.toISOString());
  const partial = await refreshNordicCatalogue(clean,{ ...options, now: new Date("2026-12-10T21:00:00Z"),
    fetchImpl: async url => new Response(url === farris.url(farris.id) ? farrisHtml.replace("30 minutter","45 minutter") : hedrumHtml,
      {headers:{"content-type":"text/html"}}) });
  assert.deepEqual(scope(partial,farris.id),scope(clean,farris.id));
  assert.equal(scope(partial,hedrum.id).sources.hours.checkedAt,"2026-12-10T21:00:00.000Z");
});

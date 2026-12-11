import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { moreSchoolPools } from "../scripts/norwegian-more-school-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const now = new Date("2026-12-11T21:15:00Z");
const [senior, saturday, school] = moreSchoolPools;
const src = pool => pool.url(pool.id);
const snapshot = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url)));
snapshot.facilities = snapshot.facilities.filter(f => moreSchoolPools.some(pool => pool.id === f.id));
const section = (catalogue, pool) => catalogue.facilities.find(f => f.id === pool.id).sections[0];
const page = (title, municipality, body) =>
  `<title>${title} - ${municipality} kommune</title><main><article><h1>${title}</h1>${body}</article></main>`;
const stordal = page("Svømming for 60+", "Fjord", `
  <p>Tysdag 10. november 2026 kl. 17:00 - 19:00</p>
  <div class="cc-page-body-content">Stordal og Liabygda Pensjonistlag leiger svømmehallen ved Stordal skule kvar tysdag frå 27. oktober til 15. desember 2026 klokka 17-19 .
  Tilbodet er gratis for alle over 60 år.</div>
  <div class="cc-page-section--occurrences"><span class="cc-tag-text">15.12.2026</span></div>`);
const tomrefjord = page("Tomrefjord svømmehall","Vestnes",`
  <p>Tomrefjord svømmehall vil vere open for publikumsbading frå 24.10.2026 til påskeferien 2027.</p>
  <h2>Opningstid</h2><p>Laurdagar, kl. 12.00 – 15.00</p>
  <p>Publikumsbadinga er open i veke 43–11, med unntak av veke 52, 53 og 8.</p>
  Sist endra 15.10.2026 07:57`);
const row = cells => "<tr>" + cells.map(value => "<td>" + value + "</td>").join("") + "</tr>";
const nesset = page("Svømmehall i Eidsvåg","Molde",`
  <p>Bassenget åpent fra etter høstferien til påske. Det er stengt i skoleferiene.</p>
  <table><caption>Åpningstider ved svømmehallen i Eidsvåg (folkebadet)</caption>
  ${row(["Åpningsdager","Åpningstid","Merknad","Åpent for"])}
  ${["Tirsdag","Onsdag","Torsdag"].map((day,i) =>
    row([day,"17.00–18.00","Tilvenning for små barn","Barn i følge med voksne"]) +
    row([day,"18.00–20.00","",["Familie","Damer/Jenter","Herrer/Gutter"][i]]) +
    row([day,"20.00–21.00","Over 16 år",["Damer/Herrer","Damer","Herrer"][i]])).join("")}</table>
  <p>Svømmehallen er åpen fra etter høstferien og fram til påske. Stengt i jul- og vinterferie.</p>`);
const calendar = page("Skolerute","Molde",`<table><caption>Skolerute 2026/2027</caption>
  ${["Informasjon","Første skoledag: 17. august","Høstferie: 5.–9. oktober (uke 41)",
    "Siste skoledag før jul: 18. desember","Første skoledag etter jul: 5. januar","Vinterferie: 22.–26. februar (uke 8)",
    "Påskeferie: 22.–29. mars. Første skoledag etter påske er 30. mars.","Elevfri dag: 7. mai","Siste skoledag: 18. juni"]
    .map(value => row([value])).join("")}</table>`);
function refresh(overrides = {}) {
  const pages = { [src(senior)]:stordal, [src(saturday)]:tomrefjord, [src(school)]:nesset, [school.extraUrl]:calendar, ...overrides };
  return refreshNordicCatalogue(snapshot, {now, report:()=>{},
    fetchImpl:async url => new Response(pages[url], {status:pages[url] ? 200 : 404})});
}

test("Stordal uses only the verified recurring senior session and stops after the final date", async () => {
  const s = section(await refresh(),senior);
  const group = s.hours[0];
  assert.equal(group.source.checkedAt,now.toISOString());
  assert.equal(group.validTo,"2026-12-15");
  assert.deepEqual(hoursFor(s,group,"2026-12-15"),[{start:1020,end:1140,restricted:true,note:"Over 60 år"}]);
  assert.throws(()=>senior.parse(stordal,{url:src(senior),checkedAt:"2026-12-15T23:00:00Z"},senior.id),/edition/u);
});

test("Tomrefjord translates the three excluded Saturday weeks across the ISO year", async () => {
  const s = section(await refresh(),saturday);
  const group = s.hours[0];
  assert.equal(group.source.checkedAt,now.toISOString());
  for(const date of ["2026-12-26","2027-01-02","2027-02-27"]) assert.deepEqual(hoursFor(s,group,date),[]);
  assert.deepEqual(hoursFor(s,group,"2027-01-09"),[{start:720,end:900}]);
});

test("Nesset preserves audience restrictions and checks the independent school calendar", async () => {
  const s = section(await refresh(),school);
  const group = s.hours[0];
  assert.equal(s.sources.hoursSupplement.url,school.extraUrl);
  assert.equal(group.week[1][1].restricted,undefined);
  assert.equal(group.week[2][1].restricted,true);
  for(const date of ["2026-12-22","2027-02-24"]) assert.deepEqual(hoursFor(s,group,date),[]);
  assert.equal(hoursFor(s,group,"2027-01-05").length,3);
});

test("changed or missing evidence cannot renew these municipal timetables", async () => {
  const failed = await refresh({ [src(senior)]:stordal.replace("15.12.2026","08.12.2026"),
    [src(saturday)]:tomrefjord.replace("</article>","<p>Stengt i dag</p></article>"),
    [school.extraUrl]:null });
  for (const pool of moreSchoolPools) assert.deepEqual(section(failed,pool),section(snapshot,pool));
  const source = {url:src(school),checkedAt:now.toISOString()};
  assert.throws(()=>school.parse(nesset,source,school.id,calendar.replace("5. januar","6. januar")),/calendar/u);
  assert.throws(()=>school.parse(nesset.replace("Damer/Jenter","Alle"),source,school.id,calendar),/Onsdag/u);
});
const [, , , surnadal, sunndal] = moreSchoolPools;
const autumn = ["Mandag11.00 - 13.00: Fellesbad/babysvømming","Tirsdag","17.00 - 19.00: Fellesbad","19.00 - 20.00: Voksne (18 år)",
  "Onsdag og torsdag07.00 - 09.00: Morgenbad","17.00 - 19.00: Fellesbad","19.00 - 20.00: Voksne (18 år)",
  "Fredag","17.00 - 19.00: Fellesbad","19.00 - 20.00: Voksne (18 år)","NB! Stengt i uke 34, 39, 44, 49 og 1 (2027)",
  "Lørdag og søndag:","10.00 - 15.00: Fellesbad","NB! Stengt i uke 34, 39, 44, 49 og 1 (2027)",
  "Oversikt over åpningstider i ferier og høytider publiseres også under aktuelt."];
const sunPage = page("Sunndal svømmehall","Sunndal", `<p>Her finner du åpningstider for Sunndal svømmehall.</p>
<h2>Åpningstider (høsten 2026)</h2>${autumn.map(line=>"<p>"+line+"</p>").join("")}`);
const news = page("Aktuelt","Sunndal","<p>Skole</p>");
const surPage = page("Svømmehall - åpningstider","Surnadal",`
<p>Svømmehallen er åpen frå og med 1.oktober til og med 31. mars. Svømmehallen er stengt i skulens juleferie, påskeferie, haustferie (veke 41) og vinterferie (veke 8).</p>
<table><caption>Opningstider i svømmehallen</caption>${[
  "Vekedag|Reservert målgruppe|Tidspunkt","Tysdag|Barn med følgje|16.30-18.30","|Familiebading|18.30-20.00",
  "|Vaksne|20.00-21.30","Onsdag (oppvarma basseng)|Babysvømming|16.00-17.15","|Reservert Surnadal helsesportlag, tlf.|17.30-19.00",
  "|Reservert Surnadal og Rindal revmatikerforening, tlf.|19.30-21.00","Torsdag|Familiebading|18.30-20.00","|Vaksne|20.00-21.30"
].map(line=>row(line.split("|"))).join("")}</table>`).replace("kommune</title>","kommune - Startsida</title>");
const regional = `<title>Skolerute for Møre og Romsdal - Møre og Romsdal fylkeskommune</title>
<main><article><h1>Skolerute for Møre og Romsdal</h1><table><caption>Skolerute for skoleåret 2026 - 2027</caption>
${["Merknad","August","September","Oktober","November","Siste skoledag før jul: fredag 18. des. Juleferie: 21. des. - 4. jan.",
  "Første skoledag etter jul: tysdag 5. januar","Vinterferie: 22. - 26. feb (veke 8)",
  "Påskeferie: 22. - 29. mars. Første skoledag etter påske: tysdag 30. mars"].map(value=>row(["",value])).join("")}
</table></article></main>`;

test("Surnadal excludes private clubs and follows the regional school calendar", async () => {
  const s = section(await refresh({[src(surnadal)]:surPage,[surnadal.extraUrl]:regional}),surnadal);
  assert.equal(s.sources.hoursSupplement.url,surnadal.extraUrl);
  const group = s.hours[0];
  assert.equal(group.week[2].length,1);
  assert.equal(group.week[2][0].restricted,true);
  assert.equal(group.week[1][1].restricted,undefined);
  for(const date of ["2026-12-22","2027-02-24","2027-03-25"]) assert.deepEqual(hoursFor(s,group,date),[]);
  assert.throws(()=>surnadal.parse(surPage,{url:src(surnadal),checkedAt:now.toISOString()},surnadal.id,
    regional.replace("5. januar","6. januar")),/calendar/u);
});

test("Sunndal checks the news page and cannot renew autumn sessions over Christmas", async () => {
  const s = section(await refresh({[src(sunndal)]:sunPage,[sunndal.extraUrl]:news}),sunndal);
  assert.equal(s.sources.hoursSupplement.url,sunndal.extraUrl);
  assert.equal(s.hours[0].week[3][2].restricted,true);
  assert.equal(s.hours[0].week[3][0].start,420);
  assert.throws(()=>sunndal.parse(sunPage,{url:src(sunndal),checkedAt:now.toISOString()},sunndal.id,
    news.replace("Skole","Svømmehallen stengt")),/holiday/u);
  assert.throws(()=>sunndal.parse(sunPage,{url:src(sunndal),checkedAt:"2026-12-18T23:00:00Z"},sunndal.id,news),/edition/u);
});

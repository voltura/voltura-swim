import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { husebyId, husebyUrl } from "../scripts/norwegian-husebybadet-hours.mjs";

const page = `<h1>Svømmehall - Husebybadet</h1><div class="rich-text stopaccor">
<h2 class="nofaq">&Aring;pningstider</h2><h4 class="heading4">Ordin&aelig;r publikumsbading</h4>
<ul><li><p>Mandag, tirsdag og torsdag: 15.00-17.00 og 20.00-22.30</p></li>
<li><p>Onsdag og fredag: 15.00-19.00</p></li><li><p>L&oslash;rdag og s&oslash;ndag: 10.00-16.00</p></li></ul>
<h4>Morgenbading</h4><p>Alle hverdager: 06.30-08.30<br />Garderobe &aring;pner tidligst 06.15</p>
<h4>Trimsv&oslash;mming for voksne</h4><p>Alle hverdager: 14.00-15.00</p>
<h2>Vanngym, babysv&oslash;mming og morgensv&oslash;mming</h2>
<h3>Vanngym med instrukt&oslash;r</h3><p>Tirsdag, torsdag: 14.00-15.00</p>
<h4>Babysv&oslash;mming</h4><p>Mandag, onsdag, fredag: 14.00-15.00</p>
<h4>Morgenbading</h4><p>Alle hverdager: 06.30-08.30</p></div>`;
const now = new Date("2026-12-10T22:35:00Z");
const getSeed = async () => {
  const full = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  return { ...full, facilities: full.facilities.filter(venue => venue.id === husebyId) };
};
const collect = (snapshot, html = page, at = now, status = 200, reviewedSeed) =>
  refreshNordicCatalogue(snapshot, { now: at, reviewedSeed, report: () => {}, fetchImpl: async url => {
    assert.equal(url, husebyUrl);
    return new Response(html, { status });
  } });

test("Husebybadet confirms public and morning swimming without changing room, adult or lesson time", async () => {
  const seed = await getSeed();
  const prior = structuredClone(seed);
  const old = prior.facilities[0].sections[0];
  old.hours = [];
  old.exceptions = [];
  old.sources.hours.checkedAt = "";
  old.pools = [];
  delete old.poolCount;
  delete old.sources.poolMeasurements;
  delete old.sources.visit;
  old.visit.notes = [];
  const venue = (await collect(prior, page, now, 200, seed)).facilities[0];
  const s = venue.sections[0];
  assert.equal(s.sources.hours.checkedAt, now.toISOString());
  assert.deepEqual(s.hours.map(g => g.label), ["Ordinær publikumsbading", "Morgenbading"]);
  assert.deepEqual(s.pools, [{ name: "Idrettsbasseng", length: 25, kind: "lap" },
    { name: "Terapibasseng" }, { name: "Plaskebasseng for de minste", kind: "leisure" }]);
  assert.equal(s.poolCount, 3);
  assert.equal(s.amenities.sauna.available, true);
  assert.equal(s.amenities.hotTub.available, true);
  assert.ok(s.visit.notes.some(note => note.includes("Badstuene er i garderobene")));
  const plan = (date, minute, duration = 1) =>
    s.hours.flatMap(hour => plannedSwimWindows(s, hour, now, { date, minute, duration }));
  const status = (date, minute) => availability(venue, now, true, undefined, { date, minute }).kind;
  assert.equal(plan("2026-12-14", 375).length, 0);
  assert.equal(plan("2026-12-14", 390, 120)[0].lastEntry, undefined);
  assert.equal(plan("2026-12-14", 510).length, 0);
  assert.equal(plan("2026-12-14", 840).length, 0);
  assert.equal(plan("2026-12-15", 840).length, 0);
  assert.equal(plan("2026-12-15", 1020).length, 0);
  assert.equal(plan("2026-12-15", 1200, 150)[0].lastEntry, undefined);
  assert.equal(plan("2026-12-16", 1200).length, 0);
  assert.equal(plan("2026-12-19", 390).length, 0);
  assert.equal(plan("2026-12-19", 600).length, 1);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-03", "2027-02-01"]) {
    assert.equal(status(date, 900), "unconfirmed");
    assert.equal(plan(date, 900).length, 0);
  }
  assert.equal(plan("2027-01-04", 900).length, 1);
});

test("Husebybadet preserves last-good programme and timestamp on changed sources and stops scheduling hours after expiry", async () => {
  const good = await collect(await getSeed());
  const later = new Date("2026-12-11T12:00:00Z");
  for (const [html, status] of [
    [page.replace("20.00-22.30", "20.00-21.30"), 200],
    [page.replace("Ordin&aelig;r publikumsbading", "Klubbtrening"), 200],
    [page.replace("Garderobe &aring;pner tidligst", "Bading starter"), 200],
    [page, 404],
  ]) assert.deepEqual(await collect(good, html, later, status), good);
  // The same municipal URL now supplies an independent filter review.
  // Expiry must remove only the hours job, including from the network path.
  const expired = new Date("2027-01-31T23:00:00Z");
  const jobs = [], urls = [], reports = [];
  await refreshNordicCatalogue(good, { now: expired,
    plan: (id, field, adapter, url) => jobs.push({ id, field, adapter, url }),
    fetchImpl: async () => assert.fail("Planning fetched a source") });
  assert.deepEqual(jobs, [{ id: husebyId, field: "filters", adapter: "nordicReviewedArticle", url: husebyUrl }]);
  // Tariff reviews run in one assigned half-hour slot per 12 hours. Its
  // index can move when another operator is added to the review rotation.
  const checks = Array.from({ length: 24 }, (_, i) => new Date(+expired + i * 30 * 60_000));
  const due = checks.filter(stamp =>
    nordicReviewedArticles("no", good.facilities[0], stamp.toISOString()).some(page => page.url === husebyUrl));
  assert.equal(due.length, 1);
  let starts = 0;
  assert.deepEqual(await refreshNordicCatalogue(good, { now: checks.find(stamp => stamp !== due[0]),
    canStartSource: () => { starts++; return false; },
    fetchImpl: async url => { urls.push(url); return new Response(page); },
    report: message => reports.push(message) }), good);
  assert.equal(starts, 0);
  assert.deepEqual(urls, []);
  assert.deepEqual(reports, []);
  assert.deepEqual(await refreshNordicCatalogue(good, { now: due[0],
    canStartSource: () => ++starts === 1,
    fetchImpl: async url => { urls.push(url); return new Response(page, { status: 404 }); },
    report: message => reports.push(message) }), good);
  assert.equal(starts, 1);
  assert.deepEqual(urls, [husebyUrl]);
  assert.equal(reports.length, 1);
  assert.match(reports[0], /Husebybadet · filters · .*HTTP 404/u);
});

const currentNotice = "Herregarderoben er stengt inntil videre på grunn av legionellafunn";
const currentHoliday = [
  "Julaften Stengt","1. juledag (25/12) Stengt","2. juledag (26/12) Stengt","3. juledag (27/12) kl 12.00-16.00",
  "4. juledag (28/12) kl 12.00-18.00","5. juledag (29/12) kl 12.00-18.00","6. juledag (30/12) kl 12.00-18.00",
  "Nyttårsaften Stengt","1. nyttårsdag Stengt","2. januar Ordinær åpningstid",
].map(row=>"<p>"+row+"</p>").join("");
// Reconstructed only the checked document identity and exact public rows;
// no downloaded article or scripts are retained.
const currentPage = '<link rel="canonical" href="'+husebyUrl+'"><main>'+
  '<h1 class="u-hidden-for-screen-lg-up">Svømmehall - Husebybadet</h1><h1 class="u-hidden-for-screen-lg-down" aria-hidden="true">Svømmehall - Husebybadet</h1>'+
  page.replace("<h1>Svømmehall - Husebybadet</h1>","")
    .replace('<h2 class="nofaq">&Aring;pningstider</h2>',"<h2>"+currentNotice+"</h2><h2>Åpningstider julen 2026</h2>"+currentHoliday+
      '<h2 class="nofaq">&Aring;pningstider</h2>')+"</main>";

test("Husebybadet publishes the exact 2026 holiday dates and men's changing-room notice, not a whole-pool closure",async()=>{
  const seed=await getSeed(),previous=await collect(seed);
  const stamp=new Date("2026-12-31T12:00:00Z");
  const section=previous.facilities[0].sections[0];
  const independent={from:"2026-12-31",ongoing:true,text:"Uavhengig driftsmelding",url:"https://example.test/other"};
  section.notices.push(independent);
  const latest=await collect(previous,currentPage,stamp);
  const venue=latest.facilities[0],s=venue.sections[0];
  assert.equal(s.closure,section.closure);
  assert.deepEqual(s.amenities.sauna,section.amenities.sauna);
  assert.equal(s.notices.length,2);
  assert.deepEqual(s.notices[0],independent);
  assert.match(s.notices[1].text,/Herregarderoben er stengt inntil videre/u);
  assert.equal(s.notices[1].ongoing,true);
  assert.deepEqual(s.sources.status,{url:husebyUrl,checkedAt:stamp.toISOString()});
  const status=date=>availability(venue,stamp,true,undefined,{date,minute:780}).kind;
  assert.equal(status("2026-12-31"),"opens"); // next confirmed opening is Jan 2
  assert.equal(status("2027-01-01"),"opens");
  assert.deepEqual(s.exceptions.filter(e=>["2026-12-31","2027-01-01"].includes(e.from)).map(e=>e.intervals),[[],[]]);
  assert.equal(status("2027-01-02"),"open");
  assert.equal(status("2027-01-03"),"unconfirmed");
  const plan=(date,minute)=>s.hours.flatMap(hour=>plannedSwimWindows(s,hour,stamp,{date,minute,duration:1}));
  assert.equal(plan("2026-12-31",780).length,0);
  assert.equal(plan("2027-01-01",780).length,0);
  assert.equal(plan("2026-12-28",390).length,0);
  assert.equal(plan("2026-12-28",720).length,1);
  assert.equal(plan("2027-01-02",600).length,1);
  const later=new Date("2026-12-31T12:30:00Z");
  for(const changed of [
    currentPage.replace(currentNotice,"Hele badet er stengt"),
    currentPage.replace("<h2>"+currentNotice,"<h2 hidden>"+currentNotice),
    currentPage.replace(currentNotice,""),
    currentPage.replace("Nyttårsaften Stengt","Nyttårsaften kl 10.00-16.00"),
    currentPage.replace("<p>1. nyttårsdag","<p aria-hidden=\"true\">1. nyttårsdag"),
    currentPage.replace("2. januar Ordinær åpningstid",""),
    currentPage.replace(husebyUrl,"https://example.test/other"),
  ]) assert.deepEqual(await collect(latest,changed,later),latest);
  const repeat=await collect(latest,currentPage,later);
  assert.equal(repeat.facilities[0].sections[0].notices.length,2);
  assert.equal(repeat.facilities[0].sections[0].notices[1].from,"2026-12-31");
  assert.equal(repeat.facilities[0].sections[0].sources.status.checkedAt,later.toISOString());
});

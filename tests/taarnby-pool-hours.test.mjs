import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { danishTicketReviews } from "../scripts/danish-ticket-reviews.mjs";
import { taarnbyPools } from "../scripts/taarnby-pool-hours.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { registerHooks } from "node:module";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const fixtures = await read("./fixtures/taarnby-municipal-schedules.json");
const seed = await read("../public/pilots/dk/catalog.v1.json");
seed.facilities = seed.facilities.filter(facility => taarnbyPools.some(entry => entry.id === facility.id));
delete seed.cardThumbnails;
const [vest, kas] = taarnbyPools;
const esc = s => s.replace(/&/gu, "&amp;").replace(/"/gu, "&quot;").replace(/</gu, "&lt;");
const html = model => `<main><div class="js-gridcontentpage" data-model="${esc(JSON.stringify(model))}"></div></main>`;
const now = new Date("2026-12-10T23:40:00Z");
const collect = async (input = seed, { rewrite, reject, at = now } = {}) => {
  const calls = [], warnings = [];
  const output = await refreshNordicCatalogue(input, { now: at, reviewedSeed: seed, report: warning => warnings.push(warning), fetchImpl: async url => {
    const path = new URL(url).pathname;
    calls.push(path);
    if (reject === path || path === "/kultur-og-fritid/vandet-i-byen/svommehaller/vestamager-svommehal/priser/" && !fixtures[path]) return new Response("Not found", { status: 404 });
    assert.ok(fixtures[path], `Unexpected source: ${path}`);
    const markup = html(fixtures[path]);
    return new Response(rewrite ? rewrite(path, markup) : markup, { headers: { "content-type": "text/html" } });
  } });
  return { output, calls, warnings };
};
const facility = (snapshot, entry) => snapshot.facilities.find(f => f.id === entry.id);
const section = (snapshot, entry) => facility(snapshot, entry).sections[0];
const group = (s, label) => s.hours.find(h => h.label === label);
const plan = (s, h, date, minute, duration = 1) => plannedSwimWindows(s, h, now, { date, minute, duration });
const holidays = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];

test("real Tårnby markup refreshes both named schedules without borrowing counts, other basins, or holiday openings", async () => {
  const { output, calls, warnings } = await collect();
  assert.equal(new Set(calls).size, 6);
  assert.deepEqual(warnings, []);
  const v = section(output, vest), k = section(output, kas);
  assert.equal(v.sources.hours.checkedAt, now.toISOString());
  assert.equal(k.sources.hours.checkedAt, now.toISOString());
  assert.equal(k.amenities.sauna.available, true);
  assert.equal(v.hours.length, 4);
  assert.equal(k.hours.length, 5);
  for (const [s, entry] of [[v, vest], [k, kas]]) {
    assert.ok(s.sources.hoursSupplement.url.endsWith("/lukkedage/"));
    const before = section(seed, entry);
    for (const key of ["pools", "schedules", "photos", "notice", "booking", "environment"]) assert.deepEqual(s[key], before[key], key);
    for (const h of s.hours) {
      for (const d of holidays) assert.deepEqual(hoursFor(s, h, d), []);
      assert.equal(hoursFor(s, h, "2027-01-18"), null);
      assert.equal(h.kind, "swim");
    }
  }
  const fifty = group(v, "50 meter bassin");
  assert.doesNotMatch(JSON.stringify(fifty.week), /publicLanes/u);
  assert.match(fifty.notes[0], /én offentlig bane.*06\.00–08\.00.*mandag, tirsdag, torsdag og fredag/u);
  assert.equal(plan(v, fifty, "2026-12-14", 365, 25).length, 1);
  assert.equal(plan(v, fifty, "2026-12-13", 565, 10).length, 0);
  assert.equal(hoursFor(v, fifty, "2026-12-28"), null);
  const warm = group(v, "Varmtvandsbassin");
  assert.deepEqual(warm.week[4][1], { start: 730, end: 840 });

  for (const h of k.hours) for (const d of ["2026-12-11", "2026-12-12", "2026-12-13"]) assert.deepEqual(hoursFor(k, h, d), []);
  const general = group(k, "Alle bassiner"), early = group(k, "Morgensvømning i 25 m bassin");
  assert.equal(general.facilityOnly, true);
  assert.deepEqual(general.week[1].map(({ start, end }) => [start, end]), [[1080, 1260], [1260, 1290]]);
  assert.equal(general.week[1][1].restricted, true);
  assert.equal(general.week[1][1].ticketSalesClosed, true);
  assert.match(general.week[1][1].note, /billetsalg.*fortsat åbent.*sidste adgang.*ikke bekræftet/iu);
  assert.equal(plan(k, general, "2026-12-15", 1250, 10)[0].lastEntry, undefined);
  assert.deepEqual(plan(k, general, "2026-12-15", 1255, 20), [
    { start: 1080, end: 1290, swimFrom: 1255, lastEntry: undefined },
  ]);
  assert.equal(plan(k, general, "2026-12-15", 1255, 35).length, 1);
  assert.equal(plan(k, general, "2026-12-15", 1255, 36).length, 0);
  assert.equal(plan(k, general, "2026-12-15", 1260, 10).length, 0);
  assert.equal(plan(k, general, "2026-12-15", 1265, 10).length, 0);
  assert.equal(plan(k, general, "2026-12-15", 1280, 20).length, 0);
  assert.equal(plan(k, early, "2026-12-15", 450, 25).length, 1);
  for (const label of ["Varmtvandsbassin for småbørnsfamilier", "Varmtvandsbassin for pensionister og ældre"]) {
    const h = group(k, label);
    assert.ok(h.week.flat().every(slot => slot.restricted));
    assert.equal(plan(k, h, "2026-12-16", 570, 45).length, 0);
  }
  const searchK = (date, minute, duration, length) => findFacilities(
    [facility(output, kas)], { ...initialFilters(), length, plan: { date, minute, duration, length } }, "name", undefined, now, true);
  assert.equal(searchK("2026-12-15", 450, 25, 25).length, 1);
  assert.equal(searchK("2026-12-15", 1110, 40, 25).length, 1);
  assert.equal(searchK("2026-12-15", 1110, 40, 11).length, 0);
  assert.equal(searchK("2026-12-16", 570, 25, 11).length, 0);
  assert.equal(searchK("2026-12-12", 540, 20, 25).length, 0);
  assert.equal(searchK("2026-12-15", 1250, 10, 25).length, 1);
  assert.equal(searchK("2026-12-15", 1255, 20, 25).length, 1);
  assert.equal(searchK("2026-12-15", 1255, 36, 25).length, 0);
  assert.equal(searchK("2026-12-15", 1260, 1, 25).length, 0);
  assert.equal(searchK("2026-12-15", 1265, 10, 25).length, 0);
  assert.equal(searchK("2026-12-19", 839, 1, 25).length, 1);
  assert.equal(searchK("2026-12-19", 840, 1, 25).length, 0);
  assert.equal(searchK("2026-12-20", 719, 1, 25).length, 1);
  assert.equal(searchK("2026-12-20", 720, 1, 25).length, 0);
  const searchV = (date, minute, duration, length) => findFacilities(
    [facility(output, vest)], { ...initialFilters(), length, plan: { date, minute, duration, length } }, "name", undefined, now, true);
  for (const length of [25, 50]) {
    assert.equal(searchV("2026-12-15", 1190, 10, length).length, 1);
    assert.equal(searchV("2026-12-15", 1195, 20, length).length, 1);
    assert.equal(searchV("2026-12-15", 1195, 36, length).length, 0);
    assert.equal(searchV("2026-12-15", 1200, 1, length).length, 0);
    assert.equal(searchV("2026-12-15", 1210, 1, length).length, 0);
  }
  assert.equal(searchV("2026-12-13", 899, 1, 25).length, 1);
  assert.equal(searchV("2026-12-13", 895, 20, 25).length, 1);
  assert.equal(searchV("2026-12-13", 900, 1, 25).length, 0);
  assert.equal(group(v, "25 meter bassin").week[1].at(-1).end, 1230);
  assert.equal(group(v, "25 meter bassin").week[6].at(-1).end, 930);
});

test("changed weeks, venue mix-ups, missing holiday/cashier pages, and altered in-force competition dates retain the entire prior section", async () => {
  const { output: prior } = await collect();
  const next = new Date("2026-12-11T01:00:00Z");
  const path = entry => new URL(entry.url).pathname;
  const swap = (entry, find, replacement) => (url, body) => url === path(entry) ? body.replace(find, replacement) : body;
  for (const [entry, edit] of [
    [vest, { rewrite: swap(vest, "12.10-14.00", "12.20-14.00") }],
    [vest, { rewrite: swap(vest, "1 bane er åben", "2 baner er åbne") }],
    [vest, { rewrite: (url, body) => url === path(vest).replace("adgang-til-bassiner/", "") ? body.replace("6.00-21.00", "6.00-21.30") : body }],
    [vest, { reject: path(vest).replace("adgang-til-bassiner/", "lukkedage/") }],
    [kas, { rewrite: swap(kas, "13.12.2026", "14.12.2026") }],
    [kas, { rewrite: swap(kas, "en halv time før lukketid", "et kvarter før lukketid") }],
    [kas, { reject: path(kas) + "priser/" }],
    [kas, { rewrite: swap(kas, "Kastrup Svømmehal", "En anden svømmehal") }],
  ]) {
    const { output, warnings } = await collect(prior, { at: next, ...edit });
    assert.ok(warnings.length, "failure should be reported");
    assert.deepEqual(facility(output, entry), facility(prior, entry));
    assert.equal(section(output, entry === vest ? kas : vest).sources.hours.checkedAt, next.toISOString());
  }
  // The municipal timetable expires before this check. KVIK's independent
  // course schedule was verified between the two collection dates.
  for (const entry of [kas, vest]) {
    assert.deepEqual(section(prior, entry).amenities.classes, { available: null });
    assert.equal(section(prior, entry).amenities.babysim, undefined);
  }
  const expected = structuredClone(prior);
  const source = {
    url: "https://kvikkastrup.dk/cms/TeamOverviewProgramList.aspx",
    checkedAt: "2026-12-30T06:30:26.875Z",
  };
  section(expected, kas).amenities.babysim = { available: true, source, validTo: "2027-06-15" };
  section(expected, kas).amenities.classes = { available: true, source, validTo: "2027-06-14" };
  section(expected, vest).amenities.classes = { available: true, source, validTo: "2027-06-15" };
  // The new independently dated clubhouse kiosk fact is not a change to
  // either pool's municipal hours, rules, or public admissions.
  const kioskUrl = "https://kvikkastrup.dk/klubhuset";
  section(expected, kas).amenities.cafe = {
    available:true, source:{url:kioskUrl,checkedAt:"2027-01-01T01:19:48.862Z"},
    guidance:"KVIK Kastrups klubhus Den Klorfri ved svømmehallen sælger kaffe, te, sodavand og slik. Klubben drives af frivillige og er primært for medlemmer og deltagende familier. Spørg klubben om andre gæsters adgang; åbningen kan variere.",
  };
  section(expected, kas).visit.links.push({title:"KVIK Kastrup – Den Klorfri klubkiosk",url:kioskUrl});
  // Independent operator basin temperature review is effective by this
  // later date; the failed timetable refresh must keep all previous hours.
  for (const pool of section(expected, vest).pools.filter(p => ["25 meter bassin", "50 meter bassin"].includes(p.name))) {
    pool.temperature = [26, 26];
    pool.temperatureSource = {
      url: "https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/vestamager-svommehal/",
      checkedAt: "2026-12-31T09:55:00.000Z",
    };
  }
  // The separate January 1 accessibility programme is available at both
  // pools, with explicit limitations; failed checks of the older municipal
  // timetable must neither discard it nor imply mobility or water access.
  for (const [entry, name] of [[kas, "Kastrup Svømmehal"], [vest, "Vestamager Svømmehal"]]) {
    assert.ok(section(prior, entry).amenities.accessible?.available == null);
    section(expected, entry).amenities.accessible = {
      available:true, source:{url:"https://www.taarnby.dk/kultur-og-fritid/kultur-og-oplevelser/solsikkeprogrammet/",checkedAt:"2027-01-01T08:54:33.225Z"},
      guidance:name+" deltager i Tårnby Kommunes Solsikkeprogram for personer med usynlige handicap. Gratis Solsikkesnor udleveres på stedet uden spørgsmål; kommunens program omfatter træning af medarbejderne i forståelse og hensyn. Snoren kan frivilligt signalere behov for ekstra tid, tålmodighed eller hjælp. Dette er ikke dokumentation for niveaufri adgang, kørestolsfaciliteter eller hjælp i vandet.",
    };
  }
  // The separately verified municipal prices may publish even when hours fail.
  for (const entry of [kas, vest]) {
    const rules = danishTicketReviews.filter(r => r.sectionId === entry.id);
    assert.equal(rules.length,2);
    const [old,rule]=rules;
    assert.ok(old.checkedAt.startsWith("2026-12-31T11:59:15"));
    assert.deepEqual(old.offer.prices.slice(0,3),["Voksen 50 kr.","Barn 2–17 år eller offentlig pensionist 30 kr.","Barn under 2 år gratis"]);
    assert.equal(old.until,"2027-01-01T13:46:05.000Z");
    assert.equal(rule.checkedAt,old.until);
    assert.equal(rule.url,old.url);
    assert.deepEqual(rule.offer.prices,["Voksen 55 kr.","Barn 2–17 år eller offentlig pensionist 32 kr.","Barn under 2 år gratis",
      ...(entry===kas?["Varmtvandsbassin: voksen 55 kr., barn 32 kr."]:[]),
      "10-turskort: voksen 450 kr., barn 230 kr.","Årskort, voksen: Tårnby-borger 2.075 kr., udenbys 3.000 kr.","Årskort, barn: Tårnby-borger 890 kr., udenbys 1.350 kr."]);
    assert.deepEqual(rule.offer.terms,["Online-enkeltbillet gyldig i 90 dage fra køb; ved udskrift i billetautomaten skal den bruges straks.",
      "Årskort er personligt og gælder én adgang dagligt; klippekort er gyldigt ét år og kan deles.",
      entry===kas?"Køb billet senest én time før lukketid. Den navngivne varmtvandsbillet er ikke oplyst som et tillæg.":"Køb billet senest én time før lukketid.",
      "Betalingskort og MobilePay; begrænset kontantbetaling. Priserne er ikke mærket med et særskilt år."]);
    section(expected, entry).admission = [{ ...rule.offer, url: rule.url, checkedAt: rule.checkedAt }];
  }
  // The same independently verified ordinary physical basin inventories
  // remain valid when the municipal timetable is unavailable. Neither
  // this evidence nor its publication changes the previous hours.
  for(const [entry,url,guidance] of [
    [kas,"https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/kastrup-svommehal/faciliteter/","Kastrup Svømmehals tre dokumenterede indendørs bassiner omfatter ikke et særskilt varmt boblebad. Varmtvandsbassinet og saunaen er andre faciliteter; Kastrup Søbad og Vestamager Svømmehal er ikke omfattet."],
    [vest,"https://eriknord.dk/portfolios/vestamager-svoemmehal/","Vestamager Svømmehals tre dokumenterede fysiske svømmebassiner omfatter ikke et særskilt varmt boblebad. Den afskærmede del af banebassinet, varmtvandsbassinet og saunaen er andre funktioner."],
  ]){
    assert.deepEqual(section(prior,entry).amenities.hotTub,{available:null});
    section(expected,entry).amenities.hotTub={available:false,source:{url,checkedAt:"2027-01-01T19:51:00Z"},validTo:"2027-06-30",guidance};
  }
  const expired = await collect(prior, { at: new Date("2027-01-18T10:00:00Z") });
  const hoursWarnings=expired.warnings.filter(warning=>warning.includes(" · hours · "));
  assert.equal(hoursWarnings.length, 2, JSON.stringify(expired.warnings));
  for (const warning of expired.warnings.filter(w=>!hoursWarnings.includes(w)))
    assert.match(warning,/Vestamager Svømmehal · filters · https:\/\/www\.taarnby\.dk\/kultur-og-fritid\/vandet-i-byen\/svommehaller\/vestamager-svommehal\/priser\/ · .*404/u);
  assert.deepEqual(expired.output.facilities, expected.facilities);
});

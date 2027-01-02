import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { load } from "cheerio";
import { thyregodId, thyregodUrl, parseThyregodHours, ownsThyregodPrevious } from "../scripts/thyregod-pool-hours.mjs";
import { thyregodPosterUrl, fetchThyregodHolidayPosters } from "../scripts/thyregod-holiday-poster.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
}, load(url, context, next) {
  if (url.startsWith("file:") && /\.(?:svg|png|jpe?g|webp)$/iu.test(url)) {
    return { format: "module", source: "export default " + JSON.stringify(url), shortCircuit: true };
  }
  if (url.endsWith("/src/live-catalogue.ts")) return { format: "module-typescript",
    source: "import.meta.env = {};\n" + readFileSync(new URL(url), "utf8"), shortCircuit: true };
  return next(url, context);
} });
const { facilityDetail } = await import("../src/views.ts");

const rows = [
  ["Mandag", "06.00 - 08.00<br>17.00 - 19.00"], ["Tirsdag", "19.30 - 21.00"],
  ["Onsdag", "06.00 - 08.00<br>09.30 - 12.00"], ["- Kun voksne", "15.00 - 16.00"],
  ["- Åbent for alle", "16.00 - 19.30"], ["Fredag", "06.00 - 08.00"], ["Lørdag", "10.00 - 13.40"], ["Søndag", "10.00 - 13.40"],
];
const fixture = '<h2>Åbningstider og priser<span>OBS. vi ændre åbningstider i skolernes ferie.</span></h2><ul>' +
  rows.map(([t,h]) => '<li class="el-item"><div class="el-title">' + t + '</div><div class="el-content"><p>' + h + '</p></div></li>').join("") + "</ul>";
const now = new Date("2026-12-11T09:00:00Z");
const approvedDigests = [
  "04af78a0ba7b8a2fbdd5f3e3e971d553b6651cb89d135016616cd9e4dcf596e5",
  "b8b12527cec563dd5f349fa7987600a8c7ba0542f2d2cd5c1367838289db9c2d",
  "408ce0df1cfaa5005b8c29d892b08546e98f6b367003e88f836c5ceaf3034030",
];
const find = (snapshot, id = thyregodId) => snapshot.facilities.find(f => f.id === id);
const first = (snapshot, id) => find(snapshot, id).sections[0];

function checkVisitorHours(f, timestamp) {
  const section = f.sections[0];
  const check = (d, m) => availability(f, timestamp, true, [section], { date: d, minute: m });
  assert.notEqual(check("2026-12-16", 930).kind, "open");
  assert.equal(check("2026-12-16", 970).kind, "open");
  for (const date of ["2026-12-19", "2026-12-20", "2026-12-23"]) {
    assert.equal(check(date, 420).kind, "unconfirmed");
    assert.equal(check(date, 660).kind, "unconfirmed");
  }
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(hoursFor(section, section.hours[0], date), []);
  }
  const unconfirmedArrival = {
    "2026-12-21": [[600, 840]], "2026-12-22": [[960, 1200]],
    "2026-12-27": [[600, 840]], "2026-12-28": [[600, 840]], "2026-12-29": [[600, 840]],
    "2026-12-30": [[570, 720], [960, 1200]], "2027-01-02": [[600, 840]], "2027-01-03": [[600, 840]],
  };
  for (const [date, spans] of Object.entries(unconfirmedArrival)) {
    const override = section.exceptions.find(d => d.from === date);
    assert.deepEqual(override.intervals, spans.map(([start, end]) => ({ start, end, restricted: true })));
    assert.equal(override.unconfirmed, true);
    for (const [start] of spans) {
      assert.equal(check(date, start + 10).kind, "unconfirmed");
      assert.deepEqual(plannedSwimWindows(section, section.hours[0], timestamp, { date, minute: start + 10, duration: 30 }), []);
    }
  }
  assert.notEqual(check("2026-12-30", 930).kind, "open");
  assert.equal(check("2027-01-04", 400).kind, "open");
  assert.equal(section.hours.length, 1);
  const rendered = load(facilityDetail(f, [f], "hours", {
    now: timestamp, online: true, units: "metric", locale: "da", t: key => key,
  }));
  assert.match(rendered(".hours-group .plain-notes").text(), /27.–29\. december kl\. 10\.00–14\.00/u);
  assert.match(rendered(".hours-group .plain-notes").text(), /uden bekræftet seneste indgang/u);
  assert.match(rendered(".hours-group .plain-notes").text(), /23\. december er der kun morgensvømning/u);
  assert.match(section.hours[0].notes.join(" "), /Den 23\. december er der kun morgensvømning/u);
}

test("Thyregod preserves ordinary scope with separately verified holiday evidence and no assumed gate", async () => {
  const d = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const f = find(d), s = f.sections[0], source = {url: thyregodUrl, checkedAt: now.toISOString()};
  const parsed = parseThyregodHours(fixture, source, thyregodId, approvedDigests);
  assert.deepEqual(parsed.hours[0].week, s.hours[0].week);
  assert.deepEqual(parsed.hoursSupplement, { ...source, url: thyregodPosterUrl });
  checkVisitorHours({ ...f, sections: [{ ...s, ...parsed, sources: { ...s.sources, hours: source } }] }, now);
  assert.throws(() => parseThyregodHours(fixture, source, thyregodId, []), /not verified/u);
  assert.throws(() => parseThyregodHours(fixture.replace("- Kun voksne", "- For medlemmer"), source, thyregodId, approvedDigests), /restriction changed/u);
  assert.throws(() => parseThyregodHours(fixture, { ...source, checkedAt: "2027-01-11T12:00:00Z" }, thyregodId, approvedDigests), /review/u);
});

test("Thyregod current last-good holiday programme ownership survives only exact prior dates",async()=>{
  const f=JSON.parse(await readFile(new URL("./fixtures/thyregod-current-2026-12-31/facility.json",import.meta.url),"utf8"));
  const s=f.sections[0],source={url:thyregodUrl,checkedAt:"2026-12-31T09:40:00.000Z"};
  assert.deepEqual(s.pools,[{name:"25 m bassin",length:25,kind:"leisure"}]);
  assert.equal(ownsThyregodPrevious(s,fixture,source,approvedDigests),true);
  const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  assert.equal(ownsThyregodPrevious(find(seed).sections[0],fixture,source,approvedDigests),true);
  s.exceptions.push({from:"2027-01-05",to:"2027-01-05",intervals:[]});
  assert.equal(ownsThyregodPrevious(s,fixture,source,approvedDigests),false);
});
test("Thyregod preserves strict identity after independently reviewed second basin enrichment", async () => {
  const facility=JSON.parse(await readFile(new URL("./fixtures/thyregod-current-2026-12-31/facility.json",import.meta.url),"utf8"));
  const section=facility.sections[0],source={url:thyregodUrl,checkedAt:"2027-01-02T04:12:00.000Z"};
  section.pools.push({name:"Badelandets tropiske bassin",kind:"leisure",temperature:[33,33],
    temperatureSource:{url:"https://www.thyregodvester.dk/foreninger/fritidscenter-badeland/",checkedAt:"2027-01-01T02:11:11.796Z"}});
  const run=()=>fetchThyregodHolidayPosters({html:fixture,source,facility,section,fetchImpl:()=>assert.fail("Unexpected poster fetch")});
  await assert.rejects(run,/canonical page identity/u);
  section.pools[1].temperature=[34,34];
  await assert.rejects(run,/catalogue identity/u);
});

test("Thyregod unknown page evidence is not published or downloaded", async () => {
  const d = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const prior = { ...d, facilities: [find(d)] }, called = [];
  const refreshed = await refreshNordicCatalogue(prior, { now, report: () => {}, fetchImpl: async url => {
    called.push(url);
    return new Response(fixture);
  } });
  assert.deepEqual(called, [thyregodUrl]);
  assert.deepEqual(first(refreshed), first(prior));
});

test("real official holiday poster and immutable catalogue replay, with failure isolation", { skip: !process.env.THYREGOD_LIVE }, async () => {
  const base = "https://voltura.se/swim/data/dk/";
  const pointer = await (await fetch(base + "current.v1.json")).json();
  const live = await (await fetch(base + "releases/" + pointer.release + "/catalog.v1.json")).json();
  const sibling = "dk-egtved-svoemmehal";
  const prior = { ...live, facilities: [find(live), find(live, sibling)] };
  const assets = new Map(), report = [];
  const real = async (url, opts) => {
    if (!assets.has(url)) assets.set(url, await fetch(url, opts));
    return assets.get(url).clone();
  };
  const refresh = (data, instant, fetchImpl) => refreshNordicCatalogue(data, {
    now: instant, report: message => report.push(message), fetchImpl,
  });
  const result = await refresh(prior, now, real);
  assert.equal(first(result).sources.hoursSupplement?.url, thyregodPosterUrl, JSON.stringify(report));
  assert.equal(first(result).sources.hours.checkedAt, now.toISOString());
  assert.deepEqual(first(result).hours[0].week, first(prior).hours[0].week);
  assert.deepEqual(first(result).photos, first(prior).photos);
  checkVisitorHours(find(result), now);
  const updatedAt = new Date("2026-12-11T09:30:00Z");
  const actualPage = await assets.get(thyregodUrl).clone().text();
  const bodyMutations = [
    actualPage.replace("<title>", "<title>Wrong venue "),
    actualPage.replace('<base href="https://centerthyregod.dk/svommehal-badeland"', '<base href="https://centerthyregod.dk/wrong-venue"'),
    actualPage.replace("</head>", '<link rel="canonical" href="https://centerthyregod.dk/wrong-venue"></head>'),
    actualPage.replace("</body>", '<aside role="alert"><h3>28. december</h3><p>Lukket hele dagen.</p></aside></body>'),
    actualPage.replace("</body>", '<aside><h3>30. december</h3><p>Kun medlemmer.</p></aside></body>'),
    actualPage.replace("Juleaabningstider_2026-49cee56e.png", "Juleaabningstider_2026-extra.png"),
    actualPage.replace("</body>", '<img src="/nyt-juleprogram.png"></body>'),
  ];
  for (const changedPage of bodyMutations) {
    const changed = await refresh(result, updatedAt, (url, opts) =>
      url === thyregodUrl ? new Response(changedPage) : real(url, opts));
    assert.deepEqual(first(changed), first(result));
    assert.equal(first(changed, sibling).sources.hours.checkedAt, updatedAt.toISOString());
  }
  const identityMutations = [
    f => { f.operator = "Wrong operator"; },
    f => { f.municipality = "Billund"; f.municipalityCode = "530"; },
    f => { f.sections[0].website = "https://centerthyregod.dk/wrong-venue"; },
    f => { f.sections[0].pools = [{ name: "Replacement pool", kind: "lap", length: 12 }]; },
    f => { f.sections[0].address = "Different address"; },
    f => { f.sections[0].reservationOnly = true; },
    f => { f.sections.push({ ...f.sections[0], id: "replacement-section" }); },
  ];
  for (const mismatch of identityMutations) {
    const collision = structuredClone(result);
    mismatch(find(collision));
    const requested = [];
    const changed = await refresh(collision, updatedAt, (url, opts) => {
      requested.push(url);
      return real(url, opts);
    });
    assert.ok(!requested.includes(thyregodPosterUrl));
    assert.deepEqual(find(changed), find(collision));
    assert.equal(first(changed, sibling).sources.hours.checkedAt, updatedAt.toISOString());
  }
  for (const imageResponse of [
    new Response("changed bytes", { headers: { "content-type": "image/png" } }),
    new Response(null, { status: 302, headers: { location: "/other.png" } }),
  ]) {
    Object.defineProperty(imageResponse, "url", { value: thyregodPosterUrl });
    const requested = [];
    const changed = await refresh(result, updatedAt, (url, opts) => {
      requested.push(url);
      return url === thyregodPosterUrl ? imageResponse : real(url, opts);
    });
    assert.ok(!requested.some(u => u.endsWith("/other.png")));
    assert.deepEqual(first(changed), first(result));
    assert.equal(first(changed, sibling).sources.hours.checkedAt, updatedAt.toISOString());
  }
});

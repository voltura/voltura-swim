import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { get } from "node:https";
import test from "node:test";
import { christmasUrl, meetUrl, northJutlandPools } from "../scripts/north-jutland-swim-hours.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows, timetableHoursFor } from "../src/availability.ts";

const [bro, sto] = northJutlandPools;
const fixtures = JSON.parse(await readFile(new URL("./fixtures/north-jutland-swim-hours.json", import.meta.url), "utf8"));
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const now = new Date("2026-12-11T10:45:00Z");
const later = new Date("2026-12-11T11:00:00Z");
const ids = [bro.id, sto.id, "dk-aars-svoemmehal", "dk-sindal-svoemmehal"];
const section = (snapshot,id) => snapshot.facilities.find(f => f.id === id).sections[0];
const scoped = snapshot => ({...snapshot, cardThumbnails:undefined, facilities:snapshot.facilities.filter(f => ids.includes(f.id))});
const evidence = new Map([[bro.url,fixtures.bro],[sto.url,fixtures.sto],[christmasUrl,fixtures.jul],[meetUrl,fixtures.dec]]);
const fetchFixture = async url => new Response(evidence.get(url), { status:evidence.has(url) ? 200 : 404, headers:{"content-type":"text/html; charset=utf-8"} });
const run = (baseline, fetchImpl = fetchFixture, at = now, diagnostics = []) =>
  refreshNordicCatalogue(scoped(baseline), { now:at, fetchImpl, report:line => diagnostics.push(line) });
const day = (s,date) => hoursFor(s,s.hours[0],date);
const span = (start,end) => ({start,end});
function verify(snapshot, baseline) {
  const b = section(snapshot,bro.id), s = section(snapshot,sto.id);
  assert.equal(b.sources.hours.checkedAt,now.toISOString());
  assert.equal(s.sources.hours.checkedAt,now.toISOString());
  assert.equal(s.sources.hoursSupplement.url,christmasUrl);
  assert.deepEqual(day(b,"2026-12-14"),[span(360,585),span(900,1005),span(1140,1215)]);
  assert.deepEqual(day(b,"2026-12-24"),[span(540,765)]);
  assert.deepEqual(day(b,"2026-12-26"),[span(720,885)]);
  assert.deepEqual(day(b,"2026-12-31"),[span(540,765)]);
  assert.deepEqual(day(b,"2027-01-01"),[]);
  assert.deepEqual(day(s,"2026-12-13"),[]);
  assert.equal(day(s,"2026-12-15"),null); // adults-only, not general public
  assert.deepEqual(day(s,"2026-12-17"),[]);
  assert.deepEqual(day(s,"2026-12-20"),[span(600,825)]); // no quiet hour
  assert.deepEqual(day(s,"2026-12-21"),[span(360,465),span(600,825)]);
  assert.deepEqual(day(s,"2026-12-22"),[span(600,825)]); // no adults-only evening
  assert.equal(day(s,"2026-12-23"),null); // no public fallback on Wednesday
  assert.deepEqual(day(s,"2027-01-03"),[span(600,825)]);
  assert.deepEqual(day(s,"2027-01-04"),[span(360,465),span(660,765)]);
  assert.equal(day(s,"2027-01-11"),null);
  for (const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
    assert.deepEqual(day(s,date),[]);
    assert.equal(hoursFor(s,s.hours[1],date),null);
  }
  for (const [candidate,id] of [[b,bro.id],[s,sto.id]]) {
    const s = candidate;
    assert.equal(s.hours[0].facilityOnly,true);
    assert.deepEqual(timetableHoursFor(s,s.hours[0],"2026-12-21"), day(s,"2026-12-21"));
    assert.deepEqual(s.hours[1].week,Array(7).fill(null));
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-21",minute:375,duration:20}),[]);
    const actual = structuredClone(s);
    delete actual.hours; delete actual.exceptions; delete actual.sources.hours; delete actual.sources.hoursSupplement;
    const previous = structuredClone(section(baseline,id));
    delete previous.hours; delete previous.exceptions; delete previous.sources.hours;
    assert.deepEqual(actual,previous);
  }
  for (const id of ids.slice(2)) assert.deepEqual(section(snapshot,id),section(baseline,id));
}
test("North Jutland ordinary swimming, dated rollover, unknown gate and untouched sibling records", async () => {
  const first = await run(seed);
  verify(first,seed);
  validateMarketCatalogue("dk",first);
  const next = await run(first,fetchFixture,later);
  for (const id of ids.slice(0,2)) assert.equal(section(next,id).sources.hours.checkedAt,later.toISOString());
});
test("North Jutland unavailable, changed, conflicting and wrong-identity evidence stays fail-safe", async () => {
  const first = await run(seed);
  for (const [url, body, id] of [
    [christmasUrl,"",sto.id],
    [christmasUrl,fixtures.jul.replace("Fredag d. 25/12: LUKKET","Fredag d. 25/12: Kl. 10 - 14 for alle"),sto.id],
    [meetUrl,"",sto.id],
    [sto.url,fixtures.sto.replace("Der fløjtes op af bassinet 15 min. før lukketid.</strong></em></p>",
      "Der fløjtes op af bassinet 15 min. før lukketid.</strong></em></p><p>OPDATERING: Der fløjtes op af bassinet 45 minutter før lukketid.</p>"),sto.id],
    [meetUrl,fixtures.dec.replace("i hallen hele dagen.</p>",
      "i hallen hele dagen.</p><div><p>Rettelse: Stævnet er aflyst, og der er almindelig åbningstid søndag.</p></div>"),sto.id],
    [bro.url,fixtures.bro.replace("15 minutter før lukketid","25 minutter før lukketid"),bro.id],
    [bro.url,fixtures.bro.replace("Julen 2026","Julen 2027"),bro.id],
  ]) {
    assert.notEqual(body,evidence.get(url));
    const broken = await run(first, async src => src === url
      ? new Response(body,{headers:{"content-type":"text/html"}}) : fetchFixture(src),later);
    assert.deepEqual(section(broken,id),section(first,id));
    const other = id === bro.id ? sto.id : bro.id;
    assert.equal(section(broken,other).sources.hours.checkedAt,later.toISOString());
  }
  const conflict = fixtures.sto.replace(/Onsdag d\. 23\. december.+?LUKKET<\/p>/u,
    "Onsdag d. 23. december kl. 6.00 - 8.00 morgensvømning + kl. 10.00 - 14.00 for alle</p><p>Torsdag d. 24. december - Fredag d. 1. januar 2027: LUKKET</p>");
  assert.notEqual(conflict,fixtures.sto);
  const guarded = await run(first,async src => src === sto.url
    ? new Response(conflict,{headers:{"content-type":"text/html"}}) : fetchFixture(src),later);
  const s = section(guarded,sto.id);
  assert.equal(s.sources.hours.checkedAt,later.toISOString());
  assert.equal(day(s,"2026-12-23"),null);
  assert.deepEqual(day(s,"2026-12-24"),[]);
  assert.equal(day(s,"2026-12-21").length,2);

  const wrong = scoped(structuredClone(seed));
  const wrongSection = section(wrong,bro.id);
  wrongSection.pools[0].length = 25;
  assert.deepEqual(section(await run(wrong),bro.id),wrongSection);
  for (const id of ids.slice(0,2)) {
    for (const mutate of [
      facility => { facility.operator = "Replacement Aquatics"; },
      facility => { facility.sections[0].address = "Replacement Road 15"; },
      facility => { facility.sections[0].reservationOnly = true; },
    ]) {
      const wrongIdentity = scoped(first);
      wrongIdentity.facilities = structuredClone(wrongIdentity.facilities);
      mutate(wrongIdentity.facilities.find(f => f.id === id));
      const refreshed = await run(wrongIdentity,fetchFixture,later);
      assert.deepEqual(section(refreshed,id),section(wrongIdentity,id));
      const sibling = id === bro.id ? sto.id : bro.id;
      assert.equal(section(refreshed,sibling).sources.hours.checkedAt,later.toISOString());
    }
  }
  const expired = await run(first,fetchFixture,new Date("2027-01-10T23:05:00Z"));
  for (const id of ids) assert.deepEqual(section(expired,id),section(first,id));
});
async function checkCompetingChanges(first, fetchEvidence) {
  function addAlert(html, notice) {
    assert.match(html, /<\/body>/iu);
    return html.replace(/<\/body>/iu, "<aside role=\"alert\"><h2>16. december</h2><p>" + notice + "</p></aside></body>");
  }
  for (const venue of northJutlandPools) {
    const sibling = venue === bro ? sto : bro;
    for (const mutate of [
      s => s.exceptions.push({
        kind:"swim", label:s.hours[0].label,
        from:"2026-12-16", to:"2026-12-16", intervals:[],
      }),
      s => { s.hours[0].week[0][0].end -= 5; },
      s => { s.sources.hoursSupplement = {url:"https://example.test/other-notice",checkedAt:now.toISOString()}; },
    ]) {
      const annotated = structuredClone(first);
      const protectedSection = section(annotated,venue.id);
      mutate(protectedSection);
      const output = await run(annotated,fetchEvidence,later);
      assert.deepEqual(section(output,venue.id),protectedSection);
      assert.equal(section(output,sibling.id).sources.hours.checkedAt,later.toISOString());
    }

    for (const [notice, changed] of [
      ["Ingen offentlig svømning.", false],
      ["Kiosken er lukket i dag.", true],
      ["Husk at tilmelde dig vores nyhedsbrev.", true],
    ]) {
      const updated = await run(first, async url => {
        const response = await fetchEvidence(url);
        return url !== venue.url ? response
          : new Response(addAlert(await response.text(),notice),{headers:{"content-type":"text/html"}});
      },later);
      if (changed) assert.equal(section(updated,venue.id).sources.hours.checkedAt,later.toISOString(),notice);
      else assert.deepEqual(section(updated,venue.id),section(first,venue.id),notice);
      assert.equal(section(updated,sibling.id).sources.hours.checkedAt,later.toISOString());
    }
  }
}
test("Adapter ownership preserves explicit added closures and applicable operator alerts for both venues", async () => {
  await checkCompetingChanges(await run(seed),fetchFixture);
});
const direct = url => new Promise((resolve,reject) => {
  const request = get(url,{headers:{"accept-encoding":"identity"}},r => {
    const chunks = [];
    r.on("data",chunk => chunks.push(chunk));
    r.on("error",reject);
    r.on("end",() => {
      const response = new Response(Buffer.concat(chunks),{status:r.statusCode,headers:r.headers});
      Object.defineProperty(response,"url",{value:url});
      resolve(response);
    });
  });
  request.on("error",reject);
  request.setTimeout(12000,()=>request.destroy(new Error("Direct official source timed out")));
});
test("Current immutable DK and four direct official sources replay without changing protected data",
  {skip:!process.env.NORTH_JUTLAND_LIVE}, async () => {
    const base = "https://voltura.se/swim/data/dk/";
    const pointer = await (await direct(base + "current.v1.json")).json();
    const release = process.env.NORTH_JUTLAND_RELEASE ?? pointer.release;
    const published = await direct(base + "releases/" + release + "/catalog.v1.json");
    assert.match(published.headers.get("cache-control"),/immutable/u);
    const baseline = await published.json();
    validateMarketCatalogue("dk",baseline,true);
    const diagnostics = [];
    const sourced = new Map();
    const liveEvidence = async url => {
      if (sourced.has(url)) return sourced.get(url).clone();
      const result = await direct(url);
      assert.equal(result.status,200,url);
      assert.equal(result.url,url);
      assert.match(result.headers.get("content-type"),/^text\/html\b/iu);
      sourced.set(url,result.clone());
      return result;
    };
    const refreshed = await run(baseline,liveEvidence,now,diagnostics);
    assert.deepEqual(new Set(sourced.keys()),new Set(evidence.keys()));
    assert.deepEqual(diagnostics.filter(line => /Brønderslev|Støvring/u.test(line)),[]);
    verify(refreshed,baseline);
    validateMarketCatalogue("dk",refreshed);
    await checkCompetingChanges(refreshed,liveEvidence);
    console.log("North Jutland exact immutable release " + release);
  });

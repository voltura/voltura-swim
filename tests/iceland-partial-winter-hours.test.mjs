import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { hoursFor } from "../src/availability.ts";

const gvend = icelandPools.find(pool => pool.id === "is-gvendarlaug");
const askja = icelandPools.find(pool => pool.id === "is-natura-spa");
const seed = { ...catalogue, cardThumbnails:undefined, facilities:catalogue.facilities.filter(f => [gvend.id, askja.id].includes(f.id)) };
const venue = (data, pool) => data.facilities.find(f => f.id === pool.id);
const section = (data, pool) => venue(data, pool).sections[0];
const spaTitle = "Reykjavik Spa Askja - Reykjavík Spa";
const sources = new Map([
  [gvend.url, ["Sundlaug — Laugarhóll", "Laugin og pottarnir við hana eru opin alla daga frá 08:00 til 22:00."]],
  [gvend.extraUrl, ["Swimming pool — Laugarholl", "The pool and accompanying natural hot tubs are open every day from 08:00 to 22:00, except on Tuesdays which is when the cleaning of the swimming pool takes place from 8:00-19:00. Guest can still enter the natural hot-spring during the swimming-pool cleaning."]],
  [askja.url, [spaTitle, "Opnunartími Virkir dagar & föstudagar 11:00–19:00* Fimmturdagar 11:00–20:00* Laugardagar 10:00–18:00* Sunnudagar 10:00–17:00* *Ath. síðasti aðgangur að laugarsvæði er 30 mínútum fyrir lokun. Opnunartímar yfir hátíðirnar 24. desember: 8:30–12:30 26. desember: 10:00 - 16:30 31. desember: 8:30–13:00 Lokað 25. desember og 1. janúar"]],
  [askja.extraUrl, [spaTitle, "Opening hours Mondays - Wednesdays & Fridays 11:00–19:00* Thurdays 11:00-20:00* Saturdays 10:00–18:00* Sundays 10:00–17:00* *Last admission to the spa area is 30 minutes before closing. Holiday opening hours December 24th: 8:30 am - 12:30 pm December 26th: 10 am - 4:30 pm December 31st: 8:30 am - 1:00 pm December 25th and January 1st: Closed"]],
]);
const html = url => {
  const [title, body] = sources.get(url);
  return `<title>${title}</title><meta property="og:url" content="${url}"><p>${body}</p>`;
};
const at = "2026-12-12T10:00:00Z";
const collect = (snapshot, time = at, override = {}) => refreshNordicCatalogue(snapshot, {now:new Date(time),report(){},
  fetchImpl:async url => sources.has(url) ? new Response(override[url] ?? html(url), {headers:{"content-type":"text/html"}})
    : new Response(null, {status:404})});

test("Gvendarlaug excludes conflicted Tuesday swimming, Askja uses weekday entry gates only", async () => {
  const first = await collect(seed);
  const pool = section(first,gvend);
  assert.equal(pool.hours[0].poolLength,25);
  assert.equal(hoursFor(pool,pool.hours[0],"2026-12-15"),null);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-16"),[{start:480,end:1320}]);
  const spa = section(first,askja);
  assert.equal(spa.hours[0].facilityOnly,true);
  assert.equal(spa.hours[1].kind,"entry");
  assert.deepEqual(hoursFor(spa,spa.hours[0],"2026-12-14"),[{start:660,end:1140}]);
  assert.deepEqual(hoursFor(spa,spa.hours[1],"2026-12-14"),[{start:660,end:1110}]);
  assert.deepEqual(hoursFor(spa,spa.hours[1],"2026-12-17"),[{start:660,end:1170}]);
  for (const group of spa.hours) for (const date of ["2026-12-12","2026-12-13","2026-12-24","2027-01-01","2027-02-01"]) {
    assert.equal(hoursFor(spa,group,date),null);
  }
  assert.deepEqual((await collect(first)).facilities,first.facilities);
});

test("conflicting, stale or hidden winter evidence leaves the respective programme intact", async () => {
  const first = await collect(seed);
  const next = "2026-12-12T11:00:00Z";
  for (const pool of [gvend,askja]) {
    const facility = venue(seed,pool);
    assert.equal(pool.destination({...facility,municipalityCode:"0001"},facility.sections[0]),false);
    for (const url of [pool.url,pool.extraUrl]) for (const changed of [
      html(url).replace("<p>","<p hidden>"),html(url).replace(url,"https://other.invalid/"),
      html(url).replace(/08:00|11:00/u,"09:30"),html(url)+"<p>Closed for maintenance</p>",
    ]) {
      assert.deepEqual(section(await collect(first,next,{[url]:changed}),pool),section(first,pool));
    }
    assert.deepEqual(section(await collect(first,"2027-02-01T10:00:00Z"),pool),section(first,pool));
  }
});

test("exact superseded Tuesday and Askja price notes retire only under matching reviewed sources", () => {
  for (const [pool, stale] of [
    [gvend,"Þrif á þriðjudögum — laugin opnar aftur 18-22."],
    [askja,"Íslandshótel and the booking service list different adult prices. The hotel displays 5,900 ISK for one entry, while the booking service lists 6,900 ISK for an 80-minute visit. The hotel lists 3,800 ISK for hotel guests."],
  ]) for (const mismatch of ["none","website","review","future"]) {
    const data = structuredClone(seed);
    const review = structuredClone(seed);
    const s = section(data,pool);
    s.sources.visit.checkedAt = "2026-12-11T09:00:00Z";
    s.visit.notes = [stale, "Keep this local detail"];
    if (mismatch === "website") s.website = "https://other.invalid/";
    if (mismatch === "review") section(review,pool).sources.visit.url = "https://other.invalid/";
    if (mismatch === "future") section(review,pool).sources.visit.checkedAt = "2026-12-13T10:00:00Z";
    applyReviewedSections(data,review,at);
    assert.ok(s.visit.notes.includes("Keep this local detail"));
    assert.equal(s.visit.notes.includes(stale),mismatch !== "none");
  }
});

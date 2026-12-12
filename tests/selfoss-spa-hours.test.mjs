import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const spa = catalogue.facilities.find(f => f.id === "is-riverside-spa-selfoss");
const entry = icelandPools.find(pool => pool.id === spa.id);
const hours = `<p>Hótel Selfoss spa, heilsulind er opið:</p><p>Mánudagar - föstudaga frá kl. 10:00 – 20:00</p>
<p>Laugardagar og sunnudagar frá 12:00-20:00</p><p>Snyrti- og nuddstofa er opin:</p>
<p>Mánudaga - föstudaga frá kl. 09:00 – 16:00</p><p>Laugardaga og sunnudaga: Lokað</p>`;
const page = `<title>HEILSULIND</title><link rel="canonical" href="${entry.url}">${hours}${hours}`;
const terms = `<title>General Terms &amp; Information</title><link rel="canonical" href="${entry.extraUrl}">
<p>Hotel Selfoss Spa: Open from 12:00 PM – 8:00 PM every day. Booking is required.</p>`;
const run = (snapshot, a, b, now) => refreshNordicCatalogue(snapshot, {now,report() {},
  fetchImpl:async url => new Response(url === entry.url ? a : b, {headers:{"content-type":"text/html"}})});

test("Riverside Spa only publishes agreed weekend hours, retaining booking and holiday safeguards", async () => {
  const snapshot = {...catalogue,cardThumbnails:undefined,facilities:[spa]};
  const now = new Date("2026-12-12T10:00:00Z");
  const result = await run(snapshot,page,terms,now);
  const section = result.facilities[0].sections[0];
  const [group] = section.hours;
  assert.equal(section.reservationOnly,true);
  assert.equal(group.facilityOnly,true);
  assert.equal(section.sources.specialHours.url,entry.extraUrl);
  const read = date => hoursFor(section,group,date);
  for (const date of ["2026-12-12","2026-12-13"]) assert.deepEqual(read(date),[{start:720,end:1200}]);
  for (const date of ["2026-12-14","2026-12-26","2027-01-01","2027-02-06"]) assert.equal(read(date),null);
  assert.equal(entry.destination(spa,{...section,reservationOnly:false}),false);
  assert.equal(entry.owns({hours:[{label:"Independent programme"}]}),false);
  assert.throws(() => entry.parse(page,{url:entry.url,checkedAt:"2027-02-01T10:00:00Z"},spa.id,terms));

  for (const [a,b] of [[page.replace("12:00-20:00","10:00-20:00"),terms],
    [page,terms.replace("Booking is required.", "Walk-in only.")], [page,""],
    [page + "<p>Lokað vegna viðhalds</p>",terms], [page,terms + "<p>Christmas hours</p>"]]) {
    const changed = await run(result,a,b,new Date("2026-12-12T11:00:00Z"));
    assert.deepEqual(changed.facilities,result.facilities);
  }
});

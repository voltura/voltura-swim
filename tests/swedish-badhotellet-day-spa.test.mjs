import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { availability } from "../src/availability.ts";

const venue = venues.find(v => v.id === "badhotellet-tranas-spa");
const day = "2026-12-12", stamp = day + "T04:56:56.409Z";
const guest = "https://badhotellet.com/valkommen-till-badhotellet/";
const id = "964ca56c-3a1c-4d62-b142-335548514040";
const card = '<div class="wp-block-media-text__content"><p><strong>Dagspa</strong></p><p>Entré till SPA<br>Fri tillgång till gym</p>' +
  "<p>I Förmiddag kl 10.00-13.00<br>fredag 795 kr<br>lördag 795 kr<br>Eftermiddag" +
  "<br>tisdag/onsdag/torsdag 695 kr (kl- 16-19)<br>fredag 895 kr (kl. 17-20)</p>" +
  '<p>I vårt SPA är det 15-årsgräns</p><a href="https://bokning.badhotellet.com/R#'+id+'">BOKA</a></div>';
const page = '<link rel="canonical" href="' + venue.hoursUrl + '"><main><h1>Dagspapaket</h1>' +
  '<div class="wp-block-media-text__content"><p><strong>Pensionärstisdag</strong></p><p>tisdag/onsdag/torsdag 695 kr (kl- 06-23)</p></div>' +
  card + "</main>";
const proof = '<link rel="canonical" href="' + venue.hoursCalendarUrl + '"><main><h1>Dagspa på Badhotellet</h1></main>';
const facts = "<main><h1>Badhotellets spa</h1></main>";
const priorPhoto = { ...venue.photoSources[0].images[0], source: venue.factsUrl, publisher: "Badhotellet", cover: true };
const guestSeed = { id: venue.id, sections: [{
  id: venue.id, hours: [{ label: "Spa", kind: "swim", week: Array(7).fill([{ start:360,end:1320 }]), source: { url:guest,checkedAt:stamp } }],
  exceptions: [], holidays: [], schedules: [], notices: [], pools: [], photos: [priorPhoto], amenities: {},
  visit: { notes: ["Tidigare oberoende besöksuppgift."], links: [] }, sources: { hours: { url:guest,checkedAt:stamp } },
}]};
const parse = (main = page, booking = proof) =>
  parseRegistered(venue, main, facts, day, stamp, undefined, undefined, booking);

test("Badhotellet publishes only independently confirmed standard day-spa package hours", () => {
  const facility = parse(), section = facility.sections[0];
  const clock = (start,end) => ({start,end,restricted:true,publicBookable:true});
  assert.deepEqual(section.hours[0].week, [null,[clock(960,1140)],[clock(960,1140)],[clock(960,1140)],
    [clock(600,780),clock(1020,1200)],[clock(600,780)],null]);
  assert.equal(section.reservationOnly,true);
  assert.equal(availability(facility,new Date(stamp),true).kind,"booking");
  assert.deepEqual(section.exceptions,[]);
  for (const [main, book] of [
    [page.replace(venue.hoursUrl,guest),proof],
    [page.replace(id,"different-product"),proof],
    [page.replace(card,card+card),proof],
    [page.replace("tisdag/onsdag/torsdag 695 kr (kl- 16-19)","tisdag/onsdag 695 kr (kl- 16-19)"),proof],
    [page,proof.replace(venue.hoursCalendarUrl,"https://bokning.badhotellet.com/sv/extras/other")],
    [page,proof.replace("Dagspa på Badhotellet","Övernattning på Badhotellet")],
  ]) assert.throws(() => parse(main,book), /Badhotellet/);
});

async function replay(missing, prior, at = stamp, docs = new Map([
  [venue.hoursUrl,page],[venue.factsUrl,facts],[venue.hoursCalendarUrl,proof],
])) {
  const result = await importRegistered(async url => {
    if(url===missing || !docs.has(url))throw Error("offline");
    return docs.get(url);
  }, async (_name, read) => {
    try { return await read(); } catch { return undefined; }
  }, prior && { facilities: [prior] }, at, day);
  return result.find(f => f.id===venue.id);
}

test("Badhotellet preserves only the newly verified package on failure, never obsolete hotel-guest hours", async () => {
  const first = await replay(undefined,guestSeed);
  assert.ok(first.sections[0].hours[0].week[1][0].publicBookable);
  assert.deepEqual(await replay(undefined,guestSeed),first);
  for(const missing of [venue.hoursUrl,venue.hoursCalendarUrl]){
    const later = day + "T05:10:00Z";
    const stale = (await replay(missing,guestSeed,later)).sections[0];
    assert.deepEqual(stale.sources.hours,{url:venue.hoursUrl,checkedAt:""});
    assert.deepEqual(stale.hours,[]);
    assert.deepEqual(stale.photos[0],priorPhoto);
    assert.ok(stale.visit.notes.includes(guestSeed.sections[0].visit.notes[0]));
    const retained = (await replay(missing,first,later)).sections[0];
    assert.deepEqual(retained.sources.hours,first.sections[0].sources.hours);
    assert.deepEqual(retained.hours,first.sections[0].hours);
    assert.deepEqual(retained.photos,first.sections[0].photos);
  }
});

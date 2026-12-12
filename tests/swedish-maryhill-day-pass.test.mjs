import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { availability } from "../src/availability.ts";

const venue = venues.find(v => v.id === "maryhill-estate-pool-club");
const day = "2026-12-12", stamp = day + "T05:56:22.234Z";
const oldHours = { url: venue.url, checkedAt: day + "T05:38:00Z" };
const property = "<p>Pool Club öppet från 08:00–23:00</p>";
const card = '<div class="fusion-text"><p>Morgonpass: kl. 08:15–11:15<br>Dagspass: kl. 11:30–14:30<br>' +
  'Kvällpass: kl. 19:00–22:00</p><p>Bokningsbart i mån av plats — gäller alla dagar i veckan.</p></div>';
const page = '<link rel="canonical" href="' + venue.url + '"><main><p>besök endast över dagen</p>' + property + card + "</main>";
const proof = '<link rel="canonical" href="' + venue.hoursCalendarUrl + '"><main><h1>Pool Club Day Pass</h1></main>';
const priorCover = { ...venue.photoSources[0].images[0], source: venue.photoSources[0].url, publisher: "Maryhill Estate", cover: true };
const guestSeed = { id: venue.id, sections: [{
  id: venue.id, hours: [{ label: "Pool Club", kind: "swim", week: Array(7).fill([{ start:480,end:1380 }]), source:oldHours }],
  exceptions: [], holidays: [], schedules: [], notices: [], pools: [], photos: [priorCover], amenities: {},
  visit: { notes: ["Tidigare oberoende besöksuppgift."], links: [] }, sources: { hours: oldHours },
}]};
const parse = (main = page, booking = proof) => parseRegistered(venue, main, main, day, stamp, undefined, undefined, booking);

test("Maryhill day passes publish three independent booked periods, never property hours", () => {
  const facility = parse(), section = facility.sections[0];
  const clock = (start,end) => ({start,end,restricted:true,publicBookable:true});
  assert.deepEqual(section.hours[0].week, Array.from({length:7},()=>[clock(495,675),clock(690,870),clock(1140,1320)]));
  assert.equal(availability(facility,new Date(stamp),true).kind,"booking");
  for (const [main, book] of [
    [page.replace(card,""),proof],
    [page.replace(card,card+card),proof],
    [page,proof.replace("Pool Club Day Pass","Not Pool Club Day Pass")],
    [page,proof.replace(venue.hoursCalendarUrl,"https://booking.maryhillestate.com/sv/extras/other")],
  ]) assert.throws(() => parse(main,book), /Maryhill/);
});

async function replay(missing, prior, at = stamp) {
  const docs = new Map([[venue.url,page],[venue.hoursCalendarUrl,proof]]);
  const result = await importRegistered(async url => {
    if(url===missing || !docs.has(url))throw Error("offline");
    return docs.get(url);
  }, async (_name, read) => {
    try { return await read(); } catch { return undefined; }
  }, prior && { facilities: [prior] }, at, day);
  return result.find(f => f.id===venue.id);
}

test("Maryhill outage preserves verified same-URL day-pass hours but not obsolete property hours", async () => {
  const first = await replay(undefined,guestSeed);
  assert.deepEqual(await replay(undefined,guestSeed),first);
  for(const missing of [venue.url,venue.hoursCalendarUrl]){
    const later = day + "T06:10:00Z";
    const stale = (await replay(missing,guestSeed,later)).sections[0];
    assert.deepEqual(stale.sources.hours,{url:venue.url,checkedAt:""});
    assert.deepEqual(stale.hours,[]);
    assert.deepEqual(stale.photos[0],priorCover);
    const retained = (await replay(missing,first,later)).sections[0];
    assert.deepEqual(retained.sources.hours,first.sections[0].sources.hours);
    assert.deepEqual(retained.hours,first.sections[0].hours);
    assert.deepEqual(retained.photos,first.sections[0].photos);
  }
});

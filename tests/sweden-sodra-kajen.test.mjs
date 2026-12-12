import { test } from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import photos from "../data/reviewed-photos.json" with { type: "json" };
import prices from "../data/admission-sources.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { missingVenuePhotos } from "../scripts/check-new-venue-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { publicLapLengths } from "../src/model.ts";

test("Södra Kajen needs exact day-booking evidence and has an attributed exterior cover", async () => {
  const id = "scandic-sodra-kajen-wellness";
  const config = venues.find(venue => venue.id === id);
  venues.splice(0, venues.length, config);
  const stamp = "2026-12-12T13:56:04Z", later = "2026-12-12T14:26:04Z", today = "2026-12-12";
  const ranges = ["11:00–12:45", "13:00–14:45", "15:00–16:45", "17:00–18:45", "19:00–20:45"];
  const source = `<link rel="canonical" href="${config.url}"><main><h1>Wellness</h1>
   <p>Uppe på Scandic Södra Kajens wellness finns ett relaxbad.</p>
   <p>I priset ingår tillgång till hela wellnessområdet med relaxbad, fotbad, bastu och relaxrum.</p>
   <p>Pris för boende gäster</p><ul><li>200 kr</li></ul>
   <p>Pris för övriga gäster</p><ul><li>300 kr</li><li>225 kr (Scandic Friends)</li></ul>
   <h2>Bokningsbara tider</h2><p>Mån–sön</p>
   <ul>${ranges.map(range => "<li><div><p>" + range + "</p></div></li>").join("")}</ul></main>`;
  const proof = `<link rel="canonical" href="${config.hoursCalendarUrl}"><body><h1>Scandic Södra Kajen Wellness</h1>
   <p>Tänk på att du behöver boka ditt besök i förväg, även som boende på hotellet.</p></body>`;
  const safe = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };
  const fetcher = async address => {
    if (address === config.url) return source;
    if (address === config.hoursCalendarUrl) return proof;
    throw new Error("Unplanned fetch");
  };
  const read = (readSource, previous = [], when = stamp) => importRegistered(readSource, safe, { facilities: previous }, when, today);
  const first = await read(fetcher);
  assert.deepEqual(first, await read(fetcher));
  const [facility] = first, [section] = facility.sections;
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours[0].week.map(windows => windows.length), [5, 5, 5, 5, 5, 5, 5]);
  assert.ok(section.hours[0].week.flat().every(slot => slot.end - slot.start === 105 && slot.restricted && slot.publicBookable));
  assert.deepEqual(publicLapLengths(facility), []);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.amenities.relaxArea.available, true);
  assert.equal(section.amenities.hotTub.available, null);
  const sibling = async address => address === config.hoursCalendarUrl ? proof.replace("Scandic Södra Kajen Wellness", "Another hotel") : fetcher(address);
  assert.ok(!(await read(sibling))[0]?.sections[0].hours.length);
  const offline = async address => address === config.hoursCalendarUrl ? Promise.reject(new Error("offline")) : fetcher(address);
  const [lastGood] = await read(offline, first, later);
  assert.deepEqual(lastGood.sections[0].hours, section.hours);
  await refreshAdmission(first, { [id]: prices[id] }, new Map(), fetcher, safe, stamp, today);
  assert.deepEqual(section.admission[0].prices, ["Pris för övriga gäster – 300 kr"]);
  assert.deepEqual(missingVenuePhotos([], first, photos), []);
  applyReviewedPhotos(first, photos);
  assert.equal(facilityThumbnails(first).get(id).url, photos[id][0].url);
  assert.equal(gallery(facility)[0].license.name, "CC BY-SA 4.0");
});


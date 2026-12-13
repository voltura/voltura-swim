import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { parseSkjulstabastun, skjulstaSource } from "../scripts/swedish-skjulstabastun.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import registry from "../data/registered-venues.json" with {type:"json"};
import { missingVenuePhotos } from "../scripts/check-new-venue-photos.mjs";

const venue = registry.find(f => f.id === "skjulstabastun");
const source = {url:skjulstaSource,checkedAt:"2026-12-13T16:30:00Z"};
const info = (label,value) => '<div class="info-card"><div class="info-label">'+label+'</div><div class="info-value">'+value+'</div></div>';
const page = '<title>Skjulstabastun</title><p>Adress: Skjulstabastun, Skjulsta Kvarnväg, 632 29 Eskilstuna</p>'+
  '<p>Sista insläpp en timma före stängning</p><p>Vi tar emot betalning via Swish eller jämna kontanter.</p>'+
  [["Tisdag","14:00 – 19:00"],["Fredag","14:00 – 19:00"],["Sista söndagen i månaden – Mix Bastu","11:00 – 14:00"],["Entrépris","70 kr"]].map(x=>info(...x)).join("");

test("Skjulstabastun keeps drop-in, last entry, and the last-Sunday public mix distinct", ()=>{
  const section = {...parseSkjulstabastun(load(page),venue,source,"2026-12-13"),holidays:[]};
  const [swim,gate] = section.hours;
  assert.deepEqual(hoursFor(section,swim,"2026-12-15"),[{start:840,end:1140}]);
  assert.deepEqual(hoursFor(section,gate,"2026-12-15"),[{start:840,end:1080}]);
  assert.equal(publicHoursFor(section,swim,"2026-12-15")[0].end,1080);
  assert.deepEqual(hoursFor(section,swim,"2026-12-20"),[]);
  assert.deepEqual(hoursFor(section,swim,"2026-12-27"),[{start:660,end:840,note:"Mixbastu med badkläder"}]);
  assert.deepEqual(hoursFor(section,gate,"2026-12-27"),[{start:660,end:780}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-31"),[{start:660,end:840,note:"Mixbastu med badkläder"}]);
  assert.equal(hoursFor(section,swim,"2026-12-25"),null);
  assert.throws(()=>parseSkjulstabastun(load(page.replace("70 kr","Kostnad okänd")),venue,source,"2026-12-13"),/price/u);
  assert.throws(()=>parseSkjulstabastun(load(page+info("Tisdag","10:00 – 12:00")),venue,source,"2026-12-13"),/Ambiguous/u);
});

test("Skjulstabastun's credited exact image qualifies for the new venue gallery and list cover", ()=>{
  const f = {id:venue.id,operator:venue.operator,sections:[{id:venue.id,photos:[]}]};
  assert.deepEqual(missingVenuePhotos([],[f]),[]);
  applyReviewedPhotos([f]);
  const cover = facilityThumbnails([f]).get(venue.id);
  assert.equal(cover.publisher,"Eskilstuna Vykortsförening");
  assert.equal(cover.credit,"Ann-Britt Torsek");
  assert.equal(cover.license.name,"Användning med källangivelse");
  assert(gallery(f).some(photo=>photo.url===cover.url));
});

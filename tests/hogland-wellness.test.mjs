import test from "node:test";
import assert from "node:assert/strict";
import {parseRegistered} from "../scripts/registered.mjs";
import {hoglandPackagesPage,hoglandChannel,hoglandBooking} from "../scripts/hogland-wellness.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
import reviewed from "../data/reviewed-photos.json" with {type:"json"};
const venue=venues.find(v=>v.id==="hotell-hogland-wellness");
const packageOffer=(heading,id,clock)=>'<div class="e-con"><h2>'+heading+'</h2><ul><li>Entré till Wellnessavdelningen</li></ul>'+
  '<p>Följande tider är bokningsbara:<br>'+clock+'</p><a href="https://restapi.bookvisit.com/widget/widget-search-v1?channelId='+hoglandChannel+
  '&amp;standaloneAddonPackageId='+id+'">BOKA '+heading+'</a></div>';
const part=packageOffer("VARDAGSMYS MED FRUKOST","3dab7005-0674-4c2e-8479-52b0c261d7b7","Måndag till fredag kl. 08.00–13.00, med frukost mellan 06.30–09.30.<br>Lördag och söndag kl. 08.00–13.00, med frukost mellan 07.00–10.30.");
const lunch=packageOffer("VARDAGSMYS MED LUNCH","684b9b77-fa4f-4d6b-88cc-37681c491b3b","Måndag till fredag kl. 10.00–16.00, med lunch mellan 11.30–14.00.");
const deluxe=packageOffer("RELAX DELUXE","5516b52f-fd48-4198-bc62-a4f0f95a971a","Måndag till lördag 15.00 – 18.00.<br>Middagen serveras från klockan 18.00.");
const sunday=packageOffer("SÖNDAGSLYX","390f556e-4222-4913-bb50-2d55278648b2","Söndagar mellan klockan 12.00 – 21.00");
const frame='<h1>SPA PAKET</h1><a href="'+hoglandBooking+'">Paket utan logi</a>';
const page=frame+part+lunch+deluxe+sunday;
const stamp="2026-12-13T10:23:00Z";
const parse=html=>parseRegistered(venue,html,undefined,"2026-12-13",stamp);
test("Hotell Högland publishes only exact public booking packages with traceable credit and cover",()=>{
  assert.equal(venue.url,hoglandPackagesPage);
  const f=parse(page);
  const s=f.sections[0];
  assert(s.reservationOnly);
  assert.deepEqual(s.hours.map(x=>x.label),["Vardagsmys med frukost","Vardagsmys med lunch","Relax Deluxe","Söndagslyx"]);
  assert.deepEqual(s.hours[0].week[6], [{start:480,end:780,restricted:true,publicBookable:true}]);
  assert.deepEqual(s.hours[1].week[6],[]);
  assert.deepEqual(s.hours[2].week[5],[{start:900,end:1080,restricted:true,publicBookable:true}]);
  assert.deepEqual(s.hours[3].week[6],[{start:720,end:1260,restricted:true,publicBookable:true}]);
  assert.deepEqual(missingVenuePhotos([], [f], reviewed),[]);
  assert.deepEqual(missingVenuePhotos([], [f], {}),[f.id]);
});
test("Hotell Högland fails closed on a crossed booking ID or missing non-lodging evidence",()=>{
  assert.throws(()=>parse(page.replace("3dab7005-0674-4c2e-8479-52b0c261d7b7","wrong-id")),/Unverified Hotell Högland package/);
  assert.throws(()=>parse(page.replace("Paket utan logi","Hotel packages")),/Missing exact Hotell Högland/);
  assert.equal(parse(frame+lunch+deluxe+sunday).sections[0].hours.length,3);
  assert.throws(()=>parse(frame+part.replace('class="e-con"','hidden class="e-con"')),/No public Hotell Högland/);
});

test("Hotell Högland rejects wellness inclusion hidden in a different package",()=>{
  const misleading=page.replaceAll("<li>Entré till Wellnessavdelningen</li>","<li>Lunch</li><li hidden>Entré till Wellnessavdelningen</li>");
  assert.throws(()=>parse(misleading),/Unverified Hotell Högland package/);
});

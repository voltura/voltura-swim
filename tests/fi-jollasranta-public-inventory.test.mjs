import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {jollasrantaId as id,jollasrantaUrl as url,jollasrantaBooking as booking,
  jollasrantaPublicHours,jollasrantaProgramme} from "../scripts/fi-jollasranta-public-hours.mjs";
const cat=JSON.parse(fs.readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const facility=cat.facilities.find(f=>f.id===id),section=facility.sections[0];
const source={url,checkedAt:"2027-01-02T10:00:00Z"};
const owner='<title>Avanto ja sauna | Jollasranta</title><article>Exact public programme test</article>';
const product='<title>Sauna ja avanto 12 € - Moder</title><article>Public 90-minute test</article>';
const route=jollasrantaPublicHours(nordicPageFingerprint(owner,url).digest,nordicPageFingerprint(product,booking).digest);

test("Jollasranta new public booking is a distinct source-owned shore venue, not the hotel or a private booking",()=>{
  assert.equal(isCatalogue(cat),true);assert.equal(cat.facilities.filter(f=>f.id===id).length,1);
  assert.deepEqual(section.location,[60.15940698,25.08548327]);assert.match(section.address,/Matosaarenkuja 5.*Jollaksentie 89/u);
  assert.match(section.sources.location.url,/featureID=Rakennukset_piste_rekisteritiedot.23256/u);
  assert.equal(section.reservationOnly,true);assert.equal(section.nonPublicAccess,undefined);
  assert.equal(section.amenities.sauna.available,true);assert.equal(section.amenities.hotTub.available,null);
  assert.deepEqual(section.pools,[]);assert.equal(section.booking[0].url,booking);
  assert.equal(route.matches(facility,section),true);assert.equal(nordicRoute("fi",facility,new Date(source.checkedAt),false).finnish.id,id);
  for(const changed of [{location:[60.1594,25.0854]},{address:"Jollaksentie 89"},{reservationOnly:false},{website:"https://www.jollasranta.fi/saunat"},{closure:{}}])
    assert.equal(route.matches(facility,{...section,...changed}),false);
  assert.equal(route.matches({...facility,operator:"Former hotel"},section),false);
  assert.equal(cat.coverage.find(x=>x.municipalityCode==="091").status,"in review");
});
test("Jollasranta exact public programme preserves gender information, booking gate, unknown last entry and Jan 6",()=>{
  const parsed=route.parse(owner,source,id,product);
  assert.deepEqual(parsed,jollasrantaProgramme(source));
  const [swim,entry]=parsed.hours;
  for(const i of [0,1,2,3])assert.deepEqual(swim.week[i],[{start:900,end:1260,restricted:true,note:"Varaus vaaditaan; "+(i<2?"naisten vuoro":"miesten vuoro"),publicBookable:true}]);
  for(const i of [4,5,6])assert.deepEqual(swim.week[i],[]);
  assert.ok(entry.week.every(x=>x===null));
  assert.equal(hoursFor(parsed,swim,"2027-01-06","fi"),null);assert.deepEqual(hoursFor(parsed,swim,"2027-01-08","fi"),[]);
  assert.equal(route.ownsPrevious(section,parsed,new Date(source.checkedAt)),true);
  const old=structuredClone(section);old.hours[0].week[0][0].end=1200;
  assert.equal(route.ownsPrevious(old,parsed,new Date(source.checkedAt)),false);
  assert.throws(()=>route.parse(owner,{...source,checkedAt:"2027-02-01T10:00:00Z"},id,product));
  assert.throws(()=>route.parse(owner,{...source,checkedAt:"2026-12-31T12:00:00Z"},id,product));
  assert.throws(()=>route.parse(owner.replace("Exact public","Private"),source,id,product));
  assert.throws(()=>route.parse(owner,source,id,product.replace("90-minute","120-minute")));
  assert.throws(()=>route.parse(owner,source,"fi-other",product));
});
test("Jollasranta admission refresh retains exact ordinary 12 euro/90 min and never substitutes another offer",()=>{
  const parsed=route.parse(owner,source,id,product),current=structuredClone(section);
  route.applyDetails(facility,current,parsed);
  assert.equal(current.admission[0].checkedAt,source.checkedAt);
  assert.deepEqual(current.admission[0].prices,["Kertamaksu 12 € / henkilö","Kausikortti 99 € / 10 saunavuoroa"]);
  const conflict=structuredClone(section);conflict.admission[0].prices=["Independent offer"];const prior=structuredClone(conflict.admission);
  route.applyDetails(facility,conflict,parsed);assert.deepEqual(conflict.admission,prior);
});

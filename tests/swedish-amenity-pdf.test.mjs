import test from "node:test";
import assert from "node:assert/strict";
import { reviewSlot, weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { bollnasTowerReview as r, verifyBollnasTowerText, refreshSwedishPdfAmenities } from "../scripts/swedish-amenity-pdf.mjs";
import { swedishAmenityPages, refreshSwedishAmenities } from "../scripts/swedish-amenity-article.mjs";

function setup() {
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const section={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
  const sibling={...structuredClone(section),id:"other-pool"};
  const venue={id:r.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  return {venue,section,sibling};
}
const checked="2027-01-01T11:05:00Z";
const read=async (_,fn)=>fn();
test("only the current named document, exact inventory page and separate tower count",()=>{
  // Synthetic minimal text, not a copy of the publisher's PDF.
  const pages=Array(26).fill("");
  pages[0]="TFN-2024-00135; 2024-05-21 § 31; Dokumentet gäller till 2028-06-30";
  pages[14]="Bollnäs Sporthall Hedgatan 10; Simhall: I simhallen finns en stor bassäng som mäter 25 x 12 m. "+r.proof;
  assert.match(verifyBollnasTowerText(pages),/hopptorn \(3 m\) samt enmeterssvikt/u);
  for (const [i,value] of [[0,pages[0].replace("2028","2026")],[14,pages[14].replace("hopptorn","trampolin")],[14,pages[14].replace("Hedgatan 10","Annan plats")]]) {
    const changed=[...pages];changed[i]=value;assert.throws(()=>verifyBollnasTowerText(changed));
  }
  assert.throws(()=>verifyBollnasTowerText(pages.slice(1)));
});
test("actual import wrapper routes only the identified pool and never overrides contrary evidence",async()=>{
  const {venue,section,sibling}=setup();
  assert.ok(!swedishAmenityPages(venue,section,"2027-01-01").some(p=>p.url===r.url&&p.keys.includes("divingTower")));
  assert.ok(!swedishAmenityPages(venue,sibling,"2027-01-01").some(p=>p.url===r.url));
  assert.ok(!swedishAmenityPages(venue,section,"2028-07-01").some(p=>p.url===r.url));
  await refreshSwedishAmenities([venue],new Map(),assert.fail,read,checked,checked.slice(0,10));
  const evidence={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance};
  assert.deepEqual(section.amenities.divingTower,evidence);
  assert.deepEqual(sibling.amenities,{});
  const stamp="2027-01-01T15:48:00Z";
  const prior=new Map([[section.id,structuredClone(section)]]);
  await refreshSwedishPdfAmenities([venue],prior,assert.fail,read,stamp,stamp.slice(0,10));
  assert.deepEqual(section.amenities.divingTower,{available:null});
  assert.ok(section.visit.notes.some(n=>n.includes("Fast hoppplattform är därför inte verifierad")));
  assert.deepEqual(section.visit.links.map(l=>l.url),[r.url,r.website]);
  assert.deepEqual(sibling.amenities,{});
  for(const available of [true,false]){
    section.amenities.divingTower={available,source:{url:"https://pool.example/new",checkedAt:stamp}};
    await refreshSwedishPdfAmenities([venue],new Map(),assert.fail,read,stamp,stamp.slice(0,10));
    assert.equal(section.amenities.divingTower.available,available);
  }
  for(const available of [true,false]){
    const independent={available,source:{url:"https://pool.example/new",checkedAt:"2027-01-01T15:40:00Z"},validTo:"2027-02-01",guidance:"New independent equipment review."};
    section.amenities.divingTower=evidence;
    const previous={...structuredClone(section),amenities:{divingTower:independent}};
    await refreshSwedishPdfAmenities([venue],new Map([[section.id,previous]]),assert.fail,read,stamp,stamp.slice(0,10));
    assert.deepEqual(section.amenities.divingTower,independent);
    for(const bad of [{...previous,address:"Different venue"},{...previous,amenities:{divingTower:{...independent,validTo:"2026-12-31"}}},{...previous,amenities:{divingTower:{...independent,source:{...independent.source,checkedAt:checked}}}}]){
      section.amenities.divingTower=evidence;
      await refreshSwedishPdfAmenities([venue],new Map([[section.id,bad]]),assert.fail,read,stamp,stamp.slice(0,10));
      assert.deepEqual(section.amenities.divingTower,{available:null});
    }
  }
});

test("Storuman dated physical sauna evidence is uniquely scoped with finite expiry",async()=>{
  const {storumanSaunaReview:s,verifyStorumanSaunaText}=await import("../scripts/swedish-amenity-pdf.mjs");
  const pages=Array(12).fill("");
  pages[0]="2026-01-15 Aktivitetslista Södra Lappland våren 2026";
  pages[7]=s.proof+" simhallenstoruman Kontaktuppgifter 0951-141 50 Plats Ringvägen 2, Storuman";
  assert.match(verifyStorumanSaunaText(pages),/Bastu/u);
  for (const [i,value] of [[0,pages[0].replace("2026-01-15","2027-01-15")],[7,pages[7].replace("Bastu","Gym")],[7,pages[7].replace("0951-141 50","000-000")]]) {
    const changed=[...pages];changed[i]=value;assert.throws(()=>verifyStorumanSaunaText(changed));
  }
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=s.destination;
  const section={id:s.sectionId,name:sName,address,environment,reservationOnly,website:s.website,amenities:{}};
  const sibling={...structuredClone(section),id:"other-pool"};
  const venue={id:s.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const at="2027-01-01T11:24:00Z";
  assert.ok(swedishAmenityPages(venue,section,at.slice(0,10)).some(p=>p.url===s.url&&p.keys.includes("sauna")));
  assert.ok(!swedishAmenityPages(venue,sibling,at.slice(0,10)).some(p=>p.url===s.url));
  assert.equal(await refreshSwedishAmenities([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  const evidence={available:true,source:{url:s.url,checkedAt:s.checkedAt},validTo:s.validTo,guidance:s.guidance};
  assert.deepEqual(section.amenities.sauna,evidence);
  assert.deepEqual(sibling.amenities,{});
  const slot=weeklyReviewSlots([s.url]).get(s.url);
  let later=new Date("2027-01-04T00:00:00Z");
  while(reviewSlot(later.toISOString())!==slot)later=new Date(+later+1800000);
  const stamp=later.toISOString();
  let failed=false;
  await refreshSwedishPdfAmenities([venue],new Map([[section.id,structuredClone(section)]]),async (url,format)=>{
    assert.equal(url,s.url);assert.equal(format,"bytes");return Buffer.from("%PDF-synthetic");
  },async (_,fn)=>{await assert.rejects(fn);failed=true;},stamp,stamp.slice(0,10));
  assert.ok(failed);
  assert.deepEqual(section.amenities.sauna,evidence);
  await refreshSwedishPdfAmenities([venue],new Map(),assert.fail,read,"2027-04-01T10:00:00Z","2027-04-01");
  assert.deepEqual(section.amenities.sauna,{available:null});
});

test("Övertorneå current spring allocation proves scoped classes, not other pool access or future seasons",async()=>{
  const {overtorneaClassesReview:s,verifyOvertorneaClassesText}=await import("../scripts/swedish-amenity-pdf.mjs");
  const pages=["SCHEMA ÖVERTORNEÅ SIMHALL HT. 2026 + VT. 2027; MÅNDAG TISDAG ONSDAG TORSDAG FREDAG LÖRDAG SÖNDAG; "+s.proof+"; Vattengympa 16:00-17:00",""];
  assert.match(verifyOvertorneaClassesText(pages),/Vattengympa/u);
  for (const value of [pages[0].replace("2027","2026"),pages[0].replace("ÖVERTORNEÅ","HEDENÄSET"),pages[0].replace("Vattengympa 16:00-17:00","Motionssim 16:00-17:00")]) {
    assert.throws(()=>verifyOvertorneaClassesText([value,""]));
  }
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=s.destination;
  const section={id:s.sectionId,name:sName,address,environment,reservationOnly,website:s.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"hedenaset-simhall"};
  const venue={id:s.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const at="2027-01-01T12:18:00Z";
  assert.ok(swedishAmenityPages(venue,section,at.slice(0,10)).some(p=>p.url===s.url&&p.keys.includes("classes")));
  assert.ok(!swedishAmenityPages(venue,sibling,at.slice(0,10)).some(p=>p.url===s.url));
  assert.equal(await refreshSwedishAmenities([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  const evidence={available:true,source:{url:s.url,checkedAt:s.checkedAt},validTo:s.validTo,guidance:s.guidance};
  assert.deepEqual(section.amenities.classes,evidence);
  assert.deepEqual(sibling.amenities.classes,{available:null});
  const slot=weeklyReviewSlots([s.url]).get(s.url);
  let later=new Date("2027-01-04T00:00:00Z");
  while(reviewSlot(later.toISOString())!==slot)later=new Date(+later+1800000);
  const stamp=later.toISOString();
  let failed=false;
  await refreshSwedishPdfAmenities([venue],new Map([[section.id,structuredClone(section)]]),async (url,format)=>{
    assert.equal(url,s.url);assert.equal(format,"bytes");return Buffer.from("%PDF-synthetic");
  },async (_,fn)=>{await assert.rejects(fn);failed=true;},stamp,stamp.slice(0,10));
  assert.ok(failed);
  assert.deepEqual(section.amenities.classes,evidence);
  await refreshSwedishPdfAmenities([venue],new Map(),assert.fail,read,"2027-06-01T10:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Östra named recurring association water exercise is scoped and expires without spring availability assumptions",async()=>{
  const {ostraJokkmokkClassesReview:s,verifyOstraJokkmokkClassesText}=await import("../scripts/swedish-amenity-pdf.mjs");
  const pages=Array(8).fill("");
  pages[0]="Aktivitetskatalog Jokkmokk Höstterminen 2026";
  pages[4]="Nivå 2 Aktiviteterna är bra lämpade för FaR deltagare i aktörernas ordinarie utbud. Alla ledare är inte FaR-utbildade. Nivå 3 Fysisk aktivitet på egen hand.";
  pages[5]=s.proof+"; Motionsim 3";
  assert.match(verifyOstraJokkmokkClassesText(pages),/Östra simhallen/u);
  for (const [i,value] of [[0,pages[0].replace("2026","2025")],[4,pages[4].replace("Alla ledare","Deltagare")],[5,pages[5].replace("Östra simhallen","Kaitumgården")],[5,pages[5].replace("Vattengympa 2","Vattengympa 3")]]) {
    const changed=[...pages];changed[i]=value;assert.throws(()=>verifyOstraJokkmokkClassesText(changed));
  }
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=s.destination;
  const section={id:s.sectionId,name:sName,address,environment,reservationOnly,website:s.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"kaitumbadet"};
  const venue={id:s.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const at="2027-01-01T12:18:00Z";
  assert.ok(swedishAmenityPages(venue,section,at.slice(0,10)).some(p=>p.url===s.url&&p.keys.includes("classes")));
  assert.ok(!swedishAmenityPages(venue,sibling,at.slice(0,10)).some(p=>p.url===s.url));
  assert.equal(await refreshSwedishAmenities([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  const evidence={available:true,source:{url:s.url,checkedAt:s.checkedAt},validTo:s.validTo,guidance:s.guidance};
  assert.deepEqual(section.amenities.classes,evidence);
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSwedishPdfAmenities([venue],new Map(),assert.fail,read,"2027-04-01T10:00:00Z","2027-04-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Huaröd two ordinary pools use only exact municipal plan edition and destination",async()=>{
  const {huarodPool156Review:r,verifyHuarodPool156Text}=await import("../scripts/swedish-amenity-pdf.mjs");
  const pages=Array(46).fill("");pages[0]="Anläggningsplan idrottsanläggningar 2025-2034";
  pages[36]="De kommunala friluftsbaden innehåller följande faciliteter: "+r.proof;
  assert.ok(verifyHuarodPool156Text(pages).includes(r.proof));
  assert.throws(()=>verifyHuarodPool156Text(pages.slice(1)));
  const changed=[...pages];changed[36]=changed[36].replace("Huarödsbadet","Annat bad");assert.throws(()=>verifyHuarodPool156Text(changed));
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const section={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{hotTub:{available:null}}};
  const sibling={...structuredClone(section),id:"other-pool",amenities:{hotTub:{available:true}}};
  const venue={id:r.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const stamp="2027-01-02T12:20:00Z";
  assert.ok(swedishAmenityPages(venue,section,stamp.slice(0,10)).some(p=>p.url===r.url));
  assert.ok(!swedishAmenityPages(venue,sibling,stamp.slice(0,10)).some(p=>p.url===r.url));
  await refreshSwedishPdfAmenities([venue],new Map(),assert.fail,read,stamp,stamp.slice(0,10));
  assert.equal(section.amenities.hotTub.available,false);assert.equal(sibling.amenities.hotTub.available,true);
});

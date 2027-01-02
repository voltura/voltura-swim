import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ronolaYogaTickets,retiredRonolaYogaTickets } from "../scripts/fi-ronola-yoga-ticket.mjs";
import { applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { retirePanoramaSavottaProgramme,restorePanoramaLabel } from "../scripts/fi-panorama-identity134.mjs";
const at="2027-01-02T05:30:00Z";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
function site(item){
  const facility=structuredClone(seed.facilities.find(f=>f.id===item.section));
  const section=facility.sections[0];
  Object.assign(facility,{name:item.owner,operator:item.operator});
  Object.assign(section,{name:item.name});
  if(item.address===null)delete section.address;
  else section.address=item.address;
  section.amenities.classes={available:true,source:{url:item.website,checkedAt:"2026-12-13T12:00:00.000Z"}};
  section.admission=[{...item.updated[0],url:item.url,checkedAt:"2027-01-01T16:45:31.358Z"}];
  return {facility,section,catalogue:{market:"fi",facilities:[facility]}};
}
test("Retired Savotta package is never reinstalled under either exact Panorama alias",()=>{
  assert.equal(ronolaYogaTickets.length,0);
  assert.equal(retiredRonolaYogaTickets.length,2);
  for(const item of retiredRonolaYogaTickets){
    const {facility,section,catalogue}=site(item);
    assert.deepEqual(item.updated[0].prices,["Jooga + sauna 45 € / henkilö (2 h)"]);
    assert.ok(!finnishTicketPages("fi",facility,at,true).some(p=>p.item.url===item.url));
    assert.equal(retirePanoramaSavottaProgramme(catalogue,"2027-01-02T02:14:04.566Z"),false);
    const sauna=structuredClone(section.amenities.sauna),relax=structuredClone(section.amenities.relaxArea);
    assert.equal(retirePanoramaSavottaProgramme(catalogue,at),true);
    assert.deepEqual(section.admission,[]);
    assert.deepEqual(section.amenities.classes,{available:null});
    assert.deepEqual(section.amenities.sauna,sauna);
    assert.deepEqual(section.amenities.relaxArea,relax);
    assert.match(section.visit.notes.at(-1),/erillistä Savottasaunaa/);
    assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
    assert.equal(retirePanoramaSavottaProgramme(catalogue,at),false);
  }
});
test("Exact withdrawal preserves newer independent evidence and different destination",()=>{
  for(const item of retiredRonolaYogaTickets){
    const {facility,section,catalogue}=site(item);
    for(const field of ["operator","name","municipalityCode"]){
      const mutated=site(item);mutated.facility[field]="wrong";
      assert.equal(retirePanoramaSavottaProgramme(mutated.catalogue,at),false);
    }
    const original=structuredClone(section);
    section.location=[67,24];
    assert.equal(retirePanoramaSavottaProgramme(catalogue,at),false);
    section.location=original.location;
    const independentlyVerified={title:"Different offer",prices:["100 €"],terms:[],url:"https://example.org/",checkedAt:at};
    section.admission.push(independentlyVerified);
    const newClass={available:true,source:{url:"https://example.org/",checkedAt:at}};
    section.amenities.classes=newClass;
    assert.equal(retirePanoramaSavottaProgramme(catalogue,at),true);
    assert.deepEqual(section.admission,[independentlyVerified]);
    assert.deepEqual(section.amenities.classes,newClass);
    assert.equal(facility.id,item.section);
  }
});

test("Restore exact renamed Panorama seed alias, never change actual original or independent location",()=>{
  const seedF=seed.facilities.find(f=>f.id==="fi-panoraamasauna-kolari");
  assert.equal(seedF.name,"Panoraamasauna");
  assert.equal(seedF.sections[0].name,"Panoraamasauna");
  assert.equal(seedF.sections[0].address,undefined);
  assert.deepEqual(seedF.sections[0].amenities.classes,{available:null});
  const old=site(retiredRonolaYogaTickets[0]),s=old.section,f=old.facility;
  const independent={title:"Independent link",url:"https://example.org/"};
  s.booking=[{title:"Varaa sauna",url:"https://www.ronola.fi/"},independent];
  assert.equal(restorePanoramaLabel(old.catalogue,at),true);
  assert.equal(f.name,"Panoraamasauna");assert.equal(s.name,f.name);
  assert.equal(s.address,undefined);assert.deepEqual(s.location,[67.52864,24.12846]);
  assert.deepEqual(s.booking,[independent]);assert.equal(restorePanoramaLabel(old.catalogue,at),false);
  const mismatch=site(retiredRonolaYogaTickets[0]);mismatch.section.address="Different address";
  assert.equal(restorePanoramaLabel(mismatch.catalogue,at),false);
});

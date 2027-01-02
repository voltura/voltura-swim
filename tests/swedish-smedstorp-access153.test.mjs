import test from "node:test";import assert from "node:assert/strict";
import {smedstorpAccess153Review as r,verifySmedstorpAccess153Text,refreshSwedishPdfAmenities} from "../scripts/swedish-amenity-pdf.mjs";
import {swedishAmenityPages} from "../scripts/swedish-amenity-article.mjs";
test("Smedstorp exact dated municipal renovation evidence",()=>{
 const pages=Array(11).fill("");pages[3]="Smedstorpsbadet har totalrenoverats; nya byggnader i modulform som även rymmer en offentlig toalett; "+r.proof;
 assert.match(verifySmedstorpAccess153Text(pages),/tillgänglighetsanpassad/u);
 for(const wrong of ["Smedstorpsbadet","nya byggnader","tillgänglighetsanpassad"]){const copy=[...pages];copy[3]=copy[3].replace(wrong,"Annan");assert.throws(()=>verifySmedstorpAccess153Text(copy));}
 assert.throws(()=>verifySmedstorpAccess153Text(pages.slice(1)));
});
test("Smedstorp adaptation only for the exact existing outdoor site",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:false}}},other={...structuredClone(s),id:"other"};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,other]},old=structuredClone(f);
 const stamp="2027-01-02T10:46:00Z";
 assert.ok(swedishAmenityPages(f,s,"2027-01-02").some(p=>p.url===r.url));
 assert.ok(!swedishAmenityPages(f,other,"2027-01-02").some(p=>p.url===r.url));
 assert.ok(!swedishAmenityPages(f,s,"2027-06-01").some(p=>p.url===r.url));
 await refreshSwedishPdfAmenities([f],new Map(),assert.fail,async(_,fn)=>fn(),stamp,"2027-01-02");
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,r.url);
 delete s.amenities.accessible;assert.deepEqual(f,old);
 s.address="Wrong";await refreshSwedishPdfAmenities([f],new Map(),assert.fail,async(_,fn)=>fn(),stamp,"2027-01-02");assert.equal(s.amenities.accessible,undefined);
});

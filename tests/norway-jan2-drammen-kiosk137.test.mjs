import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {drammenKiosk137 as r,applyDrammenKiosk137 as apply} from "../scripts/norwegian-drammen-kiosk137.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const origin=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:origin,section:origin.sections[0]},at="2027-01-02T07:00:00Z";
function fixture(){const f=structuredClone(origin),s=f.sections[0];s.amenities.cafe={available:false,source:{url:r.url,checkedAt:"2026-12-30T04:22:53.767Z"}};return [f,s];}
test("Drammensbadet limited kiosk does not change exact prior cafe false, closure or swimming facts",()=>{
 const [f,s]=fixture(),prior=structuredClone(s);
 assert.equal(apply("no",f,s,entry,at),true);assert.ok(s.visit.notes.includes(r.note));assert.ok(s.visit.links.some(l=>l.url===r.decision.url));assert.deepEqual({...s,visit:prior.visit},prior);
 assert.equal(apply("no",f,s,entry,at),false);
 for(const variant of ["other positive","other false source","early","expired","location"]){const [f,s]=fixture();let t=at;if(variant==="other positive")s.amenities.cafe.available=true;if(variant==="other false source")s.amenities.cafe.source.url=r.website;if(variant==="early")t="2027-01-02T03:00:00Z";if(variant==="expired")t="2027-07-01T00:00:00Z";if(variant==="location")s.location=[0,0];const before=structuredClone(s);assert.equal(apply("no",f,s,entry,t),false,variant);assert.deepEqual(s,before);}
});
test("whole catalogue static projection preserves distinct café and kiosk",()=>{const c=structuredClone(seed),f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];s.amenities.cafe={available:false,source:{url:r.url,checkedAt:"2026-12-30T04:22:53.767Z"}};applyReviewedSections(c,seed,at,()=>{});validateMarketCatalogue("no",c,true);assert.equal(s.amenities.cafe.available,false);assert.ok(s.visit.notes.includes(r.note));assert.deepEqual(s.notices,entry.section.notices);});

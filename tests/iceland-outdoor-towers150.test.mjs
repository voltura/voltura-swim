import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {applyOutdoorTowers150 as apply,outdoorTowers150 as rows} from "../scripts/iceland-outdoor-towers150.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T09:45:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
for(const r of rows)test(r.sectionId+" exact outdoor deck",()=>{const {v,s,entry}=draft(r),before=structuredClone(s);assert.equal(apply("is",v,s,entry,time),true);assert.equal(s.amenities.divingTower.available,false);before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(before,s);assert.equal(apply("is",v,s,entry,time),false);const a=draft(r);applyNordicVisitorReview("is",a.v,a.s,a.entry,time);assert.equal(a.s.amenities.divingTower.available,false);});
test("rejects foreign destination, new basin, stronger evidence and expiry",()=>{for(const r of rows)for(const [mut,at,m] of [[(v,s)=>s.pools.push({kind:"leisure"}),time,"is"],[(v,s)=>s.address="Other",time,"is"],[(v,s)=>s.amenities.divingTower={available:true},time,"is"],[()=>{},"2027-01-02T09:00:00Z","is"],[()=>{},"2027-07-01T00:00:00Z","is"],[()=>{},time,"dk"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(apply(m,v,s,entry,at),false);assert.deepEqual(before,s);}});

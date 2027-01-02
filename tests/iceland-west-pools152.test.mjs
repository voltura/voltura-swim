import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {applyWesternPools152 as apply,westernPools152 as rows} from "../scripts/iceland-west-pools152.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T10:20:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
const fields=r=>r.fields;
test("scoped exact three western Iceland bath inventories exclude only reviewed physical equipment",()=>{for(const r of rows){const {v,s,entry}=draft(r),before=structuredClone(s);assert.equal(apply("is",v,s,entry,time),true);for(const field of fields(r)){assert.equal(s.amenities[field].available,false);before.amenities[field]=s.amenities[field];}assert.deepEqual(before,s);assert.equal(apply("is",v,s,entry,time),false);}});
test("rejects foreign destination, new basin, and expired evidence",()=>{for(const r of rows)for(const [mut,at,m] of [[(v,s)=>s.pools.push({kind:"leisure"}),time,"is"],[(v,s)=>s.address="Other",time,"is"],[()=>{},"2027-01-02T09:30:00Z","is"],[()=>{},"2027-07-01T00:00:00Z","is"],[()=>{},time,"dk"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(apply(m,v,s,entry,at),false);assert.deepEqual(before,s);}});
test("preserves stronger live facts and visitor review entrypoint",()=>{for(const r of rows){const {v,s,entry}=draft(r),known={available:true,source:{url:r.website,checkedAt:time}};s.amenities.gym=known;assert.equal(apply("is",v,s,entry,time),true);assert.deepEqual(s.amenities.gym,known);const a=draft(r);applyNordicVisitorReview("is",a.v,a.s,a.entry,time);for(const field of fields(r))assert.equal(a.s.amenities[field].available,false);}});

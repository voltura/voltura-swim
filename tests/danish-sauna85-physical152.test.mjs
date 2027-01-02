import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applySauna85Physical152 as apply,sauna85Physical152 as rows} from "../scripts/danish-sauna85-physical152.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T10:20:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
const fields=r=>r.slug==="nexoe"?["gym","hotTub"]:["gym","hotTub","divingTower"];
test("scoped exact three sauna inventories exclude only reviewed physical equipment",()=>{for(const r of rows){const {v,s,entry}=draft(r),before=structuredClone(s);assert.equal(apply("dk",v,s,entry,time),true);for(const field of fields(r)){assert.equal(s.amenities[field].available,false);before.amenities[field]=s.amenities[field];}assert.deepEqual(before,s);assert.equal(apply("dk",v,s,entry,time),false);}});
test("rejects foreign destination, new basin, and expired evidence",()=>{for(const r of rows)for(const [mut,at,m] of [[(v,s)=>s.pools.push({kind:"leisure"}),time,"dk"],[(v,s)=>s.address="Other",time,"dk"],[()=>{},"2027-01-02T09:30:00Z","dk"],[()=>{},"2027-07-01T00:00:00Z","dk"],[()=>{},time,"is"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(apply(m,v,s,entry,at),false);assert.deepEqual(before,s);}});
test("preserves stronger live facts and visitor review entrypoint",()=>{for(const r of rows){const {v,s,entry}=draft(r),known={available:true,source:{url:r.website,checkedAt:time}};s.amenities.gym=known;assert.equal(apply("dk",v,s,entry,time),true);assert.deepEqual(s.amenities.gym,known);const a=draft(r);applyNordicVisitorReview("dk",a.v,a.s,a.entry,time);for(const field of fields(r))assert.equal(a.s.amenities[field].available,false);}});

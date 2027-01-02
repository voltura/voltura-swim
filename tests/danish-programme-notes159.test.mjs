import test from "node:test";import assert from "node:assert/strict";
import dk from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import is from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {programme159 as reviews,applyProgramme159 as apply} from "../scripts/nordic-programme-notes159.mjs";
const now="2027-01-02T13:42:00Z";
for(const r of reviews)test(r.sectionId+" scoped visitor note never creates a general temperature or admission",()=>{
 const seed=r.sectionId.startsWith("dk")?dk:is,f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply(r.sectionId.slice(0,2),v,s,entry,now),true);assert.equal(apply(r.sectionId.slice(0,2),v,s,entry,now),false);
 before.visit.notes.push(r.note);before.visit.links.push({url:r.url,title:r.linkTitle});assert.deepEqual(s,before);
 const other=structuredClone(f);other.sections[0].address="Wrong";const original=structuredClone(other);assert.equal(apply(r.sectionId.slice(0,2),other,other.sections[0],entry,now),false);assert.deepEqual(other,original);
 assert.equal(apply(r.sectionId.slice(0,2),v,s,entry,r.until),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {erritsoePool135Review as r,erritsoePool135Tuple,recordErritsoePool135,readErritsoePool135} from "../scripts/danish-erritsoe-pool135.mjs";
const at="2027-01-02T06:00:00Z";
const f=seed.facilities.find(x=>x.id===r.sectionId),s=f.sections.find(x=>x.id===r.sectionId);
test("Erritsø complete ordinary physical inventory supports narrow separate warm whirlpool absence only",async()=>{
 const source={url:r.url,checkedAt:r.checkedAt};
 assert.equal(createHash("sha256").update(JSON.stringify(erritsoePool135Tuple)).digest("hex"),r.digest);
 const section=structuredClone(s),expected=structuredClone(s);
 expected.amenities.hotTub={available:false,source,validTo:r.validTo,guidance:r.amenityGuidance.hotTub};
 assert.equal(recordErritsoePool135(section,r,source,at),true);
 assert.deepEqual(section,expected);
 assert.equal(recordErritsoePool135(section,r,source,at),false);
 for(const edit of [x=>x.address+="X",x=>x.pools.push({name:"Another pool"}),x=>x.amenities.hotTub={available:true},x=>x.pools[0].length=20]){
  const d=structuredClone(s);edit(d);const before=structuredClone(d);
  assert.equal(recordErritsoePool135(d,r,source,at),false);assert.deepEqual(d,before);
 }
 assert.equal(recordErritsoePool135(structuredClone(s),r,source,r.until),false);
 await assert.rejects(readErritsoePool135("https://example.org/",async()=>{throw Error("unexpected fetch")}),/Wrong Erritsø/);
 await assert.rejects(readErritsoePool135(r.url,async()=>new Response("<html><title>Changed</title><body>Wrong</body></html>",{status:200,headers:{"content-type":"text/html"}})));
});

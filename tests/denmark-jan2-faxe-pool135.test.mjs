import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {faxePool135Review as r,faxePool135Tuple,recordFaxePool135,readFaxePool135} from "../scripts/danish-faxe-pool135.mjs";
const at="2027-01-02T06:00:00Z";
const f=seed.facilities.find(x=>x.id===r.sectionId),s=f.sections.find(x=>x.id===r.sectionId);
test("Faxe complete ordinary physical inventory supports narrow separate warm whirlpool absence only",async()=>{
 const source={url:r.url,checkedAt:r.checkedAt};
 assert.equal(createHash("sha256").update(JSON.stringify(faxePool135Tuple)).digest("hex"),r.digest);
 const section=structuredClone(s),expected=structuredClone(s);
 expected.amenities.hotTub={available:false,source,validTo:r.validTo,guidance:r.amenityGuidance.hotTub};
 assert.equal(recordFaxePool135(section,r,source,at),true);
 assert.deepEqual(section,expected);
 assert.equal(recordFaxePool135(section,r,source,at),false);
 for(const edit of [x=>x.address+="X",x=>x.pools.push({name:"Another pool"}),x=>x.amenities.hotTub={available:true},x=>x.pools[0].length=20]){
  const d=structuredClone(s);edit(d);const before=structuredClone(d);
  assert.equal(recordFaxePool135(d,r,source,at),false);assert.deepEqual(d,before);
 }
 assert.equal(recordFaxePool135(structuredClone(s),r,source,r.until),false);
 await assert.rejects(readFaxePool135("https://example.org/",async()=>{throw Error("unexpected fetch")}),/Wrong Faxe/);
 await assert.rejects(readFaxePool135(r.url,async()=>new Response("<html><title>Changed</title><body>Wrong</body></html>",{status:200,headers:{"content-type":"text/html"}})));
});

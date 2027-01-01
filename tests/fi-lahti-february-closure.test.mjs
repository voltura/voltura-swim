import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {applyLahtiFebruaryClosure,readLahtiClosurePdf,lahtiClosureProof} from "../scripts/fi-lahti-february-closure.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-01T09:56:00Z",day="2027-02-20",id="fi-lahden-uimahalli";
function seed(){
 const c=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>["fi-lahden-uimahalli","fi-kivimaan-uimahalli","fi-nastolan-uimahalli","fi-saksalan-uimahalli"].includes(f.id));
 const f=c.facilities.find(f=>f.id===id),s=f.sections[0];return {c,f,s};
}
test("February 20 city PDF closure applies to exact Lahti hall only; no ordinary-hours or admissions rewrite",()=>{
 const {c,f,s}=seed(),before=structuredClone(s),others=structuredClone(c.facilities.filter(x=>x!==f));
 assert.equal(applyLahtiFebruaryClosure(c,"2027-01-01T09:55:00Z"),false);
 assert.equal(applyLahtiFebruaryClosure(c,at),true);
 assert.deepEqual(s.hours,before.hours);
 assert.deepEqual(s.admission,before.admission);
 assert.deepEqual(s.exceptions.filter(e=>e.from!==day),before.exceptions);
 assert.deepEqual(s.exceptions.filter(e=>e.from===day).map(({kind,intervals})=>[kind,intervals]),[["swim",[]],["entry",[]]]);
 assert.deepEqual(s.sources.hoursSupplement,{url:lahtiClosureProof.url,checkedAt:lahtiClosureProof.checkedAt});
 assert.deepEqual(c.facilities.filter(x=>x!==f),others);assert.ok(isCatalogue(c));
 assert.equal(applyLahtiFebruaryClosure(c,at),false);
 assert.equal(applyLahtiFebruaryClosure(c,"2027-02-21T00:00:00Z"),true);
 assert.deepEqual(s,before);
});
test("preserves newer explicit Feb20 source, unrelated supplement, incorrect site, and other exact exceptions",()=>{
 for(const change of [s=>s.exceptions.push({from:day,to:day,kind:"swim",intervals:[{start:660,end:900}]}),
  s=>s.sources.hoursSupplement={url:"https://example.invalid/newer",checkedAt:at},
  s=>s.location=[0,0],s=>s.hours.forEach(h=>{h.validTo="2027-02-18"}),s=>s.sources.hours.checkedAt="2027-01-01T11:00:00Z"]){
  const {c,s}=seed();change(s);const before=structuredClone(s);
  assert.equal(applyLahtiFebruaryClosure(c,at),false);assert.deepEqual(s,before);
 }
});
test("live exact municipality PDF verifies hash, date and public hall column",{skip:process.env.VOLTURA_LIVE_FI_LAHTI_FEB20!=="1"},async()=>{
 assert.equal(await readLahtiClosurePdf(),lahtiClosureProof.digest);
 const bad=async u=>{const r=new Response("%PDF-fake",{status:200,headers:{"content-type":"application/pdf"}});Object.defineProperty(r,"url",{value:String(u)});return r;};
 await assert.rejects(readLahtiClosurePdf(bad),/Lahti PDF changed/);
});

import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {breivikbotnProgramme132Reviews as reviews,breivikbotnProgramme132Proofs as proofs,readBreivikbotnProgramme132,breivikbotnProgramme132Evidence} from "../scripts/norwegian-breivikbotn-programmes132.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
const beforeStart="2027-01-02T04:30:00Z";
const f=seed.facilities.find(f=>f.id==="no-breivikbotn-folkebad");
const hash=b=>createHash("sha256").update(b).digest("hex");
test("Breivikbotn source routes are three distinct upcoming municipal public events, not ordinary hours",async()=>{
 assert.deepEqual(reviews.map(r=>Object.keys(r.amenities)[0]),["sauna","babysim","classes"]);
 const venue=structuredClone(f),s=venue.sections[0],entry={facility:f,section:f.sections[0]};
 applyNordicVisitorReview("no",venue,s,entry,beforeStart);
 for(const r of reviews){const key=Object.keys(r.amenities)[0];s.amenities[key]={available:null};}
 const prior=structuredClone(venue);
 assert.equal(applyNordicVisitorReview("no",venue,s,entry,beforeStart),false);
 assert.deepEqual(venue,prior);
 assert.ok(nordicReviewedArticles("no",venue,beforeStart,true).every(p=>!p.rules.some(r=>r.breivikbotnProgramme132ValidTo)));
 for(const r of reviews){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  assert.equal(recordNordicVisitorFacts(s,r,source,false,beforeStart),false);
  assert.equal(recordNordicVisitorFacts({...s,address:"Another school"},r,source,false,r.from),false);
  assert.equal(recordNordicVisitorFacts(s,r,{url:"https://another.invalid",checkedAt:r.checkedAt},false,r.from),false);
  const bytes=Buffer.from(JSON.stringify(proofs[r.url]));assert.equal(hash(bytes),r.digest);
  await assert.rejects(readBreivikbotnProgramme132("https://other.invalid",()=>assert.fail("wrong URL")));
  await assert.rejects(readBreivikbotnProgramme132(r.url,()=>assert.fail("not live")));
  assert.throws(()=>breivikbotnProgramme132Evidence(r.url,{title:"Changed event"}),/Changed/);
  const page=nordicReviewedArticles("no",venue,r.from,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readBreivikbotnProgramme132);
  assert.throws(()=>applyNordicReviewedArticle(page,s,bytes,beforeStart));
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed event"),r.from));
  assert.equal(recordNordicVisitorFacts(s,r,source,false,r.from),true);
  prior.sections[0].amenities[key]={available:true,source,validTo:r.breivikbotnProgramme132ValidTo,guidance:r.amenityGuidance[key]};
  assert.deepEqual(venue,prior);
  assert.equal(recordNordicVisitorFacts(s,r,source,false,r.from),false);
  assert.equal(recordNordicVisitorFacts(s,r,source,false,r.until),false);
  assert.ok(!nordicReviewedArticles("no",venue,r.until,true).some(p=>p.rules.includes(r)));
  assert.equal(documentedAmenity(s,key,key==="babysim"?"2027-02-01":"2027-01-12").available,null);
  if(key==="babysim"){assert.equal(documentedAmenity(s,key,"2027-01-12").available,true);assert.equal(proofs[r.url].length,3);}
  const independent=structuredClone(s);independent.amenities[key]={available:false,source:{url:"https://example.invalid",checkedAt:r.checkedAt}};
  const before=structuredClone(independent);
  assert.equal(recordNordicVisitorFacts(independent,r,source,false,r.from),false);assert.deepEqual(independent,before);
 }
});

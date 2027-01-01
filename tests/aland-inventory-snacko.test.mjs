import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {alandInventoryReviews,snackoVisitorReview,snackoSaunaTicket,readAlandInventory,readSnackoSaunaTicket} from "../scripts/aland-inventory-snacko.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const at="2026-12-31T16:03:00.000Z";
const rules=[...alandInventoryReviews,snackoSaunaTicket];
const site=rule=>structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));
const pageFor=(rule,facility=site(rule))=>nordicReviewedArticles("ax",facility,at,true).find(page=>page.rules.includes(rule));
test("dated accessibility inventories and the sauna admission only apply to exact Åland destinations",async()=>{
  for(const rule of rules){const f=site(rule),[s]=f.sections,p=pageFor(rule,f);assert.ok(p,rule.sectionId);const before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("unrelated"),at),/changed/);assert.deepEqual(s,before);
    f.sections[0].address="Other address";assert.equal(pageFor(rule,f),undefined);
  }
  const snapshot={...seed,facilities:rules.map(site)};
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),reviewedSeed:snapshot,canStartSource:()=>false,report:()=>{}});
  for(const rule of alandInventoryReviews){const [s]=result.facilities.find(f=>f.id===rule.sectionId).sections;assert.equal(s.amenities.accessible.available,true);assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));assert.match(s.visit.notes.join(" "),/2022/);assert.match(s.visit.notes.join(" "),/inte verifierad/);}
  const [raft]=result.facilities.find(f=>f.id===snackoSaunaTicket.sectionId).sections;assert.equal(raft.admission[0].prices[0],"Bastu (1 timme): 30 €");assert.equal(raft.reservationOnly,true);assert.equal(raft.hours.length,site(snackoSaunaTicket).sections[0].hours.length);
  const health=await collectionHealth(result,new Date(at));for(const rule of rules)assert.equal(health.queue.some(x=>x.facility===rule.sectionId&&x.field===(rule.offer?"admission":"accessible")),false,rule.sectionId);
});
test("a removed inventory link or unrelated source cannot refresh a review",async()=>{
  const request=async url=>{const r=new Response("<html><head><title>unrelated</title></head><body></body></html>",{headers:{"content-type":"text/html"}});Object.defineProperty(r,"url",{value:String(url)});return r;};
  await assert.rejects(readAlandInventory(alandInventoryReviews[0].url,request),/Missing or changed/);
  await assert.rejects(readSnackoSaunaTicket(snackoSaunaTicket.url,request),/Missing or changed/);
  await assert.rejects(readAlandInventory("https://other.example/",request),/Unknown/);
});
test("live Åland accessibility inventory links, PDFs and three sauna booking links verify exact source",{skip:process.env.ALAND_INVENTORY_LIVE!=="1"},async()=>{
  for(const rule of rules){const b=await (rule.offer?readSnackoSaunaTicket:readAlandInventory)(rule.url);assert.equal(createHash("sha256").update(b).digest("hex"),rule.digest);
    const f=site(rule),[s]=f.sections,p=pageFor(rule,f);applyNordicReviewedArticle(p,s,b,at);
    if(rule.offer){assert.equal(s.admission[0].prices[0],"Bastu (1 timme): 30 €");assert.ok(s.visit.notes.includes(rule.remainingNote));}
    else{assert.equal(s.amenities.accessible.available,true);assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));const independent=site(rule).sections[0];independent.amenities.accessible={available:false,source:{url:"https://independent.example/",checkedAt:at}};applyNordicReviewedArticle(p,independent,b,at);assert.equal(independent.amenities.accessible.available,false);}
  }
});

test("Snäckö operator dining FAQ confirms no on-site sales for the raft, preserving lodging and other facts",async()=>{
  const rule=snackoVisitorReview,f=site(rule),[s]=f.sections,checkedAt="2027-01-01T02:45:00.000Z";
  assert.equal(pageFor(rule,f),undefined);
  const p=nordicReviewedArticles("ax",f,checkedAt,true).find(page=>page.rules.includes(rule));
  assert.ok(p); assert.deepEqual(p.keys,["cafe","visitor"]); assert.deepEqual(rule.absent,["cafe"]);
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(p,s,"<html><title>Changed FAQ</title><article>Not a match</article></html>",checkedAt));
  assert.deepEqual(s,before);
  const result=await refreshNordicCatalogue({...seed,facilities:[f]},{now:new Date(checkedAt),reviewedSeed:{...seed,facilities:[f]},canStartSource:()=>false,report:()=>{}});
  const [raft]=result.facilities.find(i=>i.id===rule.sectionId).sections;
  assert.equal(raft.amenities.cafe.available,false); assert.match(raft.amenities.cafe.guidance,/glamping/i);
  assert.equal(raft.reservationOnly,true); assert.deepEqual(raft.hours,s.hours); assert.deepEqual(raft.pools,s.pools);
  assert.equal(raft.amenities.sauna.available,true);
  f.sections[0].address="Other address";assert.equal(nordicReviewedArticles("ax",f,checkedAt,true).some(page=>page.rules.includes(rule)),false);
});

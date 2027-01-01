import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {fyriCafeScope123 as r} from "../scripts/norwegian-fyri-cafe-scope123.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now="2027-01-01T23:30:00Z",before="2027-01-01T21:21:44.661Z",source={url:r.url,checkedAt:r.checkedAt};
const find=c=>c.facilities.find(f=>f.id===r.sectionId);
function priorReceipt(s){s.amenities.cafe={available:true,source:{url:r.url,checkedAt:"2027-01-01T18:15:01.485Z"}};}
test("Fýri withdraws only exact source-owned bare restaurant package claim; independent facts preserved",()=>{
  const f=structuredClone(find(seed)),s=f.sections[0];priorReceipt(s);
  for(const old of [{available:true,source:{url:"https://other.example/",checkedAt:now}},{available:false,source:{url:r.url,checkedAt:before}},{available:true,source:{url:r.url,checkedAt:before},guidance:"Independently confirmed café"}]){
    const x=structuredClone(s);x.amenities.cafe=old;const unchanged=structuredClone(x);
    assert.equal(recordNordicVisitorFacts(x,r,source),false);assert.deepEqual(x,unchanged);
  }
  const old=structuredClone(s);assert.equal(recordNordicVisitorFacts(s,r,source),true);
  old.amenities.cafe={available:null};old.visit.notes.push(r.note);old.visit.links.push({url:r.visitLinkUrl,title:r.visitLinkTitle});
  assert.deepEqual(s,old);
  assert.equal(recordNordicVisitorFacts(s,r,source),false);
  assert.ok(nordicReviewedArticles("no",f,now,true).some(p=>p.rules.includes(r)));
  assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(r)));
});
async function verify(c){
  priorReceipt(find(c).sections[0]);
  applyReviewedSections(c,seed,before);applyReviewedSections(c,seed,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(now));
  const f=find(c);
  applyNordicVisitorReview("no",f,f.sections[0],{facility:structuredClone(f),section:structuredClone(f.sections[0])},now);
  const s=f.sections[0],prior=find(old).sections[0];
  prior.amenities.cafe={available:null};prior.visit.notes.push(r.note);prior.visit.links.push({url:r.visitLinkUrl,title:r.visitLinkTitle});
  assert.deepEqual(s,prior);assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(now)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)),[]);
  assert.deepEqual([...ak].filter(k=>!bk.has(k)),[r.sectionId+"|cafe"]);
  const once=structuredClone(c);applyNordicVisitorReview("no",f,s,{facility:structuredClone(f),section:structuredClone(s)},now);assert.deepEqual(c,once);
  validateMarketCatalogue("no",c);
}
test("Fýri exact collector order reopens only the unsupported café",()=>verify(structuredClone(seed)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Fýri exact scope without unrelated change",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));

import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hillerodTowerOwner,hillerodTowerPublisher,hillerodTower,inspectHillerodTowerPages,readHillerodTower} from "../scripts/danish-hillerod-tower-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-hilleroed-svoemmehal");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.hillerodTower);
const at="2027-01-01T16:44:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections.find(s=>s.id==="dk-hilleroed-svoemmehal");for(const {field} of [hillerodTower])s.amenities[field]={available:null};return {f,s};}
function html(r){
 const title="Hillerød Svømmehal | Svømning og velvære i hjertet af Nordsjælland";
 const a=`<html><head><title>Om svømmehallen - Hillerød Svømmehal</title><link rel="canonical" href="http://hillerodsvommehal.dk/om-svommehallen/"></head><body><main><h1>Om svømmehallen</h1><p>Springbassin med en vanddybde på 4 m. Der er tre vipper på henholdsvis 1, 3 og 5 meter.</p></main></body></html>`;
 const b=`<html><head><title>${title}</title><link rel="canonical" href="${hillerodTowerPublisher}"></head><body><main><h1>${title}</h1><p>Milnersvej 37 3400 Hillerød</p><div class="swiper-slide"><picture><img src="${r.url}" alt="${title}"></picture><div>© FrederiksborgCentretFoto: VisitNordsjælland</div></div></main></body></html>`;
 return [a,b];
}
test("Hillerød exact operator and attributed official gallery photo",async()=>{
 const r=hillerodTower,[owner,publisher]=html(r);
 const verify=(a,b)=>inspectHillerodTowerPages(a,b,r.url);
 for(const digest of verify(owner,publisher))assert.match(digest,/^[a-f0-9]{64}$/u);
 for(const changed of [owner.replace("Om svømmehallen</h1>","Give Friluftsbad</h1>"),owner.replace("Springbassin","Legeland"),owner.replace("1, 3 og 5","1 og 3"),owner.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(changed,publisher));
 for(const changed of [publisher.replace("FrederiksborgCentret","Unknown publisher"),publisher.replace('<img','<img hidden'),publisher.replace('<img','<img style="display:none"'),publisher.replace("207838_Hilsvom5","wrong"),publisher.replace("Milnersvej 37 3400 Hillerød","Different pool"),publisher.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(owner,changed));
 let calls=0;
 await assert.rejects(readHillerodTower(r.url,async(url)=>{calls++;return new Response(url===hillerodTowerOwner?owner:publisher,{status:200})}),/Changed Hillerod tower articles/u);
 assert.equal(calls,2);
 await assert.rejects(readHillerodTower(hillerodTowerOwner,()=>assert.fail("Wrong source must not fetch")));
});
test("Hillerod exact fixed tower is finite physical proof only",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections.find(s=>s.id==="dk-hilleroed-svoemmehal")};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readHillerodTower);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  const wrongPrior=structuredClone(s);
  wrongPrior.amenities[key].source={url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"};
  assert.equal(recordNordicVisitorFacts(wrongPrior,r,source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections.find(s=>s.id==="dk-hilleroed-svoemmehal").amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of [hillerodTower]){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different pool";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.hillerodTower)));
});

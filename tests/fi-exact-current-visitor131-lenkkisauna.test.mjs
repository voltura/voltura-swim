import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-lenkkisauna-asikkala", before="2027-01-10T12:00:00Z",during="2027-01-11T12:00:00Z",after="2027-05-01T12:00:00Z";
test("Lenkkisauna exact spring guided gym programme not premature, no broad transfer",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(x=>x.courseValidFrom==="2027-01-11"),f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]}; s.name=review.name;s.address=review.address;s.website=review.website;s.environment=review.environment;s.reservationOnly=false;s.pools=[];s.amenities.classes={available:null};
 const prior=structuredClone(s);
 recordFinnishVisitorFacts(s,entry,before);applyFinnishVisitorFacts(cat,before);assert.equal(s.amenities.classes.available,null);
 assert.ok((await collectionHealth(cat,new Date(before))).queue.some(q=>q.section===id&&q.field==="classes"));
 for(const tamper of [{courseValidFrom:"2027-01-01"},{courseValidFrom:undefined},{digest:"wrong"},{positiveProofThrough:"2028-04-30"}]){recordFinnishVisitorFacts(s,{...entry,...tamper},during);assert.equal(s.amenities.classes.available,null);}
 for(const [key,value] of [["address","other"],["website","https://example.com"],["name","other"],["environment","outdoor"],["id","fi-other"],["reservationOnly",true],["pools",[{name:"New pool"}]]]){const old=s[key];s[key]=value;recordFinnishVisitorFacts(s,entry,during);s[key]=old;assert.equal(s.amenities.classes.available,null);}
 applyFinnishVisitorFacts(cat,during);assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.validTo,"2027-04-30");assert.equal(s.amenities.classes.source.checkedAt,entry.checkedAt);assert.match(s.amenities.classes.note,/hiihtolomaviikolla 9/);assert.ok(isCatalogue(cat));
 assert.ok(!(await collectionHealth(cat,new Date(during))).queue.some(q=>q.section===id&&q.field==="classes"));
 assert.ok((await collectionHealth(cat,new Date(after))).queue.some(q=>q.section===id&&q.field==="classes"));
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);assert.deepEqual({...s.amenities,classes:prior.amenities.classes},prior.amenities);
 const current={available:false,source:{url:"https://example.com/new",checkedAt:"2027-01-12T12:00:00Z"}};s.amenities.classes=current;recordFinnishVisitorFacts(s,entry,"2027-01-13T12:00:00Z",true);assert.deepEqual(s.amenities.classes,current);
 s.amenities.classes={available:null};recordFinnishVisitorFacts(s,entry,after,true);assert.equal(s.amenities.classes.available,null);
});

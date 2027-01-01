import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T15:18:00Z";
for(const [id,res,end,expiry,other] of [
 ["fi-uimahalli-heikinhalli",false,"2027-06-30","2027-07-01","Keskustie 27"],
 ["fi-kihnion-terapia-allas",false,"2027-06-30","2027-07-01","Kihniöntie 51"],
 ["fi-konneveden-terapia-allas",true,"2027-06-30","2027-07-01","Sirkantie 6"],
 ["fi-luumaen-palvelukeskuksen-allasosasto",false,"2027-06-30","2027-07-01","Urheilukuja 1"],
 ["fi-pietarsaaren-uimahalli",false,"2027-06-30","2027-07-01","liikunta- ja ryhmäliikuntatiloja"],
 ["fi-kaunissaaren-niemen-sauna-helsinki",false,"2027-04-30","2027-05-01","Niemen saunassa"],
 ["fi-kaunissaaren-perhesauna-helsinki",true,"2027-04-30","2027-05-01","Perhesaunassa"],
 ["fi-uunisaaren-sauna-helsinki",false,"2027-06-30","2027-07-01","Uunisaaren saunoissa"],
])test(`${id}: only exact ordinary public gym within visitor scope, recheck required`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=review.entries.find(x=>x.negativeProofThrough&&x.amenities?.gym===false);
 s.address=review.address;s.website=review.website;
 const old=structuredClone(s);
 assert.equal(Boolean(s.reservationOnly),res);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,end);assert.ok(s.amenities.gym.note.includes(other));
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date(expiry+"T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.address="Other address";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.address=old.address;
 s.reservationOnly=!res;recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.reservationOnly=old.reservationOnly;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);
});

test("Ohrasaari sauna rental scope excludes indoor gym but separate island outdoor exercise exists",async()=>{
 const id="fi-ohrasaaren-sauna-sysma",review=finnishVisitorReviews.find(r=>r.section===id),f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=review.entries.find(x=>x.negativeProofThrough&&x.amenities?.gym===false),old=structuredClone(s);
 assert.equal(s.environment,"mixed");assert.equal(s.reservationOnly,true);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");
 assert.match(s.amenities.gym.note,/ulkokuntosali/);
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.environment="outdoor";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.environment=old.environment;
 s.reservationOnly=false;recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.reservationOnly=true;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);
});

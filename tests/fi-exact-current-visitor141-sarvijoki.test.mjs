import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T09:00:00Z";
for(const [id,keys,note] of [
 ["fi-sarvijoen-maauimala",["divingTower"],/matalat terassit/]
])test(id+" exact ordinary winter sauna facilities distinct from adjacent activities and other resort facilities",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id&&r.website==="https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/sarvijoen-maauimala/"),e=review.entries.find(x=>x.scoped123Amenity&&Object.keys(x.amenities).join()===keys.join());
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;
 for(const k of keys)assert.ok(before.some(q=>q.section===id&&q.field===k));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));
 for(const k of keys){assert.equal(s.amenities[k].available,false);assert.equal(s.amenities[k].validTo,"2027-06-30");assert.equal(s.amenities[k].source.url,e.url);assert.equal(s.amenities[k].source.checkedAt,e.checkedAt);}
 assert.match(s.amenities[keys.at(-1)].note,note);
 const masked={...s.amenities};for(const k of keys){if(old.amenities[k]===undefined)delete masked[k];else masked[k]=old.amenities[k];}
 assert.deepEqual(masked,old.amenities);assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 const after=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue;
 for(const k of keys){assert.ok(!after.some(q=>q.section===id&&q.field===k));assert.ok(expired.some(q=>q.section===id&&q.field===k));}
 for(const k of keys)s.amenities[k]={available:null};
 for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment",s.environment==="indoor"?"outdoor":"indoor"],["website","https://example.org/"],["reservationOnly",!s.reservationOnly],["pools",[{name:"Other"}]]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;for(const k of keys)assert.equal(s.amenities[k].available,null);
 }
 const correctLength=s.pools[0].length;s.pools[0].length=20;recordFinnishVisitorFacts(s,e,at);s.pools[0].length=correctLength;assert.equal(s.amenities.divingTower.available,null);
 const smallLength=s.pools[1].length;s.pools[1].length=9;recordFinnishVisitorFacts(s,e,at);s.pools[1].length=smallLength;assert.equal(s.amenities.divingTower.available,null);
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(s.amenities[k].available,null);
});

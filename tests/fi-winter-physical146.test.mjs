import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T11:30:00Z";
for(const [id,key,until] of [["fi-harjanvatsan-talviuintipaikka-salo","divingTower","2027-06-30"],["fi-naarjarven-talviuintipaikka-salo","divingTower","2027-06-30"],["fi-naarjarven-talviuintipaikka-salo","relaxArea","2027-04-30"],["fi-valasrannan-talviuintipaikka","relaxArea","2027-04-30"],["fi-kalikan-talviuintipaikka","relaxArea","2027-05-31"],["fi-kakarlammen-talviuintipaikka","relaxArea","2027-05-31"]]){
 test(id+" exact named structure independent of current winter access",async()=>{
 const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.scoped125Positive&&e.amenities?.[key]);
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 if(id==="fi-harjanvatsan-talviuintipaikka-salo"){s.location=[60.432344978127496,23.59474302773553];s.sources.facts={url:"https://api.lipas.fi/v2/sports-sites/510764",checkedAt:"2026-12-31T10:57:05.889Z"};}
 if(id==="fi-naarjarven-talviuintipaikka-salo"){s.location=[60.25558667146661,23.29839385343447];s.sources.facts={url:"https://api.lipas.fi/v2/sports-sites/510770",checkedAt:"2026-12-31T10:57:05.889Z"};}
 const before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===key));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities[key].available,true);assert.equal(s.amenities[key].validTo,until);
 const back=structuredClone(s);if(before.amenities[key]===undefined)delete back.amenities[key];else back.amenities[key]=before.amenities[key];assert.deepEqual(back,before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===key));
 for(const [field,value] of [["id","other"],["address","other"],["environment","indoor"],["website","https://example.org"],["pools",[{name:"Other"}]]]){
 const next={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities[key]?.available??null,null);}
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
 });
}

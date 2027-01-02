import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:00:00Z",id="fi-tykkimaen-sauna-kouvola";
test("Tykkimäki one distinct terrace plunge physical basin only; seasonal nominal guidance retained, not continuous temperature",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.tykkimaenTerracePool139);
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 assert.equal(recordFinnishVisitorFacts(s,e,at),false);
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;assert.ok(before.some(q=>q.section===id&&q.field==="temperature"));
 assert.equal(old.pools.length,1);assert.equal(old.pools[0].swimLength,25);assert.match(old.visit.notes.join("\n"),/kesällä \+5 °C.*talvella \+39 °C/);
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));assert.deepEqual(s.pools,[...old.pools,{name:"Pulahdusallas (terassi; sama allas kesällä ja talvella)",kind:"leisure"}]);assert.deepEqual({...s,pools:old.pools},old);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue,before);assert.equal(recordFinnishVisitorFacts(s,e,at),false);
 s.pools.pop();
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[]],["pools",[{...s.pools[0],swimLength:20}]],["sources",{poolMeasurements:{url:"https://example.com",checkedAt:e.checkedAt}}]]){
  const old=s[field];s[field]=value;assert.equal(recordFinnishVisitorFacts(s,e,at),false);s[field]=old;
 }
 assert.equal(recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at),false);assert.equal(recordFinnishVisitorFacts(s,e,"2027-07-01T00:00:00Z"),false);
});

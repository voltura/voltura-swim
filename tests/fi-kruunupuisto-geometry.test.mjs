import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
test("Kruunupuisto completed rebuilt multipurpose pool exact dimensions without changing temperature or proposing swim lanes",async()=>{
 const id="fi-kruunupuiston-kylpyla",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.geometryPrior);
 const before=structuredClone(s.pools);
 assert.ok((await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.section===id&&q.field==="dimensions"));
 applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");
 assert.deepEqual(s.pools,[{...before[0],length:10.7,width:10.5},...before.slice(1),{name:"Poreallas",kind:"leisure",temperature:[30,30],temperatureSource:{url:"https://www.kruunupuisto.fi/kruunupuisto-spa/",checkedAt:"2027-01-01T12:52:08.487Z"}}]);assert.equal(s.sources.poolMeasurements.url,e.url);
 assert.ok(!(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.section===id&&q.field==="dimensions"));
 const geometry=structuredClone(s.pools);applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");assert.deepEqual(s.pools,geometry);
 s.pools=structuredClone(before);s.pools[0].length=12;s.sources.poolMeasurements={url:"https://example.com/new-layout",checkedAt:"2027-01-01T13:00:00Z"};
 assert.equal(recordFinnishVisitorFacts(s,e,"2027-01-01T13:18:00Z"),false);assert.equal(s.pools[0].length,12);
});

import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {applyFinnishPoolFilters,finnishPoolFilterSource} from "../scripts/finnish-pool-filters.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T18:40:00Z";
const id="fi-sinetan-saunahuone-rovaniemi";
const legacy={available:true,source:{url:"https://saunahuone.fi/aloitussivu/sauna-1",checkedAt:"2026-12-12T17:25:00.000Z"}};
function fixture(){const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections[0];s.address="Jaarasenharjuntie 5, 97220 Sinettä";s.amenities.cafe=structuredClone(legacy);s.pools=[{name:"Kylmäallas (lämpötila vaihtelee sään mukaan)",kind:"leisure",depth:[1.5,1.5],temperature:[4,10],temperatureSource:{url:legacy.source.url,checkedAt:"2026-12-30T04:25:57.997Z"}}];return [{...fi,facilities:[f]},f,s];}
test("Sinetä self-service coffee kiosk is not a dedicated cafe",async()=>{
 const [cat,f,s]=fixture(),prior=structuredClone(s);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="cafe"));
 applyFinnishVisitorFacts(cat,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.cafe.available,null);assert.ok(!s.amenities.cafe.source);assert.match(s.amenities.cafe.note,/Itsepalvelukioskissa/);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="cafe"));
 assert.deepEqual({...s.amenities,cafe:prior.amenities.cafe},prior.amenities);assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);
 const source=finnishPoolFilterSource("fi",f,s);assert.ok(source);assert.ok(!Object.hasOwn(source.amenities,"cafe"));
 applyFinnishPoolFilters(source,s,"<main><h1>Sinetän Saunahuone</h1><h1>SAUNATILAT</h1><p>KIOSKI Kahvi / tee 1€</p><h1>KUVIA SAUNAOSASTOSTA</h1><h1>SAUNAN VARAUSTILANNE</h1></main>",at);
 assert.equal(s.amenities.cafe.available,null);applyFinnishVisitorFacts(cat,"2027-01-02T18:40:00Z");assert.equal(s.amenities.cafe.available,null);
});
test("Sinetä withdrawal does not suppress independent or newer dedicated cafe evidence",()=>{
 for(const source of [["https://example.com/dedicated-cafe","2026-12-12T17:25:00.000Z"],[legacy.source.url,"2027-01-02T00:00:00Z"]]){const [cat,,s]=fixture();s.amenities.cafe.source={url:source[0],checkedAt:source[1]};const prior=structuredClone(s.amenities.cafe);applyFinnishVisitorFacts(cat,"2027-01-03T00:00:00Z");assert.deepEqual(s.amenities.cafe,prior);}
 const [cat,,s]=fixture();applyFinnishVisitorFacts(cat,"2027-01-01T17:59:00Z");assert.deepEqual(s.amenities.cafe,legacy);
 for(const [key,value]of [["website","https://example.com/"],["address","Other"],["reservationOnly",true]]){const [cat,,s]=fixture();s[key]=value;applyFinnishVisitorFacts(cat,at);assert.deepEqual(s.amenities.cafe,legacy);}
});

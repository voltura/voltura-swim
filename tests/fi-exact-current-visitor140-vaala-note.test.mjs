import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:30:00Z",id="fi-saraisniemen-avantouintipaikka-vaala",venue="https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2";
const old="Kunnan avantouintipaikka pukuhuoneineen; käyttöoikeus ostetaan kunnan sähköisestä tilanvarauspalvelusta ja kulku Bitwards-sovelluksella. Saunaa, aukioloaikoja tai hintaa ei ole julkaistu.";
const replacement="Kunnan avantouintipaikka pukuhuoneineen; käyttöoikeus ostetaan kunnan sähköisestä tilanvarauspalvelusta ja kulku Bitwards-sovelluksella. Aukioloaikaa ei ole julkaistu.";
test("Vaala exact stale owner note removes only contradicted old price/sauna wording, not hours or proof",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.vaalaObsoleteVisit140);
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 assert.equal(recordFinnishVisitorFacts(s,e,at),false);
 s.admission=[];s.hours=[];applyFinnishVisitorFacts(cat,at);
 assert.ok(s.visit.notes.includes(old));assert.equal(s.amenities.sauna.available,false);
 s.admission=[{title:"Avantouinnin kausimaksu",prices:["Kausimaksu 30 € (voimassa 12 kk ostohetkestä)"],terms:["Osta käyttöoikeus Vaalan kunnan tilavarauspalvelusta. Pukuhuoneisiin kuljetaan Bitwards-sovelluksella; rekisteröidy samalla sähköpostiosoitteella.","Kausimaksu on sitova eikä maksua palauteta."],url:venue,checkedAt:"2027-01-02T02:45:01.648Z"}];
 s.visit.notes.push("Independent unrelated note");
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="hours"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.deepEqual(s.visit.notes,before.visit.notes.map(n=>n===old?replacement:n));assert.deepEqual({...s,visit:before.visit},before);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue,q);assert.equal(recordFinnishVisitorFacts(s,e,at),false);
 s.visit.notes=s.visit.notes.map(n=>n===replacement?old:n);
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","indoor"],["website","https://example.org/"],["reservationOnly",true],["location",[64,26]],["hours",[{kind:"swim"}]],["admission",[]],["admission",[{...s.admission[0],prices:["Different"]}]],["amenities",{...s.amenities,sauna:{available:null}}]]){
  const prior=s[field];s[field]=value;assert.equal(recordFinnishVisitorFacts(s,e,at),false);s[field]=prior;assert.ok(s.visit.notes.includes(old));
 }
});

import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
test("Mustan municipal overnight ice-hole prohibition is distinct from sauna and changing-room access",async()=>{
 const id="fi-mustan-sauna-raahe",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const prior={hours:structuredClone(s.hours),admission:structuredClone(s.admission),amenities:structuredClone(s.amenities),notes:structuredClone(s.visit.notes)};
 const pre=(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.map(q=>q.field);
 applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");
 const n=s.notices.find(n=>n.url.includes("avantouinti-kielletty-oisin"));assert.equal(n.from,"2026-11-27");assert.equal(n.ongoing,true);assert.equal(n.to,undefined);assert.match(n.text,/ehdottomasti kielletty joka yö klo 23–05/);assert.match(n.text,/pukutilojen käyttö 24\/7 ei tarkoita uintilupaa/);
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.visit.notes,prior.notes);
 const post=(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.map(q=>q.field);
 // Other unchanged exact99 reviews may supply accessibility independently.
 assert.ok(post.every(k=>pre.includes(k)));assert.ok(!s.notices.some(n=>n.closed===true));
 applyFinnishVisitorFacts(cat,"2027-01-02T13:18:00Z");assert.equal(s.notices.filter(n=>n.url===s.notices[0].url).length,1);
});

import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {glamsbjergBudgetRoute,glamsbjergBudgetPdf,glamsbjergUpdatedClosure} from "../scripts/glamsbjerg-closure-budget.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const now=new Date("2026-12-31T14:14:00Z");
test("Glamsbjerg budget closure only replaces its exact known predecessor; no new winter offer",()=>{
 const data=structuredClone(catalogue),f=data.facilities.find(x=>x.id==="dk-glamsbjerg-friluftsbad"),s=f.sections[0],route=glamsbjergBudgetRoute(f,now);
 assert.equal(glamsbjergBudgetRoute(f,new Date("2026-12-31T14:13:35.810Z")),undefined);
 assert.ok(route.matches(f,s));
 assert.equal(route.matches(f,{...s,closure:{...s.closure,text:"Independent update"}}),false);
 assert.equal(glamsbjergUpdatedClosure.ongoing,true);
 assert.equal(glamsbjergUpdatedClosure.to,undefined);
 assert.match(glamsbjergUpdatedClosure.text,/muligt borgerprojekt/);
 s.closure=structuredClone(glamsbjergUpdatedClosure);s.sources.status={url:glamsbjergBudgetPdf,checkedAt:now.toISOString()};
 assert.equal(route.matches(f,s),false,"no recurring re-download of the budget");
 assert.equal(s.outdoorStatusRequired,true);
 assert.ok(isCatalogue(data));
});
test("Korsør sauna is named, and Morud still has no dated upcoming opening programme",()=>{
 const data=structuredClone(catalogue),kor=data.facilities.find(x=>x.id==="dk-korsoer-svoemmehal").sections[0];
 const r=nordicVisitorReviews.get(kor.id).find(r=>r.url.includes("svomning")||r.url.includes("svoemning-aquafitness-og-saunagus"));
 assert.ok(r.amenities.sauna);assert.ok(recordNordicVisitorFacts(kor,r,{url:r.url,checkedAt:r.checkedAt},true));
 assert.equal(kor.amenities.sauna.available,true);assert.ok(kor.visit.notes[0].includes("20-krone"));
 const s=data.facilities.find(x=>x.id==="dk-morud-friluftsbad").sections[0],m=nordicVisitorReviews.get(s.id).find(r=>r.url==="https://www.friluftsbad.dk/abningstider");
 const old=structuredClone(s.hours);assert.ok(recordNordicVisitorFacts(s,m,{url:m.url,checkedAt:m.checkedAt},true));
 assert.deepEqual(s.hours,old);assert.ok(s.visit.notes.some(n=>n.includes("ikke et årstal")));
});
test("Haderslev ten-pass and private hire stay distinct from public swimming",()=>{
 const r=nordicTicketReviews.get("dk-haderslev-svoemmehal")[0],s={id:r.sectionId,admission:[r.previous]};
 assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true));
 assert.ok(s.admission[0].prices.includes("10 ture voksen 250 kr., barn 150 kr."));
 assert.ok(s.admission[0].terms.some(t=>t.includes("særskilt fra offentlig svømning")));
});

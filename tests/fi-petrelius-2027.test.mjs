import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-petreliuksen-uimahalli"&&r.from==="2027-01-01");
const old=finnishTicketTables.find(r=>r.section===item.section&&r.through==="2026-12-31");
const before="2026-12-31T21:59:59Z",after="2026-12-31T22:00:00Z";
const fixture="<title>Liikuntapalveluiden hinnasto</title><main><h1>Liikuntapalveluiden hinnasto</h1><p>"+item.evidence.join(" ")+"</p></main>";
test("Petrelius uses the new shared city rate only after Finnish New Year's midnight",()=>{
 for(const offer of [item.offers,item.seedOffers]) {
   const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
     admission:offer.map(r=>({...structuredClone(r),url:item.previousUrl,checkedAt:old.checkedAt}))};
   const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
   assert.equal(finnishTicketPages("fi",f,before,true).some(p=>p.item===item),false);
   assert.equal(finnishTicketPages("fi",f,after,true).some(p=>p.item===old),false);
   assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},after),false);
   const page=finnishTicketPages("fi",f,after,true).find(p=>p.item===item);assert.ok(page);
   const proof={...page,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest}};
   assert.throws(()=>applyFinnishTicketPage(proof,section,fixture,before));
   assert.throws(()=>applyFinnishTicketPage(proof,section,fixture.replace("8,60 €","8,80 €"),after));
   assert.equal(applyFinnishTicketPage(proof,section,fixture,after),true);
   assert.deepEqual(section.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:after})));
 }
 assert.ok(finnishTicketTables.some(r=>r.section==="fi-samppalinnan-maauimala"&&r.url===item.url&&r.digest===item.digest));
});

test("dated Petrelius current proof restores only the exact expired marker with its real observation",()=>{
 const proof=item.currentProof, observed=proof.checkedAt;
 const precheck=new Date(Date.parse(observed)-1).toISOString();
 const marker={title:old.updated[0].title,prices:[],terms:[],url:old.url,checkedAt:"2026-12-30T23:45:41.947Z"};
 const independent={title:"Distinct session",prices:["12 €"],terms:[],url:"https://example.org/other",checkedAt:"2026-12-31T12:00:00Z"};
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:[structuredClone(marker),structuredClone(independent)]};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 const catalogue={market:"fi",facilities:[f]};
 assert.equal(applyReviewedFinnishTickets(catalogue,precheck),false);
 assert.deepEqual(section.admission,[marker,independent]);
 assert.equal(applyReviewedFinnishTickets(catalogue,observed),true);
 assert.deepEqual(section.admission,[...item.updated.map(r=>({...r,url:item.url,checkedAt:observed})),independent]);
 assert.equal(applyReviewedFinnishTickets(catalogue,observed),false);
 assert.equal(applyReviewedFinnishTickets(catalogue,new Date(Date.parse(observed)+86_400_001).toISOString()),false);
 const amended=structuredClone(catalogue);
 amended.facilities[0].sections[0].admission=[{...marker,terms:["Different ownership"]},independent];
 assert.equal(applyReviewedFinnishTickets(amended,observed),false);
 const wrong=structuredClone(catalogue);wrong.facilities[0].operator="Other";
 wrong.facilities[0].sections[0].admission=[marker];
 assert.equal(applyReviewedFinnishTickets(wrong,observed),false);
});

test("live Petrelius current proof uses the reviewed current fingerprint, not the historic announcement",()=>{
 const proof=item.currentProof, now=proof.checkedAt;
 const newFixture="<title>City rates</title><main><h1>City rates</h1><p>"+proof.evidence.join(" ")+"</p></main>";
 const p={sectionId:item.section,url:item.url,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest,
   currentProof:{...proof,digest:finnishTicketArticle(newFixture,item.url).digest}}};
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:item.offers.map(r=>({...structuredClone(r),url:item.previousUrl,checkedAt:old.checkedAt}))};
 assert.throws(()=>applyFinnishTicketPage(p,section,fixture,now),/changed/);
 assert.throws(()=>applyFinnishTicketPage(p,section,newFixture.replace("8,60 €","8,80 €"),now),/changed/);
 assert.throws(()=>applyFinnishTicketPage(p,section,newFixture,after),/changed/);
 assert.equal(applyFinnishTicketPage(p,section,newFixture,now),true);
 assert.deepEqual(section.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:now})));
});

import test from "node:test";
import assert from "node:assert/strict";
import { finnishMissingTickets,kiikoinenRentalTicketArticle } from "../scripts/fi-missing-tickets.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
test("Kiikoinen private sauna reservation cannot be confused with public single entry",()=>{
 const item=finnishMissingTickets.find(x=>x.section==="fi-kiikoisten-rantasauna-sastamala");
 const at="2026-12-31T11:40:00Z",s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,admission:structuredClone(item.initialAdmission)};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 assert.equal(applyReviewedFinnishTicketDocumentsFixture(f,at),false);
 const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);assert.ok(page);
 assert.throws(()=>kiikoinenRentalTicketArticle("<title>Wrong</title><main>115 €</main>"));
 const proof={...page,item:{...item,verify:()=>true}};
 const edited=structuredClone(s);edited.admission[0].terms.push("Independent public rate");
 assert.equal(applyFinnishTicketPage(proof,edited,"",at),false);
 assert.equal(applyFinnishTicketPage(proof,s,"",at),true);
 assert.deepEqual(s.admission,[{...item.updated[0],url:item.url,checkedAt:at}]);
});
function applyReviewedFinnishTicketDocumentsFixture(f,at) {
 return applyReviewedFinnishTickets({market:"fi",facilities:[f]},at);
}

import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
test("Club's free child ticket never overrides swimming hall prices or edited offers",()=>{
 const item=finnishTicketReviews.find(r=>r.section==="fi-valkealatalon-rantasauna"&&r.supplementalAdmission);
 const primary=item.supplementalAdmission;
 const html="<title>Tariff</title><main><h1>Tariff</h1><p>"+item.evidence.join(" ")+"</p></main>";
 const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
  admission:primary.offers.map(r=>({...structuredClone(r),url:primary.url,checkedAt:"2026-12-30T20:15:07.423Z"}))};
 const f={id:item.facility,municipalityCode:item.code,sections:[s]};
 const at="2026-12-31T11:23:00Z";
 const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
 assert.ok(page);
 const proof={...page,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
 const edited=structuredClone(s);edited.admission[0].terms.push("Independent");
 assert.equal(applyFinnishTicketPage(proof,edited,html,at),false);
 assert.throws(()=>applyFinnishTicketPage(proof,s,html.replace(item.evidence[0],"Changed"),at));
 const original=structuredClone(s.admission);
 assert.equal(applyFinnishTicketPage(proof,s,html,at),true);
 assert.deepEqual(s.admission,[...original,...item.offers.map(r=>({...r,url:item.url,checkedAt:at}))]);
 assert.equal(applyFinnishTicketPage(proof,s,html,at),false);
 assert.ok(!finnishTicketPages("fi",f,"2027-04-30T09:00:00Z",true).some(p=>p.item===item));
});

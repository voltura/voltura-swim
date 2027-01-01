import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-saunalaituri-hoyry-uusikaupunki"),at=item.checkedAt;
function fixture(){
 const checkedAt="2026-12-31T10:30:17.193Z";
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,
 hours:[{notes:["Separate bookable programme retained"]}],booking:[{url:"https://example.test/booking"}],
 admission:item.offers.map(r=>({...structuredClone(r),url:item.url,checkedAt}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return{s,f,c:{market:"fi",facilities:[f]}};
}
test("exact existing public bookable tariff re-reviewed without changing booking or hours",()=>{
 const{s,c}=fixture(),hours=structuredClone(s.hours),booking=structuredClone(s.booking),before=new Date(Date.parse(at)-1).toISOString();
 assert.equal(applyReviewedFinnishTickets(c,before),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.admission,item.offers.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.deepEqual(s.hours,hours);assert.deepEqual(s.booking,booking);assert.equal(s.reservationOnly,true);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("reject altered price, access type, ownership or destination",()=>{
 const{s,f,c}=fixture(),html="<title>Venue</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...item,digest:finnishTicketArticle(html,item.url).digest};
 const page={sectionId:s.id,url:item.url,item:revised};
 assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("9 €","10 €"),at));
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:false}]},at,true).filter(p=>p.item.section===item.section).length,0);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).filter(p=>p.item.section===item.section).length,0);
 s.admission[0].terms.push("Different offer");
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 s.admission[0].terms.pop();assert.equal(applyFinnishTicketPage(page,s,html,at),true);
});

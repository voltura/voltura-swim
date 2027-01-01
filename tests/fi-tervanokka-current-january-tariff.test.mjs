import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const [prior,item]=finnishTicketTables.filter(r=>r.section==="fi-tervanokan-sauna"),at=item.checkedAt,before=new Date(Date.parse(at)-1).toISOString();
function fixture(){
 const checkedAt="2026-12-31T06:45:19.478Z";
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,
 hours:[{notes:["Separate facilityOnly programme and sauna bookings"],facilityOnly:true}],booking:[{url:"https://example.test/booking"}],
 admission:prior.updated.map(r=>({...structuredClone(r),url:item.url,checkedAt}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return{s,f,c:{market:"fi",facilities:[f]}};
}
test("current exact ordinary receipt and independently scoped winter pass activate at observation only",()=>{
 const{s,c,f}=fixture(),hours=structuredClone(s.hours),booking=structuredClone(s.booking);
 assert.deepEqual(finnishTicketPages("fi",f,before,true).map(p=>p.item),[prior]);
 assert.equal(applyReviewedFinnishTickets(c,before),false);
 assert.deepEqual(finnishTicketPages("fi",f,at,true).map(p=>p.item),[item]);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.deepEqual(s.hours,hours);assert.deepEqual(s.booking,booking);assert.equal(s.reservationOnly,true);
 assert.match(s.admission[1].scope,/ilman saunavuoroa/);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 assert.equal(finnishTicketPages("fi",f,"2027-04-30T12:48:00.000Z",true).length,0);
});
test("reject altered price, access type, ownership, previous retired proof or wrong destination",()=>{
 const{s,f,c}=fixture(),html="<title>Venue</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...item,digest:finnishTicketArticle(html,item.url).digest};
 const page={sectionId:s.id,url:item.url,item:revised};
 assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("koko kausi 100€","koko kausi 110€"),at));
 assert.throws(()=>applyFinnishTicketPage({sectionId:s.id,url:prior.url,item:prior},s,html,at));
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:false}]},at,true).filter(p=>p.item.section===item.section).length,0);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).filter(p=>p.item.section===item.section).length,0);
 s.admission[0].terms.push("Different offer");
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 s.admission[0].terms.pop();assert.equal(applyFinnishTicketPage(page,s,html,at),true);
});

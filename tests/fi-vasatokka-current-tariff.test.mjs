import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const i=finnishTicketTables.find(x=>x.section==="fi-vasatokan-avantosauna-inari"),at=i.checkedAt;
function fixture(){const s={id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,reservationOnly:true,hours:[{notes:["Independent programme"]}],admission:i.offers.map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-31T10:53:01.710Z"}))};const f={id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[s]};return {s,f,c:{market:"fi",facilities:[f]}};}
test("Vasatokka current exact owned winter tariff and independent programme",()=>{const {s,f,c}=fixture(),old=structuredClone(s);
 assert.equal(applyReviewedFinnishTickets(c,new Date(Date.parse(at)-1).toISOString()),false);assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.admission,i.offers.map(r=>({...r,url:i.url,checkedAt:at})));assert.deepEqual(s.hours,old.hours);assert.equal(s.reservationOnly,true);
 assert.equal(finnishTicketPages("fi",f,"2027-03-28T15:00:00Z",true).length,0);
 const other=fixture();other.s.admission[0].prices.push("edited");assert.equal(applyReviewedFinnishTickets(other.c,at),false);
});
test("Vasatokka renewal requires exact current article, owner and booking scope",()=>{const{s,f}=fixture();const html="<title>Venue</title><main>"+i.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...i,digest:finnishTicketArticle(html,i.url).digest};const page={sectionId:s.id,url:i.url,item:revised};assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("Kertakäynti 14€","Kertakäynti 15€"),at));
 assert.equal(applyFinnishTicketPage(page,s,html,at),true);assert.equal(finnishTicketPages("fi",{...f,operator:"Other"},at,true).filter(p=>p.item===i).length,0);assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:false}]},at,true).filter(p=>p.item===i).length,0);
});

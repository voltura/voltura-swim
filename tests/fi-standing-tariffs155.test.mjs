import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketReviews} from "../scripts/fi-reviewed-tickets.mjs";
import {tampere155AdditionalProducts} from "../scripts/fi-tampere-2027-ticket.mjs";
const now="2027-01-02T13:00:00Z";
const seeds=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))).facilities;
const cases=[["fi-alajarven-uimahalli",finnishTicketTables],["fi-bodom-bar-sauna",finnishTicketTables],["fi-kulttuurisauna-helsinki",finnishTicketReviews],["fi-kruunupuiston-kylpyla",finnishTicketTables],...tampere155AdditionalProducts.map(item=>[item.section,tampere155AdditionalProducts])];
for(const [id,reviews] of cases)test(`${id}: exact 2027 observed public tariff and no unrelated data change`,()=>{
 const item=reviews.filter(x=>x.section===id).at(-1);
 function prior(){const f=structuredClone(seeds.find(x=>x.id===id)),s=f.sections[0];
   f.operator=item.operator??f.operator;s.address=item.address;s.website=item.website;s.reservationOnly=Boolean(item.reservationOnly);s.admission=structuredClone(item.offers).map(row=>({...row,url:item.previousUrl??item.url,checkedAt:"2027-01-01T10:00:00Z"}));return f;}
 const f=prior(),s=f.sections[0],old=structuredClone(s);
 assert.ok(finnishTicketPages("fi",f,now,true).some(p=>p.item===item));
 assert.ok(!finnishTicketPages("fi",f,"2027-01-01T15:00:00Z",true).some(p=>p.item===item));
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},now),true);
 assert.deepEqual(s,{...old,admission:(item.updated??item.offers).map(row=>({...row,url:item.url,checkedAt:item.checkedAt}))});
 for(const modifier of [f=>{f.sections[0].address="another";},f=>{f.sections[0].website="https://example.org/";},f=>{f.municipalityCode="999";},f=>{f.sections[0].admission[0].checkedAt="2027-01-02T12:00:00Z";}]){
  const altered=prior();modifier(altered);const original=structuredClone(altered);applyReviewedFinnishTickets({market:"fi",facilities:[altered]},now);assert.deepEqual(altered,original);
 }
});

import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const rules=id=>finnishTicketTables.filter(x=>x.section===id);
const fixture=item=>({id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:item.offers.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-30T00:00:00Z"}))}]});
const apply=(item,s,at)=>applyFinnishTicketPage({url:item.url,sectionId:item.section,item:{...item,verify:()=>true}},s,"",at);
test("Ukonlinna winter private sauna does not refresh discontinued summer public tariff; May restores explicit summer scope",()=>{
 const [winter,summer]=rules("fi-ukonlinnan-saunakyla-imatra"),f=fixture(winter),s=f.sections[0];
 assert.equal(finnishTicketPages("fi",f,"2026-12-31T13:00:00Z",true).some(x=>x.item===summer),false);
 assert.equal(apply(winter,s,"2026-12-31T13:00:00Z"),true);
 assert.equal(s.admission.length,1);
 assert.equal(s.admission[0].title,"Maisemasaunan yksityisvaraus");
 assert.ok(s.admission[0].terms[0].includes("36 €/tunti"));
 assert.ok(s.admission[0].prices[0]==="Alkaen 36 € (1–6 henkilöä)");
 assert.equal(apply(summer,s,"2027-05-01T10:00:00Z"),true);
 assert.equal(s.admission.length,2);
 assert.equal(s.admission[0].title,"Yleisen saunan hinnasto");
});
test("Hyvinkää new private and rental prices belong only to the indoor section",()=>{
 const [item]=rules("fi-hyvinkaan-sveitsin-uimala"),f=fixture(item),s=f.sections[0];
 assert.equal(apply(item,s,"2026-12-31T13:00:00Z"),true);
 assert.equal(s.admission.length,3);
 assert.ok(s.admission[1].prices.includes("51,80 €/tunti + 7,40 €/henkilö"));
 const edited=fixture(item).sections[0];edited.admission[0].prices=["changed"];
 assert.equal(apply(item,edited,"2026-12-31T13:00:00Z"),false);
});

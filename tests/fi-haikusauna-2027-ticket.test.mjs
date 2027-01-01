import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {haikusauna2027Ticket as item,haikusauna2027Price} from "../scripts/fi-haikusauna-2027-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const before="2026-12-31T23:59:00Z",at="2027-01-01T00:20:00Z",expired="2027-05-02T00:00:00Z";
function destination(){
  const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
    admission:item.offers.map(v=>({...structuredClone(v),url:item.previousUrl,checkedAt:"2026-12-12T05:27:00Z"}))};
  return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Haikusauna's new spring tariff is exact, season-bounded and not installed by a static review",()=>{
 const {section,facility}=destination(),old=structuredClone(section.admission);
 const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan(before),undefined);assert.equal(plan(expired),undefined);const page=plan(at);assert.ok(page);
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
 assert.throws(()=>applyFinnishTicketPage(page,section,"<main>Saunamaksu 20€ / henkilö</main>",at));
 assert.deepEqual(section.admission,old);
 assert.equal(item.updated[0].prices[0],"20 € / henkilö");
 assert.equal(item.updated[0].prices[1],"Lapset alle 12 vuotta 9 €");
 facility.operator="Other";assert.equal(plan(at),undefined);
});
test("Haikusauna live operator spring table proves the new scoped 20 euro rate",{skip:process.env.VOLTURA_LIVE_FI_HAIKUSAUNA!=="1"},async()=>{
 const source=await fetchNordicSource(item.url,{retries:0}),now=new Date().toISOString();
 assert.equal(haikusauna2027Price(source),true);
 for(const edit of [
  $=>$('[data-id="fdd52ef"]').text("Saunamaksu 21€ / henkilö Lapset alle 12 vuotta: 9€ Alle 4-vuotiaat maksutta"),
  $=>$('[data-id="fdd52ef"]').attr("hidden",""),
  $=>$('[data-id="fdd52ef"]').after($('[data-id="fdd52ef"]').clone()),
  $=>$('[data-id="4287f97"]').text($('[data-id="4287f97"]').text().replace("SAUNAMAKSU 20€","SAUNAMAKSU 21€")),
  $=>$('[data-id="60cbe63"]').text($('[data-id="60cbe63"]').text().replace("Maaliskuu la 6.3","Maaliskuu la 13.3")),
 ]){const $=load(source);edit($);assert.equal(haikusauna2027Price($.html()),false);}
 const {section,facility}=destination(),page=finnishTicketPages("fi",facility,now,true).find(p=>p.item===item);
 assert.ok(page);
 const changed=structuredClone(section);changed.admission[0].prices[0]="Other";
 assert.equal(applyFinnishTicketPage(page,changed,source,now),false);
 assert.equal(applyFinnishTicketPage(page,section,source,now),true);
 assert.equal(section.admission[0].prices[0],"20 € / henkilö");
 assert.equal(applyFinnishTicketPage(page,section,source,now),false);
});

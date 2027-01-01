import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {arajarvi2027SpringPass as item,arajarviSpringProof} from "../scripts/fi-arajarvi-2027-spring-pass.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";

const before="2027-01-02T21:59:59Z",activation="2027-01-02T22:00:00Z";
function destination(offer=item.supplementalAdmission.offers[0]){
 const section={id:item.section,name:item.name,website:item.website,environment:item.environment,
  admission:[{...structuredClone(offer),url:item.website,checkedAt:"2026-12-31T17:15:36.459Z"}]};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Arajärvi's current shop spring programme is gated to Jan3, distinct from general day tickets",async()=>{
 const {section,facility}=destination(),old=structuredClone(section);
 const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan(before),undefined);assert.ok(plan(activation));assert.equal(plan("2027-04-01T00:00:00Z"),undefined);
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},activation),false);
 assert.deepEqual(section,old);
 assert.match(item.offers[0].scope,/26 saunakertaa/u);
 assert.equal(arajarviSpringProof("<main>125 €</main>","<main>125 €</main>"),false);
 await assert.rejects(item.read({url:item.url,html:"<main/>",readPage:()=>{throw Error("unexpected");},canStartSource:()=>false}));
 facility.operator="Other";assert.equal(plan(activation),undefined);
});
test("Arajärvi verified operator-linked Holvi product prices preserve ordinary tickets; future activation simulated, no current publication",{skip:process.env.VOLTURA_LIVE_FI_ARAJARVI_SPRING!=="1"},async()=>{
 const [shop,owner]=await Promise.all([fetchNordicSource(item.url,{retries:0}),fetchNordicSource(item.website,{retries:0})]);
 assert.equal(arajarviSpringProof(shop,owner),true);
 for(const edit of [
  $=>$('a[href*="0a42f7b98e51818376f636ea19ec2e73"]').text("Different pass 126 €"),
  $=>$('a[href*="8daeb76481d8c233dcf07a64c54c3ab9"]').attr("hidden",""),
  $=>$('a[href*="0d6e262696b48d6bad6a7eda31c7ee09"]').parent().after($('a[href*="0d6e262696b48d6bad6a7eda31c7ee09"]').parent().clone()),
 ]){const $=load(shop);edit($);assert.equal(arajarviSpringProof($.html(),owner),false);}
 assert.equal(arajarviSpringProof(shop,owner.replace(/26 saunakertaa/gu,"25 saunakertaa")),false);
 let calls=0;
 const source=await item.read({url:item.url,html:shop,readPage:async address=>{assert.equal(address,item.website);calls++;return owner;},canStartSource:()=>true});
 assert.equal(calls,1);
 for(const offer of [item.supplementalAdmission.offers[0],item.alternateSupplementalAdmissions[0].offers[0]]){
  const {section,facility}=destination(offer),old=structuredClone(section.admission);
  const page=finnishTicketPages("fi",facility,activation,true).find(p=>p.item===item);assert.ok(page);
  assert.throws(()=>applyFinnishTicketPage(page,section,source,before));
  const other=structuredClone(section);other.admission[0].prices[0]="Other";
  assert.equal(applyFinnishTicketPage(page,other,source,activation),false);
  assert.equal(applyFinnishTicketPage(page,section,source,activation),true);
  assert.deepEqual(section.admission[0],old[0]);
  assert.match(section.admission[1].scope,/26 saunakertaa/u);
  assert.deepEqual(section.admission[2].prices,["50 € / 2 tuntia"]);
  assert.equal(applyFinnishTicketPage(page,section,source,activation),false);
 }
});

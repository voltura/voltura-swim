import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const fixtures=[
 ["fi-lempee-sauna-lempaala","lempee","uudenvuodenaatto","uudenvuodenaattona"],
 ["fi-olkkolan-rantasauna-savitaipale","olkkola","Saunan kuukausimaksulla saa uida vapaasti","vapa"],
];
const now="2026-12-31T10:08:00.000Z";
for(const [id,file,proof,note] of fixtures)test(id+" renews exact current tariffs and preserves prior terms when verification fails",()=>{
 const item=finnishTicketTables.find(r=>r.section===id);
 const html=read(new URL("./fixtures/fi-lempee-olkkola-2026-12-31/"+file+".projected.html",import.meta.url),"utf8");
 for(const previous of [item.offers,item.seedOffers]){
  const section={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:previous.map(offer=>({...structuredClone(offer),url:item.url,checkedAt:"2026-12-30T09:00:00Z"}))};
  const facility={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
  const prior=structuredClone(section.admission);
  const page=finnishTicketPages("fi",facility,now,true).find(p=>p.item===item);
  assert.ok(page);
  assert.throws(()=>applyFinnishTicketPage(page,section,html.replace(proof,"changed conditions"),now),/changed/);
  assert.deepEqual(section.admission,prior);
  const independent=structuredClone(section);independent.admission[0].terms.push("Independent change.");
  assert.equal(applyFinnishTicketPage(page,independent,html,now),false);
  assert.equal(applyFinnishTicketPage(page,section,html,now),true);
  assert.equal(section.admission[0].checkedAt,now);
  assert.ok(section.admission[0].terms.join(" ").includes(note));
  if(id.includes("olkkola"))assert.ok(section.admission[0].prices.every(p=>!p.includes("Saunamaailma")),"event prices excluded");
  assert.equal(applyFinnishTicketPage(page,section,html,now),false);
 }
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { fetchFinnishPage } from "../scripts/fi-browser-source.mjs";

const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const ids=["fi-hotelli-lahteen-kylpyla","fi-padasjoen-uimahalli-jokihelmi"],at="2026-12-31T17:20:00Z";
function facility(item){
 const f=structuredClone(seed.facilities.find(x=>x.id===item.section));f.operator=item.operator;
 Object.assign(f.sections[0],{admission:item.offers.map(row=>({...structuredClone(row),url:item.url,checkedAt:"2026-12-30T00:00:00Z"})),address:item.address,website:item.website});
 return f;
}
test("Lähde and Padasjoki have exact currently reviewed ordinary rates, with no future price inference",()=>{
 for(const id of ids){
  const item=finnishTicketTables.find(x=>x.section===id),f=facility(item);
  assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));
  assert.equal(item.from,undefined);
 }
});
test("Live current Lähde and Jokihelmi price evidence renews only exact ordinary owned offers",{
 skip:process.env.VOLTURA_LIVE_FI_LAHDE_PADASJOKI!=="1",
},async()=>{
 for(const id of ids){
  const item=finnishTicketTables.find(x=>x.section===id),f=facility(item),s=f.sections[0],p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
  let calls=0;
  const html=await fetchFinnishPage(item.url,{fetchImpl:(url,options)=>{calls++;return fetch(url,options)},retries:0});
  assert.equal(calls,1);
  assert.equal(applyFinnishTicketPage(p,s,html,at),true);
  assert.deepEqual(s.admission,item.updated.map(row=>({...row,url:item.url,checkedAt:at})));
  assert.throws(()=>applyFinnishTicketPage(p,s,html.replaceAll(id===ids[0]?"29 €":"5,00 €","99,00 €"),at),/conditions changed/);
  const changed=facility(item).sections[0];changed.admission[0].prices=["Independent correction"];
  assert.equal(applyFinnishTicketPage(p,changed,html,at),false);
 }
});

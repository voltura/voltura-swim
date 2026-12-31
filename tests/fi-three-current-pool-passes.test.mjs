import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const items=["fi-teuvan-uimahalli","fi-loiske-ahtari","fi-loimaan-virkistysuimala-vesihovi"].map(id=>finnishTicketTables.find(i=>i.section===id));
const at="2026-12-31T13:00:00Z";
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:i.offers.map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-12T00:00:00Z"}))}]}))};
}
test("Teuva, Loiske and Vesihovi detailed tariffs preserve exact ownership and seasonal/course scope",()=>{
  const c=sample(),bad=sample();
  bad.facilities.forEach(f=>f.sections[0].admission[0].prices.push("Independent edit"));
  assert.equal(applyReviewedFinnishTickets(bad,at),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  const [t,l,v]=c.facilities.map(f=>f.sections[0].admission);
  assert.match(t[0].prices.join(" "),/20 krt 115 €\/55 €/);
  assert.match(l[0].scope,/muulloin kuin sesonkiviikoilla/);
  assert.match(l[1].scope,/viikoilla 8–10, 26–34 ja 42/);
  assert.match(l[2].prices.join(" "),/Ähtäriläiset seniorit yli 70 v. vuosilippu 100 €/);
  assert.match(v[1].scope,/eivät yleisöuinnin kertamaksuja/);
  assert.match(v[1].prices.join(" "),/66 €\/6 krt/);
  for(let i=0;i<items.length;i++){
    const f=c.facilities[i],s=f.sections[0],p=finnishTicketPages("fi",f,at,true).find(p=>p.item===items[i]);
    assert.throws(()=>applyFinnishTicketPage(p,s,"<main>Changed tariff</main>",at));
    assert.equal(s.admission[0].checkedAt,items[i].checkedAt);
  }
});

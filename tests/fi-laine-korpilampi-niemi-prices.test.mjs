import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";

const rules = id => finnishTicketTables.filter(x => x.section === id);
const fixture = (item, rows, url=item.url) => ({
  id: item.section, municipalityCode: item.code, name: item.owner, operator: item.operator,
  sections: [{ id:item.section, name:item.name, website:item.website, address:item.address, environment:item.environment,
    reservationOnly:item.reservationOnly, admission:rows.map(x=>({...structuredClone(x),url,checkedAt:"2026-12-30T00:00:00Z"})) }]
});
const applyProof=(item,f,at)=>applyFinnishTicketPage({url:item.url,sectionId:item.section,item:{...item,verify:()=>true}},f.sections[0],"",at);

test("January cold-only and promotion do not appear in December, and January promotion expires",()=>{
 const [old,jan,feb]=rules("fi-lainesauna");
 assert.ok([old,jan,feb].every(item=>item.reservationOnly===false));
 assert.ok(finnishTicketPages("fi",fixture(old,old.updated),"2026-12-30T12:00:00Z",true).some(p=>p.item===old));
 assert.ok(finnishTicketPages("fi",fixture(old,old.updated),"2027-01-01T10:00:00Z",true).some(p=>p.item===jan));
 const f=fixture(old,old.updated);
 assert.equal(finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).some(p=>p.item===jan),false);
 assert.equal(applyProof(jan,f,"2027-01-01T10:00:00Z"),true);
 assert.equal(f.sections[0].admission.length,3);
 assert.ok(f.sections[0].admission.some(x=>x.prices.includes("5 €")));
 assert.ok(f.sections[0].admission.some(x=>x.prices.includes("12,90 € koodilla TAMMIALE")));
 assert.equal(finnishTicketPages("fi",f,"2027-02-01T10:00:00Z",true).some(p=>p.item===jan),false);
 assert.equal(applyProof(feb,f,"2027-02-01T10:00:00Z"),true);
 assert.equal(f.sections[0].admission.length,2);
 assert.ok(!f.sections[0].admission.some(x=>x.prices.includes("12,90 € koodilla TAMMIALE")));
});

test("Reopening passes and private sauna preserve current scope and exact prior ownership",()=>{
 const [korpi]=rules("fi-hotelli-korpilampi");const f=fixture(korpi,korpi.offers);
 assert.equal(finnishTicketPages("fi",f,"2027-01-20T10:00:00Z",true).length,0);
 assert.equal(applyProof(korpi,f,"2027-01-21T10:00:00Z"),true);
 assert.ok(f.sections[0].admission[0].prices.includes("Aikuisten vuosikortti 500 €"));
 const [pub,priv]=rules("fi-niemi-kapeen-savusauna-tampere");
 const g=fixture(pub,pub.offers);
 assert.throws(()=>applyFinnishTicketPage({url:priv.url,sectionId:priv.section,item:priv},g.sections[0],"<main>wrong</main>","2026-12-31T13:00:00Z"));
 assert.equal(applyProof(priv,g,"2026-12-31T13:00:00Z"),true);
 assert.equal(g.sections[0].admission.length,2);
 assert.equal(g.sections[0].admission[0].checkedAt,"2026-12-30T00:00:00Z");
 const changed=fixture(pub,pub.offers);changed.sections[0].admission[0].prices=["26 €"];
 assert.equal(applyProof(priv,changed,"2026-12-31T13:00:00Z"),false);
});

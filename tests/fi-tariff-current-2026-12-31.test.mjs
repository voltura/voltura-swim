import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument,applyReviewedFinnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";
import facilities from "./fixtures/fi-tariff-current-2026-12-31/facilities.json" with {type:"json"};
const fixture=name=>read(new URL("./fixtures/fi-tariff-current-2026-12-31/"+name+".html",import.meta.url),"utf8");
const before="2026-12-31T21:59:00Z", after="2026-12-31T22:01:00Z", now="2026-12-31T05:30:00Z";
const get=id=>structuredClone(facilities.find(f=>f.id===id));
test("Vaasa 2027 tariff starts at Helsinki midnight, requires fresh matching article",()=>{
  const f=get("fi-vaasan-uimahalli"),s=f.sections[0],url="https://www.vaasa.fi/ajankohtaista/uimahallin-hinnasto-muuttuu-lasten-liput-halpenevat-senioreille-uusi-kausikortti/";
  const newPage=at=>finnishTicketPages("fi",f,at,true).find(p=>p.url===url);
  assert.equal(newPage(before),undefined);
  const page=newPage(after);
  assert.ok(page);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},after),false);
  assert.throws(()=>applyFinnishTicketPage(page,s,fixture("vaasa-2027").replace("7,40","7,50"),after),/changed/u);
  assert.equal(applyFinnishTicketPage(page,s,fixture("vaasa-2027"),after),true);
  assert.ok(s.admission[0].prices.includes("Aikuisten kertalippu 7,40 €"));
  assert.equal(s.admission[0].checkedAt,after);
});
test("Dyyni current public sauna prices retain the explicit source conflict",()=>{
  const f=get("fi-dyynin-sauna-hanko"),s=f.sections[0];
  const page=finnishTicketPages("fi",f,now,true).find(p=>p.url===s.website);
  assert.ok(page);
  assert.equal(applyFinnishTicketPage(page,s,fixture("dyyni"),now),true);
  assert.ok(s.admission[0].prices.includes("Yleinen saunavuoro 12 €/saunoja"));
  assert.ok(s.admission[0].terms.some(line=>/talvitauo|talvitauko/iu.test(line)));
});
for(const id of ["fi-jamsan-uimahalli-koskikara","fi-uimahalli-lahde"]){
  test(id+": 2027 document never publishes before the effective date or without exact bytes",()=>{
    const f=get(id),s=f.sections[0],previous=structuredClone(s.admission);
    assert.equal(finnishTicketDocuments("fi",f,before,true).some(p=>p.item.from==="2027-01-01"),false);
    const page=finnishTicketDocuments("fi",f,after,true).find(p=>p.item.from==="2027-01-01");
    assert.ok(page,id);
    assert.equal(applyReviewedFinnishTicketDocuments({market:"fi",facilities:[f]},after),false);
    assert.throws(()=>applyFinnishTicketDocument(page,s,{bytes:new Uint8Array([0])},after),/changed/u);
    assert.deepEqual(s.admission,previous);
  });
}

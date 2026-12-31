import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument,applyReviewedFinnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";
import facilities from "./fixtures/fi-tariff-current-2026-12-31/facilities.json" with {type:"json"};
const fixture=name=>read(new URL("./fixtures/fi-tariff-current-2026-12-31/"+name+".html",import.meta.url),"utf8");
const before="2026-12-31T21:59:00Z", after="2026-12-31T22:01:00Z", now="2026-12-31T05:30:00Z";
const get=id=>structuredClone(facilities.find(f=>f.id===id));
test("Vaasa 2027 full tariff starts at Helsinki midnight; senior news is a separate supplement",()=>{
  const f=get("fi-vaasan-uimahalli"),s=f.sections[0],url="https://www.vaasa.fi/liikunta/uimahalli/uimahallin-hinnasto/",news="https://www.vaasa.fi/ajankohtaista/uimahallin-hinnasto-muuttuu-lasten-liput-halpenevat-senioreille-uusi-kausikortti/";
  const newPage=at=>finnishTicketPages("fi",f,at,true).find(p=>p.url===url&&p.item.from==="2027-01-01");
  assert.equal(newPage(before),undefined);
  const p=newPage(after);
  assert.ok(p);
  const doc="<title>Uimahallin hinnasto</title><main><h1>Uimahallin hinnasto</h1><p>"+p.item.evidence.join(" ")+"</p></main>";
  const page={...p,item:{...p.item,digest:finnishTicketArticle(doc,url).digest}};
  const supplement=finnishTicketPages("fi",f,after,true).find(p=>p.url===news);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},after),false);
  assert.equal(applyFinnishTicketPage(supplement,s,fixture("vaasa-2027"),after),false);
  assert.throws(()=>applyFinnishTicketPage(page,s,doc.replace("7,40","7,50"),after),/changed/u);
  assert.equal(applyFinnishTicketPage(page,s,doc,after),true);
  assert.ok(s.admission[0].prices.includes("Aikuiset 7,40 €"));
  assert.equal(s.admission[0].checkedAt,after);
  assert.throws(()=>applyFinnishTicketPage(supplement,s,fixture("vaasa-2027").replace("140 €","150 €"),after),/changed/u);
  assert.equal(applyFinnishTicketPage(supplement,s,fixture("vaasa-2027"),after),true);
  assert.equal(s.admission.length,2);
  assert.ok(s.admission[1].prices.includes("Kevät 140 €"));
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

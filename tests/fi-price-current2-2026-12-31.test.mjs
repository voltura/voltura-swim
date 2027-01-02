import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument,applyReviewedFinnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";
import facilities from "./fixtures/fi-price-current2-2026-12-31/facilities.json" with {type:"json"};
const fixture=id=>read(new URL("./fixtures/fi-price-current2-2026-12-31/"+id+".projected.html",import.meta.url),"utf8");
const get=id=>structuredClone(facilities.find(f=>f.id===id));
const now="2026-12-31T06:00:00Z",before="2026-12-31T21:59:00Z",after="2026-12-31T22:01:00Z";
for(const id of ["fi-regatta-spa","fi-pohjanrannan-kylpyla","fi-kulttuurisauna-helsinki"]){
  test(id+": reviewed admission updates only an exact prior ticket with exact proof",()=>{
    const f=get(id),s=f.sections[0],page=finnishTicketPages("fi",f,now,true).find(p=>p.sectionId===s.id);
    assert.ok(page);
    const prior=structuredClone(s.admission);
    assert.throws(()=>applyFinnishTicketPage(page,s,fixture(id).replace("</main>","<p>New operator condition</p></main>"),now),/changed/u);
    assert.deepEqual(s.admission,prior);
    const modified=structuredClone(s);
    modified.admission[0].terms.push("Independent owner correction");
    assert.equal(applyFinnishTicketPage(page,modified,fixture(id),now),false);
    assert.equal(applyFinnishTicketPage(page,s,fixture(id),now),true);
    assert.equal(s.admission[0].checkedAt,now);
    if(id==="fi-regatta-spa"){
      assert.ok(s.admission[0].prices.includes("Opiskelijat ma–pe 22 €, la–su 25 €"));
      assert.ok(s.admission[0].terms.some(line=>line.includes("klo 10–14")));
      assert.ok(s.admission[0].terms.some(line=>line.includes("hotellivieraiden")));
    }
    if(id==="fi-pohjanrannan-kylpyla")assert.ok(s.admission[0].prices.includes("Aikuinen 7 €"));
    if(id==="fi-kulttuurisauna-helsinki")assert.ok(s.admission[0].terms.some(line=>line.includes("Yli kahden hengen")));
  });
}
for(const id of ["fi-linnanmaan-uimahalli","fi-orimattilan-uimahalli"]){
  test(id+": January tariff is gated and cannot install offline or with changed bytes",()=>{
    const f=get(id),s=f.sections[0],prior=structuredClone(s.admission);
    const next=at=>finnishTicketDocuments("fi",f,at,true).find(p=>p.item.from==="2027-01-01");
    assert.equal(next(before),undefined);
    const page=next(after);
    assert.ok(page);
    assert.equal(applyReviewedFinnishTicketDocuments({market:"fi",facilities:[f]},after),false);
    assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},after),false);
    assert.throws(()=>applyFinnishTicketDocument(page,s,{bytes:new Uint8Array([0])},after),/changed/u);
    assert.deepEqual(s.admission,prior);
    s.admission[0].checkedAt="2026-12-31T20:00:00Z";
    assert.equal(next(after),undefined);
  });
}

test("Pohjanranta exact January 2 receipt revalidates the old owned rate only",()=>{
  const id="fi-pohjanrannan-kylpyla",f=get(id),s=f.sections[0];
  const old=now,proof="2027-01-02T04:57:26.326Z",at="2027-01-02T08:30:00Z";
  const page=finnishTicketPages("fi",f,old,true).find(p=>p.sectionId===id);
  assert.equal(applyFinnishTicketPage(page,s,fixture(id),old),true);
  const oldRate={...structuredClone(s.admission[0]),checkedAt:"2027-01-01T00:15:26.196Z"};
  const independent={title:"Separate independent booking",prices:["10 €"],terms:[],url:"https://example.invalid/independent",checkedAt:old};
  s.admission=[oldRate,independent];
  const before=structuredClone(s.admission);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},"2027-01-02T04:57:26.325Z"),false);
  assert.deepEqual(s.admission,before);
  assert.throws(()=>applyFinnishTicketPage(page,s,fixture(id),at),/changed/u);
  assert.deepEqual(s.admission,before);
  const divergent=structuredClone(f);
  divergent.sections[0].admission[0].terms.push("Different independent condition");
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[divergent]},at),false);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),true);
  assert.deepEqual(s.admission,[{...oldRate,checkedAt:proof},independent]);
});

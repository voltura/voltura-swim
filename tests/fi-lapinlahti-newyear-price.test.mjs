import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {applyFinnishTicketPage,applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const rows=finnishTicketTables.filter(r=>r.section==="fi-lapinlahden-sauna-helsinki");
const old=rows.find(r=>r.through==="2026-12-31"),next=rows.find(r=>r.from==="2027-01-01");
const before="2026-12-30T12:00:00Z",after="2026-12-31T22:00:01Z"; // Helsinki Jan 1
test("Lapinlahti undated tariff may renew only after actual new-year article check",()=>{
  assert.equal(rows.length,2); assert.equal(old.url,next.url); assert.equal(old.digest,next.digest);
  const s={id:old.section,name:old.name,website:old.website,address:old.address,environment:old.environment,
    admission:old.offers.map(r=>({...structuredClone(r),url:old.url,checkedAt:"2026-12-30T10:00:00Z"}))};
  const f={id:old.section,name:old.owner,operator:old.operator,municipalityCode:old.code,sections:[s]};
  const c={market:"fi",facilities:[f]};
  assert.deepEqual(finnishTicketPages("fi",f,before,true).map(p=>p.item),[old]);
  assert.deepEqual(finnishTicketPages("fi",f,after,true).map(p=>p.item),[next]);
  assert.equal(applyReviewedFinnishTickets(c,after),false);
  const html="<title>Sauna</title><main>"+next.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
  const item={...next,digest:finnishTicketArticle(html,next.url).digest};
  const p={sectionId:s.id,url:item.url,item};
  assert.throws(()=>applyFinnishTicketPage(p,s,html,before));
  assert.throws(()=>applyFinnishTicketPage(p,s,html.replace("12 €","13 €"),after));
  assert.equal(applyFinnishTicketPage(p,s,html,after),true);
  assert.equal(s.admission[0].checkedAt,after);
  assert.match(s.admission[0].terms.join(" "),/Tarkista ajankohtaiset yleisövuorot/u);
  assert.doesNotMatch(s.admission[0].terms.join(" "),/kassaan|käteinen|2027/u);
});

test("dated current sauna tariff restores visibility, never the outdated January-labelled programme",()=>{
 const proof=next.currentProof,at=proof.checkedAt;
 const hours=[{validFrom:"2026-12-30",validTo:"2026-12-31",notes:["December only"]}];
 const s={id:old.section,name:old.name,website:old.website,address:old.address,environment:old.environment,
   hours:structuredClone(hours),admission:old.offers.map(r=>({...structuredClone(r),url:old.url,checkedAt:"2026-12-12T04:02:00.000Z"}))};
 const f={id:old.section,name:old.owner,operator:old.operator,municipalityCode:old.code,sections:[s]};
 const c={market:"fi",facilities:[f]};
 assert.equal(applyReviewedFinnishTickets(c,new Date(Date.parse(at)-1).toISOString()),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.hours,hours);
 assert.deepEqual(s.admission,next.updated.map(r=>({...r,url:next.url,checkedAt:at})));
 assert.doesNotMatch(s.admission[0].terms.join(" "),/kassaan|käteinen|2027/u);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {admissionVisible} from "../src/model.ts";
const item=finnishTicketTables.find(r=>r.section==="fi-koivurannan-saunalautta-oulu");
const at=item.currentProof.checkedAt;
function fixture(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:false,hours:[{notes:["Separate observed programme"]}],
    admission:item.updated.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-31T09:46:32.015Z"}))};
  const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
  return {s,f,c:{market:"fi",facilities:[f]}};
}
test("actual January re-review of the same dated winter edition renews exact prices, not availability",()=>{
  const {s,c}=fixture(),hours=structuredClone(s.hours);
  const old=structuredClone(s.admission),before=new Date(Date.parse(at)-1).toISOString();
  assert.equal(item.currentProof.digest,item.digest);
  assert.match(item.currentProof.evidence.join(" "),/01\.11\.2026-30\.04\.2027/u);
  assert.equal(admissionVisible(old[0],new Date(at)),false);
  assert.equal(applyReviewedFinnishTickets(c,before),false);
  assert.deepEqual(s.admission,old);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.equal(admissionVisible(s.admission[0],new Date(at)),true);
  assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
  assert.deepEqual(s.hours,hours);
  assert.equal(s.reservationOnly,false);
  assert.match(s.admission[0].prices.join(" "),/Pelkkä avanto 3,00 €/u);
  assert.match(s.admission[0].terms.join(" "),/Poreamme saunan yhteydessä 4,00 €/u);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("winter source does not renew or migrate into another venue or summer programme",()=>{
  const {f}=fixture();
  assert.equal(finnishTicketPages("fi",f,at,true).filter(p=>p.item===item).length,1);
  const old={...f,sections:f.sections.map(s=>({...s,reservationOnly:true}))};
  assert.equal(finnishTicketPages("fi",old,"2026-12-31T12:00:00Z",true).filter(p=>p.item===item).length,1);
  assert.equal(finnishTicketPages("fi",old,at,true).filter(p=>p.item===item).length,0);
  assert.equal(finnishTicketPages("fi",f,"2027-05-01T00:00:00+03:00",true).filter(p=>p.item===item).length,0);
  assert.equal(finnishTicketPages("fi",{...f,operator:"Other proprietor"},at,true).filter(p=>p.item===item).length,0);
});

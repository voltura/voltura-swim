import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyReviewedFinnishTickets,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const [main,city]=finnishTicketTables.filter(i=>i.section==="fi-kylpylanrannan-sauna-heinola");
const sannan=finnishTicketTables.find(i=>i.section==="fi-sannan-sauna-helsinki");
const at="2026-12-31T13:00:00Z";
function sample(i,rows,url=i.url){
  const f={id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
    admission:rows.map(r=>({...structuredClone(r),url,checkedAt:"2026-12-12T00:00:00Z"}))}]};
  return {market:"fi",facilities:[f]};
}
test("Heinola's separately sourced municipal changing-room card and private sauna cannot overwrite each other",()=>{
  const c=sample(main,main.offers),f=c.facilities[0],s=f.sections[0];
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.equal(s.admission.length,3);
  assert.match(s.admission[1].prices[0],/120 €\/h/);
  assert.equal(s.admission[2].url,city.url);
  assert.match(s.admission[2].scope,/ei saunalippu/);
  const altered=sample(main,main.offers);altered.facilities[0].sections[0].admission[0].prices.push("Independent edit");
  assert.equal(applyReviewedFinnishTickets(altered,at),false);
  const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===main);
  const municipal=structuredClone(s.admission[2]);
  assert.equal(applyFinnishTicketPage({...page,item:{...main,verify:()=>true}},s,"",at),true);
  assert.deepEqual(s.admission[2],municipal);
  assert.equal(s.admission[0].checkedAt,at);
  assert.ok(!finnishTicketPages("fi",f,"2027-05-01T00:00:00Z",true).some(p=>p.item===city));
});
test("Sannan winter card preserves summer record and does not promise a 2027 single ticket date",()=>{
  const c=sample(sannan,sannan.supplementalAdmission.offers,sannan.supplementalAdmission.url),f=c.facilities[0],s=f.sections[0],old=structuredClone(s.admission[0]);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.deepEqual(s.admission[0],old);
  assert.match(s.admission[1].prices.join(" "),/61 €.*10 €/);
  assert.match(s.admission[1].scope,/sauna ja suihkut eivät ole talvella käytössä/);
  assert.match(s.admission[1].terms.join(" "),/vuoden 2027 kertakäyntivuoroja ei ole vielä ilmoitettu/);
  assert.ok(!finnishTicketPages("fi",f,"2027-05-01T00:00:00Z",true).some(p=>p.item===sannan));
});

import assert from "node:assert/strict";
import {test} from "node:test";
import {goparkSummerPresale as item,goparkSaunaProof,goparkSeasonProof} from "../scripts/fi-gopark-summer-presale.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:18:00Z",old="2026-12-12T03:59:00Z";
function venue(source=item.supplementalAdmission){
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{
    id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:source.offers.map(row=>({...structuredClone(row),checkedAt:old,url:source.url})),
  }]};
}
test("GoPark presale never statically renews winter admission and expires before summer",()=>{
  const f=venue(), s=f.sections[0], p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
  assert.ok(p);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
  assert.equal(s.admission[0].checkedAt,old);
  assert.equal(finnishTicketPages("fi",f,"2027-06-01T00:00:00Z",true).some(p=>p.item===item),false);
});
test("GoPark current shop links exact public 2027 summer products",{
  skip:process.env.VOLTURA_LIVE_FI_GOPARK_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(),html=await fetchNordicSource(item.url,{retries:0});let sauna,season;
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:async u=>{
    const h=await fetchNordicSource(u,{retries:0});if(u.includes("viikonloppu"))sauna=h;else season=h;return h;
  }});
  for(const source of [item.supplementalAdmission,...item.alternateSupplementalAdmissions]){
    const f=venue(source),s=f.sections[0],p=finnishTicketPages("fi",f,now,true).find(p=>p.item===item);
    const previous=structuredClone(s.admission[0]);assert.equal(applyFinnishTicketPage(p,s,proof,now),true);
    assert.deepEqual(s.admission[0],previous);assert.deepEqual(s.admission[1].prices,["Kaksi henkilöä 44 €"]);
    s.admission[1].prices=["Independent"];assert.equal(applyFinnishTicketPage(p,s,proof,now),false);
  }
  assert.equal(goparkSaunaProof(sauna.replaceAll("44,00","45,00")),false);
  assert.equal(goparkSeasonProof(season.replaceAll("149,00","150,00")),false);
});

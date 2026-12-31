import assert from "node:assert/strict";
import {test} from "node:test";
import {raumaSummerSaunaTickets as items,raumaSummerSaunaProof} from "../scripts/fi-rauma-summer-sauna-tickets.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T15:57:00Z";
function venue(item){
  const old=item.offers.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-12T04:00:00.000Z"}));
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:old};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Rauma summer tariffs renew independently and remain explicitly seasonal",()=>{
  for(const item of items){
    const f=venue(item), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
    assert.equal(p.item,item);
    assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
    assert.throws(()=>applyFinnishTicketPage(p,s,"<title>Different sauna</title><main>Maksuton</main>",at));
    assert.deepEqual(s.admission[0].prices,item.offers[0].prices);
    assert.match(item.updated[0].scope,/kesä–elokuun/u);
    s.address="Elsewhere";assert.equal(finnishTicketPages("fi",f,at,true).length,0);
  }
});
test("Four live municipal named price articles renew exactly their existing public summer tariffs",{
  skip:process.env.VOLTURA_LIVE_FI_RAUMA_SUMMER_PRICE!=="1",
},async()=>{
  const html=await fetchNordicSource(items[0].url,{retries:0}),now=new Date().toISOString();
  for(const item of items){
    assert.equal(raumaSummerSaunaProof(html,item.section),true);
    const f=venue(item),s=f.sections[0],[p]=finnishTicketPages("fi",f,now,true);
    assert.equal(applyFinnishTicketPage(p,s,html,now),true);
    assert.deepEqual(s.admission[0].prices,item.offers[0].prices);
    assert.match(s.admission[0].terms.at(-1),/Tarkista ensi kesän/u);
    s.admission[0].prices=["Independent"];
    assert.equal(applyFinnishTicketPage(p,s,html,new Date(Date.parse(now)+3600000).toISOString()),false);
  }
  for(const item of items.filter(x=>x.section.includes("noitajarven")))
    assert.equal(raumaSummerSaunaProof(html.replaceAll("perhepassi 40","perhepassi 45"),item.section),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import {helsinkiFamilyTickets} from "../scripts/fi-helsinki-family-tickets.mjs";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
const at="2026-12-31T11:00:00Z",renewed="2027-01-01T11:00:00Z";
const current=helsinkiFamilyTickets.filter(r=>r.from==="2026-12-19");
const first=current[0], url=first.url;
function fixture(content, slug=["hinnasto","uimahallien-perhelippu-lomakausille"]) {
 return '<html lang="fi"><body><script id="__NEXT_DATA__" type="application/json">'+JSON.stringify({
  locale:"fi",isFallback:false,gsp:true,page:"/pages/[...slug]",query:{slug},
  props:{pageProps:{locale:"fi",page:{__typename:"Page",id:"cG9zdDoyMDQ3MA==",language:{locale:"fi"},
    title:"Uimahallien perhelippu lomakausille",uri:"/fi/pages/hinnasto/uimahallien-perhelippu-lomakausille/",modules:[],content}}},
 })+'</script></body></html>';
}
const html=fixture("<p>"+first.evidence.join(" ")+"</p>");
function destination(item,supplement=item.supplementalAdmission) {
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
  admission:supplement.offers.map(row=>({...structuredClone(row),url:supplement.url,checkedAt:"2026-12-31T10:00:00Z"}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 return {section,f};
}
function proof(page) { return {...page,item:{...page.item,digest:finnishTicketArticle(html,url).digest}}; }
test("holiday ticket is separate, exact four halls, exact prior tariff source and valid period",()=>{
 assert.equal(current.length,4);
 for(const item of current) for(const supplemental of [item.supplementalAdmission,...item.alternateSupplementalAdmissions]) {
  const {section,f}=destination(item,supplemental),primary=structuredClone(section.admission);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  const route=finnishTicketPages("fi",f,at,true).find(p=>p.url===url);
  assert.ok(route);
  const p=proof(route);
  assert.throws(()=>applyFinnishTicketPage(p,section,fixture("<p>"+first.evidence.join(" ").replace("10 euron","11 euron")+"</p>"),at));
  assert.throws(()=>applyFinnishTicketPage(p,section,fixture(first.evidence.join(" "),["hinnasto","unrelated"]),at));
  const edited=structuredClone(section);edited.admission[0].terms.push("Independently edited.");
  assert.equal(applyFinnishTicketPage(p,edited,html,at),false);
  assert.equal(applyFinnishTicketPage(p,section,html,at),true);
  assert.deepEqual(section.admission.slice(0,primary.length),primary);
  assert.equal(applyFinnishTicketPage(p,section,html,renewed),true);
  assert.equal(section.admission.length,primary.length+1);
  assert.equal(section.admission.at(-1).prices[0],"1–2 aikuista ja 1–3 lasta (7–17 v.) 10 €");
  assert.equal(finnishTicketPages("fi",f,"2027-01-07T10:00:00Z",true).some(p=>p.url===url),false);
  const winter=finnishTicketPages("fi",f,"2027-02-20T10:00:00Z",true).find(p=>p.url===url);
  assert.ok(winter);
  assert.equal(applyFinnishTicketPage(proof(winter),section,html,"2027-02-20T10:00:00Z"),true);
  assert.equal(section.admission.length,primary.length+1);
  assert.equal(finnishTicketPages("fi",{...f,operator:"other"},at,true).some(p=>p.url===url),false);
 }
 const jakomaki=current.find(r=>r.section==="fi-jakomaen-uimahalli");
 assert.ok(jakomaki.offers[0].terms.some(t=>t.includes("naisten varattaville")));
 const yrjo=current.find(r=>r.section==="fi-yrjonkatu");
 assert.equal(yrjo.offers[0].scope,"Ensimmäinen kerros");
});
test("2027 ordinary Helsinki tariff can still transition while holiday ticket is present",()=>{
 for(const item of current.filter(r=>r.section!=="fi-yrjonkatu")) {
  const {section,f}=destination(item);const p=proof(finnishTicketPages("fi",f,at,true).find(p=>p.url===url));
  assert.equal(applyFinnishTicketPage(p,section,html,at),true);
  const next=finnishTicketTables.find(r=>r.section===item.section&&r.from==="2027-01-01");
  const main=finnishTicketPages("fi",f,renewed,true).find(p=>p.item===next);assert.ok(main);
  const standard=structuredClone(section.admission[0]);const promotion=structuredClone(section.admission[1]);
  const standardHtml=fixture("<p>"+next.evidence.join(" ")+"</p>",["hinnasto"])
    .replace("cG9zdDoyMDQ3MA==","cG9zdDoxMjU4Mg==")
    .replace("Uimahallien perhelippu lomakausille","Helsingin liikuntapalveluiden hinnasto")
    .replace("/fi/pages/hinnasto/uimahallien-perhelippu-lomakausille/","/fi/pages/hinnasto/");
  const standardProof={...main,item:{...next,digest:finnishTicketArticle(standardHtml,next.url).digest}};
  assert.equal(standard.url,next.previousUrl);
  assert.equal(applyFinnishTicketPage(standardProof,section,standardHtml,renewed),true);
  assert.deepEqual(section.admission[0],{...next.updated[0],url:next.url,checkedAt:renewed});
  assert.deepEqual(section.admission.at(-1),promotion);
  assert.deepEqual(section.admission.slice(0,-1),next.updated.map(row=>({...row,url:next.url,checkedAt:renewed})));
 }
});

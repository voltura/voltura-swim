import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-keravan-maauimala");
const at=item.checkedAt,early=new Date(Date.parse(at)-1).toISOString();
const inner="https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/";
const fixture=()=>{const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
  hours:[{notes:["independent closed renovation status"]}],admission:item.offers.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-12T06:40:00Z"}))};
  const sibling={id:item.facility,admission:[{title:"Indoor only"}]};const f={id:item.facility,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s,sibling]};return {s,f,sibling,c:{market:"fi",facilities:[f]}};};
test("Kerava exact current standing price parity preserves renovation and no indoor-specific products",()=>{
 const{s,f,c,sibling}=fixture(),before=structuredClone(s),oldSibling=structuredClone(sibling);
 assert.equal(finnishTicketPages("fi",f,early,true).some(p=>p.item===item),false);
 assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.deepEqual(s.admission[0].prices,before.admission[0].prices);
 assert.match(s.admission[0].terms[0],/kesän lopullisia hintoja ole vahvistettu/);
 assert.equal(s.admission[0].prices.some(p=>/aamu|kuntosali|70 vuotta/i.test(p)),false);
 const changed=structuredClone(s);changed.admission=before.admission;assert.deepEqual(changed,before);assert.deepEqual(sibling,oldSibling);
 const override=fixture();override.s.admission[0].prices[0]="Independent current rate";
 assert.equal(applyReviewedFinnishTickets(override.c,at),false);
});
test("Kerava linked exact pages require same standing parity, canonical link and exact inner tariff",async()=>{
 const{s,f}=fixture();
 const outer="<title>Outdoor</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+'<a href="'+inner+'">hintatiedot.</a></main>';
 const inside="<title>Indoor</title><main>"+item.innerEvidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const synthetic={...item,digest:finnishTicketArticle(outer,item.url).digest,innerDigest:finnishTicketArticle(inside,inner).digest};
 const calls=[];const readPage=async url=>{calls.push(url);return inside;};const canStartSource=()=>true;
 const pair=await synthetic.read({url:item.url,html:outer,readPage,canStartSource});
 assert.deepEqual(calls,[inner]);assert.equal(synthetic.verify(pair),true);
 assert.equal(synthetic.verify({...pair,inner:inside.replace("6,80","7,80")}),false);
 await assert.rejects(synthetic.read({url:item.url,html:outer.replace(inner,"https://example.org/"),readPage,canStartSource}));
 await assert.rejects(synthetic.read({url:item.url,html:outer,readPage,canStartSource:()=>false}));
 assert.deepEqual(calls,[inner]);assert.equal(applyFinnishTicketPage({sectionId:s.id,url:item.url,item:synthetic},s,pair,at),true);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).some(p=>p.item===item),false);
});

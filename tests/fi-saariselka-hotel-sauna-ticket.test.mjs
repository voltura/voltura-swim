import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {saariselkaHotelSaunaTicket as item,saariselkaGuestSaunaProof} from "../scripts/fi-saariselka-hotel-sauna-ticket.mjs";
import {spaSaunaClosurePool,spaSaunaClosureSpecs} from "../scripts/fi-current-spa-sauna-closures.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";

const closure=spaSaunaClosureSpecs[0];
const time="2027-01-01T00:45:00Z";
const oldTime="2027-01-01T00:15:26.196Z";
function destination(){
  const source={url:item.url,checkedAt:oldTime};
  const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
    location:closure.point,sources:{facts:{url:closure.facts},hours:source,status:source,visit:source},
    hours:[{label:"Kylpylä",kind:"swim",week:Array.from({length:7},()=>[]),validFrom:"2026-12-31",validTo:closure.through,source,notes:[closure.priorGeneratedNote]}],
    exceptions:[],holidays:[],closure:{from:"2026-12-31",to:closure.through,text:closure.priorGeneratedNote,url:item.url},
    visit:{notes:[closure.priorGeneratedNote,"Unrelated visitor information"],links:[]}};
  return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Latest Saariselkä guest-only sauna announcement cannot reopen public swimming or be installed from a static review",()=>{
  const {section,facility}=destination(),old=structuredClone(section);
  const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
  assert.equal(plan("2027-01-01T00:30:00Z"),undefined);
  assert.equal(plan("2027-02-01T00:00:00Z"),undefined);
  const page=plan(time);assert.ok(page);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},time),false);
  assert.throws(()=>applyFinnishTicketPage(page,section,"<main>Saunat 10 €</main>",time));
  assert.deepEqual(section,old);
  assert.match(item.updated[0].scope,/Vain hotellivieraille/u);
  assert.match(item.updated[0].scope,/altaat ovat edelleen suljettuina/u);
  facility.operator="Other";assert.equal(plan(time),undefined);
});
test("Saariselkä correction recognizes only its exact previous generated closure while preserving all empty public swim hours",()=>{
  const {section,facility}=destination();
  const source={url:item.url,checkedAt:time};
  const html='<title>'+closure.title+'</title><link rel="canonical" href="'+item.url+'"><main>'+closure.evidence.map(x=>'<p>'+x+'</p>').join("")+'</main>';
  const pool=spaSaunaClosurePool(closure,{main:winterDocument(html).digest});
  const result=pool.parse(html,source,facility.id),now=new Date(time);
  assert.equal(pool.matches(facility,section),true);
  assert.equal(pool.ownsPrevious(section,result,now),true);
  assert.equal(pool.ownsPrevious({...section,closure:{...section.closure,text:"Other"}},result,now),false);
  assert.equal(pool.ownsPrevious({...section,hours:[{...section.hours[0],notes:[closure.note]}]},result,now),false);
  assert.ok(result.hours.every(h=>h.kind==="swim"&&h.week.every(v=>v.length===0)));
  const visitor=pool.visitor(section,source);
  assert.match(visitor.fields.closure.text,/Hotellivieraiden/u);
  assert.match(visitor.fields.closure.text,/ei uintia/u);
  assert.ok(visitor.fields.visit.notes.includes("Unrelated visitor information"));
  assert.ok(!visitor.fields.visit.notes.includes(closure.priorGeneratedNote));
});
test("Saariselkä live operator latest dated notice proves restricted €10 sauna, still-closed pool and rejects older or altered rates",{skip:process.env.VOLTURA_LIVE_FI_SAARISELKA!=="1"},async()=>{
  const html=await fetchNordicSource(item.url,{retries:0}),now=new Date().toISOString();
  assert.equal(saariselkaGuestSaunaProof(html),true);
  for(const edit of [
    $=>$("p").filter((_,el)=>$(el).text().includes("hotellivieraillemme hintaan 10")).text("Saunat ovat avoinna päivittäin klo 16–21 hotellivieraillemme hintaan 11 €/hlö."),
    $=>$("p").filter((_,el)=>$(el).text().includes("Saunat ovat avoinna päivittäin klo 16–21 hotellivieraillemme")).attr("hidden",""),
    $=>$("p").filter((_,el)=>$(el).text().includes("Saunat ovat avoinna päivittäin klo 16–21 hotellivieraillemme")).text("Saunat ovat avoinna kaikille hintaan 10 €/hlö."),
    $=>$("p").filter((_,el)=>$(el).text().trim()==="28.12.2026").text("28.10.2026"),
  ]) {const $=load(html);edit($);assert.equal(saariselkaGuestSaunaProof($.html()),false);}
  const {section,facility}=destination();
  const source={url:item.url,checkedAt:now};
  const pool=spaSaunaClosurePool(closure);
  const itinerary=pool.parse(html,source,facility.id);
  assert.equal(pool.ownsPrevious(section,itinerary,new Date(now)),true);
  assert.ok(itinerary.hours.every(h=>h.kind==="swim"&&h.week.every(v=>v.length===0)));
  const page=finnishTicketPages("fi",facility,now,true).find(p=>p.item===item);
  assert.ok(page);
  const other=structuredClone(section);
  other.admission=[{title:"Different offer",prices:["100 €"],url:item.url,checkedAt:oldTime}];
  assert.equal(applyFinnishTicketPage(page,other,html,now),false);
  assert.equal(applyFinnishTicketPage(page,section,html,now),true);
  assert.equal(section.admission[0].prices[0],"10 € / henkilö");
  assert.match(section.admission[0].title,/Hotellivieraiden.*ei uintia/u);
  assert.equal(applyFinnishTicketPage(page,section,html,now),false);
});

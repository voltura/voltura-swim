import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {danishCurrentSpaScopeRoute,danishCurrentSpaProgramme,skodsborgPanelDigest} from "../scripts/danish-current-spa-scope.mjs";
import{nordicTicketReviews,recordNordicTicket}from"../scripts/nordic-reviewed-tickets.mjs";
const now=new Date("2026-12-31T11:25:00Z");
for(const id of ["dk-sydthy","dk-fjordgaarden","dk-skodsborg"])test(id+" separately booked spa scope and year-end rules",()=>{
  const f=structuredClone(denmark.facilities.find(f=>f.id===id)),s=f.sections[0],route=danishCurrentSpaScopeRoute(f,now),source={url:route.url,checkedAt:now.toISOString()};
  s.hours=[];s.exceptions=[];s.sources.hours={url:s.website,checkedAt:""};delete s.sources.hoursSupplement;
  assert.equal(route.matches(f,s),true);
  const p=danishCurrentSpaProgramme(id,source);
  assert.ok(p.hours.every(h=>h.facilityOnly&&h.week.filter(Boolean).flat().every(x=>x.restricted)));
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  assert.equal(route.matches(f,s),true);
  const h=(i,date)=>hoursFor(s,s.hours[i],date,"dk");
  if(id==="dk-sydthy"){
    assert.deepEqual(h(0,"2026-12-31"),[]);
    assert.equal(h(1,"2027-01-02"),null);
    assert.equal(h(0,"2027-01-07")[0].end,1290);
    assert.match(h(0,"2027-01-05")[0].note,/Fra 13 år/);
  }else if(id==="dk-fjordgaarden"){
    assert.equal(h(0,"2026-12-31"),null);
    assert.equal(h(0,"2027-01-09"),null);
    assert.deepEqual(h(1,"2027-01-09").map(({start,end})=>[start,end]),[[960,1320]]);
    assert.match(h(1,"2027-01-09")[0].note,/16–17 år med en voksen/);
  }else{
    assert.deepEqual(h(0,"2026-12-31").map(({start,end})=>[start,end]),[[420,1020]]);
    assert.deepEqual(h(0,"2027-01-04").map(({start,end})=>[start,end]),[[420,1260]]);
  }
  s.exceptions.push({from:"2027-01-20",to:"2027-01-20",intervals:[]});assert.equal(route.matches(f,s),false);
});
test("Skodsborg reads only the public controlled accordion; altered times are distinguishable",()=>{
  const panel=["panel","Spa & Fitness","heading"],h=(time,hidden="")=>`<article class="accordion-item"><h2 id="heading"><button data-bs-target="#panel" aria-controls="panel" aria-expanded="false" ${hidden}>Spa &amp; Fitness</button></h2><div id="panel" class="accordion-collapse collapse" aria-hidden="true" aria-labelledby="heading"><div class="accordion-body">Spa åbner kl. ${time}</div></div></article>`;
  const a=skodsborgPanelDigest(h("07.00"),panel);assert.notEqual(a,skodsborgPanelDigest(h("08.00"),panel));
  assert.throws(()=>skodsborgPanelDigest(h("07.00","hidden"),panel));
  assert.throws(()=>skodsborgPanelDigest(h("07.00").replace("aria-controls=\"panel\"","aria-controls=\"other\""),panel));
});
test("Great Northern lists all advertised named starting-price slots, not guaranteed daily hours",()=>{
  const id="dk-great-northern",r=nordicTicketReviews.get(id).at(-1),s={id,admission:[structuredClone(r.previous)]};
  assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true),true);
  assert.equal(s.admission[0].prices.length,5);
  assert.match(s.admission[0].terms.join(" "),/ikke garanterede daglige åbningstider/);
});

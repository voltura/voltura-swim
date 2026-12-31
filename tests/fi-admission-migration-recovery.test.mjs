import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finnishBookingTickets } from "../scripts/fi-booking-tickets.mjs";
import { finnishSaunaVisitorTickets } from "../scripts/fi-sauna-visitor-tickets.mjs";
import { finnishAdmissionRecoveryGroups, boundedApparaRecoveryFetch } from "../scripts/fi-admission-recovery.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const [app,arc]=finnishBookingTickets;
const hark=finnishSaunaVisitorTickets.find(i=>i.section==="fi-harkon-sauna-tohmajarvi");
const at="2026-12-31T08:00:00Z", old="2026-12-15T00:00:00Z";
function sample(items=[app,arc,hark]){
  const candidate=structuredClone(seed);
  candidate.facilities=items.map(item=>{
    const f=structuredClone(seed.facilities.find(f=>f.id===item.section));
    Object.assign(f,{name:item.owner,operator:item.operator,municipalityCode:item.code});
    const s=f.sections[0];
    Object.assign(s,{id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:item.reservationOnly});
    delete s.closure;
    delete s.nonPublicAccess;
    s.admission=item.offers.map(row=>({...structuredClone(row),checkedAt:old,url:item.previousUrl}));
    return f;
  });
  delete candidate.cardThumbnails;
  return candidate;
}
const groups=(candidate,stamp=at)=>finnishAdmissionRecoveryGroups(candidate,stamp);
test("exact old-source plain and one Appara migration use normal fair lane; browser and custom renewal excluded",()=>{
  const c=sample();
  assert.deepEqual(groups(c).map(g=>g.url),[hark.url,app.url]);
  assert.equal(groups(c).filter(g=>g.custom).length,1);
  assert.deepEqual(groups(c,"2026-12-31T08:30:00Z").map(g=>g.url),[hark.url]);
  // Actual exact seed alternative, not a permissive partial match.
  c.facilities[0].sections[0].admission=app.seedOffers.map(row=>({...structuredClone(row),checkedAt:old,url:app.previousUrl}));
  assert.equal(groups(c).length,2);
  const s=c.facilities[0].sections[0];
  const page=finnishTicketPages("fi",c.facilities[0],at,true).find(p=>p.url===app.url);
  const proof={checkedAt:at,operator:"fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f",digest:"d480327a8c6a8c2f8812ab580a34f49b5c4cbece86e85ab7a79c7127bec9d159",
    variants:[["aikuinen",990],["lapsi",690]].map(([kind,cents])=>({name:"Kertalippu "+kind+" (yleinen vuoro)",currency:"EUR",forSale:true,isAvailable:true,unitCost:cents,startingPrice:cents,showStartingPrice:false,reservableResourceLimit:{simultaneouslyReservationAmount:12}}))};
  const independent={title:"Other offer",url:"https://www.appara.fi/",checkedAt:old,prices:["10 €"]};
  s.admission.push(independent);
  assert.equal(applyFinnishTicketPage(page,s,proof,at),true);
  assert.deepEqual(s.admission.at(-1),independent);
  assert.equal(s.admission[0].url,app.url);
  assert.deepEqual(groups(c,"2027-01-01T08:00:00Z").map(g=>g.url),[hark.url]);
});
test("changed, mixed, future, closed and unpriced migration claims are rejected",()=>{
  for(const mutate of [
    s=>s.admission[0].prices=["edited"],
    s=>s.admission.push({...structuredClone(hark.updated[0]),checkedAt:old,url:hark.url}),
    s=>s.admission[0].checkedAt=at,
    s=>s.closure={},
    s=>s.admission[0].prices=[],
  ]){
    const c=sample([hark]);
    mutate(c.facilities[0].sections[0]);
    assert.deepEqual(groups(c),[]);
  }
});
test("custom wrapper has three exact GETs, an abort deadline, and no starts after budget",async()=>{
  const calls=[];
  const url=app.url;
  const fn=boundedApparaRecoveryFetch(async(u,o)=>{calls.push([u,o.signal]);return new Response("okay");},performance.now()+1000,()=>true);
  assert.throws(()=>fn("https://example.com"),/budget/);
  assert.throws(()=>fn(url,{method:"POST"}),/budget/);
  await fn(url);await fn(url);await fn(url);
  assert.throws(()=>fn(url),/budget/);
  assert.equal(calls.length,3);
  const start=performance.now();
  const keepAlive=setTimeout(()=>{},100);
  try {
    const aborting=boundedApparaRecoveryFetch((_u,o)=>new Promise((resolve,reject)=>{
      o.signal.addEventListener("abort",()=>reject(o.signal.reason),{once:true});
    }),start+25,()=>true);
    await assert.rejects(aborting(url),{name:"TimeoutError"});
    assert.ok(performance.now()-start<1000);
    assert.throws(()=>aborting(url),error=>error.name==="TimeoutError" || /budget/.test(error.message));
  } finally {clearTimeout(keepAlive);}
});
test("changed Appara response during recovery preserves old admission",async()=>{
  const c=sample([app]);
  // 08:00 is recovery cadence; normal source is not due.
  const calls=[];
  const before=structuredClone(c.facilities[0].sections[0].admission);
  const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
    fetchImpl:async(url)=>{calls.push(url);return new Response("<title>unexpected</title>",{headers:{"content-type":"text/html"}});},report:()=>{}});
  assert.deepEqual(after.facilities[0].sections[0].admission,before);
  assert.equal(calls.filter(u=>u===app.url).length,1);
});

test("plain migration failure when its ordinary slot is due does not duplicate the attempt",async()=>{
  const c=sample([hark]);
  let now=new Date(at);
  while(!finnishTicketPages("fi",c.facilities[0],now.toISOString()).some(p=>p.url===hark.url))
    now=new Date(+now+30*60*1000);
  const calls=[];
  const before=structuredClone(c.facilities[0].sections[0].admission);
  const after=await refreshNordicCatalogue(c,{now,reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
    download:async(url)=>{calls.push(url);if(url===hark.url)return "<main>Changed terms</main>";throw Error("Unavailable");},
    fetchImpl:async()=>new Response("Unavailable",{status:404}),report:()=>{}});
  assert.deepEqual(after.facilities[0].sections[0].admission,before);
  assert.equal(calls.filter(u=>u===hark.url).length,1);
});

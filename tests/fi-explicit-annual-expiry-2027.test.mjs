import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { createHash } from "node:crypto";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketPages, finnishTicketActivationAge, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketDocuments, finnishTicketDocumentActivationAge, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
import { withdrawExpiredFinnishAnnualTickets, finnishAdmissionRecoveryGroups } from "../scripts/fi-admission-recovery.mjs";
import { finnishAnnualPredecessor } from "../scripts/fi-expired-annual-tickets.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const all=[...finnishTicketTables,...finnishTicketReviews,...finnishTicketDocumentReviews];
const before="2026-12-31T21:59:59Z",at="2026-12-31T22:15:00Z",later="2027-01-02T10:00:00Z";
const cases=[
  ["fi-maauimalan-sauna-paimio","offers","2026-12-31T10:46:05.058Z"],
  ["fi-petreliuksen-uimahalli","updated","2026-12-30T23:45:41.947Z"],
  ["fi-peurungan-kylpyla","updated","2026-12-31T07:46:57.067Z"],
  ["fi-saaronniemen-talviuinti-turku","updated","2026-12-31T03:16:32.438Z"],
  ["fi-haukiputaan-uimahalli-vesi-jatuli","offers","2026-12-31T12:45:01.822Z"],
  ["fi-raatin-uimahalli","offers","2026-12-31T12:45:01.822Z"],
  ["fi-yrjonkatu","offers","2026-12-30T23:15:56.244Z"],
  ...["fi-espoonlahden-uimahalli","fi-keski-espoon-uimahalli","fi-leppavaaran-uimahalli","fi-matinkylan-uimahalli"].map(id=>
    [id,"offer","2026-12-31T08:46:03.531Z"]),
  ["fi-pieksamaen-uimahalli","offer","2026-12-31T10:46:05.058Z"],
  ...["fi-vaajakosken-uimahalli-wellamo","fi-vesiliikuntakeskus-aaltoalvari"].map(id=>
    [id,"offer","2026-12-31T12:16:10.212Z"]),
];
const independent={title:"Independent public session",prices:["10 €"],terms:["Distinct service"],url:"https://example.org/unchanged",checkedAt:"2026-12-31T13:00:00Z"};
function sample([id,field,checkedAt]){
  const old=all.find(i=>i.section===id&&i.through==="2026-12-31");
  const facility=structuredClone(seed.facilities.find(f=>f.id===(old.facility??old.section)));
  const section=facility.sections.find(s=>s.id===id);
  if(old.owner)facility.name=old.owner;
  if(old.operator!==undefined)facility.operator=old.operator;
  facility.municipalityCode=old.code;
  Object.assign(section,{name:old.name,website:old.website,address:old.address??undefined,environment:old.environment,reservationOnly:old.reservationOnly});
  delete section.closure;delete section.nonPublicAccess;delete facility.upcoming;
  const item=Array.isArray(old[field])?old[field][0]:old[field];
  const row={...structuredClone(item),url:old.url,checkedAt};
  section.admission=[row];
  if(id==="fi-yrjonkatu")section.admission.push(structuredClone(independent));
  return {facility,section,row};
}
const catalogue=sites=>({...structuredClone(seed),facilities:sites.map(s=>s.facility),cardThumbnails:undefined});
function plans(f,when){
  return [
    ...finnishTicketPages("fi",f,when,true).map(p=>({p,age:finnishTicketActivationAge,kind:"page"})),
    ...finnishTicketDocuments("fi",f,when,true).map(p=>({p,age:finnishTicketDocumentActivationAge,kind:"doc"})),
  ].filter(x=>x.p.item.from==="2027-01-01");
}
test("exact verified old annual rates expire at Finnish midnight; every successor still has its original ownership",()=>{
  const sites=cases.map(sample),candidate=catalogue(sites),prior=structuredClone(candidate);
  assert.equal(isCatalogue(candidate),true);
  assert.equal(withdrawExpiredFinnishAnnualTickets(candidate,before),false);
  assert.deepEqual(candidate,prior);
  const owners=sites.map(({facility,section})=>plans(facility,at).filter(x=>x.age(x.p.item,section,at)!==undefined).map(x=>x.p.url));
  assert.ok(owners.every(x=>x.length===1));
  assert.equal(withdrawExpiredFinnishAnnualTickets(candidate,at),true);
  for(const [index,{facility,section,row}] of sites.entries()){
    const marker=section.admission[0];
    assert.deepEqual(marker,{...row,prices:[],terms:[]});
    assert.deepEqual(plans(facility,at).filter(x=>x.age(x.p.item,section,at)!==undefined).map(x=>x.p.url),owners[index]);
    if(section.id==="fi-yrjonkatu")assert.deepEqual(section.admission[1],independent);
    const oldSection=prior.facilities[index].sections.find(s=>s.id===section.id);
    assert.deepEqual({...section,admission:oldSection.admission},oldSection);
  }
  assert.equal(isCatalogue(candidate),true);
  assert.equal(withdrawExpiredFinnishAnnualTickets(candidate,at),false);
  const shape=c=>finnishAdmissionRecoveryGroups(c,at).map(g=>[g.url,g.entries.map(e=>e.page.sectionId)]);
  assert.deepEqual(shape(candidate),shape(prior));
});

test("zero source budget retires only exact annual prices; later live page proof consumes original marker",async()=>{
  const site=sample(cases[0]),candidate=catalogue([site]);
  const next=await refreshNordicCatalogue(candidate,{now:new Date(at),reviewedSeed:structuredClone(candidate),
    canStartSource:()=>false,fetchImpl:()=>assert.fail("Retirement must not fetch"),report:()=>{}});
  const f=next.facilities[0],s=f.sections.find(s=>s.id===site.section.id);
  assert.deepEqual(s.admission,[{...site.row,prices:[],terms:[]}]);
  const p=finnishTicketPages("fi",f,later,true).find(p=>p.item.from==="2027-01-01");
  assert.ok(p);const html="<title>Council decision</title><main><h1>Council decision</h1><p>"+p.item.evidence.join(" ")+"</p></main>";
  const proof={...p,item:{...p.item,digest:finnishTicketArticle(html,p.url).digest}};
  assert.throws(()=>applyFinnishTicketPage(proof,s,html,before),/date/);
  assert.throws(()=>applyFinnishTicketPage(proof,s,html.replace("Ehdotus hyväksyttiin.","Pöydälle."),later));
  assert.deepEqual(s.admission,[{...site.row,prices:[],terms:[]}]);
  assert.equal(applyFinnishTicketPage(proof,s,html,later),true);
  assert.deepEqual(s.admission,p.item.updated.map(row=>({...row,url:p.url,checkedAt:later})));
});

test("withdrawn document preserves exact archived digest and later normal proof replaces marker",()=>{
  const site=sample(cases.find(x=>x[0]==="fi-pieksamaen-uimahalli")),c=catalogue([site]);
  assert.equal(withdrawExpiredFinnishAnnualTickets(c,at),true);
  const p=finnishTicketDocuments("fi",site.facility,later,true).find(p=>p.item.from==="2027-01-01");
  assert.ok(p);
  const bytes=new Uint8Array([1,2,3]),html='<title>Tariff</title><main><h1>Tariff</h1><p>Liikuntatoimenhinnasto2026 <a href="'+p.url+'">Liikuntatoimenhinnasto2027</a></p></main>';
  const proof={...p,item:{...p.item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,p.item).digest}};
  assert.throws(()=>applyFinnishTicketDocument(proof,site.section,{html,bytes},before),/validity/);
  assert.throws(()=>applyFinnishTicketDocument(proof,site.section,{html,bytes:new Uint8Array([1,2,4])},later),/changed/);
  assert.deepEqual(site.section.admission,[{...site.row,prices:[],terms:[]}]);
  assert.equal(applyFinnishTicketDocument(proof,site.section,{html,bytes},later),true);
  assert.deepEqual(site.section.admission,[{...p.item.offer,url:p.url,checkedAt:later}]);
});

test("withdrawal and marker continuation fail closed for unrelated, changed, mixed and ambiguous evidence",()=>{
  for(const mutate of [
    ({facility})=>{facility.municipalityCode="123";},
    ({section})=>{section.address="Other address";},
    ({section})=>{section.admission[0].prices=["Independent correction"];},
    ({section})=>{section.admission[0].terms.push("Different terms");},
    ({section})=>{section.admission.push({...section.admission[0],title:"Other ticket"});},
    ({section})=>{section.admission[0].checkedAt="2026-12-29T10:00:00Z";},
    ({section})=>{section.admission[0].checkedAt=at;},
  ]){
    const site=sample(cases[0]);mutate(site);const candidate=catalogue([site]),prior=structuredClone(candidate);
    assert.equal(withdrawExpiredFinnishAnnualTickets(candidate,at),false);
    assert.deepEqual(candidate,prior);
  }
  for(const mutate of [
    s=>{s.admission[0].title="Other ticket";},
    s=>{s.admission[0].terms=["Independent terms"];},
    s=>{s.admission[0].checkedAt="2026-12-30T09:00:00Z";},
    s=>{s.admission[0].checkedAt=at;},
    s=>{s.admission.push({...s.admission[0]});},
  ]){
    const site=sample(cases[0]);assert.equal(withdrawExpiredFinnishAnnualTickets(catalogue([site]),at),true);
    const page=finnishTicketPages("fi",site.facility,at,true).find(p=>p.item.from==="2027-01-01");
    assert.ok(page);
    assert.equal(finnishAnnualPredecessor({...page.item,url:"https://example.org/other"},site.section,at),undefined);
    assert.equal(finnishAnnualPredecessor(page.item,site.section,before),undefined);
    mutate(site.section);
    assert.equal(finnishAnnualPredecessor(page.item,site.section,at),undefined);
    assert.equal(finnishTicketActivationAge(page.item,site.section,at),undefined);
  }
});

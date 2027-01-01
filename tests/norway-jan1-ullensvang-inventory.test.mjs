import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
import {applyUllensvang,ullensvangVenue,ullensvangPools,ullensvangUrl,ullensvangSchoolUrl,ullensvangTariffRows,ullensvangSchoolRows,
  verifyUllensvangPublicPage,verifyUllensvangSchool,ullensvangReviewedSeed} from "../scripts/norwegian-ullensvang-public-pools.mjs";

const ids=ullensvangPools.map(r=>r.id),at="2027-01-01T22:00:00Z";
const table=rs=>"<table>"+rs.map(row=>"<tr>"+row.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</table>";
const panel=(name,id,body)=>`<button aria-controls="${id}" aria-expanded="false">${name}</button><div id="${id}" aria-hidden="true">${body}</div>`;
const holiday=panel("Opningstider Odda folkebad i julevekene (veke 52-53)","holiday",
 "<p>Måndag 21. desember:</p><p>Torsdag 24. desember: Stengt</p><p>Torsdag 31. desember: Stengt</p><p>Fredag 1. januar: Stengt</p><p>Laurdag 2. januar:</p><p>kl. 07.30 - 10.30: Vaksne</p><p>kl. 11.00 - 14.00: Familie/barn</p>");
const html='<head><title>Folkebading - Ullensvang kommune</title></head><body><main><h1>Folkebading</h1>'+
 ullensvangPools.map((r,i)=>panel(r.name,`panel-${i}`,table(r.rows)+(r.school?"<p>Følgjer skuleruta</p>":"")+
 (r.proof?"<p>"+r.proof+"</p>":"")+(r.sauna?"<p>"+r.sauna.split("|").join("</p><p>")+"</p>":"")+
 (r.id==="no-jondal-symjehall"?"<p>Laurdagsbading Jondal IL</p><p>Årskort, klippekort og bading tysdag og torsdag</p>":"")+
 (r.id==="no-roldal-folkebading"?"<p>Born til og med 4. klasse må vera i følgje med ein vaksen.</p><p>Born i 1. og 2. kan velga</p>":"")+
 (r.id==="no-odda-folkebad"?holiday:""))).join("")+table(ullensvangTariffRows)+
 "<p>Årskort gjeld i 1 år frå den datoen du kjøper det og gir adgang til alle bassenga i kommunen.</p>"+
 "<p>Barn under skulealder har gratis inngang. Det same har familiar i introduksjonsprogram.</p><p>Barn nr. 3 får halv pris.</p></main></body>";
const school='<head><title>Skule- og feriedagar - Ullensvang kommune</title></head><body><h1>Skule- og feriedagar</h1><h2>Barnehage- og skuleruta 2026 - 2027</h2>'+table(ullensvangSchoolRows)+'</body>';
const f=id=>structuredClone(seed.facilities.find(x=>x.id===id));

test("Six distinct official Ullensvang public pools append to the exact 284-venue inventory, preserving prior facilities and no invented geometry",()=>{
 validateMarketCatalogue("no",seed,true);
 const previous=structuredClone(seed);previous.facilities=previous.facilities.filter(x=>!ids.includes(x.id)&&!["no-sandviken-sjobad","no-halsa-svommehall","no-kyrksaeterora-svommehall","no-lavik-symjehall","no-askoy-arena","no-askoy-terapibad","no-elvetun-svommebasseng","no-breivikbotn-folkebad","no-skjervoy-svommehall"].includes(x.id));
 assert.equal(previous.facilities.length,284);
 assert.equal(marketInventoryDigest(previous),"21cd860a6a178276a9d5d767ee0fad80ce199a614f6c610eba03bd2597a1dd3a");
 const prior=structuredClone(previous.facilities);assert.equal(addReviewedVenues(previous,seed),true);assert.deepEqual(previous.facilities.slice(0,prior.length),prior);
 assert.equal(previous.facilities.length,299);assert.equal(addReviewedVenues(previous,seed),false);
 const added=previous.facilities.slice(prior.length,prior.length+ids.length);assert.deepEqual(added,ullensvangReviewedSeed());
 assert.equal(new Set(added.map(v=>v.sections[0].address)).size,6);
 assert.equal(new Set(added.map(v=>v.sections[0].location.join(","))).size,6);
 for(const v of added){const s=v.sections[0];assert.equal(v.municipalityCode,"4618");assert.equal(v.operator,"Ullensvang kommune");assert.ok(ullensvangVenue("no",v));
  assert.deepEqual(s.pools,[]);assert.equal(s.reservationOnly,undefined);assert.equal(s.amenities.hotTub.available,null);assert.equal(s.amenities.gym.available,null);assert.equal(s.amenities.babysim.available,null);assert.equal(s.admission.length,3);assert.ok(s.admission[0].prices.includes("Vaksen 90 kr"));}
 assert.equal(seed.coverage.find(x=>x.municipalityCode==="4618").status,"in review");
 assert.ok(!seed.facilities.some(x=>x.id==="no-marker-folkebad"));
 assert.equal(f("no-skare-folkebading").sections[0].address,"Tjøreskarv, 5763 Skare");
});

test("Exact current municipal school and separate club/sauna/class programmes do not become general public time",()=>{
 const h=f("no-hauso-folkebading").sections[0],j=f("no-jondal-symjehall").sections[0],k=f("no-kinsarvik-folkebading").sections[0],
 o=f("no-odda-folkebad").sections[0],r=f("no-roldal-folkebading").sections[0];
 const times=(s,date)=>hoursFor(s,s.hours[0],date,"no")?.map(x=>[x.start,x.end,x.note]);
 assert.deepEqual(times(h,"2027-01-04"),[]);assert.deepEqual(times(h,"2027-03-03"),[]);assert.deepEqual(times(h,"2027-03-24"),[]);
 assert.deepEqual(times(h,"2027-01-06").map(x=>x.slice(0,2)),[[1020,1080],[1095,1215]]);
 assert.deepEqual(times(j,"2027-01-05").map(x=>x.slice(0,2)),[[960,1005],[1020,1065],[1080,1125]]);
 assert.match(j.visit.notes.join(" "),/Jondal IL.*særskild betaling/u);assert.match(j.admission[0].scope,/ikkje Jondal IL/u);
 assert.equal(k.amenities.sauna.available,true);assert.equal(k.amenities.classes.available,null);
 assert.deepEqual(times(o,"2027-01-01"),[]);assert.deepEqual(times(o,"2027-01-02").map(x=>x.slice(0,2)),[[450,630],[660,840]]);
 assert.ok(!times(o,"2027-01-07").some(x=>x[0]===840));assert.equal(o.amenities.classes.available,true);assert.equal(o.amenities.sauna.available,true);
 assert.ok(!times(r,"2027-01-05").some(x=>x[0]===540));assert.equal(r.amenities.classes.available,true);
});

test("Public named accordion and shared fee proofs are independently scoped, exact and re-used once by the actual collector",async()=>{
 assert.equal(verifyUllensvangSchool(school),true);
 assert.equal(verifyUllensvangSchool(school.replace("5. januar","6. januar")),false);
 for(const cfg of ullensvangPools){
  const result=verifyUllensvangPublicPage(html,cfg);assert.ok(result?.tariff&&result.sauna);
  if(cfg.id==="no-odda-folkebad")assert.equal(result.holiday,true);
  const target=f(cfg.id),s=target.sections[0],original=structuredClone(s);
  assert.equal(applyUllensvang(cfg,s,at,html.replace(cfg.name,"Another pool"),school),false);
  assert.deepEqual(s,original);
  assert.equal(applyUllensvang(cfg,{...s,address:"Wrong address"},at,html,school),false);
  assert.equal(applyUllensvang(cfg,s,at,html.replace("kr. 90,-","kr. 99,-"),school),true);
  assert.deepEqual(s.admission,original.admission,"changed fee is not inferred");
  assert.deepEqual(s.pools,original.pools);
  const firstTable=table(cfg.rows);
  const duplicate=html.replace(firstTable,firstTable+firstTable);
  assert.equal(verifyUllensvangPublicPage(duplicate,cfg),null);
  assert.equal(verifyUllensvangPublicPage(html.replace("</head>",'<link rel="canonical" href="https://example.test/"></head>'),cfg),null);
  const newer=structuredClone(original),own={...newer.hours[0],source:{url:"https://example.test/verified-hours",checkedAt:at}};
  newer.hours=[own];newer.sources.hours=own.source;
  newer.amenities.sauna={available:false,source:{url:"https://example.test/verified-sauna",checkedAt:at}};
  const priorOffer={url:ullensvangUrl,checkedAt:at,title:"Independent offer",prices:["100 kr"],terms:[]};
  newer.admission.push(priorOffer);
  assert.equal(applyUllensvang(cfg,newer,at,html,school),true);
  assert.deepEqual(newer.hours,[own]);
  assert.deepEqual(newer.sources.hours,own.source);
  assert.deepEqual(newer.amenities.sauna,{available:false,source:{url:"https://example.test/verified-sauna",checkedAt:at}});
  assert.ok(newer.admission.some(a=>a.title===priorOffer.title&&a.checkedAt===at));
  const badSchool=structuredClone(original);
  if(cfg.school){assert.equal(applyUllensvang(cfg,badSchool,at,html,school.replace("5. januar","6. januar")),true);
   assert.deepEqual(badSchool.hours,original.hours);assert.deepEqual(badSchool.sources.hours,original.sources.hours);}
 }
 const snapshot={...seed,facilities:ids.map(f),cardThumbnails:undefined};
 const calls=[],plan=[],offline=async()=>{throw Error("unexpected external source");};
 const historical=[];
 await refreshNordicCatalogue(snapshot,{now:new Date("2026-12-13T10:00:00Z"),plan:(...args)=>historical.push(args),download:offline,fetchImpl:offline});
 assert.equal(historical.filter(x=>x[2]==="ullensvang-public-pools").length,0,"a later approved inventory must not be used by a historical planning date");
 const planned=await refreshNordicCatalogue(snapshot,{now:new Date(at),plan:(...args)=>plan.push(args),download:offline,fetchImpl:offline});
 assert.equal(planned.facilities.length,6);
 assert.equal(plan.filter(x=>x[1]==="venue"&&x[2]==="ullensvang-public-pools").length,6);
 assert.equal(plan.filter(x=>x[1]==="hoursSupplement"&&x[2]==="ullensvang-public-pools").length,4);
 const refreshed=await refreshNordicCatalogue(snapshot,{now:new Date(at),download:async u=>{calls.push(u);if(u===ullensvangUrl)return html;if(u===ullensvangSchoolUrl)return school;throw Error("unexpected URL");},fetchImpl:offline});
 assert.deepEqual(calls.sort(),[ullensvangUrl,ullensvangSchoolUrl].sort());
 validateMarketCatalogue("no",refreshed);
 for(const v of refreshed.facilities){assert.equal(v.sections[0].sources.hours.checkedAt,new Date(at).toISOString());assert.equal(v.sections[0].admission[0].checkedAt,new Date(at).toISOString());}
});

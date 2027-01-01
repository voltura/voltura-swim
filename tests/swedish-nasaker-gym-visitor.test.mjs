import assert from "node:assert/strict";
import {test} from "node:test";
import {collectNasakerGymVisitor,verifyNasakerGymVisitor} from "../scripts/swedish-nasaker-gym-visitor.mjs";
const site="https://www.solleftea.se/uppleva--gora/fritid/bad#h-Nasakersbadhus",url="https://www.gosolleftea.se/Kommun--politik/medborgarkontor",canonical="https://www.solleftea.se/Kommun--politik/medborgarkontor";
const now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z";
const html='<html><head><title>Medborgarkontor - Sollefteå kommun</title><link rel="canonical" href="'+canonical+'"></head><body><main><h1>Medborgarkontor</h1><h2>Näsåker Medborgarkontor</h2><p>Vi finns på Storgatan 4.</p><p>Badhuset</p><p>Ordinarie öppettider:</p><p>Måndag Kvällssim 17.30-20. Åldersgräns från 15 år.</p><p>Kassan och simhallen stänger 30 minuter innan stängning.</p><p>Sista insläpp 1 timma före stängning.</p><p>Övriga verksamheter i huset: Infopoint Destination Höga Kusten Kraftkällarn, ÅSK Gym</p><h2>Ramsele Medborgarkontor</h2><p>Vi finns på Läkarvägen 2</p></main></body></html>';
const create=()=>({id:"nasakers-badhus",name:"Näsåkers badhus",operator:"Sollefteå kommun",municipalityCode:"2283",sections:[{id:"nasakers-badhus",name:"Näsåkers badhus",website:site,address:"Storgatan 4",environment:"indoor",amenities:{gym:{available:null},classes:{available:null},accessible:{available:null}},hours:[{day:"monday",from:"12:00",to:"18:00"}]}]});
const read=async()=>html,trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact public municipal Näsåker section independently verifies gym and visitor",()=>{
  assert.deepEqual(verifyNasakerGymVisitor(html),{gym:true,visitor:true});
  assert.deepEqual(verifyNasakerGymVisitor(html.replace("Storgatan 4","Annan gata 6")),{gym:false,visitor:false});
  assert.deepEqual(verifyNasakerGymVisitor(html.replace("<p>Övriga verksamheter","<p hidden>Övriga verksamheter")),{gym:false,visitor:true});
  assert.deepEqual(verifyNasakerGymVisitor(html.replace("Åldersgräns från 15 år.","Åldersgräns från 18 år.")),{gym:true,visitor:false});
  assert.deepEqual(verifyNasakerGymVisitor(html.replace("Kraftkällarn, ÅSK Gym</p>","</p>").replace("Läkarvägen 2</p>","Läkarvägen 2 Kraftkällarn, ÅSK Gym</p>")),{gym:false,visitor:true});
});
test("gym and visitor guidance independently known, no hours/class/access inference",async()=>{
  const f=create(),r=await collectNasakerGymVisitor(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.gym.available,true);
  assert.equal(s.amenities.gym.source.url,url);
  assert.match(s.amenities.gym.guidance,/separat föreningsverksamhet.*inte bekräftad gymtillgång/);
  assert.equal(s.sources.visit.url,url);
  assert.ok(s.visit.notes.some(n=>/15-årsgräns.*timme före.*30 minuter före/.test(n)));
  assert.deepEqual(s.amenities.classes,f.sections[0].amenities.classes);
  assert.deepEqual(s.amenities.accessible,f.sections[0].amenities.accessible);
  assert.deepEqual(s.hours,f.sections[0].hours);
});
test("changed visitor scope invalidates only this note, independent evidence preserved",async()=>{
  const f=create(),r=await collectNasakerGymVisitor(f,undefined,now,read,trySource),changed=await collectNasakerGymVisitor(r,r.sections[0],later,async()=>html.replace("Åldersgräns från 15 år.","Åldersgräns från 18 år."),trySource);
  assert.equal(changed.sections[0].amenities.gym.available,true);
  assert.equal(changed.sections[0].sources.visit,undefined);
  assert.equal(changed.sections[0].visit.notes.length,1);
  const old=create();old.sections[0].amenities.gym={available:false,source:{url:"https://example.org/",checkedAt:now}};
  old.sections[0].sources={visit:{url:"https://example.org/",checkedAt:now}};old.sections[0].visit={notes:["Annan uppgift"],links:[]};
  const kept=await collectNasakerGymVisitor(old,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.gym,old.sections[0].amenities.gym);
  assert.deepEqual(kept.sections[0].sources.visit,old.sections[0].sources.visit);
  assert.ok(kept.sections[0].visit.notes.includes("Annan uppgift"));
});

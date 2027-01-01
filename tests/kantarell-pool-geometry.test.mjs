import assert from "node:assert/strict";
import { test } from "node:test";
import { collectReviewedVenueGeometry, kantarellGeometryRoute } from "../scripts/swedish-venue-geometry-followup.mjs";

const website="https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html";
const archive="https://www.mynewsdesk.com/se/kristianstads_kommun/pressreleases/kantarellbadet-nyinvigs-6-juni-2512819";
const stamp="2027-01-01T07:32:00.000Z";
const oldLanes={url:"https://www.ksls.se/sida/?ID=332231",checkedAt:"2026-12-03T23:12:00Z"};
const original=()=>({id:"kantarellbadet",name:"Kantarellbadet",operator:"Kristianstads kommun",municipalityCode:"1290",sections:[{
  id:"kantarellbadet",name:"Kantarellbadet",address:"Badvägen 9",environment:"outdoor",website,
  pools:[{name:"25-metersbassäng",kind:"lap",length:25,lanes:8,lanesSource:oldLanes},
    {name:"Undervisningsbassäng",kind:"teaching"},{name:"Barnbassäng",kind:"leisure"}],
  sources:{facts:{url:website,checkedAt:stamp},hours:{url:website,checkedAt:stamp}},visit:{notes:["Sommarbad"],links:[]},
}]});
const html=(url,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const oldPage=html(archive,"Kantarellbadet nyinvigs 6 juni | Kristianstads kommun","Kantarellbadet nyinvigs 6 juni",
  '<time datetime="2018-05-21 13:00:00">2018</time><p>Friluftsbadet Kantarellbadet har byggts om och öppnar för säsongen med festlig invigning den 6 juni!</p>'+
  '<p>Här finns åtta banor, familjebadet är en strandbassäng, eftersom bassängen startar i marknivå och sluttar sedan ner.</p>'+
  '<p>Åtta 25-meters motions-/tävlingsbanor med 1,1–1,8 meters vattendjup</p>'+
  '<p>En undervisningsbassäng, som mäter 12,5 x 8 meter med 0,8–1,1 meters vattendjup.</p>'+
  '<p>En familjebassäng som mäter 12x17 meter och sluttar hela bassänglängden till 1,1 meters djup.</p>'+
  '<p>En mindre barnbassäng, som blir en plask- och lekyta på 3x6 meter, med 0,3 meters vattendjup.</p>');
const currentPage=html(website,"Kantarellbadet | Kristianstads kommun","Kantarellbadet",
  '<p>Barnbassängen på Kantarellbadet i Åhus.</p><p>Här finns familjebad med sluttande botten.</p>');
const fetch=async url=>url===archive?oldPage:currentPage;
const trySource=async(_url,read)=>{try{return await read();}catch{return undefined;}};

test("Kantarellbadet's completed municipality renovation supplies the exact four pools, without replacing unrelated evidence",async()=>{
  const f=original();
  assert.equal(kantarellGeometryRoute(f,f.sections[0]),archive);
  const result=await collectReviewedVenueGeometry(f,f.sections[0],stamp,fetch,trySource);
  const s=result.sections[0];
  assert.deepEqual(s.pools.map(p=>[p.name,p.length,p.width,p.depth]),[
    ["25-metersbassäng",25,undefined,[1.1,1.8]],
    ["Undervisningsbassäng",12.5,8,[0.8,1.1]],
    ["Barnbassäng",6,3,[0.3,0.3]],
    ["Familjebassäng",17,12,[0,1.1]],
  ]);
  assert.deepEqual(s.pools[0].lanesSource,oldLanes);
  assert.equal(s.pools[0].lanes,8);assert.deepEqual(s.sources.hours,f.sections[0].sources.hours);
  assert.deepEqual(s.sources.poolMeasurements,{url:archive,checkedAt:stamp});
  assert.equal(f.sections[0].pools.length,3);
  const wrong=original();wrong.sections[0].address="Other street";
  assert.deepEqual(await collectReviewedVenueGeometry(wrong,undefined,stamp,fetch,trySource),wrong);
  const conflicting=original();conflicting.sections[0].pools[1].length=13;
  assert.deepEqual(await collectReviewedVenueGeometry(conflicting,undefined,stamp,fetch,trySource),conflicting);
  const independent=original().sections[0];
  independent.sources.poolMeasurements={url:"https://example.org/independent-geometry",checkedAt:stamp};
  assert.deepEqual(await collectReviewedVenueGeometry(original(),independent,stamp,fetch,trySource),original());
});

test("Kantarellbadet carries the exact previous evidence on transport only, not changed facility wording",async()=>{
  const f=original(),verified=(await collectReviewedVenueGeometry(f,undefined,stamp,fetch,trySource)).sections[0];
  const later="2027-01-10T07:32:00.000Z";
  const offline=await collectReviewedVenueGeometry(original(),verified,later,async()=>{throw Error("network")},trySource);
  assert.deepEqual(offline.sections[0].sources.poolMeasurements,{url:archive,checkedAt:stamp});
  const contradicted=await collectReviewedVenueGeometry(original(),verified,later,
    async url=>url===archive?oldPage:currentPage.replace("familjebad med sluttande botten","familjebadet har ersatts"),trySource);
  assert.equal(contradicted.sections[0].pools.length,3);
  assert.equal(contradicted.sections[0].sources.poolMeasurements,undefined);
  const wrongIdentity=await collectReviewedVenueGeometry(original(),verified,later,
    async url=>url===archive?oldPage:currentPage.replace("Kantarellbadet | Kristianstads kommun","Another bath | Kristianstads kommun"),trySource);
  assert.equal(wrongIdentity.sections[0].pools.length,3);
  assert.equal(wrongIdentity.sections[0].sources.poolMeasurements,undefined);
});

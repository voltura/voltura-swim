import assert from "node:assert/strict";
import {test} from "node:test";
import {collectSnackvikenWater,verifiedSnackvikenWater,snackvikenWaterRoute,snackvikenWaterReviewBy} from "../scripts/swedish-dated-spa-water.mjs";
const primary="https://se.linkedin.com/posts/adastrabyelite_nu-%C3%A4r-sommars%C3%A4songen-%C3%B6ver-och-vi-p%C3%A5-vana-activity-7372888973867778048-9Ilg";
const secondary="https://se.linkedin.com/posts/elite-hotels-of-sweden-ab_elitehotels-activity-7425477419525996544-AmcZ";
const current="https://www.elite.se/vana-spa/spa-utanfor-stockholm/";
const site="https://www.elite.se/vana-spa/sodertalje/vana-spa-snackviken/";
const stamp="2027-01-01T08:12:00.000Z";
const f=()=>({id:"vana-spa-snackviken",name:"Vana Spa Snäckviken",operator:"Vana Spa by Elite Hotels",municipalityCode:"0181",sections:[{
  id:"vana-spa-snackviken",name:"Vana Spa Snäckviken",website:site,address:"Västra Mälarehamnen 9",
  pools:[{name:"Uppvärmd inomhuspool",kind:"leisure"},{name:"Uppvärmda utomhuspooler",kind:"leisure",quantity:2},{name:"Kallkälla",kind:"leisure"}],
  visit:{notes:["Dagspa"],links:[{title:"Spa",url:site}]},amenities:{sauna:{available:true}},sources:{hours:{url:site,checkedAt:stamp}}
}]});
const body1="Nu är sommarsäsongen över och vi på Vana Spa Snäckviken & Ad Astra by Elite - Hotel, Spa & Resort ser fram emot en mysig höstsäsong. Regn, rusk och 38 grader i våra två utomhusbassänger är en härlig kombination.";
const body2="Spachefen är Spa Manager på Vana Spa Snäckviken. Favoriten är utomhuspoolen som håller 38 grader året runt.";
const doc=(u,title,body,extra="")=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'">'+extra+'</head><body>'+body+'</body></html>';
const companyPost=(u,author,company,date,text)=>doc(u,"Public company update",
  '<article><a href="https://se.linkedin.com'+company+'">'+author+'</a><p class="attributed-text-segment-list__content">'+text+'</p></article>',
  '<script type="application/ld+json">'+JSON.stringify({"@type":"SocialMediaPosting",datePublished:date,author:{name:author,url:"https://se.linkedin.com"+company},articleBody:text})+'</script>');
const p1=companyPost(primary,"Ad Astra by Elite - Hotel, Spa & Resort","/company/adastrabyelite","2025-09-14T07:08:32.991Z",body1);
const p2=companyPost(secondary,"Elite Hotels of Sweden AB","/company/elite-hotels-of-sweden-ab","2026-02-06T09:56:15.497Z",body2);
const op=doc(current,"Spa utanför Stockholm | Elite Hotels",'<main><h1>Spa utanför Stockholm</h1><p>Vana Spa Snäckviken är en lyxig oas som tar ditt välbefinnande till nya höjder. Här kan du njuta av finsk bastu, hamam, ång- och torrbastu och inte minst tre exklusiva pooler, varav två är utomhus.</p><p>Oavsett om du besöker oss i bara några timmar eller väljer att stanna i något av våra fina hotellrum över natten erbjuder Vana Spa Snäckviken en rad behandlingar och aktiviteter som garanterat ger både kropp och sinne ny energi.</p></main>');
const retrieve=async u=>u===primary?p1:u===secondary?p2:op;
const attempt=async(_u,fn)=>{try{return await fn();}catch{return undefined;}};
test("dated company statements plus current public venue preserve only the grouped outdoor operating temperature",async()=>{
  assert.equal(verifiedSnackvikenWater(p1,p2,op),38);
  const base=f(),out=await collectSnackvikenWater(base,undefined,stamp,retrieve,attempt);
  assert.equal(snackvikenWaterRoute(base,base.sections[0],"2027-01-01"),primary);
  const a=out.sections[0], b=base.sections[0];
  assert.deepEqual(a.pools[1].temperatureSource,{url:primary,checkedAt:stamp});
  assert.equal(a.pools[1].temperatureApproximate,38);assert.equal(a.pools[1].temperature,undefined);
  assert.equal(a.pools[1].quantity,2);assert.deepEqual(a.pools[0],b.pools[0]);assert.deepEqual(a.pools[2],b.pools[2]);
  assert.match(a.visit.notes.at(-1),/inte en aktuell mätning/);assert.equal(a.sources,b.sources);assert.equal(a.amenities,b.amenities);
});
test("rejects other posts, altered publication dates, single-pool claims, hidden text and changed public inventory",()=>{
  for(const a of [p1.replaceAll("två utomhusbassänger","en utomhusbassäng"),p1.replace("2025-09-14","2025-09-15"),p1.replace('class="attributed-text-segment-list__content"','class="attributed-text-segment-list__content" hidden')])
    assert.throws(()=>verifiedSnackvikenWater(a,p2,op));
  for(const b of [p2.replaceAll("året runt","på sommaren"),p2.replaceAll("Elite Hotels of Sweden AB","Other Hotel Company")])
    assert.throws(()=>verifiedSnackvikenWater(p1,b,op));
  for(const c of [op.replace("två är utomhus","en är utomhus"),op.replace("bara några timmar","bara hotellgäster")])
    assert.throws(()=>verifiedSnackvikenWater(p1,p2,c));
});
test("preserves independent opinions and exact original check time when transport fails",async()=>{
  const base=f();base.sections[0].pools[1].temperature=[37,37];
  const no=async()=>{throw Error("must not fetch");};
  assert.deepEqual(await collectSnackvikenWater(base,undefined,stamp,no,attempt),base);
  const prior=(await collectSnackvikenWater(f(),undefined,stamp,retrieve,attempt)).sections[0];
  const out=await collectSnackvikenWater(f(),prior,"2027-01-10T08:12:00Z",no,attempt);
  assert.equal(out.sections[0].pools[1].temperatureSource.checkedAt,stamp);
});
test("requires renewed review at fixed anniversary, and successful changed evidence does not revive prior",async()=>{
  const initial=await collectSnackvikenWater(f(),undefined,stamp,retrieve,attempt),prior=initial.sections[0];
  const later="2027-01-10T08:12:00Z";
  const changed=await collectSnackvikenWater(initial,prior,later,async u=>u===primary?p1.replaceAll("38 grader","37 grader"):u===secondary?p2:op,attempt);
  assert.equal(changed.sections[0].pools[1].temperatureSource,undefined);
  assert.deepEqual(changed.sections[0].visit.notes,["Dagspa"]);
  const expired=await collectSnackvikenWater(initial,prior,"2027-02-07T08:12:00Z",retrieve,attempt);
  assert.equal(snackvikenWaterReviewBy,"2027-02-06");assert.equal(snackvikenWaterRoute(initial,prior,"2027-02-07"),undefined);
  assert.equal(expired.sections[0].pools[1].temperatureApproximate,undefined);
  assert.deepEqual(expired.sections[0].pools[0],prior.pools[0]);
});

test("diagnoses exact reviewed source mismatch safely, without conflating transport failure",async()=>{
  const initial=await collectSnackvikenWater(f(),undefined,stamp,retrieve,attempt);
  const old=initial.sections[0],later="2027-01-10T08:12:00Z",diagnostics=[];
  const log=async(u,fn)=>{try{return await fn()}catch(error){diagnostics.push([u,error.message]);return undefined;}};
  const changed=await collectSnackvikenWater(initial,old,later,async u=>u===secondary?p2.replaceAll("året runt","på sommaren"):u===primary?p1:op,log);
  assert.equal(changed.sections[0].pools[1].temperatureSource,undefined);
  assert.deepEqual(diagnostics,[[primary,"Snäckviken February 2026 year-round post: Missing exact published company statement"]]);
  diagnostics.length=0;
  const failed=await collectSnackvikenWater(f(),old,later,async()=>{throw Error("HTTP 503")},log);
  assert.equal(failed.sections[0].pools[1].temperatureSource.checkedAt,stamp);
  assert.deepEqual(diagnostics,[[primary,"HTTP 503"]]);
  diagnostics.length=0;
  await collectSnackvikenWater(f(),undefined,later,async u=>u===primary?p1:u===secondary?p2:op.replace("två är utomhus","en är utomhus"),log);
  assert.deepEqual(diagnostics,[[primary,"Current operator no longer confirms same pool inventory and public day access"]]);
});

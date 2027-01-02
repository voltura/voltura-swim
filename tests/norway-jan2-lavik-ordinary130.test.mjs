import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {lavikReviewedSeed,lavikId,lavikSources} from "../scripts/norwegian-lavik-inventory127.mjs";
import {lavikOrdinaryUrl,lavikOrdinaryProjection130,lavikOrdinaryEvidence130,applyLavikOrdinary130,recordLavikOrdinary130} from "../scripts/norwegian-lavik-ordinary130.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
import reviewed from "../data/reviewed-photos.json" with {type:"json"};
const at="2027-01-02T03:30:00.000Z";
const rows=[
 ["Gruppe","Billettpris","Klippekort (10 klipp)"],
 ["Barn 2 - 5 år","kr 40","kr 180"],["Barn 6 - 16 år","kr 65","kr 280"],
 ["Vaksne (frå 17 år)","kr 85","kr 460"],["Pensjonist/honnør/student","kr 75","kr 345"],
 ["Familie (2 vaksne og eigne barn under 16 år)","kr 270",""],
 ["Trening (lag/org. frå kommunen","kr 120 pr time",""],
 ["Trening for arrangement (lag/org. frå kommunen)","kr 185 pr time",""],
 ["Trening for dei som ikkje er heimehøyrande i Høyanger kommune","kr 895 pr time",""]
];
const panel=(label,i,inner)=>{const id="faq_a78417fa-466a-437e-910d-ff96202e9d8b_svar_"+i;return '<div class="faq" data-id="faqsporsmal-'+(241+i)+'"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-expanded="false" aria-controls="'+id+'">'+label+'</button></div><div class="divFaqSvar" aria-hidden="true" id="'+id+'">'+inner+'</div></div>';};
const html='<html><head><title>Lavik symjehall - Høyanger</title></head><body><main><article><h1>Lavik symjehall</h1><div class="faqWrapper js-faq">'+panel("Opningstider",0,"<p>Måndag: kl. 16:00-20:00<br>Onsdag: kl. 16:00-20:00</p>")+panel("Billettprisar",2,"<table>"+rows.map(r=>"<tr>"+r.map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")+"</table>")+'</div><p>Sist endra 18.12.2026 14:54</p></article></main></body></html>';
const publicOnly=s=>s.admission.filter(x=>x.url===lavikOrdinaryUrl);
test("exact public Lavik panels verify current standing hours and properly scoped ordinary/group rates",()=>{
 assert.equal(lavikOrdinaryProjection130(html).digest,lavikOrdinaryEvidence130.digest);
 const f=lavikReviewedSeed(),s=f.sections[0];assert.deepEqual(f,seed.facilities.find(x=>x.id===lavikId));
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04","no")?.map(({start,end})=>[start,end]),[[960,1200]]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05","no"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06","no")?.map(({start,end})=>[start,end]),[[960,1200]]);
 assert.equal(s.schedules[0].url,lavikSources.event.url);assert.equal(s.admission[0].prices[0],"50 kr per deltakar per gong");
 assert.ok(!s.visit.notes.join(" ").includes("ikkje stadfesta"));assert.equal(publicOnly(s).length,3);
 assert.ok(publicOnly(s)[0].prices.includes("Vaksne frå 17 år 85 kr"));assert.ok(publicOnly(s)[1].prices.includes("Vaksne frå 17 år 460 kr"));
 assert.match(publicOnly(s)[2].scope,/ikkje ordinær billett/);assert.ok(publicOnly(s)[2].prices.includes("Lag og organisasjonar frå kommunen 120 kr per time"));
 assert.equal(recordLavikOrdinary130(f),false);const before=structuredClone(s);
 assert.ok(applyLavikOrdinary130(f,at,html));assert.equal(s.sources.hours.checkedAt,at);assert.equal(publicOnly(s)[0].checkedAt,at);
 assert.deepEqual(s.pools,before.pools);assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.admission[0],before.admission[0]);assert.deepEqual(s.schedules,before.schedules);
});
test("private/changed/refolded content and independent source evidence never overwrite an exact receipt",()=>{
 const f=lavikReviewedSeed(),before=structuredClone(f);
 for(const changed of [html.replace("16:00-20:00","16:00-21:00"),html.replace("kr 85","kr 95"),html.replace("18.12.2026","01.01.2027")])assert.equal(applyLavikOrdinary130(f,at,changed),false);
 for(const changed of [html.replace("Lavik symjehall - Høyanger","Other"),html.replace('class="divFaqSporsmal"','class="divFaqSporsmal" hidden'),html.replace('aria-expanded="false"','disabled aria-expanded="false"'),html.replace('id="faq_a78417fa-466a-437e-910d-ff96202e9d8b_svar_0"','id="wrong"')])assert.throws(()=>applyLavikOrdinary130(f,at,changed));
 assert.deepEqual(f,before);
 const wrong=structuredClone(f);wrong.sections[0].location[0]+=0.01;assert.equal(applyLavikOrdinary130(wrong,at,html),false);
 const s=f.sections[0];const independent={url:"https://example.org/independent",checkedAt:at};s.hours[0].source=independent;s.sources.hours=independent;s.admission[1].prices=["Independent proof"];
 assert.ok(applyLavikOrdinary130(f,at,html));assert.deepEqual(s.sources.hours,independent);assert.deepEqual(s.admission[1].prices,["Independent proof"]);
});
test("exact ordinary importer publishes its own current scope despite independent group source failure",async()=>{
 const f=lavikReviewedSeed(),snapshot={...structuredClone(seed),cardThumbnails:undefined,facilities:[f]};
 const calls=[];const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),download:async u=>{calls.push(u);if(u===lavikOrdinaryUrl)return html;throw Error("offline group");},fetchImpl:async()=>{throw Error("offline")},report:()=>{}});
 const expected=structuredClone(f);assert.ok(applyLavikOrdinary130(expected,at,html));expected.sections[0].photos=reviewed[lavikId];
 assert.deepEqual(result.facilities,[expected]);assert.deepEqual(calls,[lavikOrdinaryUrl,lavikSources.event.url]);
});

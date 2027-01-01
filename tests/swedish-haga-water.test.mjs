import assert from "node:assert/strict";
import {test} from "node:test";
import {collectHagaWater,hagaSpa,hagaWaterTraining,verifyHagaSpa,verifyHagaWaterTraining} from "../scripts/swedish-haga-water.mjs";
const id="hagabadet-haga",name="Hagabadet Haga",now="2027-01-01T13:00:00Z",later="2027-01-10T13:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [hagaSpa]:page(hagaSpa,"Hagabadet i Haga | Upplev vårt spa i centrala Göteborg","Spadag på Hagabadet i Haga",'<h2>Ta några simtag i historiska ”Ägget”</h2><p>Upplev den ikoniska äggformade poolen. Under vackra tack- och väggmålningar kan du njuta av några simtag. Plats: Ägget</p><h2>Curmans lugna gungor &amp; varma bad</h2><p>Koppla av och vila en stund i omfamnande gungor och njut av ett dopp i den varma poolen. Plats: Curmans</p>'),
 [hagaWaterTraining]:page(hagaWaterTraining,"Vattengymnastik i Göteborg | Rolig vattenträning – Hagabadet","Vattenträning på Hagabadet",'<h2>Göteborgs vackraste vattenträning</h2><p>Vattengymnastik i en vacker kulturhistorisk badmiljö från 1906. Med 31 grader varmt vatten och flest vattenklasser i Göteborg gör att du kan träna när du vill i varmt vatten. En skonsam motionsform.</p><h2>Vattenträning i historisk miljö</h2><p>Vårt bad stod klar 1906. Vår bassäng Ägget är byggd i klassisk jugendstil.</p>')
};
const create=()=>({id,name,operator:"Hagabadet",municipalityCode:"1480",sections:[{id,name,website:hagaSpa,address:"Haga Östergata 6",environment:"indoor",reservationOnly:true,pools:[{name:"Ägget",kind:"leisure"},{name:"Curmans varma pool",kind:"leisure",temperature:[37,37],temperatureSource:{url:"https://example.org/",checkedAt:now}}],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("standing named historical training basin, same separate public spa identity",()=>{
 assert.equal(verifyHagaSpa(pages[hagaSpa]),true);
 assert.equal(verifyHagaWaterTraining(pages[hagaWaterTraining]),true);
 assert.equal(verifyHagaWaterTraining(pages[hagaWaterTraining].replace("31 grader","32 grader")),false);
 assert.equal(verifyHagaWaterTraining(pages[hagaWaterTraining].replace("kan träna när du vill","kan träna endast under kursen")),false);
 assert.equal(verifyHagaWaterTraining(pages[hagaWaterTraining].replace("Vår bassäng Ägget","Vår bassäng Curmans")),false);
 assert.equal(verifyHagaWaterTraining(pages[hagaWaterTraining].replace("<p>Vårt bad","<p hidden>Vårt bad")),false);
 assert.equal(verifyHagaSpa(pages[hagaSpa].replace("Plats: Ägget","Plats: Curmans")),false);
});
test("adds 31 only to named basin with provenance, not another pool or changed inventory",async()=>{
 const f=create(),r=await collectHagaWater(f,undefined,now,read,trySource),s=r.sections[0];
 assert.deepEqual(s.pools[0].temperature,[31,31]);assert.equal(s.pools[0].temperatureSource.url,hagaWaterTraining);
 assert.deepEqual(s.pools[1],f.sections[0].pools[1]);assert.match(s.visit.notes[1],/inte en aktuell mätning/);
 const changed=create();changed.sections[0].pools[0].quantity=2;
 assert.deepEqual(await collectHagaWater(changed,undefined,now,read,trySource),changed);
});
test("does not overwrite independent verified temperature; expires or invalidates owned source only",async()=>{
 const f=create(),r=await collectHagaWater(f,undefined,now,read,trySource);
 const changed=await collectHagaWater(r,r.sections[0],later,async u=>u===hagaWaterTraining?pages[u].replace("31 grader","32 grader"):pages[u],trySource);
 assert.equal(changed.sections[0].pools[0].temperature,undefined);assert.deepEqual(changed.sections[0].pools[1],f.sections[0].pools[1]);
 assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectHagaWater(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].pools[0],r.sections[0].pools[0]);
 const expired=await collectHagaWater(r,r.sections[0],"2027-01-16T13:00:00Z",async()=>{throw Error("transport")},trySource);
 assert.equal(expired.sections[0].pools[0].temperature,undefined);
 const independent=create();Object.assign(independent.sections[0].pools[0],{temperature:[30,30],temperatureSource:{url:"https://example.org/",checkedAt:now}});
 assert.deepEqual(await collectHagaWater(independent,undefined,later,read,trySource),independent);
});

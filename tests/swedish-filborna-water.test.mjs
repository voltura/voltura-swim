import assert from "node:assert/strict";
import {test} from "node:test";
import {collectFilbornaWater,verifyFilbornaWater} from "../scripts/swedish-filborna-water.mjs";
const id="filborna-arena",name="Filborna Arena",site="https://filbornaarena.se/oppettider",city="https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/filborna-arena/",club="https://hssim.com/sida/?ID=609210",now="2027-01-01T15:40:00Z";
const municipal="Filborna arena drivs av Helsingborgs simsällskap. 25 meters tävlingsbassäng 25 meters motions-/sportbassäng Multibassäng (34 grader) Undervisnings-/lekbassäng";
const association="Filborna Arena har simarenan vars bassäng är 25 meter med 10 banor, ytterligare en 25 meters bassäng med 8 banor samt en undervisningsbassäng, dessutom en multibassäng med höj och sänkbar botten (10 x 12.5 meter).";
const html=(u,change)=>'<html><head><title>'+(u===city?'Filborna Arena | Helsingborg.se':'Filborna Arena — Helsingborgs Simsällskap')+'</title><link rel="canonical" href="'+(u===city?city:'https://www.hssim.com/sida/?ID=609210')+'"></head><body><main>'+(u===city?'<h1>Filborna Arena</h1>':'')+'<p>'+(change??(u===city?municipal:association))+'</p></main></body></html>';
const read=async u=>html(u),attempt=async(_name,fn)=>{try{return await fn()}catch{return undefined;}};
const f=()=>({id,name,operator:name,municipalityCode:"1283",sections:[{id,name,website:site,address:"Filbornavägen 105",environment:"indoor",pools:[{name:"Sportbassängen",kind:"lap",length:25,temperature:[27,27],temperatureSource:{url:site,checkedAt:now}},{name:"Arenabassängen",kind:"lap",length:25},{name:"Multibassängen",kind:"leisure",length:12.5},{name:"Undervisningsbassängen",kind:"teaching"}],amenities:{gym:{available:true}},visit:{notes:["Vid baby- och minisim håller Multibassängen 32–34 °C."],links:[]}}]});
test("exact city four-pool nominal temperature and current operator identity only",async()=>{
 assert.equal(verifyFilbornaWater(html(city),city),true);assert.equal(verifyFilbornaWater(html(club),club),true);
 assert.equal(verifyFilbornaWater(html(city,municipal.replace("34 grader","32 grader")),city),false);
 assert.equal(verifyFilbornaWater(html(club,association.replace("10 banor","8 banor")),club),false);
 const x=f(),out=await collectFilbornaWater(x,undefined,now,read,attempt),s=out.sections[0];
 assert.deepEqual(s.pools[2].temperature,[34,34]);assert.equal(s.pools[2].temperatureSource.url,city);assert.equal(s.pools[2].length,12.5);
 assert.deepEqual(s.pools.filter((p,i)=>i!==2),x.sections[0].pools.filter((p,i)=>i!==2));assert.deepEqual(s.amenities,x.sections[0].amenities);
 assert.equal(s.visit.notes[0],x.sections[0].visit.notes[0]);assert.match(s.visit.notes[1],/nominell temperatur/);
 for(const u of [city,club])assert.deepEqual(await collectFilbornaWater(x,undefined,now,async url=>url===u?html(url,"Annan simhall"):html(url),attempt),x);
 const wrong=f();wrong.sections[0].pools.push({name:"Annan bassäng"});assert.deepEqual(await collectFilbornaWater(wrong,undefined,now,read,attempt),wrong);
});
test("only exact owned proof survives transport failure, changed source withdraws and independent value preserved",async()=>{
 const x=f(),out=await collectFilbornaWater(x,undefined,now,read,attempt),s=out.sections[0],later="2027-01-02T15:40:00Z";
 const retained=await collectFilbornaWater(x,s,later,async()=>{throw Error("offline")},attempt);
 assert.deepEqual(retained.sections[0].pools[2],s.pools[2]);
 const changed=await collectFilbornaWater(out,s,later,async u=>html(u,"Ny okänd anläggning"),attempt);
 assert.deepEqual(changed.sections[0].pools,x.sections[0].pools);assert.deepEqual(changed.sections[0].visit,x.sections[0].visit);
 const independent=f();independent.sections[0].pools[2].temperature=[32,32];assert.deepEqual(await collectFilbornaWater(independent,undefined,now,read,attempt),independent);
});

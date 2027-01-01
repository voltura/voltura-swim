import assert from "node:assert/strict";
import { test } from "node:test";
import { localClock } from "../src/availability.ts";
import { kalkGroupProduct,kalkGroupRoute,kalkGroupNextUrl,verifyKalkGroupProduct,verifyKalkGroupNext,collectKalkGroupTraining } from "../scripts/swedish-kalk-group-training.mjs";
const now="2027-01-01T09:00:00.000Z",today="2027-01-01",later="2027-01-03T09:00:00.000Z";
const product='<html><head><title>Hypopressiv gruppträning drop-in — Kalk spa by Face Fairy</title></head><body><main><p>Träning</p><h1>Hypopressiv gruppträning drop-in</h1><p>En lugn gruppklass där vi tränar hypopressiv träning tillsammans: andning, hållning, bäckenbotten och kroppsmedvetenhet i skonsamma positioner. Jag guidar dig steg för steg och anpassar rörelserna efter din kropp, så du behöver inga förkunskaper. Vänligen prata med mig på KALK Spa.</p><div>250 kr<span>60 min</span></div><a href="/boka?behandling=hypopressiv-grupptraning-e89m">Boka den här tiden</a></main></body></html>';
const avail=()=>({found:true,date:"2027-01-02",startsAt:"2027-01-02T09:00:00.000Z",scannedDays:2,availability:{open:true,slots:[{startsAt:"2027-01-02T09:00:00.000Z",localTime:"10:00",available:true}]}});
const make=()=>({id:"kalk-spa-face-fairy",name:"Kalk Spa by Face Fairy",operator:"Kalk Spa by Face Fairy",municipalityCode:"1280",sections:[{id:"kalk-spa-face-fairy",name:"Kalk Spa by Face Fairy",website:"https://www.kalkbyfacefairy.se/om-oss",address:"Kalkstensvägen 9",environment:"indoor",reservationOnly:true,booking:[{url:"https://www.kalkbyfacefairy.se/boka?valj=entre"}],hours:[{label:"unchanged"}],amenities:{sauna:{available:true},classes:{available:null}},visit:{notes:["Annan uppgift"],links:[]}}]});
const attempt=async(_u,read)=>{try{return await read()}catch{return undefined}};
const html=async()=>product;
const body=async()=>JSON.stringify(avail());
test("Kalk exact visible group product validates only exact public booking identity",()=>{
  assert.equal(verifyKalkGroupProduct(product),"https://www.kalkbyfacefairy.se/boka?behandling=hypopressiv-grupptraning-e89m");
  assert.throws(()=>verifyKalkGroupProduct(product.replace("gruppklass","enskild behandling")));
  assert.throws(()=>verifyKalkGroupProduct(product.replace("hypopressiv-grupptraning-e89m","other")));
  assert.throws(()=>verifyKalkGroupProduct(product.replace("<p>En lugn","<p hidden>En lugn")));
  assert.throws(()=>verifyKalkGroupProduct(product.replace("<a href=","<a hidden href=")));
});
test("Kalk availability requires a future local matching available start and bounded horizon",()=>{
  assert.equal(verifyKalkGroupNext(avail(),today),true);
  assert.equal(verifyKalkGroupNext({found:false},today),false);
  assert.throws(()=>verifyKalkGroupNext(avail(),"2027-01-02","2027-01-02T10:00:00.000Z"));
  for(const changed of [
    {...avail(),date:"2027-02-02"}, {...avail(),startsAt:"2027-01-02T10:00:00.000Z"},
    {...avail(),availability:{open:true,slots:[{...avail().availability.slots[0],localTime:"09:00"}]}},
    {...avail(),availability:{open:true,slots:[{...avail().availability.slots[0],available:false}]}},
    {...avail(),availability:{open:false,slots:avail().availability.slots}},
  ])assert.throws(()=>verifyKalkGroupNext(changed,today));
  assert.equal(localClock(new Date(avail().startsAt)).date,avail().date);
  assert.throws(()=>kalkGroupNextUrl("2027-02-30"));
});
test("exact Kalk live public separately booked group training closes classes only, no pool or hours modification",async()=>{
  const f=make(),urls=[];
  const result=await collectKalkGroupTraining(f,undefined,now,today,async u=>{urls.push(u);return product},attempt,async u=>{urls.push(u);return JSON.stringify(avail())});
  assert.deepEqual(urls,[kalkGroupProduct,kalkGroupNextUrl(today)]);
  const s=result.sections[0];
  assert.equal(s.amenities.classes.available,true);
  assert.deepEqual(s.amenities.classes.source,{url:kalkGroupProduct,checkedAt:now});
  assert.match(s.amenities.classes.guidance,/separat produkt/);
  assert.deepEqual(s.hours,f.sections[0].hours);
  assert.deepEqual(s.amenities.sauna,f.sections[0].amenities.sauna);
  assert.equal(s.visit.notes[0],"Annan uppgift");
  assert.equal(kalkGroupRoute(f,f.sections[0]),kalkGroupProduct);
  const wrong=make();wrong.sections[0].address="Other";assert.equal(kalkGroupRoute(wrong,wrong.sections[0]),undefined);
});
test("Kalk no slot never means permanent no classes; only own old flag retired on explicit empty or changed source",async()=>{
  const f=make(),v=await collectKalkGroupTraining(f,undefined,now,today,html,attempt,body);
  const none=await collectKalkGroupTraining(v,v.sections[0],later,"2027-01-03",html,attempt,async()=>JSON.stringify({found:false}));
  assert.equal(none.sections[0].amenities.classes.available,null);
  assert.deepEqual(none.sections[0].visit.notes,["Annan uppgift"]);
  const changed=await collectKalkGroupTraining(v,v.sections[0],later,"2027-01-03",async()=>product.replace("gruppklass","behandling"),attempt,body);
  assert.equal(changed.sections[0].amenities.classes.available,null);
  const independent=make();independent.sections[0].amenities.classes={available:true,source:{url:"https://example.org/verified",checkedAt:now}};
  assert.deepEqual(await collectKalkGroupTraining(independent,undefined,later,"2027-01-03",html,attempt,body),independent);
});
test("Kalk current proof cached only at old timestamp; outage retains old bounded proof, no future restamp",async()=>{
  const f=make(),v=await collectKalkGroupTraining(f,undefined,now,today,html,attempt,body);
  const offline=async()=>{throw Error("offline")};
  const held=await collectKalkGroupTraining(f,v.sections[0],later,"2027-01-03",offline,attempt,offline);
  assert.equal(held.sections[0].amenities.classes.source.checkedAt,now);
  const expired=await collectKalkGroupTraining(v,v.sections[0],"2027-01-10T09:00:00.000Z","2027-01-10",offline,attempt,offline);
  assert.equal(expired.sections[0].amenities.classes.available,null);
  let reads=0;
  const cache=await collectKalkGroupTraining(f,v.sections[0],"2027-01-01T10:00:00.000Z",today,async()=>{reads++;return product},attempt,async()=>{reads++;return JSON.stringify(avail())});
  assert.equal(reads,0);
  assert.equal(cache.sections[0].amenities.classes.source.checkedAt,now);
});

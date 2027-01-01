import assert from "node:assert/strict";
import { test } from "node:test";
import { collectNaasDayGym,naasDayGymRoute,naasGymProduct,verifyNaasDayGymOwner,verifyNaasDayGymListing,verifyNaasDayGymProduct } from "../scripts/swedish-naas-day-gym.mjs";
const owner="https://www.naasfabriker.se/hotell/badhuset/",list="https://boka.naasfabriker.se/se/standalone-extras",id="naas-fabriker-badhuset",name="Badhuset – Nääs Fabriker";
const stamp="2027-01-01T10:00:00.000Z",later="2027-01-03T10:00:00.000Z";
const html=(u,body)=>'<html><head><link rel="canonical" href="'+u+'"></head><body>'+body+'</body></html>';
const pages={
  [owner]:html(owner,'<main><h1>Badhuset vid sjön Sävelången</h1><a href="'+list+'">Boka dagpaket</a></main>'),
  [list]:html(list.replace("/se/","/sv/"),'<a href="/se/extras/73525d02-cff3-4d4f-be4f-bdb0e94395bb"><h2>Dagpaket Badhus och middag måndag-fredag</h2></a>'),
  [naasGymProduct]:html(naasGymProduct,'<div><h1>Badhus day package dinner Monday-Friday</h1> Welcome to enjoy a relaxing day with us at Nääs Fabriker Hotell & Restaurang.<p>DAY PACKAGE DINNER MONDAY-FRIDAY SEK 700 INCLUDES</p><p>Entrance to our Badhus with two warm outdoor pools and various sauna concepts</p><p>Free workout at our outdoor gym</p></div>'),
};
const create=()=>({id,name,operator:"Nääs Fabriker",municipalityCode:"1441",sections:[{id,name,environment:"outdoor",address:"Spinnerivägen 1",website:owner,booking:[{url:list}],amenities:{gym:{available:null},sauna:{available:true}},pools:[{length:1.93}],visit:{notes:["Annan uppgift"],links:[]},hours:[{label:"Badhuset"}]}]});
const attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined}};
const read=async u=>pages[u];
test("Nääs exact current owner, visible listed product and outdoor gym text; hidden, different title, or hotel-only not accepted",()=>{
  assert.equal(verifyNaasDayGymOwner(pages[owner]),true);
  assert.equal(verifyNaasDayGymListing(pages[list]),true);
  assert.equal(verifyNaasDayGymProduct(pages[naasGymProduct]),true);
  assert.equal(verifyNaasDayGymOwner(pages[owner].replace("Boka dagpaket","Hotel guests only")),false);
  assert.equal(verifyNaasDayGymListing(pages[list].replace("<a href=","<a hidden href=")),false);
  assert.equal(verifyNaasDayGymProduct(pages[naasGymProduct].replace("outdoor gym","indoor gym")),false);
  assert.equal(verifyNaasDayGymProduct(pages[naasGymProduct].replace("<p>Free workout","<p hidden>Free workout")),false);
  assert.equal(verifyNaasDayGymProduct(pages[naasGymProduct].replace("Badhus day package dinner Monday-Friday","Overnight")),false);
});
test("Nääs current day-package-only outdoor gym preserves pools, hours and other facts",async()=>{
  const f=create(),urls=[],r=await collectNaasDayGym(f,undefined,stamp,async u=>{urls.push(u);return read(u)},attempt),s=r.sections[0];
  assert.deepEqual(urls,[owner,list,naasGymProduct]);
  assert.equal(s.amenities.gym.available,true);
  assert.deepEqual(s.amenities.gym.source,{url:naasGymProduct,checkedAt:stamp});
  assert.match(s.amenities.gym.guidance,/dagpaket med middag/);
  assert.match(s.amenities.gym.guidance,/Ingen tillgång till hotellets inomhusgym/);
  assert.deepEqual(s.pools,f.sections[0].pools);
  assert.deepEqual(s.hours,f.sections[0].hours);
  assert.deepEqual(s.amenities.sauna,f.sections[0].amenities.sauna);
  assert.equal(s.visit.notes[0],"Annan uppgift");
  assert.equal(naasDayGymRoute(f,f.sections[0]),naasGymProduct);
  const wrong=create();wrong.sections[0].address="Other";assert.equal(naasDayGymRoute(wrong,wrong.sections[0]),undefined);
});
test("Nääs no current listing retires own source only, transport retains original date; independent facts preserved",async()=>{
  const f=create(),r=await collectNaasDayGym(f,undefined,stamp,read,attempt);
  const cache=await collectNaasDayGym(f,r.sections[0],"2027-01-01T11:00:00.000Z",()=>{throw Error("unexpected fetch")},attempt);
  assert.equal(cache.sections[0].amenities.gym.source.checkedAt,stamp);
  const offline=await collectNaasDayGym(f,r.sections[0],later,()=>{throw Error("HTTP failure")},attempt);
  assert.equal(offline.sections[0].amenities.gym.source.checkedAt,stamp);
  const gone=await collectNaasDayGym(r,r.sections[0],later,async u=>u===list?html(list.replace("/se/","/sv/"),"<p>Other offer</p>"):read(u),attempt);
  assert.equal(gone.sections[0].amenities.gym.available,null);
  assert.deepEqual(gone.sections[0].visit.notes,["Annan uppgift"]);
  const independent=create();independent.sections[0].amenities.gym={available:true,source:{url:owner,checkedAt:stamp}};
  assert.deepEqual(await collectNaasDayGym(f,independent.sections[0],later,read,attempt),independent);
});

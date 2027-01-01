import assert from "node:assert/strict";
import {test} from "node:test";
import {collectRamundbergetRelax,verifyRamundbergetRelax,verifyRamundbergetRegional,verifyRamundbergetPublic} from "../scripts/swedish-ramundberget-relax.mjs";
const id="ramundbergets-fjallgard-pool",local="https://www.ramundberget.se/sv/boende/ramundbergets-fjallgard/pool-gym-och-bastu",url="https://www.ramundberget.se/en/lodging/ramundbergets-fjallgard",regional="https://funasfjallen.se/medlem/ramundbergets-fjallgard/";
const now="2027-01-01T11:00:00Z",later="2027-01-03T11:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [url]:page(url,"Ramundbergets Fjällgård | Ramundberget","Ramundbergets Fjällgård","<p>At Fjällgården, you'll find a pool, gym and sauna, as well as a relaxation area where you can unwind after a day on the mountain.</p>"),
  [regional]:page(regional,"Ramundbergets Fjällgård - Funäsfjällen","Ramundbergets Fjällgård","<p>På Fjällgården finns pool, gym, bastu, ångbastu och möjlighet att sitta i relaxdelen vid poolen och slappna av efter en dag på fjället.</p>"),
  [local]:page(local,"Pool, gym &amp; bastu på fjällhotellet | Ramundberget","Pool, gym &amp; bastu","<p>Även övriga besökare i Ramundberget är varmt välkomna att nyttja faciliteterna. Tidsbokning gäller för både hotellgäster och övriga besökare och görs i receptionen på Hotell Fjällgården under våra öppettider. Vänligen notera att det under högsäsongsveckor kan vara begränsad tillgång för icke hotellgäster under eftermiddag &amp; kväll.</p>")
};
const create=()=>({id,name:"Ramundbergets Fjällgård pool",operator:"Ramundberget",municipalityCode:"2361",sections:[{id,name:"Ramundbergets Fjällgård pool",website:local,address:"Fjällgårdstorget",environment:"indoor",amenities:{gym:{available:true},sauna:{available:true}},pools:[{length:15,width:5}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("operator, regional physical relax area and exact non-hotel admission all required",()=>{
  assert.equal(verifyRamundbergetRelax(pages[url]),true);
  assert.equal(verifyRamundbergetRegional(pages[regional]),true);
  assert.equal(verifyRamundbergetPublic(pages[local]),true);
  assert.equal(verifyRamundbergetRelax(pages[url].replace("<p>","<p hidden>")),false);
  assert.equal(verifyRamundbergetRegional(pages[regional].replace("relaxdelen vid poolen","sällskapsrummet")),false);
  assert.equal(verifyRamundbergetPublic(pages[local].replace("Även övriga besökare","Endast hotellgäster")),false);
  assert.equal(verifyRamundbergetPublic(pages[local].replace("</main>","<p>Poolområdet är stängt tills vidare.</p></main>")),false);
});
test("relax presence scoped to day booking, preserving all prior geometry and amenities",async()=>{
  const f=create(),r=await collectRamundbergetRelax(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.relaxArea.source.url,url);
  assert.match(s.amenities.relaxArea.guidance,/Tidsbokning.*högsäsong/);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.deepEqual(s.pools,f.sections[0].pools);
  assert.deepEqual(s.hours,[]);
  assert.equal(s.visit.links.length,3);
  assert.equal((await collectRamundbergetRelax({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.relaxArea,undefined);
});
test("changed live public access invalidates owned relax only; transient last-good and independent prior retained",async()=>{
  const f=create(),r=await collectRamundbergetRelax(f,undefined,now,read,trySource),changed=await collectRamundbergetRelax(r,r.sections[0],later,async u=>u===local?pages[u].replace("Även övriga besökare","Endast hotellgäster"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.relaxArea.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const retry=await collectRamundbergetRelax(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
  assert.deepEqual(retry.sections[0].amenities.relaxArea,r.sections[0].amenities.relaxArea);
  const old=create();old.sections[0].amenities.relaxArea={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectRamundbergetRelax(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.relaxArea,old.sections[0].amenities.relaxArea);
});

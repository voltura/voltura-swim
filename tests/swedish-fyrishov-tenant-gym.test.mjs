import assert from "node:assert/strict";
import {test} from "node:test";
import {collectFyrishovTenantGym,verifyFyrishovTenantGym,verifyFyrishovOtherHalls} from "../scripts/swedish-fyrishov-tenant-gym.mjs";
const site="https://fyrishov.se/bad/",gym="https://www.friskis.com/sv-se/uppsala/fyrishov",property="https://arenorochfastigheter.uppsala.se/projekt-utveckling-underhall/renovering-av-fyrishov-for-en-langre-livslangd/";
const now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z",pt="Fyrishovs bad förblir stängt inför den planerade renoveringen";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [gym]:page(gym,"Träna på Friskis&amp;Svettis Fyrishov","Välkommen till Fyrishov!",'<p>Gym Idrottsgatan 2, 753 33 Uppsala</p><p>ett modernt och välutrustat gym och en gruppträningsyta</p><p>Träningslokalerna ligger inne på Fyrishovs anläggning och är i ett plan.</p><p>Se vad som ingår i ditt träningskort.</p>'),
  [property]:page(property,pt,pt,'<p>stängningen den 27 november 2026</p><p>Övriga verksamheter på Fyrishov, i hallar samt stugby och camping, fortsätter att vara öppna som vanligt under tiden arbetet pågår.</p><p>Hissen och trappan vid Friskis &amp; Svettis är öppen</p>'),
};
const create=()=>({id:"fyrishov",name:"Fyrishov",operator:"Uppsala kommun arenor och fastigheter AB",municipalityCode:"0380",sections:[{id:"fyrishov",name:"Fyrishov",website:site,address:"Idrottsgatan 2",environment:"indoor",closure:{text:"Hela badet är stängt tills vidare.",url:site,unavailableAmenities:["relaxArea"]},amenities:{gym:{available:null},classes:{available:null}},hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("Fyrishov gym is independently operated inside exact building, other halls open despite bath closure",()=>{
  assert.equal(verifyFyrishovTenantGym(pages[gym]),true);
  assert.equal(verifyFyrishovOtherHalls(pages[property]),true);
  assert.equal(verifyFyrishovTenantGym(pages[gym].replace("ligger inne på Fyrishovs anläggning","ligger i en annan byggnad")),false);
  assert.equal(verifyFyrishovTenantGym(pages[gym].replace("<p>Gym","<p hidden>Gym")),false);
  assert.equal(verifyFyrishovOtherHalls(pages[property].replace("öppna som vanligt","stängda")),false);
});
test("only gym becomes known, no bath-closure alteration or public swimming combo claim",async()=>{
  const f=create(),r=await collectFyrishovTenantGym(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.gym.available,true);
  assert.equal(s.amenities.gym.source.url,gym);
  assert.match(s.amenities.gym.guidance,/separat gym.*egna träningskort.*bad är fortsatt stängt.*ingen aktuell kombinerad/);
  assert.deepEqual(s.amenities.classes,f.sections[0].amenities.classes);
  assert.deepEqual(s.closure,f.sections[0].closure);
  assert.deepEqual(s.hours,[]);
});
test("failed exact gym identity or closure source does not renew, independent boolean preserved",async()=>{
  const f=create(),r=await collectFyrishovTenantGym(f,undefined,now,read,trySource),changed=await collectFyrishovTenantGym(r,r.sections[0],later,async u=>u===gym?pages[u].replace("Idrottsgatan 2","Annan gata 6"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.gym.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const old=create();old.sections[0].amenities.gym={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectFyrishovTenantGym(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.gym,old.sections[0].amenities.gym);
  const wrong=await collectFyrishovTenantGym({...f,municipalityCode:"0000"},undefined,now,read,trySource);
  assert.equal(wrong.sections[0].amenities.gym.available,null);
});

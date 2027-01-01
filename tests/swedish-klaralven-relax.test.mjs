import assert from "node:assert/strict";
import {test} from "node:test";
import {collectKlaralvenRelax,verifyKlaralvenBuilt,verifyKlaralvenPublic} from "../scripts/swedish-klaralven-relax.mjs";
const id="klaralvsbadet",site="https://www.forshaga.se/upplevaochgora/idrottmotionochfriluftsliv/klaralvsbadet.4.2125f62918bcc1d23309fa6.html",url="https://t3group.se/projekt/klaravlsbadet",regional="https://www.forshaga.se/upplevaochgora/idrottmotionochfriluftsliv/klaralvsbadet/motioneralekochrelaxapaklaralvsbadet.4.1a345d4018bcc05b9a9213c4.html";
const now="2027-01-01T11:00:00Z",later="2027-01-03T11:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [url]:page(url,"T3group – Bygg, anläggning och fastighetsutveckling.","Klarälvsbadet","<p>Klarälvsbadet i Deje, Forshaga kommun, är ett utmärkt exempel.</p><p>Den anläggningen, som inkluderar en 25-metersbassäng, en höj &amp; sänkbar undervisningsbassäng och en mindre relaxavdelning, har blivit en central mötesplats för alla åldrar.</p><p>År 2021-2024 Ort Deje, Forshaga Uppdragsgivare Forshaga kommun</p><p>Samarbetet har återkommande drift &amp; förvaltnings samt driftoptimerings uppföljningsmöten på plats i Klarälvsbadet.</p>"),
  [regional]:page(regional,"Motionera, lek och relaxa på Klarälvsbadet - Forshaga","Motionera, lek och relaxa på Klarälvsbadet","<p>Vi erbjuder både organiserade aktiviteter som babysim, rehabträning och motionssim men också tider för egen träning, relax och lek.</p><p>Bastun är öppen för alla, med stora glasfönster ut mot bassängen.</p><p>Utanför bastun hittar du en upplevelsedusch med ljus, ljud och vatten som skiftar karaktär.</p>")
};
const create=()=>({id,name:"Klarälvsbadet",operator:"Forshaga kommun",municipalityCode:"1763",sections:[{id,name:"Klarälvsbadet",website:site,address:"Bruksvägen 1 I",environment:"indoor",amenities:{gym:{available:true},hotTub:{available:true}},pools:[{length:25}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("completed contractor physical relax and exact current public municipal relax offer required",()=>{
  assert.equal(verifyKlaralvenBuilt(pages[url]),true);
  assert.equal(verifyKlaralvenPublic(pages[regional]),true);
  assert.equal(verifyKlaralvenBuilt(pages[url].replace("har blivit","kommer att bli")),false);
  assert.equal(verifyKlaralvenBuilt(pages[url].replace("mindre relaxavdelning","större simhall")),false);
  assert.equal(verifyKlaralvenPublic(pages[regional].replace("<p>Vi erbjuder","<p hidden>Vi erbjuder")),false);
  assert.equal(verifyKlaralvenPublic(pages[regional].replace("</main>","<p>Relaxavdelningen är stängd tills vidare.</p></main>")),false);
});
test("physical area scoped to contact, no new price, admission, hours or age inference",async()=>{
  const f=create(),r=await collectKlaralvenRelax(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.relaxArea.source.url,url);
  assert.match(s.amenities.relaxArea.guidance,/Fråga badet om tillträde, tider/);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.deepEqual(s.amenities.hotTub,f.sections[0].amenities.hotTub);
  assert.deepEqual(s.pools,f.sections[0].pools);
  assert.deepEqual(s.hours,[]);
  assert.equal(s.visit.links.length,2);
  assert.equal((await collectKlaralvenRelax({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.relaxArea,undefined);
});
test("changed live public scope invalidates owned relax only; independent prior and transient last-good retained",async()=>{
  const f=create(),r=await collectKlaralvenRelax(f,undefined,now,read,trySource),changed=await collectKlaralvenRelax(r,r.sections[0],later,async u=>u===regional?pages[u].replace("relax och lek","träning"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.relaxArea.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const retry=await collectKlaralvenRelax(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
  assert.deepEqual(retry.sections[0].amenities.relaxArea,r.sections[0].amenities.relaxArea);
  const old=create();old.sections[0].amenities.relaxArea={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectKlaralvenRelax(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.relaxArea,old.sections[0].amenities.relaxArea);
});

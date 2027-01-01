import assert from "node:assert/strict";
import {test} from "node:test";
import {collectSportsClubRelax,verifySportsClubRelax,verifySportsClubEvent,verifySportsClubPublic} from "../scripts/swedish-sportsclub-relax.mjs";
const id="sports-club-vallentuna",site="https://sportsclubvallentuna.se/vart-utbud/simhall/",url="https://sportsclubvallentuna.se/vart-utbud/",regional="https://www.sportsclubocr.se/sida/102069/indoor-ocr-open",publicPage="https://sportsclubvallentuna.se/bli-medlem/";
const now="2027-01-01T11:00:00Z",later="2027-01-03T11:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [url]:page(url,"Vårt utbud - Sports Club Vallentuna","Vårt utbud","<h2>NAPRAPATER &amp; FYSIOTERAPEUTER</h2><h2>RELAX</h2><h2>GYM – STYRKA</h2><h2>CAFÉ</h2><h2>SIMHALL</h2>"),
  [regional]:page(regional,"Sports Club OCR","Indoor OCR Open 2027","<p>Här hittar du viktig information inför tävlingen den 20 februari 2027:</p><p>Vill du träna på hindren före tävlingen så är du välkommen när som helst som besökare hos Sports Club Vallentuna. Vanligt dagspris gäller.</p><p>Om du också vill träna på anläggningen eller nyttja simhall/relax gäller vanligt dagspris.</p>"),
  [publicPage]:page(publicPage,"Bli medlem - Sports Club Vallentuna","Bli medlem","<p>Hos Sports Club Vallentuna har vi koncentrerat oss på den långsiktiga motivationen.</p><p>Vill du testa vårt utbud innan du bestämmer dig så kan du alltid köpa en engångsentré för 295:-.</p>")
};
const create=()=>({id,name:"Sports Club Vallentuna",operator:"Sports Club Vallentuna",municipalityCode:"0115",sections:[{id,name:"Sports Club Vallentuna",website:site,address:"Tellusvägen 21",environment:"indoor",amenities:{gym:{available:true},cafe:{available:true}},pools:[{length:25,width:12.5}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("operator named relax, exact dated organizer ordinary day admission and current trial offer required",()=>{
  assert.equal(verifySportsClubRelax(pages[url]),true);
  assert.equal(verifySportsClubEvent(pages[regional]),true);
  assert.equal(verifySportsClubPublic(pages[publicPage]),true);
  assert.equal(verifySportsClubRelax(pages[url].replace("<h2>RELAX","<h2 hidden>RELAX")),false);
  assert.equal(verifySportsClubEvent(pages[regional].replace("20 februari 2027","20 februari 2026")),false);
  assert.equal(verifySportsClubPublic(pages[publicPage].replace("köpa en engångsentré","köpa ett medlemskap")),false);
  assert.equal(verifySportsClubRelax(pages[url].replace("</main>","<p>Relaxavdelningen är stängd tills vidare.</p></main>")),false);
});
test("relax presence scoped to paid day entry and access inquiry; no tariff or other changes",async()=>{
  const f=create(),r=await collectSportsClubRelax(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.relaxArea.source.url,url);
  assert.match(s.amenities.relaxArea.guidance,/Kontrollera med receptionen/);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.deepEqual(s.amenities.cafe,f.sections[0].amenities.cafe);
  assert.deepEqual(s.pools,f.sections[0].pools);
  assert.deepEqual(s.hours,[]);
  assert.equal(s.visit.links.length,3);
  assert.equal((await collectSportsClubRelax({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.relaxArea,undefined);
});
test("changed live public access invalidates owned relax only; independent prior and transport last-good retained",async()=>{
  const f=create(),r=await collectSportsClubRelax(f,undefined,now,read,trySource),changed=await collectSportsClubRelax(r,r.sections[0],later,async u=>u===regional?pages[u].replace("simhall/relax","gym"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.relaxArea.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const retry=await collectSportsClubRelax(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
  assert.deepEqual(retry.sections[0].amenities.relaxArea,r.sections[0].amenities.relaxArea);
  const old=create();old.sections[0].amenities.relaxArea={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectSportsClubRelax(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.relaxArea,old.sections[0].amenities.relaxArea);
});

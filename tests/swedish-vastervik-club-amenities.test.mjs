import assert from "node:assert/strict";
import { test } from "node:test";
import { collectVastervikClubAmenities, vastervikClubRoutes, verifyVastervikClubOwner, verifyVastervikClubAccess, verifyVastervikClubCafe, verifyVastervikCafeLocation, verifyVastervikCafeDestination } from "../scripts/swedish-vastervik-club-amenities.mjs";
const owner="https://www.vastervik.se/simhall",access="https://www.vasterviksss.se/parasim/delfinen/",cafe="https://www.vasterviksss.se/cafe-kiosk/",event="https://www.vasterviksss.se/Kalender/Handelser/2026-09/75-funktionarsutbildning/",dmo="https://www.vastervik.com/produkt/vasterviks-simhall/";
const now="2027-01-01T10:00:00Z",later="2027-01-03T10:00:00Z",today="2027-01-01";
const page=(title,body,url)=>'<html><head><title>'+title+'</title>'+(url?'<link rel="canonical" href="'+url+'">':"")+'</head><body>'+body+'</body></html>';
const club=(title,body)=>page(title,body+'<div>Västerviks Simsällskap 833600-4257 c/o Simhallen Idrottsgatan 4, SE-59351 Västervik</div>');
const lift="Vi håller till i Västerviks simhall. Här finns en lift för att hjälpa personer ner i vattnet som har svårt att ta sig i bassängen själva.";
const cafeText="Vårt café har öppet på söndagar mellan kl 15:00-18:30 ungefär. Det är möjligt att gå in via baksidan också. Varmt välkomna!";
const location='Klockan 10:00 startar vi i "gröna rummet" som ligger i den nya delen av simhallen, där vi har vår kiosk. Det går bra att gå in bakvägen.';
const pages={
  [owner]:page("Simhall, badhus - Västerviks kommun",'<main><h1>Simhall, badhus</h1><p>Bökensveds Sportcenter Besöksadress: Idrottsgatan 4, 593 50 Västervik</p><p>simhallen@vastervik.se</p></main>'),
  [access]:club("Delfinen",'<div class="regular-post"><h2>Delfinen</h2><p>'+lift+'</p></div><div>jan 2027<div><a href="/parasim/delfinen/delfinen/1439-delfinen/">Delfinen</a></div></div>'),
  [cafe]:club("Café / kiosk",'<div><h2>'+cafeText+'</h2><p>Här hittar du en rutinbeskrivning för Caféet, för dig som ska sköta det.</p><p>Var noga med att hålla koll när det är er familjs tur att ha hand om caféet.</p></div>'),
  [event]:club("Funktionärsutbildning",'<div>lördag 21 november 2026</div><div class="news-content"><p>'+location+'</p></div>'),
  [dmo]:page("Västerviks Simhall - Vastervik.com",'<p>Simhallen vid Bökensved i Västervik.</p><p>I samma byggnad finns även ett Actic-gym och kiosk med kafé</p><p>Idrottsgatan 4, Västervik</p><p>simhallen@vastervik.se</p>',dmo),
};
const create=()=>({id:"vasterviks-simhall",name:"Västerviks simhall",operator:"Västerviks kommun",municipalityCode:"0883",sections:[{id:"vasterviks-simhall",name:"Västerviks simhall",website:owner,address:"Idrottsgatan 4",environment:"indoor",amenities:{gym:{available:true}},pools:[{length:25}],hours:[{label:"Bad"}],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact public operator, current paraswim and in-house cafe identity are distinct",()=>{
  assert.equal(verifyVastervikClubOwner(pages[owner]),true);
  assert.equal(verifyVastervikClubAccess(pages[access],today),true);
  assert.equal(verifyVastervikClubAccess(pages[access].replace("jan 2027","jan 2026"),today),false);
  assert.equal(verifyVastervikClubAccess(pages[access].replace('<p>'+lift,'<p hidden>'+lift),today),false);
  assert.equal(verifyVastervikClubAccess(pages[access].replace("Idrottsgatan 4","Idrottsgatan 8"),today),false);
  assert.equal(verifyVastervikClubCafe(pages[cafe]),true);
  assert.equal(verifyVastervikClubCafe(pages[cafe].replace("Vårt café","Vårt medlemsrum"),today),false);
  assert.equal(verifyVastervikCafeLocation(pages[event]),true);
  assert.equal(verifyVastervikCafeLocation(pages[event].replace("nya delen av simhallen","bowlinghallen")),false);
  assert.equal(verifyVastervikCafeDestination(pages[dmo]),true);
  assert.equal(verifyVastervikCafeDestination(pages[dmo].replace("kiosk med kafé","bar")),false);
});
test("both current verified flags preserve pool, gym and hours, no which-basin or cafe admission/guarantee",async()=>{
  const f=create(),urls=[],r=await collectVastervikClubAmenities(f,undefined,now,async u=>{urls.push(u);return read(u)},attempt),s=r.sections[0];
  assert.deepEqual(urls,[owner,access,cafe,dmo,event]);
  assert.deepEqual(vastervikClubRoutes(f,f.sections[0]),[{key:"accessible",url:access},{key:"cafe",url:cafe}]);
  assert.equal(s.amenities.accessible.source.url,access);
  assert.equal(s.amenities.cafe.source.url,cafe);
  assert.match(s.amenities.accessible.guidance,/Vilken bassäng den gäller/);
  assert.match(s.amenities.cafe.guidance,/begränsade tider/);
  assert.doesNotMatch(s.amenities.cafe.guidance,/15:00|18:30/);
  assert.deepEqual(s.pools,f.sections[0].pools);
  assert.deepEqual(s.hours,f.sections[0].hours);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.equal(s.visit.notes[0],"Annan uppgift");
  assert.deepEqual(vastervikClubRoutes({...f,municipalityCode:"0000"},f.sections[0]),[]);
  assert.deepEqual(vastervikClubRoutes(f,{...f.sections[0],address:"Other"}),[]);
});
test("failure of one club source does not erase the other; cache original timestamp; no daily historical event fetch",async()=>{
  const f=create(),r=await collectVastervikClubAmenities(f,undefined,now,read,attempt);
  const recent=await collectVastervikClubAmenities(f,r.sections[0],"2027-01-02T08:00:00Z",()=>{throw Error("Unexpected read")},attempt);
  assert.equal(recent.sections[0].amenities.accessible.source.checkedAt,now);
  const urls=[],fresh=await collectVastervikClubAmenities(f,r.sections[0],later,async u=>{urls.push(u);return read(u)},attempt);
  assert.deepEqual(urls,[owner,access,cafe,dmo]);
  assert.equal(fresh.sections[0].amenities.cafe.source.checkedAt,later);
  const changed=await collectVastervikClubAmenities(r,r.sections[0],later,async u=>u===cafe?"<p>Closed</p>":read(u),attempt);
  assert.equal(changed.sections[0].amenities.accessible.available,true);
  assert.equal(changed.sections[0].amenities.cafe.available,null);
  assert.equal(changed.sections[0].visit.notes.length,2);
  const offline=await collectVastervikClubAmenities(f,r.sections[0],later,()=>{throw Error("network unavailable")},attempt);
  assert.equal(offline.sections[0].amenities.accessible.source.checkedAt,now);
  assert.equal(offline.sections[0].amenities.cafe.source.checkedAt,now);
  const independent=create();independent.sections[0].amenities.accessible={available:true,source:{url:owner,checkedAt:now}};
  const kept=await collectVastervikClubAmenities(f,independent.sections[0],later,read,attempt);
  assert.deepEqual(kept.sections[0].amenities.accessible,independent.sections[0].amenities.accessible);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { collectSharedBuildingCafe, sharedBuildingCafeRoute, verifyBollnasCafeAward, verifyGocoCompletedBuilding, verifySharedCafeBuilding, verifySharedCafeCurrent } from "../scripts/swedish-shared-building-cafes.mjs";
const now="2027-01-01T10:00:00.000Z",later="2027-01-03T10:00:00.000Z";
const v="vansbro-simhall",l="vilhelmina-simhall",b="bollnas-simhall";
const vsite="https://www.vansbro.se/uppleva-och-gora/idrott-och-motion/simhall-och-gym.html",vbuild="https://www.vansbro.se/uppleva-och-gora/medborgarhuset.html",vcafe="https://www.vansbro.se/stod-och-omsorg/funktionsvariation/cafe-unikum.html";
const lsite="https://www.vilhelmina.se/uppleva-och-gora/simhallen/",lcafe="https://vilhelminafolketshus.se/index.php/kafeteria";
const bsite="https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall",baward="https://bollnas.se/arkiv/nyheter/nyhetsarkiv/arkiverade-nyheter/2025-11-03-ny-hyresgast-klar-for-cafeet-i-bollnas-sporthall",bcafe="https://lunchidag.se/restaurang/sporthallscafet/";
const html=(title,body,url)=>'<html><head><title>'+title+'</title>'+(url?'<link rel="canonical" href="'+url+'">':"")+'</head><body>'+body+'</body></html>';
const pages={
  [vbuild]:html("Medborgarhuset - Vansbro kommun",'<main><h1>Medborgarhuset</h1><p>Här hittar du bland annat kommunkontoret, biblioteket, teater och simhall.</p><p>I Medborgarhusets entréplan driver Aktivitetscentrum ett café där det på vardagar serveras hembakt fika samt dagens lunch.</p><a href="/uppleva-och-gora/idrott-och-motion/simhall-och-gym.html">Till Vansbro Simhall och gym</a></main>',vbuild),
  [vcafe]:html("Café Unikum - Vansbro kommun",'<main><h1>Café Unikum</h1><p>På Café Unikum kan du äta lunch, fika.</p><p>Café Unikum finns i Medborgarhuset i Vansbro, Allégatan 30.</p><p>Café Unikum är kommunens caféverksamhet.</p></main>',vcafe),
  [lsite]:html("Simhallen",'<main><h1>Simhallen på Folkets hus</h1><p>Vilhelmina simhall finns i Folkets hus.</p></main>',lsite),
  [lcafe]:html("Café - Vilhelmina Folkets Hus",'<a href="'+lsite+'">Simhallen</a><p>Cafeterian är öppen. Varmt välkomna tillbaka till oss på Vilhelmina Folkets Hus!</p><footer>Tingsgatan 8, 91232 Vilhelmina</footer>'),
  [bsite]:html("Bollnäs simhall | Bollnäs kommun",'<main><h1>Bollnäs simhall</h1><p>Besöksadress Hedgatan 10</p></main>',bsite),
  [baward]:html("Ny hyresgäst klar för caféet i Bollnäs sporthall | Bollnäs kommun",'<main><h1>Ny hyresgäst klar för caféet i Bollnäs sporthall</h1><p>3 november 2025</p><p>Nu är det klart vem som tar över verksamheten.</p><p>Caféet kommer att erbjuda ett enklare café- och matutbud.</p></main>',baward),
  [bcafe]:html("Sporthallscaféet – Lunch Bollnäs & Dagens Lunch nära stan",'<div class="header-detail-top"><h1>Sporthallscafet</h1> Hedgatan 10 82132, Bollnäs</div><p>Välkommen till vårt café i hjärtat av Bollnäs sporthall och badhus!</p><p>Här samlas badgäster, idrottare och besökare.</p><p>Vi erbjuder ett fräscht caféutbud.</p>',bcafe),
};
const refs={[v]:["Vansbro simhall","Vansbro kommun","2021","Norra Allégatan 30",vsite,vcafe],[l]:["Vilhelmina simhall","Vilhelmina kommun","2462","Tingsgatan 8",lsite,lcafe],[b]:["Bollnäs simhall","Bollnäs kommun","2183","Hedgatan 10",bsite,bcafe]};
const create=id=>{const [name,operator,municipalityCode,address,website]=refs[id];return {id,name,operator,municipalityCode,sections:[{id,name,website,address,environment:"indoor",pools:[{length:25}],hours:[{label:"Badhuset"}],amenities:{gym:{available:true}},visit:{notes:["Annan uppgift"],links:[]}}]};};
const read=async u=>pages[u],attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined}};
test("Exact current buildings and public cafe sources require same facility and visible identity; not mere nearby restaurant",()=>{
  for(const [id,building,source] of [[v,vbuild,vcafe],[l,lsite,lcafe],[b,bsite,bcafe]]){
    assert.equal(verifySharedCafeBuilding(id,pages[building]),true);
    assert.equal(verifySharedCafeCurrent(id,pages[source]),true);
  }
  assert.equal(verifyBollnasCafeAward(pages[baward]),true);
  assert.equal(verifySharedCafeBuilding(v,pages[vbuild].replace("Till Vansbro Simhall och gym","Till Other")),false);
  assert.equal(verifySharedCafeCurrent(v,pages[vcafe].replace("Allégatan 30","Allégatan 32")),false);
  assert.equal(verifySharedCafeCurrent(l,pages[lcafe].replace("Cafeterian är öppen","Restaurang")),false);
  assert.equal(verifySharedCafeCurrent(b,pages[bcafe].replace("Här samlas badgäster","Här samlas konferensgäster")),false);
  assert.equal(verifySharedCafeCurrent(b,pages[bcafe].replace("<p>Vi erbjuder","<p hidden>Vi erbjuder")),false);
});
test("All three exact scoped cafe flags keep independent hours, pools and amenities untouched",async()=>{
  for(const id of [v,l,b]){
    const f=create(id),r=await collectSharedBuildingCafe(f,undefined,now,read,attempt),s=r.sections[0];
    assert.equal(s.amenities.cafe.available,true);
    assert.equal(s.amenities.cafe.source.url,refs[id][5]);
    assert.match(s.amenities.cafe.guidance,/inkludering i badentrén är (?:inte )?bekräftad/);
    assert.deepEqual(s.pools,f.sections[0].pools);
    assert.deepEqual(s.hours,f.sections[0].hours);
    assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
    assert.equal(s.visit.notes[0],"Annan uppgift");
    assert.equal(sharedBuildingCafeRoute(f,f.sections[0]),refs[id][5]);
    const wrong=create(id);wrong.sections[0].address="Other";assert.equal(sharedBuildingCafeRoute(wrong,wrong.sections[0]),undefined);
  }
});
test("Bollnäs current cafe refresh retains only own proof on outages and does not reread immutable award daily",async()=>{
  const f=create(b),r=await collectSharedBuildingCafe(f,undefined,now,read,attempt),urls=[];
  const fresh=await collectSharedBuildingCafe(f,r.sections[0],later,async u=>{urls.push(u);return read(u)},attempt);
  assert.deepEqual(urls,[bsite,bcafe]);
  assert.equal(fresh.sections[0].amenities.cafe.source.checkedAt,later);
  const offline=await collectSharedBuildingCafe(f,r.sections[0],later,()=>{throw Error("HTTP failure")},attempt);
  assert.equal(offline.sections[0].amenities.cafe.source.checkedAt,now);
  const gone=await collectSharedBuildingCafe(r,r.sections[0],later,async u=>u===bcafe?"<p>Closed</p>":read(u),attempt);
  assert.equal(gone.sections[0].amenities.cafe.available,null);
  assert.deepEqual(gone.sections[0].visit.notes,["Annan uppgift"]);
  const independent=create(b);independent.sections[0].amenities.cafe={available:true,source:{url:bsite,checkedAt:now}};
  assert.deepEqual(await collectSharedBuildingCafe(f,independent.sections[0],later,read,attempt),independent);
});

test("GoCo separate public cafe entrance scoped to exact completed building and runtime pre-code Medley identity",async()=>{
  const id="medley-goco",site="https://www.medley.se/goco/",building="https://goco.se/services/eat-drink/",proof="https://bragroup.se/projekt/goco-active-lab",cafe="https://www.flavourmarket.se/flavourcaf%C3%A9";
  const f={id,name:"GoCo Active",operator:"Medley",municipality:"Mölndal",sections:[{id,name:"GoCo Active",website:site,address:"Kärragatan 1E",environment:"indoor",amenities:{gym:{available:true}},visit:{notes:[],links:[]},pools:[{length:25}]}]};
  const g={
    [building]:html("Fuel for Thought | Goco",'<main><h1>Fuel for Thought</h1><p>Flavour Market Located in GoCo Active Lab, this new restaurant offers five different kitchens under one roof with something for every taste.</p><p>Opening hours The café: 7.30-15.00 The restaurant: 11.00-13.30</p></main>'),
    [proof]:html("GoCo Active Lab | Projekt",'<main><p>Status: Färdigställt</p><p>Färdigställande: Q2 2026</p><p>En byggnad där träning, hälsa, forskning, restaurang och kontor samlas under samma tak.</p><p>I augusti öppnade restaurangen Flavour Market och Medleys träningsanläggning och den 24 augusti invigdes GoCo Active Lab.</p></main>'),
    [cafe]:html("Frukost i Göteborg – Flavour Market",'<main><h1>Fika i Göteborg – Flavour café</h1><p>Vi serverar frukost, lunch och mellanmål samt frallor, snacks, godis och ett varierat utbud av bakverk.</p></main><footer>Kärragatan 1C</footer>',cafe),
  };
  assert.equal(verifySharedCafeBuilding(id,g[building]),true);
  assert.equal(verifyGocoCompletedBuilding(g[proof]),true);
  assert.equal(verifySharedCafeCurrent(id,g[cafe]),true);
  assert.equal(verifySharedCafeCurrent(id,g[cafe].replace("Kärragatan 1C","Other")),false);
  assert.equal(verifyGocoCompletedBuilding(g[proof].replace("Status: Färdigställt","Status: Planerat")),false);
  assert.equal(sharedBuildingCafeRoute(f,f.sections[0]),cafe);
  assert.equal(sharedBuildingCafeRoute({...f,municipalityCode:"0000"},f.sections[0]),undefined);
  const r=await collectSharedBuildingCafe(f,undefined,now,async u=>g[u],attempt);
  assert.equal(r.sections[0].amenities.cafe.available,true);
  assert.match(r.sections[0].amenities.cafe.guidance,/separat besöksadress Kärragatan 1C/);
  assert.deepEqual(r.sections[0].pools,f.sections[0].pools);
});

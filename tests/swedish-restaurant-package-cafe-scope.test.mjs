import test from "node:test";
import assert from "node:assert/strict";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
const stamp="2027-01-01T16:30:00Z",today="2027-01-01";
const cases=[
 {id:"riverton-serenity-spa",name:"Serenity Spa – Hotel Riverton",operator:"Hotel Riverton",code:"1480",address:"Stora Badhusgatan 26",site:"https://www.riverton.se/spa-gym-i-goteborg",url:"https://www.riverton.se/paket-och-erbjudanden-i-goteborg/afternoon-tea-spa",title:"Afternoon Tea & Spa på söndagar i Göteborg | Hotel Riverton",body:'<h1>Afternoon Tea & Spa</h1><p>Kombinera Afternoon Tea med avkoppling i vårt fina Serenity Spa & Gym. Börja eller avsluta med vår Afternoon Tea som serveras från kl. 15:00 på söndagar i View Skybar & Restaurant på våning 12.</p><ul><li>Afternoon Tea</li><li>Dagspa i Serenity Spa & Gym</li></ul>',note:/Afternoon Tea.*restaurangen, inte inne i spat/},
 {id:"carlia-spa-club-lagoon",name:"Spa Club Lagoon",operator:"Quality Hotel Carlia",code:"1485",address:"Norra Drottninggatan 26",site:"https://www.carlia.com/sv/lagoon",url:"https://www.carlia.com/sv/vibe-gym",title:"Vibe Gym i Uddevalla | Hotellgym på Carlia Hotel & Resort | Carlia",body:'<main><h1>Vibe Gym</h1><p>Byt vardagstempo mot hotellkänsla, spa och middag mitt i veckan. Skyline Weekday passar dig som vill checka in, träna i Vibe Gym, varva ner i Spa Club Lagoon och avsluta dagen med en 3-rätters middag på Pub 1803.</p></main>',note:/Skyline Weekday.*Pub 1803/}
];
const safe=async(_u,fn)=>{try{return await fn();}catch{return undefined;}};
function make(r,cafe){return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[{id:r.id,name:r.name,address:r.address,website:r.site,environment:"indoor",amenities:{cafe,gym:{available:true}},pools:[{name:"Pool",kind:"leisure"}],sources:{},visit:{notes:["Annan uppgift","Spaets lounge serverar bubbel och öl."],links:[]}}]}}
function read(r){return async u=>{if(u!==r.url)throw Error("transport");return '<html><head><title>'+r.title+'</title><link rel="canonical" href="'+r.url+'"></head><body>'+r.body+'</body></html>';}}
const run=(f,p,fetch)=>collectVerifiedSwedishFilters(f,p,stamp,fetch,safe,today);
test("exact restaurant package cafe affirmative withdrawn, package and independent lounge guidance preserved",async()=>{
 for(const r of cases){
  const owned={available:true,source:{url:r.url,checkedAt:"2026-12-31T12:00:00Z"}},x=make(r,owned),old=x.sections[0],next=(await run(x,old,read(r))).sections[0];
  assert.deepEqual(next.amenities.cafe,{available:null});
  assert.deepEqual(next.amenities.gym,old.amenities.gym);
  assert.deepEqual(next.pools,old.pools);
  assert.ok(next.visit.notes.includes("Spaets lounge serverar bubbel och öl."));
  assert.match(next.visit.notes.join(" "),r.note);
  assert.ok(next.visit.links.some(l=>l.url===r.url));
  const offline=(await run({...x,sections:[next]},next,async()=>{throw Error("transport");})).sections[0];
  assert.deepEqual(offline.amenities.cafe,{available:null});assert.deepEqual(offline.visit,next.visit);
  const wrong=make(r,owned);wrong.sections[0].address="Annan gata";
  assert.deepEqual((await run(wrong,undefined,read(r))).sections[0].amenities.cafe,owned);
  for(const available of [true,false]){
   const other={available,source:{url:r.site+"/cafe",checkedAt:stamp}};
   assert.deepEqual((await run(make(r,other),undefined,read(r))).sections[0].amenities.cafe,other);
   assert.deepEqual((await run(x,make(r,other).sections[0],read(r))).sections[0].amenities.cafe,other);
  }
  assert.deepEqual((await run(make(r,{available:null}),old,read(r))).sections[0].amenities.cafe,{available:null});
 }
});

import test from "node:test";
import assert from "node:assert/strict";
import {reviewedVenueGeometry,collectReviewedVenueGeometry} from "../scripts/swedish-venue-geometry-followup.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
const now="2027-01-01T05:09:00Z",later="2027-01-02T05:09:00Z";
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const cases=[
  ["aquasund-malmo","https://aquasund.se/malmo/","https://aquasund.se/malmo/","Malmö - Aquasund","Babysim & Simskola i centrala Malmö","Hantverkaregatan 5",
    {name:"Varmvattenbassäng",kind:"teaching",temperature:[32,32]},
    "<p>I vår mysiga varmvattenbassäng på Hantverkaregatan 5 får barnen en trygg start i vattnet.</p><p>Hur djup är bassängen? Hela bassängen är 1,25 m djup.</p><p>Men vi har inte så många barn som börjar över 9 år, då vi är begränsade till en 10 meters bassäng.</p>",
    {length:10,depth:[1.25,1.25]}],
  ["billesholms-simhall","https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/simhallen-i-billesholm.html","https://www.hd.se/bjuv/simhallen-i-bjuv-oppen-for-lovbadare-skolornas-simlektioner-drabbas/",
    "Simhallen i Bjuv öppen för lovbadare – men skolornas simlektioner drabbas – HD","Simhallen i Bjuv öppen för lovbadare – men skolornas simlektioner drabbas","Västervångsvägen 1",
    {name:"Simbassäng"},
    '<time datetime="2026-02-18T15:30:00.000Z">18 februari 2026 16:30</time><p>Tisdagen på sportlovet är det lugnt i simhallen, som ligger i anslutning till Jens Bille-skolan i Billesholm.</p><p>Några pensionärer simmar idogt fram och tillbaka i 25-metersbassängen med fyra banor.</p>',
    {length:25,lanes:4}],
];
test("Exact named pool dimensions require venue identity and unique primary or firsthand geometry observation",async()=>{
  for(const [id,website,url,title,heading,address,pool,body,dimensions] of cases){
    const html='<head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><main><h1>'+heading+'</h1>'+body+'</main>';
    assert.deepEqual(reviewedVenueGeometry(html,id),dimensions);
    for(const changed of [html.replace(url,"https://wrong.invalid"),html.replace(heading,"Another facility"),
      html.replace("<p>","<p hidden>"),html.replace(body,"Different bassäng"),html.replace(body,body+body)])assert.throws(()=>reviewedVenueGeometry(changed,id));
    const f={id,sections:[{id,website,address,pools:[pool],amenities:{},sources:{},visit:{notes:[],links:[]}}]};
    const run=async(input=f,content=html,previous,stamp=now)=>(await collectReviewedVenueGeometry(input,previous,stamp,async u=>{assert.equal(u,url);if(!content)throw Error("offline");return content},safe)).sections[0];
    const out=await run();
    assert.deepEqual(out.sources.poolMeasurements,{url,checkedAt:now});
    assert.deepEqual(out.pools[0],{...pool,kind:pool.kind??"lap",...dimensions,...(dimensions.lanes&&{lanesSource:{url,checkedAt:now}})});
    const old=await run(f,null,out,later);
    assert.deepEqual(old.pools,out.pools);
    assert.deepEqual(old.sources.poolMeasurements,out.sources.poolMeasurements);
    const unrelated=structuredClone(f);unrelated.sections[0].pools[0].length=18;
    assert.deepEqual(await run(unrelated),unrelated.sections[0]);
    const foreign=structuredClone(f);foreign.sections[0].address="Unverified address";
    assert.deepEqual(await run(foreign),foreign.sections[0]);
  }
});
test("Yogaskolan permits only its exact duplicate canonical identity, and the current programme expires",async()=>{
  const url="https://yogaskolan.org/karlstad/varterminens-kursstarter-2027/";
  const row=swedishAmenityReviews.find(r=>r.sectionId==="skutbergets-motionscentral-bastu"&&r.key==="classes");
  assert.ok(row);
  assert.equal(new Set(swedishAmenityReviews.map(r=>r.sectionId+"/"+r.key)).size,swedishAmenityReviews.length);
  const canonical='<link rel="canonical" href="'+url+'">';
  const html='<head><title>Vårterminens kursstarter! | Yogaskolan i Karlstad</title>'+canonical+canonical+'</head><main><h1>Vårterminens kursstarter!</h1><p>'+row.proof+'</p></main>';
  assert.equal(swedishAmenityArticle(html,url).canonical,url);
  const repaired='<head></head><body><title>Vårterminens kursstarter! | Yogaskolan i Karlstad</title>'+canonical+canonical+'<main><h1>Vårterminens kursstarter!</h1><p>'+row.proof+'</p></main></body>';
  assert.equal(swedishAmenityArticle(repaired,url).digest,swedishAmenityArticle(html,url).digest);
  for(const changed of [html.replace(canonical,""),html.replace(url,"https://wrong.invalid"),html.replace("Vårterminens kursstarter! | Yogaskolan i Karlstad","Other yoga programme")])
    assert.throws(()=>swedishAmenityArticle(changed,url));
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=row.destination;
  const s={id:row.sectionId,name:sName,address,environment,reservationOnly,website:row.website,amenities:{}};
  const f={id:row.facilityId,name,operator,municipalityCode,sections:[s]};
  const {refreshSweden}=reviewedFilterArticles([row],swedishAmenityArticle,"swedishAmenities");
  const run=stamp=>refreshSweden([f],new Map(),()=>assert.fail("no download"),async()=>false,stamp,stamp.slice(0,10));
  await run(now);
  assert.deepEqual(s.amenities.classes,{available:true,source:{url,checkedAt:row.checkedAt},validTo:"2027-03-04",guidance:row.guidance});
  await run("2027-03-05T05:09:00Z");
  assert.deepEqual(s.amenities.classes,{available:null});
});

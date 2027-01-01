import test from "node:test";
import assert from "node:assert/strict";
import { collectSwedishProjectGeometry, verifiedProjectDimensions } from "../scripts/swedish-reviewed-project-geometry.mjs";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { swedishAmenityArticle } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews, swedishPartialAccessNotes } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";

const stamp="2027-01-01T03:33:00Z";
const later="2027-01-02T03:33:00Z";
const expired="2027-01-09T03:33:00Z";
const frost={
  id:"frost-spa-hundfjallet",
  website:"https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/",
  project:2278,title:"Hundfjallscenter",address:"Hundfjällsvägen 14, 780 67, Sälen, Schweden",year:"2021",
  pools:[["Utomhuspool","leisure","Hotel Freibecken","11,55 x 4,3 m"]],
};
const froso={id:"froso-park-spa",website:"https://www.frosoparkhotel.se/spa/",project:2320,title:"Frösö Park Hotel & Spa",address:"Cronstads väg 2, 83256, Frösön, Schweden",year:"2015",
  pools:[["Tjärnen (inomhuspool)","leisure","Hotel Hallenbecken","8,9 x 2,8 m"],["Sjön (utomhuspool)","leisure","Außenbecken","3,25 x 5,55 m"]]};
const src=q=>"https://www.berndorf-baederbau.com/en/referenzen/"+q.project;
const fields=["Pool types","Water surface","Construction","Dimensions","Year of completion","Construction time"];
const cards=(rule,more=[])=>[...rule.pools.map(x=>[x[2],"30 m²","New construction",x[3],rule.year,"12 weeks"]),...more].map(v=>'<div class="grid">'+v.map((value,i)=>'<div class="border"><p>'+fields[i]+'</p><p>'+value+'</p></div>').join("")+'</div>').join("");
const markup=(r,extra=[])=>'<html><head><title>'+r.title+' | Berndorf Bäderbau</title><link rel="canonical" href="'+src(r)+'"></head><body><div><h1>'+r.title+'</h1><p>'+r.address+'</p><span>Hotel</span><span>Outdoor pool</span></div><section>'+cards(r,extra)+'</section></body></html>';
const fixture=(r,extra=[])=>({id:r.id,sections:[{id:r.id,website:r.website,pools:[...r.pools.map(x=>({name:x[0],kind:x[1]})),...extra],amenities:{},visit:{notes:[],links:[]}}]});
const extract=async(r,f,h,previous,t=stamp)=>collectSwedishProjectGeometry(f,previous,t,async u=>{assert.equal(u,src(r));if(!h)throw Error("offline");return h;},async(_,fn)=>{try{return await fn();}catch{return undefined;}});
test("pool builder measurement requires exact completed card, unique type, exact project and visible content",async()=>{
  const f=fixture(frost,[{name:"Bubbelpool",kind:"leisure"}]);
  const html=markup(frost);
  const a=await extract(frost,f,html);
  assert.deepEqual(a.sections[0].pools,[{name:"Utomhuspool",kind:"leisure",length:11.55,width:4.3},{name:"Bubbelpool",kind:"leisure"}]);
  assert.deepEqual(a.sections[0].sources.poolMeasurements,{url:src(frost),checkedAt:stamp});
  for(const bad of [
    html.replace(frost.address,"Different venue"),
    html.replace(src(frost),src(frost)+"-other"),
    html.replace("<div class=\"grid\">","<div class=\"grid\" hidden>"),
    html.replace("11,55 x 4,3 m","12 x 4,3 m"),
    html.replace("2021","2020"),
    html.replace("New construction","Planned"),
    html.replace("</head>",'<meta http-equiv="refresh" content="0"></head>'),
    markup(frost,[["Hotel Freibecken","30 m²","New construction","11,55 x 4,3 m",frost.year,"12 weeks"]]),
  ])assert.deepEqual(await extract(frost,f,bad),f);
  assert.deepEqual(await extract(frost,{...f,sections:[{...f.sections[0],website:"https://example.invalid"}]},html),{...f,sections:[{...f.sections[0],website:"https://example.invalid"}]});
  const malformed=structuredClone(f);malformed.sections[0].pools[0].width=2;
  assert.deepEqual(await extract(frost,malformed,html),malformed);
  const independentlyMeasured=structuredClone(f);independentlyMeasured.sections[0].sources={poolMeasurements:{url:"https://example.invalid/measurements",checkedAt:stamp}};
  assert.deepEqual(await extract(frost,independentlyMeasured,html),independentlyMeasured);
  assert.deepEqual(await extract(frost,f,html,independentlyMeasured.sections[0]),f);
  const future=structuredClone(a);future.sections[0].sources.poolMeasurements.checkedAt=expired;
  assert.deepEqual(await extract(frost,future,html),future);
  assert.throws(()=>verifiedProjectDimensions(markup({...frost,outside:true}).replace("<span>Outdoor pool</span>","<span>Indoor pool</span>"),{...frost,outside:true}));
});

test("supplier dimensions apply atomically to the named pools and preserve independent temperatures",async()=>{
  const f=fixture(froso,[{name:"Vaken (kallbad)",kind:"leisure",temperature:[12,12]}]);
  f.sections[0].pools[0].temperature=[37,37];
  const a=await extract(froso,f,markup(froso));
  assert.deepEqual(a.sections[0].pools,[
    {name:"Tjärnen (inomhuspool)",kind:"leisure",temperature:[37,37],length:8.9,width:2.8},
    {name:"Sjön (utomhuspool)",kind:"leisure",length:5.55,width:3.25},
    {name:"Vaken (kallbad)",kind:"leisure",temperature:[12,12]},
  ]);
  assert.deepEqual(await extract(froso,f,markup(froso).replace("3,25 x 5,55 m","3 x 5 m")),f);
  let downloads=0;
  const cached=await collectSwedishProjectGeometry(f,a.sections[0],later,async()=>{downloads++;assert.fail("no download before seven days");},async(_,fn)=>fn());
  assert.equal(downloads,0);
  assert.deepEqual(cached,a);
  const offline=await extract(froso,f,null,a.sections[0],expired);
  assert.deepEqual(offline,a);
  assert.equal(offline.sections[0].sources.poolMeasurements.checkedAt,stamp);
});

test("builder geometry does not break existing independently sourced water measurements on repeated runs",async()=>{
  const f=fixture(froso);
  const a=await extract(froso,f,markup(froso));
  const result=await collectVerifiedSwedishFilters(a,a.sections[0],later,async()=>{throw Error("offline");},async()=>undefined);
  assert.deepEqual(result,a);
});

test("Eskilstuna room air is not pool water and Varberg rooftop cold and warm baths are distinct",async()=>{
  const cases=[
    {id:"vana-spa-eskilstuna",website:"https://www.elite.se/vana-spa/eskilstuna/vana-spa-eskilstuna/",url:"https://ladingen.se/projekt/vana-spa",title:"Hyresgästanpassning för Vana Spa Eskilstuna",heading:"Vana Spa",cls:"pb-0",paragraph:"lead",proof:"När Elite Stadshotellet Eskilstuna väckte idén byggdes spaet. Temperaturen i rummet är 30 grader. Här finns isbad, kallbad, ångbad, finsk bastu och en 38-gradig varmkälla på 3 x 11 meter med stämningsskapande belysning.",names:["Uppvärmd inomhuspool","Kallbad"],length:11,temperature:38},
    {id:"varbergs-stadshotell-asia-spa",website:"https://varbergsstadshotell.com/erbjudanden/dagspa/",url:"https://enviroprocess.com/reference/asia-spa",title:"Asia Spa & Varbergs Stadshotell - EnviroProcess",heading:"Asia Spa & Varbergs Stadshotell",cls:"elementor-location-single reference",paragraph:"wp-block-paragraph",proof:"Leverans och installation av två stålbassänger på takterrassen: en kallpool och en stålpool som är 3×14 meter pool med infinityränna, nattsänkningsfunktion och automatiskt bassängtäcke.",names:["Uppvärmd takpool","Kallbadstunna på takterrassen"],length:14,temperature:undefined},
  ];
  for(const r of cases){
    const f=fixture({...r,pools:r.names.map(n=>[n,"leisure"])});
    const html='<title>'+r.title+'</title><link rel="canonical" href="'+r.url+'"><main class="'+r.cls+'"><h1>'+r.heading+'</h1><p class="'+r.paragraph+'">'+r.proof+'</p></main>';
    const get=async (input,content,prior,t=stamp)=>(await collectVerifiedSwedishFilters(input,prior,t,async u=>{assert.equal(u,r.url);return content;},async(_,fn)=>fn())).sections[0];
    const out=await get(f,html);
    assert.equal(out.pools[0].length,r.length);
    assert.equal(out.pools[0].width,3);
    assert.equal(out.pools[0].temperatureApproximate,r.temperature);
    assert.deepEqual(out.pools[1],f.sections[0].pools[1]);
    for(const bad of [html.replace(r.url,"https://example.invalid"),html.replace(r.heading,"Another spa"),html.replace("<p class=","<p hidden class=")])assert.deepEqual((await get(f,bad)).pools,f.sections[0].pools);
    const wrongSite=structuredClone(f);wrongSite.sections[0].website="https://example.invalid";
    assert.deepEqual(await get(wrongSite,html),wrongSite.sections[0]);
    assert.deepEqual((await get(f,"",out,later)).pools,out.pools);
  }
});

test("reviewed primary supplier and operator amenities require exact destination and leave unrelated amenities alone",async()=>{
  const ids=["medley-goco/accessible","obie-spa-goteborg/hotTub","hjortviken-pool-club-utomhus/relaxArea","klaralvsbadet/gym","klitterbadet/relaxArea"];
  const rules=swedishAmenityReviews.filter(r=>ids.includes(r.sectionId+"/"+r.key));
  assert.equal(rules.length,ids.length);
  assert.equal(new Set(swedishAmenityReviews.map(r=>r.sectionId+"/"+r.key)).size,swedishAmenityReviews.length);
  const {refreshSweden,pages}=reviewedFilterArticles(rules,swedishAmenityArticle,"swedishAmenities");
  for(const r of rules){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const sibling={...s,id:s.id+"-other",amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]};
    const now=new Date(Date.parse(r.checkedAt)+1000).toISOString();
    await refreshSweden([f],new Map(),async()=>assert.fail("no download needed"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities[r.key],{available:true,source:{url:r.url,checkedAt:r.checkedAt},guidance:r.guidance});
    assert.deepEqual(sibling.amenities,{});
    assert.deepEqual(pages(f,{...s,address:address+" unrelated"},now.slice(0,10)),[]);
    const prior={available:false,source:{url:"https://example.invalid/independent",checkedAt:now}};
    s.amenities[r.key]=prior;
    await refreshSweden([f],new Map(),async()=>assert.fail("no download"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities[r.key],prior);
  }
  assert.ok(!swedishAmenityReviews.some(r=>r.sectionId==="arbra-simhall"&&r.key==="accessible"));
  const upperHouse=swedishAmenityReviews.filter(r=>r.sectionId==="upper-house-spa"&&r.key==="hotTub");
  assert.equal(upperHouse.length,1);
  const [bubble]=upperHouse;
  assert.equal(bubble.url,"https://upperhouse.se/hotell-med-pool/");
  assert.equal(bubble.checkedAt,"2027-01-01T11:23:19.722Z");
  assert.equal(bubble.digest,"ffbf3c63195611f7fad68b4af57ba1e5aedcef4a45c5db62368b4c31c10ee1e2");
  assert.equal(bubble.available,true);
  assert.match(bubble.proof,/utomhuspool.*slå på härliga bubblor i poolen/u);
  assert.match(bubble.guidance,/integrerad bubbelfunktion.*varma utanpåhängande utomhuspool/u);
  assert.match(bubble.guidance,/Inomhuspoolens jetstream ger massage eller simmotstånd/u);
  assert.match(bubble.guidance,/Ett separat bubbelkar, vattentemperatur och aktuell funktion är inte bekräftade/u);
  assert.match(swedishPartialAccessNotes.find(r=>r.sectionId==="arbra-simhall").guidance,/ingen bassänglift bekräftad/);
  const goCo=rules.find(r=>r.sectionId==="medley-goco");
  const heading="GoCo Health Innovation Center i Mölndal";
  const article='<html><head></head><body><h2>'+heading+'</h2><p>2026-08-17 '+heading+' är nu färdigställt.</p><p>'+goCo.proof+'</p><p>Projektet har genomförts tillsammans med BRA Bygg och anläggningen kommer att drivas av Medley.</p></body></html>';
  assert.ok(swedishAmenityArticle(article,goCo.url).text.includes(goCo.proof));
  assert.throws(()=>swedishAmenityArticle(article.replace("Medley","Different operator"),goCo.url));
  assert.throws(()=>swedishAmenityArticle(article.replace("<head>","<head><title>Other title</title>"),goCo.url));
});

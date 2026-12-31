import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import babysim from "../data/babysim.json" with {type:"json"};
import {parseRegistered,refreshRegisteredAmenityPages} from "../scripts/registered.mjs";
import {refreshBabysim} from "../scripts/babysim.mjs";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const today="2026-12-31",stamp=today+"T12:00:00Z";
const page=(url,title,body)=>'<link rel="canonical" href="'+url+'"><main><h1>'+title+"</h1>"+body+"</main>";
const pool="https://badcenter.se/bassanger",bad="https://www.badkompaniet.com/babysim";
const docs=new Map([[pool,page(pool,"Varmvattenbassäng i Norrköping","<p>Vattengympa och babysim i vår inomhusbassäng med cirka 33 °C varmt vatten. Temperaturen kan variera.</p><p>Lindövägen 17, 602 28 Norrköping</p>")],
 [bad,page(bad,"Babysim i Årsta, Stockholm",'<div class="keyfacts__item">Vattnet håller minst 32 grader</div>')],
 ["https://badcenter.se/kurser","<main><h2>Vattengympa</h2><h3>Vårterminen 2027</h3></main>"],
 ["https://badcenter.se/babysim","<main><p>Vi erbjuder babysim för barn mellan 3 och 24 månader.</p><p>Kursstart: 23 januari 2027</p></main>"],
 ["https://www.badkompaniet.com/kurser/babysim-nyborjare","<main><p>För bebisar som är 3-7 månader under kursen</p><h3>VT1 2027 · från måndag 11 januari · 7 tillfällen · Linde, Årsta</h3></main>"]]);
const read=async u=>{if(!docs.has(u))throw Error("unexpected");return docs.get(u);};
const use=async(u,f)=>{try{return await f();}catch{return undefined;}};
test("distinct Swedish course-only facilities retain exact verified temperature and baby eligibility without ordinary swim",async()=>{
 const fs=[];
 for(const id of ["badcenter-norrkoping","badkompaniet-arsta"]){
  const v=venues.find(v=>v.id===id),h=await read(v.url);
  let f=parseRegistered(v,h,h,today,stamp);
  f.babysim=await refreshBabysim(id,babysim[id],undefined,read,use,stamp,today);
  await refreshRegisteredAmenityPages(f.sections[0],undefined,v,v.amenitiesPages??[],read,use,stamp,today,h);
  f=await collectVerifiedSwedishFilters(f,undefined,stamp,read,use,today);
  assert(f.babysim);assert(f.sections[0].reservationOnly);assert.equal(f.sections[0].hours.length,0);
  fs.push(f);
 }
 assert.equal(fs[0].sections[0].pools[0].temperatureApproximate,33);
 assert.equal(fs[0].sections[0].pools[0].temperatureSource.url,pool);
 assert.equal(fs[0].sections[0].amenities.classes.available,true);
 assert.equal(fs[1].sections[0].pools[0].temperatureMinimum,32);
 assert.equal(fs[1].sections[0].pools[0].temperatureMinimumSource.url,bad);
 assert.equal(isCatalogue({version:1,directories:[],generatedAt:stamp,facilities:fs}),true);
 assert.equal(await refreshBabysim(fs[1].id,babysim[fs[1].id],undefined,read,use,stamp,"2027-03-01"),null);
});

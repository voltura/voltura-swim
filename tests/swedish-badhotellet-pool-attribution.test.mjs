import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";
import { swedishAmenityArticle } from "../scripts/swedish-amenity-article.mjs";

const venue = venues.find(v=>v.id==="badhotellet-tranas-spa");
const config=venue.poolTemperatures, url=config.url;
const stamp="2027-01-01T03:53:00Z";
const text="Inomhus finner ni en pool på 34° och utomhus har ni en underbar utomhuspool – Champagnepoolen på 37°, där kan ni även slå på bubblor!";
const html='<head><title>Familjepaket under lov » Badhotellet</title><link rel="canonical" href="'+url+'"></head><main><h1>Familjepaket under lov</h1><p><em>'+text+'</em></p></main>';
const section=()=>({id:venue.id,name:venue.name,website:venue.url,address:venue.address,environment:venue.environment,reservationOnly:venue.reservationOnly,pools:structuredClone(venue.pools),amenities:{}});
const check=(content,prior,at=stamp)=>{
  const s=section();refreshNamedPoolTemperatures(s,prior,config,content,{url,checkedAt:at});return s;
};
test("Tranås inventory separates the indoor and outdoor pools and never inherits the ambiguous generic 37°C attribution",()=>{
  assert.equal(venue.environment,"mixed");
  assert.deepEqual(venue.pools,[{name:"Uppvärmd inomhuspool",kind:"leisure"},{name:"Champagnepoolen utomhus",kind:"leisure"}]);
  const exact=check(html);
  assert.deepEqual(exact.pools.map(p=>p.temperature),[[34,34],[37,37]]);
  assert.ok(exact.pools.every(p=>p.temperatureSource.url===url&&p.temperatureSource.checkedAt===stamp));
  const ambiguous='<main><p>Kryp ner i vår 37 gradiga pool</p></main>';
  for(const wrong of [ambiguous,html.replace(url,"https://example.invalid"),html.replace("Familjepaket under lov</h1>","Annan anläggning</h1>"), html.replace("<p>","<p hidden>"),html.replace("<em>","<em aria-hidden='true'>"),html.replace("Champagnepoolen på","Annan pool på")]){
    assert.ok(check(wrong).pools.every(p=>!p.temperatureSource&&!p.temperature));
  }
  const old=section();old.pools[0].temperature=[37,37];old.pools[0].temperatureSource={url:"https://badhotellet.com/mer-om-vart-spa/",checkedAt:stamp};
  assert.ok(check(undefined,old).pools.every(p=>!p.temperatureSource&&!p.temperature));
  assert.deepEqual(check(undefined,exact,"2027-01-02T03:53:00Z").pools,exact.pools);
});

test("environment correction retains independently reviewed venue amenity evidence",async()=>{
  const rule=swedishAmenityReviews.find(r=>r.sectionId===venue.id&&r.key==="babysim");
  assert.equal(rule.destination[5],"mixed");
  const {refreshSweden}=reviewedFilterArticles([rule],swedishAmenityArticle,"swedishAmenities");
  const s=section(), f={id:venue.id,name:venue.name,operator:venue.operator,municipalityCode:venue.municipalityCode,sections:[s]};
  const at=new Date(Date.parse(rule.checkedAt)+1000).toISOString();
  await refreshSweden([f],new Map(),async()=>assert.fail("no network"),async()=>false,at,at.slice(0,10));
  assert.equal(s.amenities.babysim.available,false);
});

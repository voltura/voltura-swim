import test from "node:test";
import assert from "node:assert/strict";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
const now="2027-01-01T04:38:00Z",later="2027-01-02T04:38:00Z";
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const url="https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad#svid12_46efd5d5196c8e877443a167";
const pools=[{name:"50-metersbassäng",length:50,kind:"lap"},{name:"Undervisningsbassäng",kind:"teaching"},{name:"Plaskbassäng",kind:"children"}];
const facility={id:"tobisviksbadet",sections:[{id:"tobisviksbadet",website:url,pools,amenities:{}}]};
const poolText="Poolerna värms upp till 22 grader, men påverkas av lufttemperatur över dygnet, väder och vind. När det är varmt och sol värms de upp ytterligare.";
const html='<head><title>Friluftsbad - Simrishamns kommun</title><link rel="canonical" href="'+url.split("#")[0]+'"></head><main><div id="'+url.split("#")[1]+'"><h2>Tobisviksbadet</h2><ul><li>En 50-meter lång tävlingsbassäng utrustad med simbanor.</li><li>En undervisningsbassäng för barn där man övar.</li><li>En lekfull plaskbassäng för de allra minsta badgästerna.</li><li>'+poolText+'</li></ul></div></main>';
const read=async(f,body,prior,stamp=now)=>(await collectVerifiedSwedishFilters(f,prior,stamp,async()=>{if(!body)throw Error("offline");return body},safe)).sections[0];
test("Tobisvik weather-dependent common heating target belongs only to its named three pools",async()=>{
  const result=await read(facility,html);
  assert.deepEqual(result.pools.map(p=>[p.temperatureApproximate,p.temperatureSource]),pools.map(()=>[22,{url,checkedAt:now}]));
  for(const body of [html.replace("Tobisviksbadet","Hammenhögsbadet"),html.replace("En undervisningsbassäng","Other basin"),html.replace(poolText,"Unheated"),html.replace('id="'+url.split("#")[1]+'"','id="neighbor"')])assert.deepEqual((await read(facility,body)).pools,pools);
  const old=await read(facility,undefined,result,later);
  assert.deepEqual(old.pools,result.pools);
  const independent=structuredClone(facility);
  independent.sections[0].pools[0].temperatureSource={url:"https://other.invalid",checkedAt:now};
  independent.sections[0].pools[0].temperature=24;
  assert.deepEqual((await read(independent,html)).pools[0],independent.sections[0].pools[0]);
});
test("Lund explicitly describes a weather-dependent municipal outdoor policy, not child or teaching pool readings",async()=>{
  const u="https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad";
  const title="Här hittar du äventyr- och friluftsbad, simhallar och naturbadplatser";
  const identities=[["dalbybadet","Dalbybadet",50],["genarpsbadet","Genarpsbadet",25],["kallbybadet","Källbybadet",50],["sandbybadet","Sandbybadet",25],["veberodsbadet","Veberödsbadet",25]];
  const policy='<head><title>Bad</title><link rel="canonical" href="'+u+'"></head><div id="svid94_5d8a5cd41793ff87c4e18d1a"><h1>'+title+'</h1><h3>Våra friluftsbad</h3>'+identities.map(x=>'<h3>'+x[1]+'</h3>').join("")+'<h3>Vattentemperatur</h3><p>Temperaturen på friluftsbaden är generellt 24 grader men det är väderberoende.</p></div>';
  for(const [id,name,length] of identities){
    const p=[{name:length+"-metersbassäng",length,kind:"lap"},{name:"Plaskbassäng",kind:"children"}];
    const f={id,sections:[{id,website:u,pools:p,amenities:{}}]};
    const out=await read(f,policy);
    assert.deepEqual(out.pools,[{...p[0],temperatureApproximate:24,temperatureSource:{url:u,checkedAt:now}},p[1]]);
    assert.deepEqual((await read(f,policy.replace('<h3>'+name+'</h3>','<h3>Another bath</h3>'))).pools,p);
    assert.deepEqual((await read(f,policy.replace("väderberoende","annorlunda"))).pools,p);
  }
});
test("Current exact Husum course has a dated expiry; supplier jacuzzi does not affect a sibling",async()=>{
  const ids=new Set(["husums-simhall/classes","mossbylund-spa/hotTub"]);
  const rows=swedishAmenityReviews.filter(r=>ids.has(r.sectionId+"/"+r.key));
  assert.equal(rows.length,2);
  assert.equal(new Set(swedishAmenityReviews.map(r=>r.sectionId+"/"+r.key)).size,swedishAmenityReviews.length);
  const {refreshSweden}=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities");
  for(const r of rows){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const sibling={...s,id:s.id+"-other",amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]};
    const run=stamp=>refreshSweden([f],new Map(),async()=>assert.fail("no download"),async()=>false,stamp,stamp.slice(0,10));
    await run(now);
    assert.deepEqual(s.amenities[r.key],{available:true,source:{url:r.url,checkedAt:r.checkedAt},...(r.validTo&&{validTo:r.validTo}),guidance:r.guidance});
    assert.deepEqual(sibling.amenities,{});
    if(r.key==="classes"){
      assert.equal(r.validTo,"2027-04-15");
      await run("2027-04-16T04:30:00Z");
      assert.deepEqual(s.amenities[r.key],{available:null});
    }
  }
});

test("Only current winter term for temporary Landskrona and pre-renovation Selma temperatures are published",async()=>{
  const {collectSwedishCurrentSeasonWater,currentSeasonWaterEvidence}=await import("../scripts/swedish-current-season-water.mjs");
  const cases=[
    ["landskrona-tillfalliga-simhall","https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/",
      "https://www.landskronasimsallskap.nu/simskola/","https://landskronasimsallskap.nu/simskola/","Simskola | Landskrona Simsällskap",
      {name:"25-metersbassäng",kind:"lap",length:25},"<h1>Simskola</h1><p>All verksamhet sker i den tillfälliga simhallen (gamla ishallen) i Landskrona, bassängen är uppvärmd till 28 grader, med undantag för sommaren.</p>",
      "temperatureApproximate",28,"2027-04-01"],
    ["selma-city-spa-stockholm","https://stockholm.selmacityspa.se/dagspa","https://stockholm.selmacityspa.se/faq","https://stockholm.selmacityspa.se/faq",
      "FAQ | Selma City Spa Stockholm",{name:"Uppvärmd takpool",kind:"leisure",length:11},"<p>Hur varm är poolen?</p><p>Poolen är uppvärmd året om. Sommartid, ca. 28-35 grader. Vintertid 35-38 grader.</p><p>Hur stor och djup är poolen? 4x11 m och 1.40 djup.</p><p>Selma City Spa stänger för renovering den 1 februari 2027 och öppnar igen 15 maj 2027.</p>",
      "temperatureRangeApproximate",[35,38],"2027-02-01"],
  ];
  for(const [id,website,u,canonical,title,pool,body,field,value,expiry] of cases){
    const html='<head><title>'+title+'</title><link rel="canonical" href="'+canonical+'"></head><main>'+body+'</main>';
    const f={id,sections:[{id,website,pools:[pool]}]};
    const run=async(input=f,content=html,previous,at=now)=>(await collectSwedishCurrentSeasonWater(input,previous,at,async candidate=>{assert.equal(candidate,u);if(!content)throw Error("offline");return content},safe)).sections[0];
    assert.deepEqual(currentSeasonWaterEvidence(html,id),value);
    const out=await run();
    assert.deepEqual(out.pools,[{...pool,[field]:value,temperatureSource:{url:u,checkedAt:now}}]);
    for(const broken of [html.replace(canonical,"https://wrong.invalid"),html.replace(body,"Other pool temperatures 28 grader."),html.replace("<p>","<p hidden>")])
      assert.deepEqual((await run(f,broken)).pools,[pool]);
    assert.deepEqual((await run(f,null,out,later)).pools,out.pools);
    const current={id,sections:[out]};
    assert.deepEqual((await run(current,html,out,expiry+"T12:00:00Z")).pools,[pool]);
    const unrelated=structuredClone(f);unrelated.sections[0].pools[0].temperatureSource={url:"https://other.invalid",checkedAt:now};unrelated.sections[0].pools[0].temperature=26;
    assert.deepEqual(await run(unrelated),unrelated.sections[0]);
  }
});

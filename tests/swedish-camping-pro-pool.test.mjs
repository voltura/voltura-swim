import test from "node:test";
import assert from "node:assert/strict";
import {reviewedCampingMemberChannel,reviewedCampingMemberPool,verifyCampingMemberOperator,collectCampingMemberPool} from "../scripts/swedish-camping-member-pool.mjs";
const member="https://camping.se/sv/campingar/2756/Tofta-Camping";
const operator="https://www.toftacamping.se/pool/";
const channel="00000000-0000-0000-0000-000000000001";
const page=(url,title,body)=>'<title>'+title+'</title><link rel="canonical" href="'+url+'"><main>'+body+'</main>';
const memberHtml=page(member,"Tofta Camping - Gotlands Tofta - Gotland | Camping.se","<h1>Tofta Camping</h1><p>Toftavägen 362</p><p>Tofta Beach Club</p>")+
  '<script type="application/json" data-drupal-selector="drupal-settings-json">'+JSON.stringify({path:{pathPrefix:"sv/"},bookvisit_content_list:{rooms:{type:"rooms",channel_id:channel}}})+'</script>';
const operatorHtml=page(operator,"Tofta Camping - Välkommen till vår generösa pool nära stranden","<h1>Poolen</h1><p>Njut av härliga dagar på en skön solstol i vår generösa pool på Tofta Beach Club!</p><p>Både vanlig pool och en mindre barnanpassad finns. Drop-in gäller.</p><p>Toftavägen 362 622 66 Gotlands Tofta</p>");
const data={channel_id:channel,data:[{name:"Camping Tält",description:"<p>Anläggningen har 25 meterspool (belagd med inträde) och en fantastisk sandstrand.</p>"},{name:"Campingtomt Husvagn/Husbil Ängen",description:"<p>Tofta Beach Club, 25 meters pool (belagd med inträde), lekplats och padelbanor.</p>"}]};
const f={id:"tofta-beach-club",name:"Tofta Beach Club – Tofta Camping",operator:"Tofta Camping",municipalityCode:"0980",sections:[{id:"tofta-beach-club",website:operator,address:"Toftavägen 362",environment:"outdoor",pools:[{name:"Utomhusbassäng",kind:"leisure"},{name:"Barnbassäng",kind:"leisure"}],sources:{},visit:{notes:[],links:[]}}]};
const stamp="2027-01-01T06:00:00Z",later="2027-01-09T06:00:00Z";
const safe=async(_,read)=>{try{return await read();}catch{return undefined;}};
const read=async(url,format)=>url===member?memberHtml:url===operator?operatorHtml:format==="json"&&new URL(url).searchParams.get("channel_id")===channel?data:undefined;

test("public camping member dataset corroborates only the exact ordinary pool",async()=>{
  assert.equal(reviewedCampingMemberChannel(memberHtml),channel);
  assert.equal(reviewedCampingMemberPool(data,channel),25);
  verifyCampingMemberOperator(operatorHtml);
  const result=await collectCampingMemberPool(f,undefined,stamp,read,safe);
  assert.equal(result.sections[0].pools[0].length,25);
  assert.equal(result.sections[0].pools[1].length,undefined);
  assert.deepEqual(result.sections[0].sources.poolMeasurements,{url:member,checkedAt:stamp});
  assert.equal(f.sections[0].pools[0].length,undefined);
  assert.equal(await collectCampingMemberPool({...f,operator:"Other"},undefined,stamp,read,safe).then(x=>x.sections[0].pools[0].length),undefined);
  const retained=await collectCampingMemberPool(f,result.sections[0],later,async()=>{throw Error("offline");},safe);
  assert.deepEqual(retained.sections[0].sources.poolMeasurements,result.sections[0].sources.poolMeasurements);
  const changed=await collectCampingMemberPool(result,result.sections[0],later,async(u,format)=>format==="json"?{...data,data:data.data.map(r=>({...r,description:r.description.replace("25","20")}))}:read(u),safe);
  assert.equal(changed.sections[0].pools[0].length,undefined);
  assert.equal(changed.sections[0].sources.poolMeasurements,undefined);
});
test("foreign dataset, duplicate names and invisible descriptions are not proof",()=>{
  assert.throws(()=>reviewedCampingMemberPool({...data,channel_id:"foreign"},channel));
  assert.throws(()=>reviewedCampingMemberPool({...data,data:[...data.data,data.data[0]]},channel));
  assert.equal(reviewedCampingMemberPool({...data,data:[{...data.data[0],description:'<div hidden>'+data.data[0].description+'</div>'},data.data[1]]},channel),null);
  assert.throws(()=>reviewedCampingMemberChannel(memberHtml.replace("Tofta Camping - Gotlands","Foreign Camping - Gotlands")));
  assert.throws(()=>verifyCampingMemberOperator(operatorHtml.replace("mindre barnanpassad","annan")));
});
test("TanumStrand independent pool measurement never borrows slide length or touches outdoor/SPA sections",async()=>{
  const {collectReviewedVenueGeometry}=await import("../scripts/swedish-venue-geometry-followup.mjs");
  const url="https://www.mynewsdesk.com/no/tanumstrand/pressreleases/traening-och-halloween-med-nassim-al-fakir-1627476";
  const association="https://svenskaspahotell.se/barnvanligt-pa-spa/",website="https://tanumstrand.se/storabla/";
  const press=page(url,"Träning och halloween med Nassim Al Fakir | TanumStrand",'<h1>Träning och halloween med Nassim Al Fakir</h1><time datetime="2016-10-31 07:03:00">31 oktober</time><p>Det nyrenoverade familjebadet ”Stora Blå” med 25-metersbassäng, rutschkanor och bubbelpool väntar på alla badsugna.</p>');
  const member=page(association,"Barnvänligt på Spa - Svenska Spahotell","<h1>Barnvänligt på Spa</h1><p>Här finns en inomhusbassäng Stora Blå, 25 meter med rutschbana, perfekt för ett lyckat familjebad.</p>");
  const venue=page(website,"TanumStrand SPA & Resort - Stora Blå - för hela familjen","<h1>Familjebadet Stora Blå</h1><p>Stora Blå är vårt familjebad med en inomhus simbassäng som är byggd i lutande plan, 25 meter rutschbana, bubbelpool och en grund del för de minsta.</p>");
  const pages=new Map([[url,press],[association,member],[website,venue]]);
  const main={id:"stora-bla-tanumstrand",name:"Stora Blå",website,address:"TanumStrand hotellet",environment:"indoor",pools:[{name:"Familjebassäng med vattenrutschkana",kind:"leisure"}],sources:{},visit:{notes:[],links:[]}};
  const outdoor={...structuredClone(main),id:"stora-bla-tanumstrand-utomhus",environment:"outdoor",pools:[{name:"Utomhusbassäng",kind:"leisure"}]};
  const spa={...structuredClone(main),id:"tanumstrand-spa-horisont",environment:"mixed",pools:[{name:"Infinitypool",kind:"leisure"}]};
  const f={id:main.id,name:main.name,operator:"TanumStrand SPA & Resort",municipalityCode:"1435",sections:[main,outdoor,spa]};
  const read=async(input=f,sourcePages=pages)=>collectReviewedVenueGeometry(input,undefined,stamp,async u=>sourcePages.get(u),safe);
  const result=await read();
  assert.equal(result.sections[0].pools[0].length,25);assert.deepEqual(result.sections.slice(1),[outdoor,spa]);
  assert.equal(result.sections[0].sources.poolMeasurements.url,url);
  const changed=new Map(pages);changed.set(url,press.replace("25-metersbassäng","25 meter rutschbana"));
  assert.deepEqual(await read(f,changed),f);
  assert.deepEqual(await read({...f,operator:"Other"}),{...f,operator:"Other"});
});

test("Djupadalsbadet cafe restoration has its own source and does not overwrite independent or outdoor evidence",async()=>{
  const {refreshSwedishAmenities}=await import("../scripts/swedish-amenity-article.mjs");
  const id="djupadalsbadet",url="https://www.djupadalsbadet.se/konferens-och-cafe/cafe.html";
  const f={id,name:"Djupadalsbadet",operator:"Kumla kommun",municipalityCode:"1881",sections:[{id,name:"Djupadalsbadet",address:"Vattugatan 34",environment:"indoor",website:"https://www.djupadalsbadet.se/",amenities:{cafe:{available:true}},sources:{},visit:{notes:[],links:[]}},{id:id+"-utomhus",name:"Utomhusbadet",address:"Vattugatan 34",environment:"outdoor",website:"https://www.djupadalsbadet.se/bad/utomhusbadet.html",amenities:{cafe:{available:true,source:{url:"https://www.djupadalsbadet.se/bad/utomhusbadet.html",checkedAt:stamp}}}}]};
  const outdoor=structuredClone(f.sections[1]);
  const run=()=>refreshSwedishAmenities([f],new Map(),async()=>{throw Error("offline");},safe,later,"2027-01-09");
  await run();
  assert.equal(f.sections[0].amenities.cafe.available,true);
  assert.equal(f.sections[0].amenities.cafe.source.url,url);
  assert.equal(f.sections[0].amenities.cafe.source.checkedAt,"2027-01-01T06:30:50.000Z");
  assert.deepEqual(f.sections[1],outdoor);
  const independent={available:false,source:{url:"https://www.djupadalsbadet.se/aktuell-stangning",checkedAt:later}};
  f.sections[0].amenities.cafe=independent;
  await run();assert.deepEqual(f.sections[0].amenities.cafe,independent);
});

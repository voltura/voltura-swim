import test from "node:test";
import assert from "node:assert/strict";
import {collectSwedishProjectGeometry} from "../scripts/swedish-reviewed-project-geometry.mjs";
import {collectReviewedVenueGeometry} from "../scripts/swedish-venue-geometry-followup.mjs";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";

const now="2027-01-01T06:08:00Z",later="2027-01-02T06:08:00Z";
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const html=(url,title,heading,body,published)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'">'+
  (published?'<meta property="article:published_time" content="'+published+'">':'')+'</head><body><div id="page-body"><main><h1>'+heading+'</h1>'+body+'</main></div></body></html>';
const p=text=>'<p>'+text+'</p>';
test("Malå geometry requires the same original basin, contemporary reopening and exact dated first-hand dimensions",async()=>{
  const id="mala-simhall",website="https://www.mala.se/kultur-och-fritid/friluftsliv-idrott-och-motion/simhall/";
  const dimension="https://www.svt.se/nyheter/lokalt/vasterbotten/fram-med-dynamiten-och-riv-bygg-nytt";
  const repair="https://www.svt.se/nyheter/lokalt/vasterbotten/vandningen-mala-simhall-ska-oppna-igen--le6cpc";
  const first=p("spenderat nästan hela sitt liv på Malå simhall.")+p("den en gång stolta 16-meters bassängen steg för steg har vittrat sönder.");
  const second=p("I sex år har simhallen i Malå varit tömd och utdömd.")+p("Bassängen är tät, reningsutrustningen fick godkänt på besiktningen och några avloppsrör är bytta nere i källaren.")+p("Initialt behöver vi byta några kakelplattor, men det är inga större åtgärder");
  const third=p("Malås simhall har renoverats och nyöppnades 2025.");
  const pages=new Map([
    [dimension,html(dimension,"”Fram med dynamiten och bygg nytt” | SVT Nyheter","”Fram med dynamiten och bygg nytt”",first,"2015-03-17T06:00:00+01:00")],
    [repair,html(repair,"Vändningen: Malå simhall ska öppna igen | SVT Nyheter","Vändningen: Malå simhall ska öppna igen",second,"2023-12-07T05:30:06+01:00")],
    [website,html(website,"Simhall | Malå Kommun","Simhall",third)],
  ]);
  const f={id,sections:[{id,website,address:"Storgatan 13",pools:[{name:"Simbassäng",kind:"lap"}],sources:{},visit:{notes:[],links:[]}}]};
  const read=async(input=f,sources=pages,prior,stamp=now)=>collectReviewedVenueGeometry(input,prior,stamp,async url=>{
    if(!sources.has(url))throw Error("offline");return sources.get(url)
  },safe);
  const out=await read(),s=out.sections[0];
  assert.deepEqual(s.pools,[{name:"Simbassäng",kind:"lap",length:16}]);
  assert.deepEqual(s.sources.poolMeasurements,{url:dimension,checkedAt:now});
  assert.deepEqual(s.visit.links.map(x=>x.url),[dimension,repair,website]);
  for(const [url,part,changed] of [[dimension,"2015-03-17T06:00:00+01:00","2015-03-18T06:00:00+01:00"],[repair,second,p("Bassängen byttes ut i sin helhet.")],[website,third,p("Bassängen revs 2025.")],[repair,second,second+second],[website,third,third.replace("<p>","<p hidden>")]]){
    const bad=new Map(pages);bad.set(url,pages.get(url).replace(part,changed));
    assert.deepEqual(await read(f,bad),f);
  }
  const unrelated=structuredClone(f);unrelated.sections[0].pools[0].length=20;
  assert.deepEqual(await read(unrelated),unrelated);
  assert.deepEqual(await read(f,new Map(),s,later),out);
});
test("Himnabadet applies the explicit all-pool nominal range only to known named inventory",async()=>{
  const id="himnabadet",website="https://himnabadet.se/",url=website+"om-himnabadet/";
  const inventory="Himnabadet består av 3 bassänger, en 50-meters bassäng för badande som kan simma 25 meter, en mellanbassäng för icke simkunniga barn och en plaskdamm för de minsta.";
  const target="Vår ambition är att hålla ca 24-25 grader i poolerna!";
  const doc=html(url,"Om Himnabadet – Himnabadet","Om Himnabadet",p(inventory)+p(target));
  const pools=[{name:"50-metersbassäng",kind:"lap",length:50},{name:"Barnbassäng",kind:"leisure"},{name:"Plaskpool",kind:"leisure"},{name:"Other pool",kind:"leisure"}];
  const f={id,sections:[{id,website,pools,amenities:{}}]};
  const read=async(input=f,content=doc,prior,stamp=now)=>(await collectVerifiedSwedishFilters(input,prior,stamp,async u=>{
    assert.equal(u,url);if(!content)throw Error("offline");return content
  },safe,stamp.slice(0,10))).sections[0];
  const out=await read();
  for(const pool of out.pools.slice(0,3)){
    assert.deepEqual(pool.temperatureRangeApproximate,[24,25]);assert.deepEqual(pool.temperatureSource,{url,checkedAt:now});assert.equal(pool.temperature,undefined);
  }
  assert.deepEqual(out.pools[3],pools[3]);
  assert.match(out.visit.notes[0],/mål.*badsäsongen.*variera/);
  assert.equal(out.visit.links[0].url,url);
  for(const changed of [doc.replace(inventory,"Annan anläggning."),doc.replace(target,"Temperatur ej angiven."),doc.replace(target,target+target),doc.replace(url,url+"fel")])
    assert.deepEqual((await read(f,changed)).pools,pools);
  assert.deepEqual((await read(f,null,out,later)).pools,out.pools);
  const foreign=structuredClone(f);foreign.sections[0].website="https://wrong.invalid";
  assert.deepEqual((await read(foreign)).pools,pools);
});
test("Direct operator amenity evidence is exact venue scoped with separate access and season guidance",async()=>{
  const keys=new Set(["tjornbro-arena-pool/cafe","sjovikens-badanlaggning-atran/gym"]);
  const rows=swedishAmenityReviews.filter(r=>keys.has(r.sectionId+"/"+r.key));
  assert.equal(rows.length,2);
  assert.equal(new Set(swedishAmenityReviews.map(r=>r.sectionId+"/"+r.key)).size,swedishAmenityReviews.length);
  const {refreshSweden}=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities");
  const facilities=rows.map(row=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=row.destination;
    return {id:row.facilityId,name,operator,municipalityCode,sections:[{id:row.sectionId,name:sName,address,environment,reservationOnly,website:row.website,amenities:{}}]};
  });
  const good=structuredClone(facilities),bad=structuredClone(facilities);
  for(const f of bad)f.sections[0].address="Another address";
  await refreshSweden(good,new Map(),()=>assert.fail("Unexpected fetch"),async()=>false,now,now.slice(0,10));
  await refreshSweden(bad,new Map(),()=>assert.fail("Unexpected fetch"),async()=>false,now,now.slice(0,10));
  for(const [i,row] of rows.entries()){
    assert.deepEqual(good[i].sections[0].amenities[row.key],{available:true,source:{url:row.url,checkedAt:row.checkedAt},guidance:row.guidance});
    assert.deepEqual(bad[i].sections[0].amenities,{});
  }
  assert.match(rows.find(r=>r.key==="cafe").guidance,/sommaren/);
  assert.match(rows.find(r=>r.key==="gym").guidance,/separat/);
});

test("Willow's three completed Herkules pools require distinct type cards, current operator and municipal identity",async()=>{
  const id="willow-noory-spa",website="https://www.willowhotel.se/spa-pages/dagspa";
  const project="https://www.berndorf-baederbau.com/en/referenzen/2426",identity="https://trelleborgvaxer.se/projekt/hotel-willow-och-nya-kommunhuset/";
  const card=(type,area,size)=>'<div class="grid">'+[["Pool types",type],["Water surface",area],["Construction","New construction"],["Dimensions",size],["Year of completion","2025"],["Construction time","- Month(s)"]].map(([k,v])=>'<div class="border"><span>'+k+'</span><span>'+v+'</span></div>').join("")+'</div>';
  const body='<p>Herkules Viertel i.d. Hamngaten, 23102, Trelleborg, Schweden</p><section>'+card("Hotel Hallenbecken","13,7 m²","5,7 x 2,4 m")+card("Dachterrassenbecken","19,5 m²","6,5 x 3 m")+card("Warmsprudelbecken","8,1 m²","3,6 x 2,25 m")+'</section>';
  const operator=p("Tillgång till två varma utomhuspooler (varav en bubbelpool), varm inomhuspool, torrbastu, ångbastu.")+p("Noory Spa & Pool Club ligger på 9:e våningen på Willow Hotel, med utsikt både mot norr och söder. Adressen är Corfitz-Beck-Friisgatan 2 i Trelleborg.");
  const municipality=p("I korsningen Hamngatan och Corfitz Beck-Friisgatan står nu Trelleborgs högsta byggnad färdig.")+p("Byggnaden ligger i kvarteret Herkules.")+p("Våren 2026 stod kommunhuset färdigt och i juni samma år öppnade hotellet.");
  const pages=new Map([
    [project,html(project,"Herkules Hotel | Berndorf Bäderbau","Herkules Hotel",body)],
    [website,html(website,"Dagspa i Skåne med havsutsikt i Trelleborg | Willow Hotel, WorldHotels Crafted","Dagspa i Skåne",operator)],
    [identity,html(identity,"Hotel Willow och nya kommunhuset - Trelleborg växer","Hotel Willow och nya kommunhuset",municipality)],
  ]);
  const pools=["Inomhuspool","Uppvärmd utomhuspool","Bubbelpool utomhus"].map(name=>({name,kind:"leisure"}));
  const f={id,sections:[{id,website,pools,sources:{},visit:{notes:[],links:[]}}]};
  const read=async(input=f,sources=pages,prior,stamp=now)=>collectSwedishProjectGeometry(input,prior,stamp,async u=>{if(!sources.has(u))throw Error("offline");return sources.get(u)},safe);
  const out=await read();
  assert.deepEqual(out.sections[0].pools,pools.map((pool,i)=>({...pool,length:[5.7,6.5,3.6][i],width:[2.4,3,2.25][i]})));
  assert.deepEqual(out.sections[0].sources.poolMeasurements,{url:project,checkedAt:now});
  assert.deepEqual(out.sections[0].visit.links.map(l=>l.url),[project,website,identity]);
  for(const [url,from,to] of [[project,"6,5 x 3 m","8 x 3 m"],[project,body,body+body],[website,operator,p("A different pool list")],[identity,municipality,p("A different development")]]){
    const bad=new Map(pages);bad.set(url,pages.get(url).replace(from,to));assert.deepEqual(await read(f,bad),f);
  }
  assert.deepEqual(await read(f,new Map(),out.sections[0],later),out);
});

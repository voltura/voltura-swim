import test from "node:test";
import assert from "node:assert/strict";
import { swedishAmenityReviews, swedishPartialAccessNotes } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { reviewedOverkalixNominalWater } from "../scripts/swedish-verified-water.mjs";

const fields = [
  ["arena-skovde-motionssim","divingTower"],
  ["boxholms-simhall","cafe"],
  ["harnosands-simhall","cafe"],
  ["hoganas-sportcenter","cafe"], ["hotel-corallen-pool-club","gym"],
  ["hotel-strana-ocean-spa","classes"],
  ["scandic-karlskrona-wellness","gym"], ["scandic-sodra-kajen-wellness","gym"],
  ["vimmerby-stadshotell-spa","gym"],
];
const rules = fields.map(([id,key]) => {
  const match=swedishAmenityReviews.filter(r=>r.sectionId===id && r.key===key);
  assert.equal(match.length,1,id+"/"+key);
  return match[0];
});

test("reviewed new visitor amenities have unique destination keys and preserve precise conditions",async()=>{
  const keys=swedishAmenityReviews.map(r=>r.sectionId+"/"+r.key);
  assert.equal(new Set(keys).size,keys.length);
  const {refreshSweden,pages}=reviewedFilterArticles(rules,html=>html,"swedishAmenities");
  for(const row of rules){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=row.destination;
    const s={id:row.sectionId,name:sName,address,environment,reservationOnly,website:row.website,amenities:{}};
    const sibling={...s,id:s.id+"-other",amenities:{}};
    const f={id:row.facilityId,name,operator,municipalityCode,sections:[s,sibling]};
    const now=new Date(Date.parse(row.checkedAt)+1000).toISOString();
    await refreshSweden([f],new Map(),async()=>assert.fail("no network in deterministic test"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities[row.key],{available:true,source:{url:row.url,checkedAt:row.checkedAt},...(row.validTo&&{validTo:row.validTo}),guidance:row.guidance});
    assert.deepEqual(sibling.amenities,{});
    assert.deepEqual(pages(f,{...s,address:address+" unrelated"},now.slice(0,10)),[]);
    assert.deepEqual(pages(f,{...s,environment:environment==="outdoor"?"indoor":"outdoor"},now.slice(0,10)),[]);
    const prior={available:false,source:{url:"https://example.invalid/independent",checkedAt:now}};
    s.amenities[row.key]=prior;
    await refreshSweden([f],new Map(),async()=>assert.fail("no network"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities[row.key],prior);
    if (row.validTo) {
      s.amenities[row.key] = {available:true,source:{url:row.url,checkedAt:row.checkedAt},validTo:row.validTo,guidance:row.guidance};
      await refreshSweden([f],new Map(),async()=>assert.fail("no network"),async()=>false,"2027-02-22T01:00:00Z","2027-02-22");
      assert.deepEqual(s.amenities[row.key], {available:null});
    }
  }
  assert.ok(rules.find(r=>r.sectionId==="vimmerby-stadshotell-spa").guidance.includes("150 meter"));
  for(const [id,key] of [
    ["marstrands-havshotell-kontrasternas-spa","accessible"],["farna-herrgard-spa","accessible"],
  ])assert.ok(!swedishAmenityReviews.some(r=>r.sectionId===id&&r.key===key&&r.checkedAt>="2027-01-01T02:58:00Z"));
  // Earlier Dufweholm sources did not establish service within the spa.
  const rosen=swedishAmenityReviews.filter(r=>r.sectionId==="dufweholms-herrgard-rosenbadet"&&r.key==="cafe");
  assert.equal(rosen.length,1);
  assert.equal(rosen[0].checkedAt,"2027-01-02T10:53:53.311Z");
  assert.equal(rosen[0].url,"https://www.dufweholm.se/spa/");
  assert.equal(rosen[0].available,true);
  assert.equal(rosen[0].proof,"njuta av dryck, tilltugg och den vackra utsikten");
  assert.match(rosen[0].guidance,/kan beställas i Rosenbadet/u);
  assert.ok(!rosen.some(r=>r.checkedAt>="2027-01-01T02:58:00Z"&&r.checkedAt<"2027-01-02T10:53:53.311Z"));
  // The earlier evidence did not establish a café. Later municipal text
  // explicitly excludes fika sales while retaining coffee, tea and seating.
  for(const id of ["myrvikens-simhall","svenstaviks-simhall"]){
    const cafe=swedishAmenityReviews.filter(r=>r.sectionId===id&&r.key==="cafe");
    assert.equal(cafe.length,1);
    assert.equal(cafe[0].checkedAt,"2027-01-01T22:40:19Z");
    assert.equal(cafe[0].url,"https://berg.se/uppleva-och-gora/friluftsliv-och-natur/simhallar");
    assert.equal(cafe[0].available,false);
    assert.equal(cafe[0].validTo,"2027-03-31");
    assert.match(cafe[0].guidance,/kaffe och t[ée]/iu);
    assert.ok(!cafe.some(r=>r.checkedAt>="2027-01-01T02:58:00Z"&&r.checkedAt<"2027-01-01T22:40:19Z"));
  }
  // The earlier Nynäs proof did not establish bubbles; the later exact
  // operator page explicitly identifies the integrated warm indoor pool.
  const nynas=swedishAmenityReviews.filter(r=>r.sectionId==="nynas-havsbad-spa"&&r.key==="hotTub");
  assert.equal(nynas.length,1);
  assert.equal(nynas[0].checkedAt,"2027-01-01T11:42:06.249Z");
  assert.equal(nynas[0].url,"https://nynashavsbad.se/sv/om-badet");
  assert.equal(nynas[0].proof,"Varm inomhuspool med mjuka champagnebubblor för en avkopplande stund");
  assert.match(nynas[0].guidance,/Ett separat bubbelkar, bubbelfunktion i utomhuspoolen, vattentemperatur och aktuell funktion är inte bekräftade/u);
  assert.ok(!nynas.some(r=>r.checkedAt>="2027-01-01T02:58:00Z"&&r.checkedAt<"2027-01-01T11:42:06.249Z"));

});

test("Scoped visit warnings preserve independent evidence and never imply accessible pools or ordinary café without a later exact source",async()=>{
  const oldNotes=swedishPartialAccessNotes.filter(r=>r.sectionId!=="kaitumbadet");
  const kaitum=swedishPartialAccessNotes.filter(r=>r.sectionId==="kaitumbadet");
  assert.deepEqual(oldNotes.filter(r=>r.sectionId!=="skrea-camping-pool").map(r=>r.sectionId).sort(), ["arbra-simhall","blommenhof-skogens-ro","brosarps-gastgifveri-spa","farna-herrgard-spa","folkbastu-castor-pollux","folkbastu-eldhasten","gustavsvik-sommarbadet","jarvsobaden-spa","kramforsviken-bastu","lilla-sauna-sodermalm","lillhagsbadet","marstrands-havshotell-kontrasternas-spa","skonhetsfabriken-the-treat","the-nest-downtown-camper"]);
  const skrea=oldNotes.filter(r=>r.sectionId==="skrea-camping-pool");
  assert.equal(skrea.length,1);
  assert.equal(skrea[0].url,"https://www.skreacamping.se/Nyhet/poolpremi%C3%A4r_%E2%80%93_vi_smygstartar_sommaren");
  assert.equal(skrea[0].checkedAt,"2027-01-01T16:14:06.306Z");
  assert.equal(skrea[0].validTo,"2027-05-09");
  assert.equal(skrea[0].noteOnly,true);assert.equal(skrea[0].key,"visitor");
  assert.equal(skrea[0].proof,"Pool & poolbar 6–8 maj: kl. 10.45–16.00 9 maj: kl. 09.00–12.00");
  assert.match(skrea[0].guidance,/pool och poolbar tillsammans 6–8 maj. Den ordinarie tidtabellen för själva poolen anger kl. 11.00–16.00/u);

  // A package-branded snack or tea and fruit is not ordinary café service.
  for(const id of ["blommenhof-skogens-ro","skonhetsfabriken-the-treat"])assert.ok(!swedishAmenityReviews.some(r=>r.sectionId===id&&r.key==="cafe"));
  const nestCafe=swedishAmenityReviews.filter(r=>r.sectionId==="the-nest-downtown-camper"&&r.key==="cafe");
  assert.equal(nestCafe.length,1);
  assert.equal(nestCafe[0].checkedAt,"2027-01-02T10:50:54.283Z");
  assert.equal(nestCafe[0].url,"https://www.scandichotels.com/sv/hotell/downtown-camper-by-scandic/the-nest-cocktail-lounge");
  assert.equal(nestCafe[0].available,true);
  assert.match(nestCafe[0].guidance,/takvåningen intill wellness/u);
  assert.ok(!nestCafe.some(r=>r.checkedAt>="2027-01-01T07:29:00Z"&&r.checkedAt<"2027-01-02T10:50:54.283Z"));
  // The former notes independently retain their scope; the two later positive
  // observations apply only after their actual observed timestamps.
  for(const row of [nestCafe[0],swedishAmenityReviews.find(r=>r.sectionId==="dufweholms-herrgard-rosenbadet"&&r.key==="cafe")]){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=row.destination;
    const section={id:row.sectionId,name:sName,address,environment,reservationOnly,website:row.website,amenities:{cafe:{available:null}}};
    const facility={id:row.facilityId,name,operator,municipalityCode,sections:[section]};
    const adapter=reviewedFilterArticles([row],html=>html,"swedishAmenities");
    const before=new Date(Date.parse(row.checkedAt)-1000).toISOString();
    await adapter.refreshSweden([facility],new Map(),assert.fail,async()=>false,before,before.slice(0,10));
    assert.deepEqual(section.amenities,{cafe:{available:null}});
    await adapter.refreshSweden([facility],new Map(),assert.fail,async()=>false,row.checkedAt,row.checkedAt.slice(0,10));
    assert.equal(section.amenities.cafe.available,true);
    assert.equal(section.amenities.cafe.source.url,row.url);
  }
  const {refreshSweden,pages}=reviewedFilterArticles(oldNotes,html=>html,"swedishAmenities");
  for(const row of oldNotes){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=row.destination;
    const source={url:"https://other.example/visitor",checkedAt:"2026-12-31T12:00:00Z"};
    const s={id:row.sectionId,name:sName,address,environment,reservationOnly,website:row.website,amenities:{accessible:{available:null},cafe:{available:null}},
      sources:{visit:source},visit:{notes:["Independent visit note"],links:[]}};
    const f={id:row.facilityId,name,operator,municipalityCode,sections:[s]};
    const now=new Date(Date.parse(row.checkedAt)+1000).toISOString();
    await refreshSweden([f],new Map(),async()=>assert.fail("no network"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities,{accessible:{available:null},cafe:{available:null}});
    assert.deepEqual(s.sources.visit,source);
    assert.deepEqual(s.visit.notes,["Independent visit note",row.guidance]);
    assert.deepEqual(s.visit.links,[{url:row.url,title:row.linkTitle}]);
    assert.deepEqual(pages(f,s,now.slice(0,10))[0].keys,["visitor"]);
    assert.deepEqual(pages(f,{...s,address:address+" unrelated"},now.slice(0,10)),[]);
  }
  assert.deepEqual(kaitum.map(r=>r.url).sort(),[
    "https://pro.se/distrikt/norrbotten/kommun/jokkmokk/pro-jokkmokk/vara-aktiviteter/aktivitet?id=271572",
    "https://pro.se/distrikt/norrbotten/kommun/jokkmokk/pro-jokkmokk/vara-aktiviteter/aktivitet?id=271593"]);
  assert.ok(kaitum.every(r=>r.noteOnly&&r.key==="visitor"&&r.validTo==="2027-01-21"&&r.guidance===kaitum[0].guidance));
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=kaitum[0].destination;
  const source={url:"https://other.example/visitor",checkedAt:"2026-12-31T12:00:00Z"};
  const s={id:"kaitumbadet",name:sName,address,environment,reservationOnly,website:kaitum[0].website,
    amenities:{accessible:{available:null},cafe:{available:null},classes:{available:null}},sources:{visit:source},visit:{notes:["Independent visit note"],links:[]}};
  const f={id:"kaitumbadet",name,operator,municipalityCode,sections:[s]};
  const revision=reviewedFilterArticles(kaitum,html=>html,"swedishAmenities"),at="2027-01-01T12:18:00Z";
  await revision.refreshSweden([f],new Map(),async()=>assert.fail("no network"),async()=>false,at,at.slice(0,10));
  assert.deepEqual(s.amenities,{accessible:{available:null},cafe:{available:null},classes:{available:null}});
  assert.deepEqual(s.sources.visit,source);
  assert.deepEqual(s.visit.notes,["Independent visit note",kaitum[0].guidance]);
  assert.deepEqual(s.visit.links.map(l=>l.url).sort(),kaitum.map(r=>r.url).sort());
  assert.deepEqual(revision.pages(f,s,at.slice(0,10)).map(p=>p.keys),[["visitor"],["visitor"]]);
  assert.deepEqual(revision.pages(f,{...s,address:address+" unrelated"},at.slice(0,10)),[]);
  const classes=swedishAmenityReviews.filter(r=>r.sectionId==="kaitumbadet"&&r.key==="classes");
  assert.equal(classes.length,1);assert.equal(classes[0].checkedAt,"2027-01-01T12:06:43.452Z");
  assert.equal(classes[0].validTo,"2027-01-21");
});

const stamp="2027-01-01T03:04:00Z";
const later="2027-01-02T03:04:00Z";
const pool=(name,length)=>({name,kind:length?"lap":"leisure",...(length&&{length})});
const facility=(id,pools,website)=>({id,sections:[{id,pools,amenities:{},website}]});
const collect = async(input, content, url, previous, at=stamp) =>
  (await collectVerifiedSwedishFilters(input,previous,at,async candidate=>{
    assert.equal(candidate,url);
    if(!content) throw new Error("Offline");
    return content;
  },async(_,read)=>read())).sections[0];

test("weather-dependent Skara heating target is scoped to the named pools",async()=>{
  const id="skara-sommarland-vattenpark";
  const url="https://www.sommarland.se/tips-information/sakerhet";
  const text="· Poolerna är uppvärmda till 25 grader, temperaturen kan variera beroende på väder. · Vi förbehåller oss rätten att stänga av delar eller hela vattenparken vid reparationsarbeten.";
  const html='<title>Trygghet &amp; Säkerhet</title><link rel="canonical" href="'+url+'"><main><h2>Trygghet &amp; Säkerhet</h2><p>'+text+'</p></main>';
  const input=facility(id,[pool("Vågpoolen"),pool("Övre Sagopool"),pool("Mellan Sagopool"),pool("Annan bassäng")]);
  const out=await collect(input,html,url);
  assert.deepEqual(out.pools.map(p=>p.temperatureApproximate),[25,25,25,undefined]);
  for(const p of out.pools.slice(0,3)) assert.deepEqual(p.temperatureSource,{url,checkedAt:stamp});
  for(const bad of [html.replace(text,"Poolerna är varma."),html.replace("<p>","<p hidden>"),html.replace(url,url+"-other")]){
    assert.equal((await collect(input,bad,url)).pools[0].temperatureSource,undefined);
    assert.deepEqual((await collect(input,bad,url,out,later)).pools[0],out.pools[0]);
  }
});

test("Åstorp's Kvidinge range remains approximate and scoped; neighboring pools do not inherit it",async()=>{
  const id="kvidinge-friluftsbad";
  const url="https://astorp.se/uppleva-och-gora/turism/hemester.html";
  const text="På Kvidinge Friluftsbad finns en 25-metersbassäng, en barn- och undervisningsbassäng och en plaskdamm för de minsta barnen.Temperaturen i badet är mellan 25 och 26 grader.";
  const html='<title>Hemester - Åstorp</title><link rel="canonical" href="'+url+'"><main><h1>Hemester</h1><p class="font-normal">'+text+'</p></main>';
  const input=facility(id,[pool("25-metersbassängen",25),pool("Barn- och undervisningsbassängen"),pool("Plaskdammen"),pool("Annan bassäng")]);
  const out=await collect(input,html,url);
  assert.deepEqual(out.pools.map(p=>p.temperatureRangeApproximate),[[25,26],[25,26],[25,26],undefined]);
  for(const p of out.pools.slice(0,3)) assert.deepEqual(p.temperatureSource,{url,checkedAt:stamp});
  assert.equal((await collect(input,html.replace("Kvidinge Friluftsbad","Annan anläggning"),url)).pools[0].temperatureSource,undefined);
  assert.equal((await collect(input,html.replace("25 och 26 grader","26 och 25 grader"),url)).pools[0].temperatureSource,undefined);
  assert.deepEqual((await collect(input,undefined,url,out,later)).pools[0],out.pools[0]);
});

test("Överkalix signed minutes preserve the first evidence date and cannot leak to a different pool",async()=>{
  const id="badhuset-overkalix";
  const url="https://www.overkalix.se/media/2v5lfa2k/au-2026-11-09-109-141.pdf";
  const website="https://www.overkalix.se/kultur-och-fritid/fritidsanlaggningar/badhuset/";
  const input=facility(id,[{name:"Simbassängen",kind:"lap"}],website);
  assert.throws(()=>reviewedOverkalixNominalWater(new Uint8Array([37,80,68,70])));
  const wrong=await collect(input,new Uint8Array([37,80,68,70]),url);
  assert.equal(wrong.pools[0].temperatureSource,undefined);
  const previous={...structuredClone(input.sections[0]),pools:[{name:"Simbassängen",kind:"lap",temperatureApproximate:27,temperatureSource:{url:url+"#page=29",checkedAt:stamp}}]};
  let downloads=0;
  const repeated=(await collectVerifiedSwedishFilters(input,previous,later,async()=>{downloads++;assert.fail("fixed edition should not be downloaded again");},async(_,read)=>read())).sections[0];
  assert.equal(downloads,0);
  assert.deepEqual(repeated.pools[0],previous.pools[0]);
  assert.ok(repeated.visit.notes.some(n=>n.includes("inte en aktuell mätning")));
  const wrongSite=facility(id,[{name:"Simbassängen",kind:"lap"}],website+"wrong");
  assert.equal((await collect(wrongSite,undefined,url,previous,later)).pools[0].temperatureSource,undefined);
  assert.equal((await collect(input,undefined,url,previous,"2027-02-09T03:00:00Z")).pools[0].temperatureSource,undefined);
});

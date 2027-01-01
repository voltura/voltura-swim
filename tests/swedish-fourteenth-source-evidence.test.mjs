import test from "node:test";
import assert from "node:assert/strict";
import {collectSwedishProjectGeometry} from "../scripts/swedish-reviewed-project-geometry.mjs";
import {reviewedPoolObjects,reviewedProgrammeEvents,refreshOrnskoldsvikProgrammes,readOrnskoldsvikProgrammes,ornskoldsvikProgrammeSource,ornskoldsvikProgrammeRoute} from "../scripts/swedish-ornskoldsvik-programmes.mjs";

const stamp="2027-01-01T05:40:00Z",today="2027-01-01",later="2027-01-02T06:00:00Z";
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const markup=(title,url,heading,text,tag="h1")=>'<html><head><title>'+title+'</title>'+(url?'<link rel="canonical" href="'+url+'">':'')+'</head><body><main><'+tag+'>'+heading+'</'+tag+'><p>'+text+'</p></main></body></html>';
const cases=[
  {id:"hotel-tylosand-spa",source:"https://www.steelpool.se/en/projects/tylosand/",operator:"https://www.tylosand.se/spa-traning/spa/om-the-spa",name:"Infinitypool med poolbio",size:[16,8],depth:[1.2,1.4],srcTitle:"Tylösand | Steelpool",srcHeading:"Tylösand",tag:"h2",srcText:"In connection with the renovation of their spa, we had the honor to contribute with a beautifully designed indoor pool. we elevated the pool for an infinity feel and provided it with exclusive underwater lighting. fiber optic technology was installed in the ceiling to create beautiful patterns in the room and on the water surface. Pool Dimensions: 16 x 8 x 1,2-1,4 m Year of Construction: 2024 Client: Hotel Tylösand",
    opTitle:"The Spa på Hotel Tylösand",opCanonical:"https://www.tylosand.se:80/spa-traning/spa/om-the-spa",opHeading:"THE SPA MAXAR VÄLBEFINNANDET",opText:"På entréplan hälsas du välkommen in i poolområdet med den stora infinitypoolen, bubbelpooler, gemensam bastu och kallbad. Poolbion bjuder på fantastiska bild- och ljudupplevelser en eller flera gånger om dagen och under övrig tid skapar fiberoptisk teknik i det svarta taket stämningsfulla mönster i rummet och på vattenytan i poolen."},
  {id:"aminne-bassang",source:"https://camping.se/sv/campingar/3239/Aminne-Fritid-Havsbad",operator:"https://www.aminnefritid.se/aktiviteter.html",name:"Utomhusbassäng",address:"Gothem Åminnevägen 2",size:[10,5],srcTitle:"Åminne Fritid & Havsbad - SLITE - Gotland | Camping.se",srcHeading:"Åminne Fritid & Havsbad",srcText:"Här finns restaurang med fullständiga rättigheter, kiosk, swimmingpool 10x5 m, bangolf och cykeluthyrning. Kontakt Åminne Fritid & Havsbad Gothem Åminnevägen 2",
    opTitle:"Åminne – Aktiviteter",opCanonical:"",opHeading:"",opText:"Poolen ligger vid restarangen, fri för incheckade gäster på Åminne Fritid & Havsbad"},
];
test("completed Tylösand project and member-authored Åminne dimensions correlate the current operator, exact visible proof and only exact pool",async()=>{
  for(const r of cases){
    const f={id:r.id,sections:[{id:r.id,website:r.operator,address:r.address,pools:[{name:r.name,kind:"leisure",temperature:[28,28]},{name:"Another pool",kind:"leisure"}],amenities:{},visit:{notes:[],links:[]}}]};
    const src=markup(r.srcTitle,r.source,r.srcHeading,r.srcText,r.tag);
    const op=markup(r.opTitle,r.opCanonical,r.opHeading,r.opText);
    const collect=async(input=f,source=src,operator=op,prior,at=stamp)=>collectSwedishProjectGeometry(input,prior,at,async url=>{
      if(url===r.source)return source;if(url===r.operator)return operator;throw Error("unexpected route");
    },safe);
    const out=await collect();
    assert.deepEqual(out.sections[0].pools,[{name:r.name,kind:"leisure",length:r.size[0],width:r.size[1],temperature:[28,28],...(r.depth&&{depth:r.depth})},f.sections[0].pools[1]]);
    assert.deepEqual(out.sections[0].sources.poolMeasurements,{url:r.source,checkedAt:stamp});
    assert.equal(out.sections[0].visit.links.length,2);
    for(const bad of [src.replace(r.source,"https://example.invalid"),src.replace("<p>","<p hidden>"),src.replace(r.srcText,r.srcText+r.srcText)])assert.deepEqual(await collect(f,bad),f);
    assert.deepEqual(await collect(f,src,op.replace(r.opText,"Different water offer")),f);
    const measured=structuredClone(f);measured.sections[0].pools[0].length=8;
    assert.deepEqual(await collect(measured),measured);
    if(r.address){const wrong=structuredClone(f);wrong.sections[0].address="Another address";assert.deepEqual(await collect(wrong),wrong);}
    assert.deepEqual(await collect(f,"","",out.sections[0],later),out);
  }
});

const ids=["bredbyns-simhall","kopmanholmens-simhall"], names=["Bredbyns simhall","Köpmanholmens simhall"], addresses=["Köpmangatan 68","Hummelviksvägen 8C"];
const clubs=["Bredbyns Gymnastikklubb","PRO Köpmanholmen"], objects=["Bredbyn Simhall","Köpmanholmen Simhall"];
const inventory=objects.map((FacilityObjectName,i)=>({FacilityObjectName,FacilityName:"Simhallar",FacilityObjectTypeName:"Bassäng",FacilityObjectId:90+i*2}));
const resources=reviewedPoolObjects(inventory);
const event=(i,day,extra={})=>({facilityObjectId:String(90+i*2),start:day+"T16:00",end:day+"T17:00",status:"booked",type:"normal",recurring:"recurring",description:"<p>"+clubs[i]+"</p><p>Vattengymnastik</p>",...extra});
const events=[event(0,"2027-01-11"),event(0,"2027-01-18"),event(1,"2027-01-12"),event(1,"2027-01-19")];
const schedule=events=>({events,workDayStartHour:8,workDayEndHour:21});
test("public municipal schedule needs exact distinct pool identities and repeated visible current club events",()=>{
  assert.deepEqual([...resources],[[ids[0],90],[ids[1],92]]);
  for(const bad of [inventory.slice(0,1),[...inventory,inventory[0]],[inventory[0],{...inventory[1],FacilityObjectId:90}],[inventory[0],{...inventory[1],FacilityObjectTypeName:"Hall"}]])assert.throws(()=>reviewedPoolObjects(bad));
  const parse=a=>reviewedProgrammeEvents(schedule(a),resources,today,"2027-02-12");
  assert.deepEqual([...parse(events)],[[ids[0],"2027-01-18"],[ids[1],"2027-01-19"]]);
  assert.deepEqual([...parse([events[0],events[0],event(0,"2027-01-18",{description:"<p hidden>"+clubs[0]+"</p><p>Vattengymnastik</p>"}),event(0,"2027-01-19",{status:"cancelled"}),event(0,"2027-01-20",{recurring:"none"}),event(0,"2027-01-21",{description:"<p>Wrong club</p><p>Vattengymnastik</p>"}),event(0,"2026-12-30"),event(0,"2027-02-13")])],[]);
  assert.throws(()=>parse([event(0,"2027-01-11",{facilityObjectId:"999"})]));
});
const fresh=()=>ids.map((id,i)=>({id,name:names[i],operator:"Örnsköldsviks kommun",municipalityCode:"2284",sections:[{id,name:names[i],address:addresses[i],website:"https://www.ornskoldsvik.se/fritid-och-kultur/idrott-och-motion/bada-och-simma",environment:"indoor",amenities:{classes:{available:null}},visit:{notes:[],links:[]}}]}));
test("dated club programmes preserve real previous check times on transport failure and expire on complete changed schedule",async()=>{
  const first=fresh();
  const facts=new Map([[ids[0],"2027-01-18"],[ids[1],"2027-01-19"]]);
  await refreshOrnskoldsvikProgrammes(first,new Map(),stamp,today,safe,async()=>facts);
  for(const [i,f] of first.entries()){
    assert.deepEqual(ornskoldsvikProgrammeRoute(f,f.sections[0]),{url:ornskoldsvikProgrammeSource,keys:["classes"]});
    const value=f.sections[0].amenities.classes;
    assert.equal(value.available,true);assert.equal(value.validTo,facts.get(ids[i]));assert.equal(value.source.checkedAt,stamp);assert.match(value.guidance,/inte allmänbad/);
  }
  const prior=new Map(first.map(f=>[f.id,f.sections[0]]));
  const cached=fresh();let requests=0;
  await refreshOrnskoldsvikProgrammes(cached,prior,"2027-01-01T06:00:00Z",today,safe,async()=>{requests++;return facts});
  assert.equal(requests,0);assert.deepEqual(cached,first);
  const failed=fresh();
  await refreshOrnskoldsvikProgrammes(failed,prior,later,"2027-01-02",safe,async()=>{throw Error("offline")});
  assert.deepEqual(failed,first);
  const removed=fresh();
  await refreshOrnskoldsvikProgrammes(removed,prior,later,"2027-01-02",safe,async()=>new Map());
  const checkedEmpty=fresh();
  for(const f of checkedEmpty)f.sections[0].amenities.classes={available:null,source:{url:ornskoldsvikProgrammeSource,checkedAt:later}};
  assert.deepEqual(removed,checkedEmpty);
  const emptyPrior=new Map(removed.map(f=>[f.id,f.sections[0]]));
  const emptyCached=fresh();
  await refreshOrnskoldsvikProgrammes(emptyCached,emptyPrior,"2027-01-02T07:00:00Z","2027-01-02",safe,async()=>{requests++;return facts});
  assert.equal(requests,0);assert.deepEqual(emptyCached,checkedEmpty);
  const expiry=fresh();
  await refreshOrnskoldsvikProgrammes(expiry,prior,"2027-01-21T05:40:00Z","2027-01-21",safe,async()=>{throw Error("offline")});
  assert.deepEqual(expiry,fresh());
  const independent=fresh(); independent[0].sections[0].amenities.classes={available:true,source:{url:"https://example.invalid",checkedAt:stamp}};
  const saved=structuredClone(independent[0]);
  await refreshOrnskoldsvikProgrammes(independent,prior,later,"2027-01-02",safe,async()=>facts);
  assert.deepEqual(independent[0],saved);
});
test("municipal lookup makes only three bounded anonymous same-origin public search requests",async()=>{
  const seen=[];
  const result=await readOrnskoldsvikProgrammes(today,stamp,async(url,opts)=>{
    const u=String(url);seen.push(u);
    let response;
    if(seen.length===1){
      assert.equal(opts.method??"GET","GET");
      response=new Response("",{headers:{"Content-Type":"text/html","Set-Cookie":"IBGO_Release=anonymous_test; Secure; Path=/; HttpOnly"}});
    }else{
      assert.equal(opts.method,"POST");assert.equal(new Headers(opts.headers).get("cookie"),"IBGO_Release=anonymous_test");
      const body=JSON.parse(opts.body);
      if(seen.length===2)assert.equal(body.searchText,"simhall");
      else {assert.equal(body.isPublic,true);assert.deepEqual(body.resources,[90,92]);}
      response=Response.json(seen.length===2?inventory:schedule(events));
    }
    Object.defineProperty(response,"url",{value:u});
    return response;
  });
  assert.deepEqual([...result],[[ids[0],"2027-01-18"],[ids[1],"2027-01-19"]]);
  assert.deepEqual(seen,["https://ornskoldsvik.ibgo.se/","https://ornskoldsvik.ibgo.se/APIBooking/SearchBookableFacilityObjects","https://ornskoldsvik.ibgo.se/BookingAPI/GetBookingsForSchedule"]);
});

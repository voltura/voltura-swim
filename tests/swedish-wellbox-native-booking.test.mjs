import assert from "node:assert/strict";
import test from "node:test";
import { availability } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { parseWellboxSessions, wellboxPage, wellboxSessionsUrl, wellboxShop } from "../scripts/wellbox-adult-booking-slots.mjs";
import seed from "../public/data/catalog.v1.json" with { type: "json" };

const date="2026-12-14", stamp=date+"T07:00:00Z";
const site="9a336301-9c30-404a-9750-a8b14a29e383";
const offers=[
  ["653057b361be3b8271053f42","spaentre-son-tis","Spaentré sön-tis"],
  ["652e42d228b3c4dbf50208b5","spaentre-formiddag-ons-fre","Spaentré förmiddag ons-fre"],
  ["6530503e1fc0f0014d044bd7","spaentre-eftermiddag-ons-fre","Spaentré eftermiddag ons-fre"],
  ["65305b48a7c04d85bf0af7b5","spaentre-lordag","Spaentré Lördag"],
];
const item=([id,slug])=>wellboxShop+"items/"+id+"/"+slug;
const canonical=url=>'<link rel="canonical" href="'+url+'">';
const source=canonical(wellboxPage)+'<h1>The Wellbox – ett av Linköpings härligaste span</h1><a href="'+wellboxShop+'">Boka nu</a>';
const catalog="<h1>Well Box</h1>"+offers.map(offer=>'<a href="'+item(offer)+'">'+offer[2]+"</a>").join("");
const card=offer=>canonical(item(offer))+"<main><h1>"+offer[2]+"</h1><p>Lasts 2 hours</p>"+
  '<div class="react-availability-check" data-site-id="'+site+'" data-offering-id="'+offer[0]+
  '" data-offering-type="session" data-offering-name="'+offer[2].replaceAll("&","&amp;")+'"></div></main>';
const row=(start,end,open=true)=>({
  room:{id:"651abb9977e4a1f09e0d4727",name:"Wellness"},start_time:date+"T"+start+":00+01:00",end_time:date+"T"+end+":00+01:00",
  duration:120,is_valid:open,is_bookable:open,quantity_available:open?3:0,price:34500,currency:"SEK",
});
const guard=async(label,run)=>{
  if(!/wellbox|well box|qualityhotelthebox/iu.test(label))return;
  try{return await run();}catch{return;}
};

test("Wellbox accepts only exact public sessions in local time; sold out is not closure",()=>{
  assert.deepEqual(parseWellboxSessions({data:[row("15:00","17:00"),row("17:00","19:00",false)]},date),
    [{date,start:900,end:1020}]);
  assert.deepEqual(parseWellboxSessions({data:[]},date),[]);
  assert.throws(()=>parseWellboxSessions({data:[{...row("15:00","17:00"),room:{name:"Hotel guests"}}]},date),/spa session/u);
  assert.throws(()=>parseWellboxSessions({data:[{...row("15:00","17:00"),room:{id:"wrong",name:"Wellness"}}]},date),/spa session/u);
  assert.throws(()=>parseWellboxSessions({data:[{...row("15:00","17:00"),start_time:date+"T15:00:00+02:00"}]},date),/Stockholm local/u);
  assert.throws(()=>wellboxSessionsUrl("unknown",date),/inventory key/u);
  const url=new URL(wellboxSessionsUrl(offers[0][0],date));
  assert.equal(url.searchParams.get("date_to"),"2026-12-25");
  assert.equal(url.searchParams.get("quantity"),"1");
});

test("registered Wellbox deduplicates adult slots and keeps distinct dates and outage evidence",async()=>{
  const id="the-wellbox-linkoping", original=seed.facilities.find(f=>f.id===id);
  assert.ok(original);
  const read=async url=>{
    if(url===wellboxPage)return source;
    if(url===wellboxShop)return catalog;
    const offer=offers.find(x=>item(x)===url);
    if(offer)return card(offer);
    throw Error("not a fixture source");
  };
  const reads=[];
  const scan=(prior,get=read,inv=async key=>{
    reads.push(key);
    if(key===offers[0][0])return {data:[row("15:00","17:00"),row("17:00","19:00"),row("19:00","21:00",false)]};
    if(key===offers[1][0])return {data:[row("15:00","17:00"),row("17:00","19:00",false)]};
    return {data:[]};
  },at=stamp)=>importRegistered(get,guard,{facilities:[prior]},at,date,undefined,{readWellboxSessions:inv})
    .then(items=>items.find(f=>f.id===id));
  const candidate=await scan(original);
  assert.deepEqual(reads,offers.map(o=>o[0]));
  assert.ok(isCatalogue({version:1,directories:[],generatedAt:stamp,facilities:[candidate]}));
  const section=candidate.sections[0], exact=f=>f.sections[0].hours.filter(g=>g.bookingSlots);
  assert.equal(section.reservationOnly,true);
  assert.equal(section.closure,undefined);
  assert.deepEqual(availability(candidate,new Date(stamp),true).bookingSlots,[{start:900,end:1020},{start:1020,end:1140}]);
  assert.equal(exact(candidate)[0].source.checkedAt,stamp);
  const later=date+"T08:00:00Z";
  const unavailable=async()=>{throw Error("offline");};
  const outage=await scan(candidate,unavailable,unavailable,later);
  assert.deepEqual(exact(outage),exact(candidate));
  assert.equal(outage.sections[0].sources.hours.checkedAt,stamp);
  const noSlots=await scan(candidate,read,async()=>({data:[]}),later);
  assert.deepEqual(exact(noSlots),[]);
  assert.equal(noSlots.sections[0].closure,undefined);
});

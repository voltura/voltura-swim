import assert from "node:assert/strict";
import test from "node:test";
import { availability } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { stenungsbadenSpa, stenungsbadenSessionsUrl } from "../scripts/stenungsbaden-native-booking-slots.mjs";
import seed from "../public/data/catalog.v1.json" with { type: "json" };

const date="2026-12-18", at=date+"T07:00:00Z";
const site="9b9b9931-3221-4db5-a04c-95d58b44e0ba", room="660fdbc7689ac6bb9909ad14", vendor="https://stenungsbaden.try.be/";
const offers=[
  ["662a5235fbba40f4c604ff99","spa-dag-kvall","spa-traning-dag-kvall","Spa & träning Dag / Kväll",4,"Boka dagspa"],
  ["662a54dfd41eb637e10648b2","spa-late-chill","late-chill-traning-wellness","Late Chill träning & Wellness",2,"Boka kvällsspa"],
];
const canonical=url=>'<link rel="canonical" href="'+url+'">';
const product=([id, slug])=>vendor+"items/"+id+"/"+slug;
const body=canonical(stenungsbadenSpa)+offers.map(o=>'<a href="'+product(o)+'">'+o[5]+"</a>").join("");
const card=o=>canonical(product([o[0],o[2]]))+"<main><h1>"+o[3].replaceAll("&","&amp;")+"</h1><p>Lasts "+o[4]+' hours</p>'+
  '<div class="react-availability-check" data-site-id="'+site+'" data-offering-id="'+o[0]+'" data-offering-type="session" data-offering-name="'+
  o[3].replaceAll("&","&amp;")+'"></div></main>';
const row=(start,end,duration,bookable=true)=>({room:{id:room,name:"Spa Area"},
  start_time:date+"T"+start+":00+01:00",end_time:date+"T"+end+":00+01:00",duration,currency:"SEK",price:45000,
  is_valid:bookable,is_bookable:bookable,quantity_available:bookable?2:0,
});
const safe=async(u,fn)=>{if(!/stenungsbaden|bluewater/iu.test(u))return;try{return await fn();}catch{return;}};

test("Bluewater validates the operator aliases and does not publish an unavailable 23:00 slot",async()=>{
  const original=seed.facilities.find(f=>f.id==="stenungsbaden-bluewater-spa");
  assert.ok(original);
  const official=async u=>{
    if(u===stenungsbadenSpa)return body;
    const o=offers.find(o=>product(o)===u);
    if(o)return card(o);
    throw Error("not a fixture source");
  };
  const ids=[];
  const inventory=async id=>{
    ids.push(id);
    if(id===offers[0][0])return {data:[row("09:00","13:00",240),row("19:00","23:00",240,false)]};
    return {data:[row("21:00","23:00",120,false)]};
  };
  const scan=(prior,get=official,read=inventory,stamp=at)=>importRegistered(get,safe,{facilities:[prior]},stamp,date,undefined,{readStenungsbadenSessions:read})
    .then(rows=>rows.find(f=>f.id===original.id));
  const positive=await scan(original);
  assert.deepEqual(ids,offers.map(o=>o[0]));
  assert.ok(isCatalogue({version:1,directories:[],generatedAt:at,facilities:[positive]}));
  assert.equal(positive.sections[0].reservationOnly,true);
  assert.deepEqual(availability(positive,new Date(at),true).bookingSlots,[{start:540,end:780}]);
  const exact=f=>f.sections[0].hours.filter(g=>g.bookingSlots);
  const next=date+"T08:00:00Z", fail=async()=>{throw Error("offline");};
  const outage=await scan(positive,fail,fail,next);
  assert.deepEqual(exact(outage),exact(positive));
  assert.equal(outage.sections[0].sources.hours.checkedAt,at);
  const empty=await scan(positive,official,async()=>({data:[]}),next);
  assert.deepEqual(exact(empty),[]);
  assert.equal(empty.sections[0].closure,undefined);
  assert.equal(new URL(stenungsbadenSessionsUrl(offers[0][0],date)).searchParams.get("date_to"),"2026-12-29");
});

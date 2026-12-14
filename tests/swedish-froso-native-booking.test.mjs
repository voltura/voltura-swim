import assert from "node:assert/strict";
import test from "node:test";
import { availability } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { frosoPublicCategory, frosoSessionsUrl, frosoSpaPage } from "../scripts/froso-native-booking-slots.mjs";
import seed from "../public/data/catalog.v1.json" with { type: "json" };

const date="2026-12-19", checkedAt=date+"T07:00:00Z";
const site="9b75f06e-7a06-4c22-9b4f-c9e5f940dde9", roomId="67b7609b66fdb38f620f0397";
const offers=[
  ["67b841c0a71bfaaa1506ef47","dagspa","Dagspa",4],
  ["67b84540597b2f997d06fd88","kvallsspa","Kvällsspa",2],
  ["67b846f7a0f7fab24409a4a5","sondagsspa","Söndagsspa",3],
];
const item=([id, slug])=>"https://frosoparkhotel.try.be/items/"+id+"/"+slug;
const canonical=url=>'<link rel="canonical" href="'+url+'">';
const primary=canonical(frosoSpaPage)+'<h1>Frösö Park Spa</h1><a href="'+frosoPublicCategory+'#results">BOKA SPA</a>';
const category="<h1>Spaentré</h1>"+offers.map(o=>'<a href="'+item(o)+'">'+o[2]+"</a>").join("");
const detail=o=>canonical(item(o))+"<main><h1>"+o[2]+"</h1><p>Lasts "+o[3]+' hours</p><div class="react-availability-check" '+
  'data-site-id="'+site+'" data-offering-id="'+o[0]+'" data-offering-type="session" data-offering-name="'+o[2]+'"></div></main>';
const session=(start,end,duration,bookable=true)=>({
  room:{id:roomId,name:"Frösö Park Spa"}, start_time:date+"T"+start+":00+01:00",end_time:date+"T"+end+":00+01:00",
  duration,currency:"SEK",price:46500,is_valid:bookable,is_bookable:bookable,quantity_available:bookable?2:0,
});
const safe=async(u,fn)=>{if(!/frösö|fro(?:s|so)park|frosoparkhotel/iu.test(u))return;try{return await fn();}catch{return;}};

test("registered Frösö keeps overlapping adult products discrete and excludes sold-out slots",async()=>{
  const original=seed.facilities.find(f=>f.id==="froso-park-spa");
  assert.ok(original);
  const official=async u=>{
    if(u===frosoSpaPage)return primary;
    if(u===frosoPublicCategory)return category;
    const o=offers.find(o=>item(o)===u);
    if(o)return detail(o);
    throw Error("not a fixture source");
  };
  const allowed=[];
  const day=async id=>{
    allowed.push(id);
    if(id===offers[0][0])return {data:[session("09:00","13:00",240),session("11:00","15:00",240),session("15:00","19:00",240,false)]};
    if(id===offers[1][0])return {data:[session("20:00","22:00",120)]};
    return {data:[]};
  };
  const scan=(prior,get=official,read=day,stamp=checkedAt)=>importRegistered(get,safe,{facilities:[prior]},stamp,date,undefined,{readFrosoSessions:read})
    .then(rows=>rows.find(f=>f.id===original.id));
  const positive=await scan(original);
  const generated={version:1,directories:[],generatedAt:checkedAt,facilities:[positive]};
  assert.deepEqual(allowed,offers.map(o=>o[0]));
  assert.ok(isCatalogue(generated));
  assert.equal(positive.sections[0].reservationOnly,true);
  assert.deepEqual(availability(positive,new Date(checkedAt),true).bookingSlots,[
    {start:540,end:780},{start:660,end:900},{start:1200,end:1320},
  ]);
  const exact=f=>f.sections[0].hours.filter(g=>g.source.url===frosoPublicCategory);
  const next=date+"T08:00:00Z";
  const fail=async()=>{throw Error("offline");};
  const outage=await scan(positive,fail,fail,next);
  assert.deepEqual(exact(outage),exact(positive));
  assert.equal(outage.sections[0].sources.hours.checkedAt,checkedAt);
  const empty=await scan(positive,official,async()=>({data:[]}),next);
  assert.deepEqual(exact(empty),[]);
  assert.equal(empty.sections[0].closure,undefined);
  assert.equal(new URL(frosoSessionsUrl(offers[0][0],date)).searchParams.get("date_to"),"2026-12-30");
});

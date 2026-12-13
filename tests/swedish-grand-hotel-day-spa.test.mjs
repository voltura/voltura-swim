import test from "node:test";
import assert from "node:assert/strict";
import { collectGrandDaySpa, grandDaySpaProduct, parseGrandDaySpaSlots } from "../scripts/grand-hotel-se-day-spa.mjs";
import { availability, hoursFor, sameHoursProgramme } from "../src/availability.ts";
const today="2026-12-29", original="2026-12-29T06:00:00Z", second="2026-12-29T06:30:00Z";
const empty="<p>Unfortunately there are no available appointments within the selected time range. Please select another day!</p>";
const wrong="<p>No availability data.</p>";
const html=(from,to,price=2250)=>'<div class="availability"><div class="time"><div class="from">'+from+
  '</div><div class="to">'+to+'</div></div><div class="name">Nordic Bath de Luxe 1 person</div>'+
  '<div class="price">SEK '+price+'.00 VAT included</div><button class="book-button" data-from="'+from+'" data-to="'+to+
  '" data-price="'+price+'">Book</button></div>';
const base=()=>({hours:[],exceptions:[],holidays:[],sources:{hours:{url:"https://grandhotel.se/spa-fitness/dagspa",checkedAt:""}},
  reservationOnly:true});
const safe=async(u,f)=>{try{return await f()}catch{return undefined;}};

test("Grand Hôtel checks visible product, amount and matching booking controls", () => {
  assert.deepEqual(parseGrandDaySpaSlots(html("08:00","11:00")+html("12:00","15:00")), [{start:480,end:660},{start:720,end:900}]);
  assert.deepEqual(parseGrandDaySpaSlots(empty),[]);
  assert.throws(()=>parseGrandDaySpaSlots(wrong));
  assert.throws(()=>parseGrandDaySpaSlots(html("08:00","11:00").replace('1 person','2 people')));
  assert.throws(()=>parseGrandDaySpaSlots(html("08:00","11:00").replace('data-to="11:00"','data-to="12:00"')));
  assert.throws(()=>parseGrandDaySpaSlots(html("08:00","11:00").replace('data-price="2250"','data-price="1"')));
  assert.throws(()=>parseGrandDaySpaSlots(html("08:00","11:00")+html("08:00","11:00")));
});

test("Grand Hôtel date rollover: refuse redirects and preserve exact failed date, never record closure for no availability", async()=>{
  const keys=[];
  const data = (changes={})=>async(href,format,options)=>{
    const u=new URL(href);
    assert.equal(u.pathname,"/reservations/template/988/availability/");
    assert.equal(u.hostname,"spa.grandhotel.se");
    assert.equal(u.searchParams.get("templateId"),"19456");
    assert.equal(u.searchParams.get("amount"),"1");
    assert.equal(options.redirect,"error");
    const {day,month,year}=Object.fromEntries(u.searchParams);
    const date=year+"-"+month.padStart(2,"0")+"-"+day.padStart(2,"0");
    keys.push(date);
    const value=changes[date]??({
      "2026-12-30":html("08:00","11:00"),"2027-01-02":html("12:00","15:00"),"2027-01-03":html("16:00","19:00")
    })[date]??empty;
    if(value==="503")throw Error("HTTP 503");
    return value;
  };
  const first=base(); await collectGrandDaySpa(first,undefined,today,original,data(),safe);
  assert.deepEqual([...new Set(keys)],["2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03","2027-01-04","2027-01-05"]);
  assert.equal(first.sources.hours.url,grandDaySpaProduct);
  assert(first.hours.every(g=>sameHoursProgramme(g,first.hours[0])));
  const status=availability({sections:[first]},new Date(original),true);
  assert.deepEqual([status.kind,status.date,status.bookingSlots],["booking","2026-12-30",[{start:480,end:660}]]);
  assert.deepEqual(first.hours.map(x=>x.validFrom),["2026-12-30","2027-01-02","2027-01-03"]);
  assert.deepEqual(hoursFor(first,first.hours[0],"2026-12-30"),[{start:480,end:660,restricted:true,publicBookable:true}]);
  assert.equal(hoursFor(first,first.hours[0],"2027-01-06"),null);
  const updated=base(); await collectGrandDaySpa(updated,first,today,second,data({
    "2026-12-30":"503","2027-01-02":empty,"2027-01-03":html("15:00","18:00")
  }),safe);
  assert.equal(updated.closure,undefined);
  assert.deepEqual(updated.exceptions,[]);
  assert.equal(updated.sources.hours.checkedAt,original);
  assert.deepEqual(updated.hours.map(g=>[g.validFrom,g.source.checkedAt]),[["2026-12-30",original],["2027-01-03",second]]);
  assert.ok(updated.hours.every(h=>h.facilityOnly && h.validFrom===h.validTo));
  assert.equal(updated.reservationOnly,true);
});

test("Grand Hôtel date-only prototype cannot change current visitor display before rollout", async()=>{
  const { importRegistered } = await import("../scripts/registered.mjs");
  const opening='<main><h1>Dagspa</h1><h2>SPAENTRÉ: NORDISKA BADET DE LUXE</h2></main>';
  let bookedProductQueries=0;
  const get=async u=>{
    if(u.startsWith(grandDaySpaProduct)){bookedProductQueries++;return html("08:00","11:00");}
    if(u.startsWith("https://grandhotel.se/"))return opening;
    throw Error("offline");
  };
  const subset=async (u,f)=> u==="Grand Hôtel Nordic Spa & Fitness"||u.startsWith("https://grandhotel.se/")||u.startsWith(grandDaySpaProduct)?safe(u,f):undefined;
  const facilities=await importRegistered(get,subset,{facilities:[]},original,today);
  const section=facilities.find(f=>f.id==="grand-hotel-nordic-spa").sections[0];
  assert.equal(bookedProductQueries,0);
  assert.deepEqual(section.hours,[]);
  assert.equal(section.reservationOnly,true);
});

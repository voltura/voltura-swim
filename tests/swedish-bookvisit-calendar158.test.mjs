import test from "node:test";
import assert from "node:assert/strict";
import {bookvisitCalendarRules158,bookvisitVenue158,bookvisitPrices158,cachedBookvisit158,retainedBookvisit158,bookvisitCalendarRequest158,verifyBookvisit158} from "../scripts/swedish-bookvisit-calendar158.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {sourceDownloadError} from "../scripts/source-response.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const mary="maryhill-estate-pool-club",astad="astad-vingard-sinnenas-spa",carlia="carlia-spa-club-lagoon",today="2027-01-02";
const row=(date,price)=>{const d=new Date(date+"T12:00:00Z");return {date,text:d.getUTCDate()+" "+price+" "+new Intl.DateTimeFormat("sv-SE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(d)+" , "+price+" SEK",visible:true,disabled:false};};
const data=(name,hotel,rows)=>({title:name+" – "+hotel,heading:name.toUpperCase(),rows});
const maryData=[data("Pool Club Morning Pass","Maryhill Estate",[row("2027-01-03",395),row("2027-01-11",295)]),data("Pool Club Day Pass","Maryhill Estate",[row("2027-01-03",695),row("2027-01-09",595),row("2027-01-11",395)]),data("Pool Club Evening Pass","Maryhill Estate",[row("2027-01-11",395),row("2027-01-15",495)])];
const astadData=[data("Dagspa i Sinnenas Spa","Ästad Vingård",[row("2027-01-03",645),row("2027-01-04",495),row("2027-01-06",395)])];
const carliaData=[data("Entré Spa Club Lagoon Daypass Weekend","Carlia Hotel & Resort",[row("2027-01-03",390),row("2027-01-04",390)]),data("Entré Spa Club Lagoon Daypass Weekday","Carlia Hotel & Resort",[row("2027-01-03",290),row("2027-01-04",290)])];
const map={[mary]:maryData,[astad]:astadData,[carlia]:carliaData};
test("currently displayed product-specific dated examples retain separate scope and all three existing links",()=>{
 for(const id of Object.keys(map)){
  assert.deepEqual(rules[id].find(r=>r.format==="bookvisitCalendar158"),bookvisitCalendarRules158[id]);
  assert.equal(bookvisitVenue158(id,id,bookvisitCalendarRules158[id]),id);assert.equal(bookvisitVenue158(id,"wrong",bookvisitCalendarRules158[id]),undefined);
  assert.ok(rules[id].length>=2);
  assert.equal(bookvisitPrices158(id,map[id],today).terms.length,2);
 }
 assert.equal(bookvisitPrices158(mary,maryData,today).prices.length,7);
 assert.deepEqual(bookvisitPrices158(astad,astadData,today).prices,["2027-01-03: dagspa fyra timmar från 645 kr","2027-01-04: dagspa fyra timmar från 495 kr","2027-01-06: dagspa fyra timmar från 395 kr"]);
 assert.deepEqual(bookvisitPrices158(carlia,carliaData,today).prices,["2027-01-03: Weekend från 390 kr","2027-01-04: Weekday från 290 kr"]);
});
test("wrong product/currency/date/hidden/missing subgroup and contradictory duplicate are fail closed",()=>{
 for(const change of [x=>x.pop(),x=>x[0].heading="HOTEL",x=>x[0].rows[0].disabled=true,x=>x[0].rows[0].visible=false,x=>x[0].rows[0].text=x[0].rows[0].text.replace("SEK","EUR"),x=>x[0].rows[0].text=x[0].rows[0].text.replace("395 SEK","495 SEK"),x=>x[0].rows[0].date="2027-01-01",x=>x[0].rows.push(row("2027-01-03",795)),x=>x[0].rows=[]]){
  const altered=structuredClone(maryData);change(altered);assert.throws(()=>bookvisitPrices158(mary,altered,today));
 }
 assert.throws(()=>bookvisitPrices158(mary,maryData,"2027-02-01"));
 const wrong=structuredClone(carliaData);wrong[1].rows=[row("2027-01-03",290)];assert.throws(()=>bookvisitPrices158(carlia,wrong,today));
});
test("exact read-only calendar body cannot be broadened, change product/channel or add a cart field",()=>{
 const product="2fb2af42-3352-4513-91df-6b1f0edff9a2";
 const q={addonIds:[],addOnPackageIds:[product],year:2027,month:1,channelId:"b3af5508-cae6-49cc-b238-ab3782545bbb",firstDayOfWeek:"Monday",requiredAvailabilityNumber:1,allowCalendarToMoveForward:true};
 assert.ok(bookvisitCalendarRequest158(astad,product,q));
 for(const patch of [{channelId:"other"},{addOnPackageIds:["other"]},{addonIds:[product]},{requiredAvailabilityNumber:2},{year:2026},{month:3},{cartId:"other"},{allowCalendarToMoveForward:"true"}])assert.ok(!bookvisitCalendarRequest158(astad,product,{...q,...patch}));
 assert.ok(!bookvisitCalendarRequest158(mary,product,q));
});
test("retains exact prior dated observations only for typed transient failure without restamping; expires at six hours or new day",async()=>{
 const id=astad,rule=bookvisitCalendarRules158[id],prev={...bookvisitPrices158(id,astadData,today),title:rule.title,url:rule.url,scope:rule.heading,checkedAt:"2027-01-02T10:00:00Z"};
 assert.deepEqual(cachedBookvisit158(rule,prev,"2027-01-02T11:00:00Z",today),prev);
 assert.equal(cachedBookvisit158(rule,prev,"2027-01-02T13:00:00Z",today),undefined);
 assert.deepEqual(retainedBookvisit158(rule,prev,"2027-01-02T13:00:00Z",today),prev);
 assert.equal(retainedBookvisit158(rule,prev,"2027-01-02T16:01:00Z",today),undefined);
 assert.equal(retainedBookvisit158(rule,{...prev,prices:[...prev.prices,prev.prices[0]]},"2027-01-02T13:00:00Z",today),undefined);
 const run=async(read)=>{const section={id};await refreshAdmission([{id,name:id,sections:[section]}],{[id]:[rule]},new Map([[id,{admission:[prev]}]]),read,async(_,f)=>{try{return await f()}catch{return undefined;}}, "2027-01-02T13:00:00Z",today);return section.admission?.[0];};
 assert.deepEqual(await run(async()=>{throw sourceDownloadError({status:429},"throttled")}),prev);
 assert.equal(await run(async()=>{throw Error("HTTP 429")}),undefined);
 assert.equal(await run(async()=>"<html><body>Changed owner content</body></html>"),undefined);
 assert.throws(()=>verifyBookvisit158(astad,"<html><body>Unrelated owner</body></html>","",["<html></html>"]));
});

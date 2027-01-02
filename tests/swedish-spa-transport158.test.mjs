import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import {sourceDownloadError} from "../scripts/source-response.mjs";
import {retainedSpaTransport158,spaTransportVenue158} from "../scripts/swedish-spa-transport158.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const ids=["skepparholmen-nacka-spa","kusthotellet-styrso-havskuren","varbergs-kusthotell-spa"];
const [skepp,kust,varberg]=ids;
const rule=Object.fromEntries(ids.map(id=>[id,rules[id].find(r=>["jan1SkepparholmenBreakfast","kusthotelletSpaBrunch","varbergCalendar150"].includes(r.format))]));
const prior={
 [skepp]:{prices:["Breakfast & spa (frukostbuffé och spa 09.00–12.00) – från 430 kr/person"],terms:["Bokningsbart dagpaket; välj datum för aktuell prisuppgift och tillgänglighet. Badrock, tofflor och handduk ingår. Inte pris för enbart spaentré."],scope:"Breakfast & spa",checkedAt:"2027-01-02T12:08:00.890Z"},
 [kust]:{prices:["SPA & BRUNCH, tre timmars Havskuren spa och brunch – 970 kr/person"],terms:["Premiär 16 januari 2027. Bokningsbart lördagar och söndagar i mån av plats; från 16 år (bokas som vuxen). Badrock, handduk och tofflor ingår. Inte pris för enbart spaentré."],checkedAt:"2027-01-02T12:08:00.890Z"},
 [varberg]:{prices:["2027-01-02: dagspa från 545 kr","2027-01-03: dagspa från 495 kr","2027-01-04: dagspa från 395 kr"],terms:["Kalenderns frånpriser för datum som har visad tillgänglighet vid kontrollen. Slutligt pris och spatid kan variera; kontrollera i bokningen.","Dagspa utan övernattning; lån av badrock, handduk och tofflor ingår. Åldersgräns 13 år."],scope:"Dagspa utan övernattning",checkedAt:"2027-01-02T10:38:00.875Z"}
};
for(const id of ids)Object.assign(prior[id],{title:rule[id].title,url:rule[id].url});
const stamp="2027-01-02T13:08:00.000Z",today="2027-01-02";
const temporary=()=>sourceDownloadError({status:429},"bookable source temporarily throttled");
const safe=async(_,run)=>{try{return await run()}catch{return undefined;}};
async function refresh(id,read,old=prior[id],at=stamp,day=today){
 const section={id};await refreshAdmission([{id,name:id,sections:[section]}],{[id]:[rule[id]]},new Map([[id,{admission:[old]}]]),read,safe,at,day);return section.admission?.[0];
}
function listing(link){
 return '<html><head><title>Dag- &amp; Kvällsspa – Skepparholmen Nacka</title></head><body><main>'+link+'</main></body></html>';
}
function restaurant(amount){
 return '<html><head><link rel="canonical" href="'+rule[kust].url+'"></head><body><main><h1>Astri Bar &amp; Matsal</h1><h2>Premiär för brunch på helger</h2><p>Den 16 januari introducerar vi brunch hos oss!</p><p>Vintertider 2026-16 januari 2027</p><p>Vill du sätta lite extra guldkant på besöket? Kombinera brunchen med en avkopplande stund i vårt spa för totalt '+amount+' kr/person. Läs mer <a href="https://booking.kusthotelletstyrso.se/extras/7432dace-6134-4ed7-b113-52491ecc16b4?channelid=00000000-0000-0000-0000-000000000000">HÄR!</a></p></main></body></html>';
}
const faq='<html><head><link rel="canonical" href="https://kusthotelletstyrso.se/fragor-och-svar/"></head><body>Havskuren Spa och Pool är ett tillval och kan bokas även om du inte bor på hotellet samt har öppet året runt.</body></html>';
test("three exact native receipt shapes survive only typed 429 at normal recheck, preserving original timestamps and scope",async()=>{
 for(const id of ids){
  assert.equal(spaTransportVenue158(id,id,rule[id]),id);
  assert.equal(spaTransportVenue158(id,"wrong",rule[id]),undefined);
  assert.deepEqual(await refresh(id,async()=>{throw temporary();}),prior[id]);
  for(const error of [Error("HTTP 429"),sourceDownloadError({status:404},"removed"),sourceDownloadError({status:403},"forbidden")]){
   assert.ok(!(await refresh(id,async()=>{throw error;}))?.prices?.length);
  }
  assert.ok(!(await refresh(id,async()=>"<html><body>Current offer withdrawn</body></html>"))?.prices?.length);
  assert.equal(retainedSpaTransport158(id,rule[id],{...prior[id],scope:"wrong"},stamp,today),undefined);
  assert.equal(retainedSpaTransport158(id,rule[id],{...prior[id],terms:[]},stamp,today),undefined);
  assert.equal(retainedSpaTransport158(id,rule[id],{...prior[id],checkedAt:"2027-01-03T00:00:00Z"},stamp,today),undefined);
 }
});
test("Skepp current listing remains exact before product throttle; removed link never falls back",async()=>{
 const good='<a href="'+rule[skepp].url+'"><h2>Breakfast &amp; spa</h2></a>';
 const urls=[];const read=async u=>{urls.push(u);if(u.endsWith("/sv/extras"))return listing(good);throw temporary();};
 assert.deepEqual(await refresh(skepp,read),prior[skepp]);assert.equal(urls.length,2);
 for(const link of ["",good.replace("<a ","<a hidden "),good.replace("Breakfast","Other")]){
  let calls=0;assert.ok(!(await refresh(skepp,async()=>{calls++;return listing(link)}))?.prices?.length);assert.equal(calls,1);
 }
});
test("Kust authoritative price is checked before downstream transport and changed fee cannot retain stale receipt",async()=>{
 for(const amount of [970,990]){
  const urls=[];const current=await refresh(kust,async u=>{urls.push(u);if(u===rule[kust].url)return restaurant(amount);if(u.endsWith("fragor-och-svar/"))return faq;throw temporary();});
  assert.equal(urls.length,3);
  if(amount===970)assert.deepEqual(current,prior[kust]);else assert.ok(!current?.prices?.length);
 }
 let calls=0;assert.ok(!(await refresh(kust,async()=>{calls++;return restaurant(970).replace("16 januari introducerar","17 januari introducerar")}))?.prices?.length);assert.equal(calls,1);
});
test("standing observations expire after 24 hours; dated observations after six hours or midnight",async()=>{
 for(const id of [skepp,kust]){
  assert.deepEqual(await refresh(id,async()=>{throw temporary();},prior[id],"2027-01-03T12:07:00.000Z","2027-01-03"),prior[id]);
  assert.ok(!(await refresh(id,async()=>{throw temporary();},prior[id],"2027-01-03T12:09:00.000Z","2027-01-03"))?.prices?.length);
 }
 assert.equal(await refresh(varberg,async()=>{throw temporary();},prior[varberg],"2027-01-02T16:39:00.000Z",today),undefined);
 assert.equal(await refresh(varberg,async()=>{throw temporary();},prior[varberg],"2027-01-03T00:00:00.000Z","2027-01-03"),undefined);
 assert.ok(!(await refresh(skepp,async()=>{throw temporary();},prior[skepp],"2028-01-01T00:00:00.000Z","2028-01-01"))?.prices?.length);
});

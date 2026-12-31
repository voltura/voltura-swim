import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { oppkokRoute, oppkokDirectory } from "../scripts/oppkok-sauna-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const id="no-oppkok-lubbenes",slug="lubbenes",name="Lubbenes",url=oppkokDirectory+"badstuer/"+slug;
const bookingRoot="https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/xZoF7cTVpBImFAOKtMVV";
const oldAt="2026-12-30T22:46:23.395Z",now=new Date("2026-12-31T11:10:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
// Synthetic source structure with the exact publicly reviewed identity.
// No captured booking markup, availability counts or customer data.
function pages(place=name,path=slug,town="Molde",root=bookingRoot,day="2026-12-31"){
  const directory='<title>OPPKOK Badstue — Fjordbadstuer langs norskekysten</title><main><section id="badstuer">'+
    '<p>Book privat for din gruppe eller bli med på fellesbadstue – åpent hver dag fra 06.00 til 23.00.</p>'+
    '<article><span>Privat</span><h3><a href="/badstuer/'+path+'">'+place+'</a></h3><span>'+town+'</span><span>06.00 – 23.00</span>'+
    '<a href="'+root+'">Book her</a></article></section></main>';
  const booking='<title>'+place+' — OPPKOK Badstue</title><main><div><p>Region · '+town+'</p><h1>Book tid i '+place+' her</h1>'+
    '<ul><li>Økten varer i 90 minutter</li><li>Åpen fra 06.00 – 23.00</li><li>Kun privat booking: du/din gruppe har badstua alene</li></ul></div>'+
    '<p>Åpningstid</p><p>06.00 – 23.00</p><a href="'+root+'">Book her</a><p>07:30–09:00</p><a href="'+root+'">Book her</a></main>';
  const late='<a href="'+root+'/'+day+'/22:30" aria-label="Book kl. 22:30 — Ledig for privat booking">22:30–24:00<span>Ledig for privat booking</span></a>';
  const conflict=booking.replace("<p>07:30–09:00</p>",late);
  return {directory,booking,conflict};
}
function prior(){
  const f=get(id),s=f.sections[0],source={url,checkedAt:oldAt};
  const {directory,booking}=pages();
  const route=oppkokRoute(f,s,new Date(oldAt));assert.ok(route);
  const old=route.parse(booking,source,id,directory);
  s.hours=old.hours;s.exceptions=old.exceptions;s.sources.hours=source;s.sources.hoursSupplement=old.hoursSupplement;route.applyAccess(s);
  return {f,s};
}
test("Lubbenes withdrawal only applies to prior exact owned hours and exact linked late booking",()=>{
  const {f,s}=prior(),{directory,booking,conflict}=pages(),source={url,checkedAt:now.toISOString()};
  const route=oppkokRoute(f,s,now);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04").map(x=>[x.start,x.end]),[[360,1380]]);
  const parsed=route.parse(conflict,source,id,directory);
  assert.deepEqual(parsed,{hours:[],exceptions:[{from:"2026-12-31",to:"2027-01-31",kind:"swim",unconfirmed:true}]});
  const priorHours=structuredClone(s.hours),priorSource=structuredClone(s.sources),priorBooking=structuredClone(s.booking);
  s.exceptions=parsed.exceptions;
  assert.equal(hoursFor(s,s.hours[0],"2027-01-04"),null);
  assert.equal(hoursFor(s,s.hours[0],"2027-02-01"),null);
  assert.deepEqual(s.hours,priorHours);
  assert.deepEqual(s.sources,priorSource);
  assert.deepEqual(s.booking,priorBooking);
  assert.equal(s.closure,undefined);
  assert.equal(s.nonPublicAccess,"privateHire");
  const withdrawn=oppkokRoute(f,s,now);
  assert.ok(withdrawn);
  assert.throws(()=>withdrawn.parse(booking,source,id,directory),/requires a new reviewed edition/u);
  assert.deepEqual(withdrawn.parse(conflict,source,id,directory),parsed);
  assert.equal(oppkokRoute(f,s,new Date("2027-02-01T12:00:00Z")),undefined);
  const blank=get(id),blankRoute=oppkokRoute(blank,blank.sections[0],now);
  assert.throws(()=>blankRoute.parse(conflict,source,id,directory),/slot outside stated hours/u);
  for(const changed of [conflict.replace("/2026-12-31/22:30","/2027-01-01/22:30"),
    conflict.replace("Ledig for privat booking","Opptatt"),
    conflict.replace(bookingRoot+"/2026-12-31/22:30","https://example.test/other"),
    conflict.replace("22:30–24:00","22:00–24:00")]){
    assert.throws(()=>route.parse(changed,source,id,directory),/slot outside stated hours/u);
  }
  for(const mutate of [(f,_s)=>{f.operator="Other"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.hours[0].week[0][0].end=1440}]){
    const changed=prior();mutate(changed.f,changed.s);
    assert.equal(oppkokRoute(changed.f,changed.s,now),undefined);
  }
  const other=get("no-oppkok-andalsnes"),otherSection=other.sections[0],otherSource={url:otherSection.website,checkedAt:now.toISOString()};
  const otherPages=pages("Åndalsnes","andalsnes","Rauma","https://minside.periode.no/booking/other");
  const otherRoute=oppkokRoute(other,otherSection,now);
  assert.ok(otherRoute);
  assert.throws(()=>otherRoute.parse(otherPages.conflict,otherSource,other.id,otherPages.directory),/slot outside stated hours/u);
});
test("Actual collector applies exceptions-only withdrawal without advancing the stale ordinary hours source",async()=>{
  const {f,s}=prior(),p=pages();
  const old={...seed,facilities:[f]};
  const fetchImpl=async requested=>{
    if(requested===url)return new Response(p.conflict,{headers:{"content-type":"text/html"}});
    if(requested===oppkokDirectory)return new Response(p.directory,{headers:{"content-type":"text/html"}});
    throw Error("offline unrelated source");
  };
  const result=await refreshNordicCatalogue(old,{now,fetchImpl,download:async()=>{throw Error("offline unrelated source");},report(){}});
  const next=result.facilities[0].sections[0];
  assert.deepEqual(next.hours,s.hours);
  assert.deepEqual(next.sources.hours,s.sources.hours);
  assert.deepEqual(next.sources.hoursSupplement,s.sources.hoursSupplement);
  assert.deepEqual(next.booking,s.booking);
  assert.deepEqual(next.exceptions,[{from:"2026-12-31",to:"2027-01-31",kind:"swim",unconfirmed:true}]);
  assert.equal(hoursFor(next,next.hours[0],"2027-01-05"),null);
  assert.equal(next.closure,undefined);
});

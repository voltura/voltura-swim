import assert from "node:assert/strict";
import {test} from "node:test";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {seasonPartnerGymPages,verifySeasonPartnerPage} from "../scripts/swedish-season-partner-gym.mjs";
const packageUrl=seasonPartnerGymPages[0].url,partner=seasonPartnerGymPages[1].url,id="season-spa-ekero",name="Season Spa på Season Hotel";
const stamp="2027-01-01T16:20:00Z",owned={available:true,source:{url:packageUrl,checkedAt:"2026-12-31T12:00:00Z"}};
const oldNote="Season Spa anger gym i Spacation-paketet med övernattning. Gymtillträde vid enbart dagspa är inte bekräftat.";
const byUrl=new Map(seasonPartnerGymPages.map(p=>[p.url,p]));
const content='<section id="spacation"><h2>Spacation.More spa. More Season.</h2><ul class="sp-inclusions"><li>Spa access throughout your stay*</li><li>Overnight stay</li><li>Gym access</li></ul></section>';
const html=(p,body)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.canonical+'"></head><body><main><h1>'+p.h1+'</h1>'+(body??'<p>'+p.evidence.join(" ")+'</p>'+(p.url===packageUrl?content:""))+'</main></body></html>';
const safe=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
const read=async u=>{if(!byUrl.has(u))throw Error("transport");return html(byUrl.get(u));};
const make=gym=>({id,name,operator:"Season Hotel",municipalityCode:"0125",sections:[{id,name,address:"Ankarslingan 2",website:"https://seasonhotel.se/spa",environment:"mixed",amenities:{gym,cafe:{available:true}},pools:[{name:"Pool",kind:"leisure"}],sources:{},visit:{notes:["Annan uppgift",oldNote],links:[{title:"Season Spas Spacation-paket",url:packageUrl}]}}]});
const run=(f,p,fetch=read)=>collectVerifiedSwedishFilters(f,p,stamp,fetch,safe,"2027-01-01");
test("external partner gym at separate address, named package and signed coupon preserve hotel guest terms without onsite gym flag",async()=>{
 const x=make(owned),prior=x.sections[0],next=(await run(x,prior)).sections[0];
 assert.deepEqual(next.amenities.gym,{available:null});
 assert.deepEqual(next.amenities.cafe,prior.amenities.cafe);
 assert.deepEqual(next.pools,prior.pools);
 assert.ok(next.visit.notes.includes("Annan uppgift"));
 assert.match(next.visit.notes.join(" "),/Riggvägen 1.*Ankarslingan 2.*underskriven kupong.*gymreceptionens öppettider/);
 assert.match(next.visit.notes.join(" "),/Gym i själva hotellet.*inte bekräftat/);
 assert.equal(next.sources.visit.url,partner);
 assert.equal(next.visit.notes.includes(oldNote),false);
 const offline=(await run({...x,sections:[next]},next,async()=>{throw Error("transport");})).sections[0];
 assert.deepEqual(offline.amenities.gym,{available:null});
 assert.deepEqual(offline.visit,next.visit);
 const wrong=make(owned);wrong.sections[0].address="Riggvägen 1";
 assert.deepEqual(await run(wrong,undefined),wrong);
 for(const p of seasonPartnerGymPages){
  assert.equal(verifySeasonPartnerPage(html(p),p),true);
  assert.equal(verifySeasonPartnerPage(html(p,"Annan anläggning"),p),false);
  assert.deepEqual((await run(x,prior,async u=>u===p.url?html(p,"Annan anläggning"):read(u))).sections[0].amenities.gym,owned);
 }
 const pp=seasonPartnerGymPages[0];
 assert.equal(verifySeasonPartnerPage(html(pp).replace('id="spacation"','id="spacation" hidden'),pp),false);
});
test("independent affirmative or negative evidence kept, no inherited package-owned gym revived",async()=>{
 for(const available of [true,false]){
  const other={available,source:{url:"https://seasonhotel.se/other-gym/",checkedAt:stamp}};
  assert.deepEqual((await run(make(other),undefined)).sections[0].amenities.gym,other);
  assert.deepEqual((await run(make(owned),make(other).sections[0])).sections[0].amenities.gym,other);
 }
 assert.deepEqual((await run(make({available:null}),make(owned).sections[0],async()=>{throw Error("transport")})).sections[0].amenities.gym,{available:null});
});

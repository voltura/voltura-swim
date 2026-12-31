import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import babysim from "../data/babysim.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {refreshBabysim} from "../scripts/babysim.mjs";
const id="monas-gashaga-lidingo",v=venues.find(x=>x.id===id),rule=babysim[id],today="2026-12-31",stamp=today+"T12:00:00Z";
const booking="https://mona.on-courze.app/sv/schedule?facilities=28";
const html='<link rel="canonical" href="'+v.url+'"><main><h1>Gåshaga – Lidingö</h1><p>Varm bassäng på Lidingö. 12 gånger 6 meter och 32 grader i vattnet. I anläggningen finns det också bastu.</p><p>Värdshusvägen 7</p><a href="'+booking+'">Kurser Gåshaga</a></main>';
const roster=[[{facility_no:28,facility_name:"Monasimskola Gåshaga Lidingö",facility_city:"Lidingö",facility_address1:"Värdshusvägen 7"}]];
const course={facility:"Monasimskola Gåshaga Lidingö",facility_city:"Lidingö",group_no:1,group:"Babysim steg 1",course:"Babysim steg 1 ",
 age_min:{months:3},age_max:{months:6},timetable:true,wait_only:false,group_is_product:false,group_current_cust_only:null,prerequisites:[],course_no:1,
 course_start:"2027-01-16T23:00:00.000Z",course_end:"2027-03-06T23:00:00.000Z",first_timeslot_start:"2027-01-17T09:00:00.000Z",
 web_start:"2026-11-15T23:00:00.000Z",web_end:"2027-03-06T23:00:00.000Z"};
const lookup=(overrides={})=>async(url,format,options)=>{
 if(url===v.url)return overrides.html??html;
 if(url.includes("facilities-map"))return overrides.roster??roster;
 assert.equal(options.method,"POST");
 assert.deepEqual(JSON.parse(options.body),{database:"mona",facilities:"28"});
 return [overrides.rows??[course],[],[],[],{},[]];
};
const soft=async(_,fn)=>{try{return await fn()}catch{return undefined}};
test("New Gåshaga facility has a distinct scoped pool and only booked course access",()=>{
 const f=parseRegistered(v,html,html,today,stamp),s=f.sections[0];
 assert.equal(f.municipality,"Lidingö");
 assert.deepEqual(s.location,[59.356907,18.2253886]);
 assert.equal(s.reservationOnly,true);
 assert.deepEqual(s.hours,[]);
 assert.deepEqual(s.pools[0].temperature,[32,32]);
 assert.equal(s.amenities.sauna.available,true);
 assert.equal(s.amenities.classes.available,null);
 assert.equal(s.booking[0].url,booking);
});
test("Mona babysim requires current named roster and a dated public infant course",async()=>{
 const get=(options={},prior=undefined,when=today)=>refreshBabysim(id,rule,prior,lookup(options),soft,when+"T12:00:00Z",when);
 const offered=await get();
 assert.deepEqual(offered,{url:v.url,checkedAt:stamp,validTo:"2027-03-07"});
 assert.equal(await get({rows:[{...course,facility:"Other"}]}),null);
 assert.equal(await get({rows:[{...course,wait_only:true}]}),null);
 assert.equal(await get({rows:[{...course,age_min:{years:3}}]}),null);
 assert.equal(await get({rows:[{...course,course_end:"2026-12-15T23:00:00.000Z"}]}),undefined);
 assert.equal(await get({html:html.replace(booking,booking.replace("28","4"))}),undefined);
 assert.equal(await get({roster:[[{...roster[0][0],facility_address1:"Other"}]]}),undefined);
 assert.equal(await get({},undefined,"2027-03-08"),null);
 const offline=async()=>{throw Error("offline")};
 assert.deepEqual(await refreshBabysim(id,rule,offered,offline,soft,stamp,today),offered);
 assert.equal(await refreshBabysim(id,rule,offered,offline,soft,"2027-03-08T12:00:00Z","2027-03-08"),null);
});

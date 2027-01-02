import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {ankerskogen162 as r,reviewedAnkerskogenProgramme162,applyAnkerskogen162Receipt,ankerskogen162Route,proveAnkerskogenPdf162,proveAnkerskogenHub162,refreshAnkerskogen162} from "../scripts/norwegian-ankerskogen-hours162.mjs";
const at="2027-01-02T14:41:00Z";
const seed=()=>({market:"no",facilities:[structuredClone(catalogue.facilities.find(f=>f.id===r.id))]});
function candidate(){const c=seed(),s=c.facilities[0].sections[0];s.pools.push({name:"Terapibassenget",kind:"leisure"});s.notices=[{url:r.hub,from:"2027-01-02",ongoing:true,text:"50-meter closed",unavailableAmenities:["divingTower"]}];return c;}
test("Ankerskogen exact dated pools not whole-venue recurring or closed tower",()=>{
 const c=candidate(),s=c.facilities[0].sections[0],before=structuredClone(s);
 assert.equal(applyAnkerskogen162Receipt(c,seed(),at),true);
 assert.equal(s.hours.length,4);assert.deepEqual(s.notices,before.notices);assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.exceptions,before.exceptions);assert.deepEqual(s.pools,before.pools);
 const [p53,p1,t53,t1]=s.hours;
 assert.equal(p53.poolName,"Treningsbasseng");assert.equal(p53.validFrom,"2027-01-02");assert.equal(p53.validTo,"2027-01-03");
 assert.deepEqual(p53.week[5],[{start:675,end:990}]);assert.deepEqual(p53.week[6],[{start:600,end:990}]);
 assert.equal(p1.validFrom,"2027-01-04");assert.equal(p1.validTo,"2027-01-10");
 assert.deepEqual(p1.week[1].map(x=>[x.start,x.end]),[[390,480],[660,690],[750,900],[1170,1230]]);
 assert.match(p1.week[1][3].note,/2–3 baner/);
 assert.equal(t53.poolName,"Terapibassenget");assert.deepEqual(t1.week[3].map(x=>[x.start,x.end]),[[390,480],[850,1140],[1200,1230]]);
 assert.ok(t1.week.flat().every(x=>x.restricted));assert.ok(s.hours.every(x=>!x.facilityOnly&&!x.bookingSlots));
 assert.equal(applyAnkerskogen162Receipt(c,seed(),at),false);
 assert.equal(ankerskogen162Route(c.facilities[0],"2027-01-11T00:00:00Z"),false);
 assert.equal(ankerskogen162Route(c.facilities[0],"2027-01-03T00:00:00Z"),true);
 for(const key of ["address","location","website"]){const x=candidate();x.facilities[0].sections[0][key]="wrong";assert.equal(applyAnkerskogen162Receipt(x,seed(),at),false);}
 const wrong=candidate();wrong.facilities[0].sections[0].hours=[{label:"New operator timetable"}];assert.equal(applyAnkerskogen162Receipt(wrong,seed(),at),false);
});
test("Ankerskogen document and hub pins reject substituted sources",()=>{
 assert.throws(()=>proveAnkerskogenPdf162(r.documents[0],Buffer.from("%PDF-wrong")),/Changed/);
 assert.throws(()=>proveAnkerskogenHub162("<title>wrong</title><article><h1>Wrong</h1><p>Unrelated site</p></article>"),/Changed/);
 assert.equal(reviewedAnkerskogenProgramme162(at).length,4);
});
test("Current native exact owner bridge and four PDF editions", {skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const c=candidate(),f=c.facilities[0];
 assert.equal(await refreshAnkerskogen162(f,at),true);
 assert.deepEqual(f.sections[0].hours,reviewedAnkerskogenProgramme162(at));
});

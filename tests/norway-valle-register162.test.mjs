import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {valleRegister162 as r,applyValleRegister162 as apply} from "../scripts/norwegian-valle-register162.mjs";
const at="2027-01-02T15:03:00Z",f=()=>structuredClone(catalogue.facilities.find(x=>x.id===r.sectionId));
test("Valle registered exact dimensions only, preserves all existing visitor facts",()=>{
 const a=f(),s=a.sections[0],before=structuredClone(s),b=f(),e={facility:b,section:b.sections[0]};
 assert.equal(apply("no",a,s,e,at),true);assert.deepEqual(s.pools,[r.pool]);assert.deepEqual(s.sources.poolMeasurements,{url:r.url,checkedAt:r.checkedAt});
 for(const k of Object.keys(before))if(!["pools","sources","visit"].includes(k))assert.deepEqual(s[k],before[k]);
 assert.deepEqual({...s.sources,poolMeasurements:undefined},{...before.sources,poolMeasurements:undefined});
 for(const note of before.visit.notes)assert.ok(s.visit.notes.includes(note));for(const l of before.visit.links)assert.ok(s.visit.links.some(x=>x.url===l.url));
 assert.equal(apply("no",a,s,e,at),false);
 for(const k of ["address","location","website"]){const c=f();c.sections[0][k]="wrong";assert.equal(apply("no",c,c.sections[0],e,at),false);}
 const c=f();c.sections[0].pools=[{name:"Other",length:25}];assert.equal(apply("no",c,c.sections[0],e,at),false);
 assert.equal(apply("no",b,b.sections[0],e,"2027-07-01T00:00:00Z"),false);assert.equal(apply("no",b,b.sections[0],e,"2027-01-02T14:00:00Z"),false);
});
test("Live Valle precise registry dimensions and official current renovated venue",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const api=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(api.status,200);const j=await api.json(),d=j.data;
 assert.equal(d.id,31739);assert.equal(d.name,"Valle kultursenter symjehall 12,5m");assert.equal(d.owner,"VALLE KOMMUNE");assert.equal(d.operator,d.owner);assert.equal(d.municipality,"Valle");assert.equal(d.status,"Eksisterende");assert.equal(d.facility_type,"Opplæringsbasseng (inne)");assert.equal(d.last_rebuilt_year,2026);
 assert.ok(j._meta.sources.some(x=>x.publisher==="Kultur- og likestillingsdepartementet"));
 for(const [description,amount] of [["Lengde",12.5],["Bredde",8]])assert.deepEqual(d.measurements.filter(x=>x.description===description),[{description,amount,unit:"m"}]);
 const owner=await fetch(r.witnesses[2].url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(owner.status,200);const $=load(await owner.text());$("script,style").remove();const text=$("body").text().replace(/\s+/gu," ").trim();
 assert.match(text,/Nye Valle kultursenter vart opna/u);assert.match(text,/I tilknytning til symjebassenget/u);
});

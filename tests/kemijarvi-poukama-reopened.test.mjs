import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { poukamaReopened,parsePoukamaReopened } from "../scripts/kemijarvi-poukama-reopened.mjs";
const id="fi-kemijarven-uimahalli-poukama",name="Kemijärven uimahalli Poukama";
const old="https://api.lipas.fi/v1/sports-places/505874";
const source={url:poukamaReopened.url,checkedAt:"2026-12-31T04:50:00Z"};
const h=readFileSync(new URL("./fixtures/poukama-reopened-2026-12-31.html",import.meta.url),"utf8"),
  e=readFileSync(new URL("./fixtures/poukama-news-2026-12-31.html",import.meta.url),"utf8");
test("Poukama restores the precise blank LIPAS identity, proves reopening, and separates water from unknown entry and holidays",()=>{
  const section={id,name,website:old,environment:"indoor",address:"Värjärintie 6, 98100 KEMIJÄRVI",
    location:[66.7093191037713,27.4277042275979],sources:{facts:{url:old},hours:{url:old,checkedAt:""}},
    hours:[],exceptions:[],holidays:[],visit:{notes:["Tarkista aukiolo ja yleisövuorot kunnalta tai ylläpitäjältä."],links:[{title:"Aukiolo ja sisäänpääsy",url:old}]}};
  const facility={id,name,operator:"Kemijärvi",municipalityCode:"320",sections:[section]};
  assert.equal(poukamaReopened.matches(facility,section),true);
  const r=parsePoukamaReopened(h,source,id,e);
  assert.equal(poukamaReopened.ownsPrevious(section,r,new Date(source.checkedAt)),true);
  assert.equal(r.hours.length,2);
  assert.deepEqual(r.hours[0].week[0],[{start:600,end:1050}]);
  assert.deepEqual(r.hours[0].week[1],[{start:420,end:1170}]);
  assert.ok(r.hours[0].facilityOnly);
  assert.ok(r.hours[1].week.every(d=>d===null));
  assert.equal(r.hours[0].validTo,"2027-06-27");
  const easter=r.exceptions.filter(x=>x.from==="2027-03-26");
  assert.deepEqual(easter,[{from:"2027-03-26",to:"2027-03-28",kind:"swim",intervals:[{start:660,end:1050}]},{from:"2027-03-26",to:"2027-03-28",kind:"entry",unconfirmed:true}]);
  assert.deepEqual(r.exceptions.filter(x=>x.from==="2027-03-29").map(x=>x.intervals),[[],[]]);
  assert.deepEqual(r.exceptions.filter(x=>x.from==="2027-06-25").map(x=>[x.to,x.intervals]),[["2027-06-27",[]],["2027-06-27",[]]]);
  const legacy={...r,hours:r.hours.map(h=>({...h,validTo:"2027-01-31"})),exceptions:r.exceptions.filter(x=>x.from<"2027-02-01")};
  assert.deepEqual(r.exceptions.filter(x=>x.from==="2027-01-01").map(x=>x.intervals),[[],[]]);
  assert.ok(r.exceptions.filter(x=>x.from==="2026-12-31"||x.from==="2027-01-06").every(x=>x.unconfirmed));
  const visitor=poukamaReopened.visitor(section,source);
  assert.equal(visitor.fields.visit.links[0].url,source.url);
  const current={...section,hours:r.hours,exceptions:r.exceptions,sources:{...section.sources,hours:source,hoursSupplement:r.hoursSupplement}};
  assert.equal(poukamaReopened.ownsPrevious(current,r,new Date(source.checkedAt)),true);
  assert.equal(poukamaReopened.ownsPrevious({...current,hours:legacy.hours,exceptions:legacy.exceptions},r,new Date(source.checkedAt)),true);
  assert.equal(poukamaReopened.ownsPrevious({...current,exceptions:[]},r,new Date(source.checkedAt)),false);
  assert.throws(()=>parsePoukamaReopened(h.replace("Tiistai–torstai klo 7–20","Tiistai–torstai klo 7–19"),source,id,e),/changed/);
  assert.throws(()=>parsePoukamaReopened(h,source,id,e.replace("21.12.","22.12.")),/changed/);
});

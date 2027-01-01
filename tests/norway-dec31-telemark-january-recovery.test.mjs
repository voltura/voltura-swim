import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {collectTelemark,telemarkVenue,telemarkSources,telemarkSchoolUrl,telemarkInEdition} from "../scripts/norwegian-telemark-pool-hours.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
const ids=["no-kragero-svommehall","no-gulset-svommehall"];
const at="2026-12-31T17:03:00Z",priorAt="2026-12-31T16:16:29.443Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
function withGeometry(f){
  const s=f.sections[0],k=f.id===ids[0];
  s.pools=[{name:k?"Treningsbasseng":"Svømmebasseng",length:25,kind:"lap"}];
  s.sources.poolMeasurements={url:k?"https://backoffice.anleggsregisteret.no/map-search":"https://www.medley.no/stevne.aspx?stevneid=6214",checkedAt:"2026-12-31T16:13:00.000Z"};
  return s;
}
test("Telemark exact hours routes accept the newly verified pool measurement only at the same pin",()=>{
  for(const [id,key] of ids.map((id,i)=>[id,i?"g":"k"])){
    const f=get(id),s=withGeometry(f);
    assert.equal(telemarkVenue("no",f,s),key);
    const wrong=get(id),p=withGeometry(wrong);p.pools[0].length=50;assert.equal(telemarkVenue("no",wrong,p),undefined);
    p.pools[0].length=25;p.sources.poolMeasurements.url="https://another.example/";assert.equal(telemarkVenue("no",wrong,p),undefined);
    s.address="Another pool";assert.equal(telemarkVenue("no",f,s),undefined);
  }
  assert.equal(telemarkInEdition("2027-01-31T22:59:59Z"),true);
  assert.equal(telemarkInEdition("2027-01-31T23:00:00Z"),false);
});
test("Current audit planner retains Telemark venue handlers and school calendar source",async()=>{
  const facilities=ids.map(get);
  for(const f of facilities)withGeometry(f);
  const seen=[];
  await refreshNordicCatalogue({...seed,cardThumbnails:undefined,facilities},{now:new Date(at),plan:(...args)=>seen.push(args)});
  for(const id of ids)assert.ok(seen.some(row=>row[0]===id&&row[1]==="venue"&&row[2]==="telemark"&&row[5]==="2027-01-31"));
  assert.ok(seen.some(row=>row[0]===ids[1]&&row[1]==="hoursSupplement"&&row[3]===telemarkSchoolUrl));
});
test("Current municipal editions extend January programme and school calendar safely",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const docs=new Map();
  const readPage=async key=>{
    if(!docs.has(key)){const u=key==="school"?telemarkSchoolUrl:telemarkSources[key],r=await fetch(u);assert.equal(r.url,u);assert.equal(r.status,200);docs.set(key,await r.text());}
    return docs.get(key);
  };
  for(const [id,key] of ids.map((id,i)=>[id,i?"g":"k"])){
    const f=get(id),s=f.sections[0];assert.equal(await collectTelemark(key,s,priorAt,fetch,readPage),true);assert.equal(s.hours[0].validTo,"2027-01-10");
    withGeometry(f);const before=structuredClone(s),invalid=structuredClone(s);
    assert.equal(telemarkVenue("no",f,s),key);
    if(key==="g"){
      await assert.rejects(collectTelemark(key,invalid,at,fetch,async key=>key==="school"?(await readPage(key)).replace("tirsdag 5.januar.","tirsdag 12.januar."):readPage(key)),/calendar changed/u);
      assert.deepEqual(invalid,before);
    }
    assert.equal(await collectTelemark(key,s,at,fetch,readPage),true);assert.equal(s.hours[0].validTo,"2027-01-31");
    assert.deepEqual(s.pools,before.pools);assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
    assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.admission,before.admission);
    assert.ok(hoursFor(s,s.hours[0],"2027-01-15").length>0);assert.equal(hoursFor(s,s.hours[0],"2027-02-01"),null);
    if(key==="g"){assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04"),[]);assert.ok(hoursFor(s,s.hours[0],"2027-01-06").length>0);assert.deepEqual(s.sources.hoursCalendar,{url:telemarkSchoolUrl,checkedAt:at});}
    else {assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);assert.ok(hoursFor(s,s.hours[0],"2027-01-02").length>0);}
    const later="2026-12-31T17:04:00Z";assert.equal(await collectTelemark(key,s,later,fetch,readPage),true);
  }
});

test("Kragerø exact nominal range leaves municipal January route and registry geometry intact",async()=>{
  const f=get(ids[0]),s=withGeometry(f);
  assert.equal(telemarkVenue("no",f,s),"k");
  Object.assign(s.pools[0],{temperatureRangeApproximate:[27,32],temperatureSource:{url:"https://www.visittelemark.info/kragero/ting-a-gjore/kragero-svommehall-p514183",checkedAt:"2027-01-01T13:19:19.141Z"}});
  const pools=structuredClone(s.pools),measurement=structuredClone(s.sources.poolMeasurements);
  assert.equal(telemarkVenue("no",f,s),"k");
  const seen=[];
  await refreshNordicCatalogue({...seed,cardThumbnails:undefined,facilities:[f]},{now:new Date("2027-01-01T13:47:00Z"),plan:(...args)=>seen.push(args)});
  assert.ok(seen.some(row=>row[0]===f.id&&row[1]==="venue"&&row[2]==="telemark"&&row[5]==="2027-01-31"));
  assert.deepEqual(s.pools,pools);assert.deepEqual(s.sources.poolMeasurements,measurement);
  for(const change of [p=>p[0].temperatureRangeApproximate=[27,33],p=>p[0].temperatureSource.url="https://other.invalid/",p=>p[0].length=50,p=>p.push({name:"Other",kind:"lap"}),p=>p[0].temperatureSource.checkedAt="2026-12-31T00:00:00Z"]){
    s.pools=structuredClone(pools);change(s.pools);assert.equal(telemarkVenue("no",f,s),undefined);
  }
  s.pools=structuredClone(pools);s.pools[0].temperatureSource.checkedAt="2027-01-02T00:00:00Z";
  assert.equal(telemarkVenue("no",f,s),"k");
  s.sources.poolMeasurements.url="https://other.invalid/";assert.equal(telemarkVenue("no",f,s),undefined);
  assert.equal(telemarkInEdition("2027-01-31T23:00:00Z"),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { exactReviewedDanish42Destination } from "../scripts/danish-42-identity.mjs";
import { hoursFor } from "../src/availability.ts";

const old="2026-12-10T12:00:00Z", proof="2026-12-11T12:00:00Z", now=new Date("2026-12-11T12:30:00Z");
const base=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const photo={url:"https://hellehallen.dk/wp-content/uploads/2024/12/helle-svoemmehal-svoemning-2.png",
  source:"https://hellehallen.dk/svoemmehal/",publisher:"Original independent cover",caption:"Independently checked cover",cover:true};
const offer={title:"Stilleaften",scope:"Særarrangement",url:"https://hellehallen.dk/svoemmehal/",checkedAt:old,prices:["80 kr"],terms:[]};
const ordinary={title:"Entré",scope:"Voksen offentlig",url:"https://hellehallen.dk/svoemmehal/",checkedAt:old,prices:["50 kr"],terms:[]};
const proofOffer={...ordinary,checkedAt:proof,prices:["55 kr"]};
function setup() {
  const snapshot={...base,cardThumbnails:undefined,facilities:[structuredClone(base.facilities.find(f=>f.id==="dk-helle-hallen"))]};
  const f=snapshot.facilities[0], s=f.sections[0];
  s.sources.hours={...s.sources.hours,checkedAt:old};
  s.admission=[offer,ordinary];
  s.photos=[photo];
  const reviewedSeed=structuredClone(snapshot), r=reviewedSeed.facilities[0].sections[0];
  r.sources.hours={...r.sources.hours,checkedAt:proof};
  r.admission=[proofOffer];
  return {snapshot,reviewedSeed,f,s,r};
}
const run=(snapshot,reviewedSeed)=>refreshNordicCatalogue(snapshot,{now,reviewedSeed,canStartSource:()=>false,report(){}});
test("Danish cohort seed offers merge per exact source and tariff scope; gallery only appends after proof",async()=>{
  const {snapshot,reviewedSeed,r}=setup();
  r.admission.push({...proofOffer,scope:"Not yet effective",checkedAt:"2026-12-12T12:00:00Z"});
  r.admission.push({...proofOffer,scope:"Unverified",prices:[]});
  const after=(await run(snapshot,reviewedSeed)).facilities[0].sections[0];
  assert.deepEqual(after.admission,[offer,proofOffer]);
  assert.deepEqual(after.photos[0],photo);
  assert.ok(after.photos.length>1);
  assert.ok(after.photos.slice(1).every(p=>!p.cover));
  assert.equal(after.sources.hours.checkedAt,proof);
});

test("Danish cohort rejects either partial identity remap and transplanted section galleries",async()=>{
  for (const changes of ["old-name","old-address","wrong-parent","moved"]){
    const {snapshot,reviewedSeed,f,s}=setup();
    if(changes==="wrong-parent"){
      f.id="dk-other-parent";
      reviewedSeed.facilities[0].id=f.id;
    } else if(changes==="moved"){
      s.location=[55.66,11.44];
    } else {
      f.operator="Other operator";
      s.website="https://example.com/replacement-venue";
      s.location=[55.66,11.44];
      s.reservationOnly=true;
      s.pools=[{name:"Replacement 12 m basin",length:12}];
      if(changes==="old-name")s.address="Other address 11, 9999 Other Town";
      else {f.name="Other venue";s.name="Other venue";}
    }
    const reviewed=reviewedSeed.facilities[0];
    assert.equal(exactReviewedDanish42Destination(reviewed,reviewed.sections[0],f,s),false,changes);
    const out=await run(snapshot,reviewedSeed);
    assert.deepEqual(out.facilities,snapshot.facilities,changes);
  }
  const {snapshot}=setup();
  assert.deepEqual((await run(snapshot,undefined)).facilities,snapshot.facilities);
});

test("Danish verified closure beats same-key unconfirmed and clips partially overlapping ranges",async()=>{
  const known={from:"2026-12-24",to:"2026-12-26",kind:"swim",intervals:[]};
  for(const incoming of [
    {...known,intervals:undefined,unconfirmed:true},
    {from:"2026-12-23",to:"2026-12-28",kind:"swim",unconfirmed:true},
    {from:"2026-12-23",to:"2026-12-28",kind:"swim",intervals:[{start:600,end:720}]},
  ]){
    const {snapshot,reviewedSeed,s,r}=setup();
    s.exceptions=[known];
    const otherScope={from:"2026-12-24",to:"2026-12-26",kind:"entry",unconfirmed:true};
    r.exceptions=[incoming,otherScope];
    const out=(await run(snapshot,reviewedSeed)).facilities[0].sections[0];
    assert.deepEqual(out.exceptions.filter(e=>e.intervals?.length===0),[known]);
    assert.ok(out.exceptions.some(e=>e.kind==="entry"&&e.unconfirmed));
    const swim=out.hours.find(h=>h.kind==="swim");
    for(const date of ["2026-12-24","2026-12-25","2026-12-26"])assert.deepEqual(hoursFor(out,swim,date),[]);
    if (incoming.from!==known.from){
      assert.deepEqual(out.exceptions.filter(x=>x.kind==="swim"&&x.intervals?.length!==0).map(x=>[x.from,x.to]),
        [["2026-12-23","2026-12-23"],["2026-12-27","2026-12-28"]]);
    }
  }
});

test("a broad unknown remains unknown for other programmes beside a scoped closure",async()=>{
  const {snapshot,reviewedSeed,s,r}=setup();
  const day="2026-12-24", A="Programme A", B="Programme B";
  const prototype=r.hours.find(h=>h.kind==="swim");
  const closure={from:day,to:day,kind:"swim",label:A,intervals:[]};
  const programmes=[A,B].map(label=>({...prototype,label,week:Array(7).fill([{start:600,end:720}])}));
  s.hours=structuredClone(programmes);
  r.hours=structuredClone(programmes);
  s.exceptions=[closure];
  r.exceptions=[{from:day,to:day,unconfirmed:true}];
  const out=(await run(snapshot,reviewedSeed)).facilities[0].sections[0];
  assert.ok(out.exceptions.some(e=>e.label===A&&e.intervals?.length===0));
  assert.ok(out.exceptions.some(e=>e.label===B&&e.kind==="swim"&&e.unconfirmed));
  assert.deepEqual(hoursFor(out,out.hours[0],day),[]);
  assert.equal(hoursFor(out,out.hours[1],day),null);
  assert.deepEqual(hoursFor(out,out.hours[1],"2026-12-23"),[{start:600,end:720}]);
});

test("new reviewed hours cannot overwrite independently scoped visit from a newer source",async()=>{
  const {snapshot,reviewedSeed,s,r}=setup();
  const independent={url:"https://hellehallen.dk/svoemmehal/",checkedAt:"2026-12-11T12:15:00Z"};
  s.sources.visit=independent;
  s.visit={notes:["Independently checked current safety rule."],links:[{title:"Current rule",url:independent.url}]};
  r.sources.visit={url:"https://hellehallen.dk/svoemmehal/",checkedAt:"2026-12-11T11:00:00Z"};
  r.visit={notes:["Older unconnected note."],links:[]};
  const out=(await run(snapshot,reviewedSeed)).facilities[0].sections[0];
  assert.equal(out.sources.hours.checkedAt,proof);
  assert.deepEqual(out.sources.visit,independent);
  assert.deepEqual(out.visit,s.visit);
});

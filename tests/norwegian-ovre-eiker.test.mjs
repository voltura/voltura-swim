import { assertNorwegianReplay } from "./helpers/norwegian-replay.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { applyOvreEikerHours, ovreEikerSources as src, ovreEikerVenue } from "../scripts/norwegian-ovre-eiker.mjs";

const ids=["no-hokksund-svommehall","no-vestfossen-folkebad"];
const fixture=Object.fromEntries(await Promise.all(["venue","hs","vs"].map(async key=>
  [src[key],await readFile(new URL("./fixtures/ovre-eiker-"+key+".html",import.meta.url),"utf8")])));
const local=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T12:40:00Z");
const next=new Date("2026-12-11T12:51:00Z");
const school={
  h:{index:fixture[src.hs],digest:"4989060f5690f7a2c9e54507333261b1fff180b255a66ffe49ce5f38d53869d0"},
  v:{index:fixture[src.vs],digest:"eb31ae71d461cdb8739ca81bb2b874a9002decdd103b9e0dc58590c2c7c2a661"},
};
const facility=(catalog,id)=>catalog.facilities.find(f=>f.id===id);
const section=(catalog,id)=>facility(catalog,id).sections[0];
function seed() {
  const x=structuredClone(local);
  x.facilities=x.facilities.filter(f=>ids.includes(f.id));
  delete x.cardThumbnails;
  return x;
}
function replay(base,now,updates={},native={}) {
  const logs=[],calls=[];
  return refreshNordicCatalogue(base,{
    now,report:message=>logs.push(message),download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input),body=updates[url]??native[url]??fixture[url];
      calls.push(url);
      if(body===undefined||typeof body==="number") return new Response("",{status:body??404});
      return new Response(body,{headers:{"content-type":url===src.hp||url===src.vp?"application/pdf":"text/html"}});
    },
  }).then(result=>({result,logs,calls}));
}
const bounds=r=>r?.map(({start,end,restricted})=>[start,end,!!restricted]);
const water=(s,date)=>bounds(hoursFor(s,s.hours[0],date));
const gate=(s,date)=>hoursFor(s,s.hours[1],date);

test("two scoped programmes and factual separation; only exact school holiday after uncertain boundary",async()=>{
  const base=seed(),{result,logs,calls}=await replay(base,at);
  const h=section(result,ids[0]),v=section(result,ids[1]);
  assert.equal(calls.filter(url=>url===src.venue).length,1);
  assert.equal(logs.filter(log=>log.includes("school calendar unavailable")).length,2);
  assert.equal(h.amenities.accessible.available,true);
  assert.equal(v.amenities.accessible,undefined);
  assert.deepEqual(h.pools.map(p=>[p.length,p.temperature]),[[25,[27,27]],[undefined,[32,32]]]);
  assert.deepEqual(v.pools.map(p=>[p.length,p.temperature]),[[16.5,[28,28]]]);
  assert.match(h.visit.notes.join(" "),/Heisen går til tribunen/);
  assert.match(h.visit.notes.join(" "),/150 kr/);
  assert.match(v.visit.notes.join(" "),/100 kr/);
  for(const [id,s] of [["h",h],["v",v]]) {
    assert.deepEqual(s.photos,section(base,s.id).photos);
    assert.deepEqual(s.hours,[]);
    assert.equal(applyOvreEikerHours(id,fixture[src.venue],school[id],s,at.toISOString()),true);
    assert.deepEqual(s.sources.hoursSupplement,{url:src[id+"p"],checkedAt:at.toISOString()});
    const plan={date:"2026-12-15",minute:920,duration:20,length:25};
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,plan),[]);
    assert.notEqual(availability(facility(result,s.id),at,true,[s],plan).kind,"open");
    assert.ok(s.hours[0].facilityOnly);
    for(const date of ["2026-12-19","2026-12-20","2027-01-11","2027-05-01"]) assert.equal(water(s,date),undefined,date);
    for(const date of ["2026-12-21","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-03"]) {
      assert.deepEqual(water(s,date),[],date);
      assert.deepEqual(gate(s,date),[],date);
    }
  }
  assert.deepEqual(water(h,"2026-12-15"),[[360,480,false],[870,1110,false],[1110,1230,true]]);
  assert.equal(gate(h,"2026-12-15"),null);
  assert.deepEqual(water(h,"2027-01-05"),[[360,480,false],[870,1110,false],[1110,1230,true]]);
  assert.deepEqual(water(v,"2027-01-04"),[[1050,1260,false]]);
  assert.equal(gate(v,"2027-01-04"),null);
});

test("scoped detached school records, renamed venues, location remaps and independently sourced closures",()=>{
  const html=fixture[src.venue];
  for(const [key,id] of [["h",ids[0]],["v",ids[1]]]) {
    const base=seed(),f=facility(base,id),s=f.sections[0];
    assert.equal(ovreEikerVenue("no",f,s),key);
    const wrong=structuredClone(f);
    wrong.sections[0].location=[59,12];
    assert.equal(ovreEikerVenue("no",wrong,wrong.sections[0]),undefined);
    f.name="Replacement aquatics";
    assert.equal(ovreEikerVenue("no",f,s),undefined);
    f.name=s.name;
    s.name="Other pool";
    assert.equal(ovreEikerVenue("no",f,s),undefined);
    s.name=f.name;
    s.sources.hours={url:"https://example.test/other",checkedAt:""};
    assert.equal(ovreEikerVenue("no",f,s),undefined);
    assert.equal(applyOvreEikerHours(key,html,school[key],s,at.toISOString()),false);
    s.sources.hours={url:src.venue,checkedAt:""};
    const detached=school[key].index.replace(src[key+"p"],"https://ovre-eiker.kommune.no/_f/replacement-plan.pdf");
    assert.notEqual(detached,school[key].index);
    assert.throws(()=>applyOvreEikerHours(key,html,{...school[key],index:detached},s,at.toISOString()));
    assert.throws(()=>applyOvreEikerHours(key,html,{...school[key],digest:"changed"},s,at.toISOString()));
    assert.equal(applyOvreEikerHours(key,html,school[key],s,at.toISOString()),true);
    s.exceptions.push({kind:"swim",from:"2026-12-18",to:"2026-12-18",intervals:[]});
    const end=structuredClone(s);
    assert.equal(applyOvreEikerHours(key,html,school[key],s,next.toISOString()),false);
    assert.deepEqual(s,end);
  }
});

test("opt-in exact public immutable plus shared venue source and independent active school site/PDF pairs",{
  skip:!process.env.OVRE_EIKER_LIVE_REPLAY,
},async()=>{
  const baseUrl="https://voltura.se/swim/data/no/";
  const get=async url=>{
    const response=await fetch(url);
    assert.equal(response.status,200,url);
    return response;
  };
  const release=process.env.OVRE_EIKER_REPLAY_RELEASE ?? (await (await get(baseUrl+"current.v1.json")).json()).release;
  assert.match(release,/^\d{8}T\d{9}Z$/u);
  const base=await (await get(baseUrl+"releases/"+release+"/catalog.v1.json")).json();
  assertNorwegianReplay(base);
  const docs=Object.fromEntries(await Promise.all(["venue","hs","hp","vs","vp"].map(async key=>{
    const response=await get(src[key]);
    return [src[key],key.endsWith("p")?new Uint8Array(await response.arrayBuffer()):await response.text()];
  })));
  const {result:first,logs,calls}=await replay(base,at,{},docs);
  assert.equal(calls.filter(url=>url===src.venue).length,1);
  assert.deepEqual(logs.filter(log=>ids.some(id=>log.startsWith(id))),[]);
  assert.deepEqual(first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(base.facilities[i])).map(f=>f.id).sort(),ids);
  for(const id of ids) {
    assert.deepEqual(section(base,id).photos,section(first,id).photos);
    assert.equal(section(first,id).sources.hours.checkedAt,at.toISOString());
  }
  for(const [id,sibling,key,update] of [
    [ids[0],ids[1],"venue",docs[src.venue].replace(/<\/main>/u,"</main><aside role=alert><h2>Nye Hokksund svømmehall – 18. desember</h2><p>Stengt hele dagen.</p></aside>")],
    [ids[1],ids[0],"venue",docs[src.venue].replace(/<\/main>/u,"<section><div><h2>Vestfossen folkebad 18.12.</h2></div><div>Ingen publikumsbading.</div></section></main>")],
    [ids[0],ids[1],"hs",docs[src.hs].replace(src.hp,"https://ovre-eiker.kommune.no/_f/ny-skoleplan.pdf")],
    [ids[1],ids[0],"vs",docs[src.vs].replace(src.vp,"https://ovre-eiker.kommune.no/_f/ny-skoleplan.pdf")],
    [ids[0],ids[1],"hp",new Uint8Array([37,80,68,70])],
    [ids[1],ids[0],"vp",new Uint8Array([37,80,68,70])],
  ]) {
    assert.notDeepEqual(update,docs[src[key]]);
    const {result}=await replay(first,next,{[src[key]]:update},docs);
    assert.deepEqual(facility(result,id),facility(first,id),key);
    assert.equal(section(result,sibling).sources.hours.checkedAt,next.toISOString(),key);
  }
  for(const [id,sibling] of [[ids[0],ids[1]],[ids[1],ids[0]]]) {
    for(const mutate of [
      f=>{f.name="Other pool";},
      f=>{f.sections[0].name="Other pool";},
      f=>{f.sections[0].location=[59,12];},
      f=>{f.sections[0].exceptions.push({kind:"swim",from:"2026-12-18",to:"2026-12-18",intervals:[]});},
    ]) {
      const prior=structuredClone(first),f=facility(prior,id);
      mutate(f);
      const {result}=await replay(prior,next,{},docs);
      assert.deepEqual(facility(result,id),f);
      assert.equal(section(result,sibling).sources.hours.checkedAt,next.toISOString());
    }
  }
  for(const alert of [
    docs[src.venue].replace(/<\/main>/u,"<section><h2>18. desember</h2><p>Begge svømmehallene holder stengt.</p></section></main>"),
    docs[src.venue].replace(/<\/main>/u,"<aside><h2>Vestfossen folkebad</h2><p>Begge svømmehallene holder stengt.</p></aside></main>"),
    docs[src.venue].replace(/<\/main>/u,"</main><aside role=alert><h3>Vestfossen folkebad</h3><div><p>De to badene holder stengt hele dagen fredag 18. desember.</p></div></aside>"),
    docs[src.venue].replace(/<\/main>/u,"</main><aside role=alert><h3>Nye Hokksund svømmehall</h3><div><p>De to badene holder stengt hele dagen fredag 18. desember.</p></div></aside>"),
    docs[src.venue].replace(/<\/main>/u,"</main><aside role=alert><h3>Vestfossen folkebad</h3><div><p>Badene holder stengt hele dagen fredag 18. desember.</p></div></aside>"),
    docs[src.venue].replace("Stengt i skolens sommer- og juleferie.","Stengt i skolens sommer- og juleferie. Begge svømmehallene holder også stengt 18. desember."),
  ]) {
    assert.notEqual(alert,docs[src.venue]);
    const uncertain=await replay(first,next,{[src.venue]:alert},docs);
    for(const id of ids) assert.deepEqual(facility(uncertain.result,id),facility(first,id));
  }
});

test("Both current school pages retain the same 2026/27 PDF while adding the next school year",async()=>{
  for(const [key,id] of [["h",ids[0]],["v",ids[1]]]){
    const f=facility(seed(),id),s=f.sections[0];
    const current=await readFile(new URL("./fixtures/ovre-eiker-"+key+"s-2026-12-31.html",import.meta.url),"utf8");
    const old="2026-12-18T08:45:11.777Z",now="2026-12-31T02:05:00Z";
    assert.equal(applyOvreEikerHours(key,fixture[src.venue],school[key],s,old),true);
    assert.equal(water(s,"2027-01-15"),undefined);
    assert.throws(()=>applyOvreEikerHours(key,fixture[src.venue],{...school[key],index:current.replace("4. januar","5. januar")},s,now));
    assert.equal(applyOvreEikerHours(key,fixture[src.venue],{...school[key],index:current},s,now),true);
    assert.equal(s.sources.hours.checkedAt,now);
    assert.equal(s.hours[0].validTo,"2027-01-31");
    assert.deepEqual(water(s,"2027-01-01"),[]);
    assert.deepEqual(water(s,"2027-01-15"),key==="h"?[[360,480,false],[870,1230,false]]:[[1050,1260,false]]);
    assert.equal(gate(s,"2027-01-15"),null);
    assert.equal(water(s,"2027-02-01"),undefined);
    const later="2027-01-15T10:00:00Z";
    assert.equal(applyOvreEikerHours(key,fixture[src.venue],{...school[key],index:current},s,later),true);
    assert.equal(s.sources.hours.checkedAt,later);
  }
});

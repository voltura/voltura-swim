import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { ryfylkeSources } from "../scripts/norwegian-ryfylke-holiday.mjs";

const ids=["no-saudahallen","no-suldal-bad"];
const liveReplay=Boolean(process.env.RYFYLKE_LIVE_REPLAY);
const fixture=Object.fromEntries(await Promise.all(["sa","sg","sp","su","sh","sf","st"].map(async key=>{
  if(key==="sp") {
    if(!liveReplay) return [key,Buffer.from("not the reviewed image")];
    const poster=await fetch(ryfylkeSources.sp);
    assert.equal(poster.status,200);
    return [key,Buffer.from(await poster.arrayBuffer())];
  }
  const data=await readFile(new URL("./fixtures/ryfylke-"+key+".html",import.meta.url),"utf8");
  return [key,data];
})));
const local=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T12:05:00Z");
const next=new Date("2026-12-11T12:10:00Z");
const facility=(catalog,id)=>catalog.facilities.find(f=>f.id===id);
const section=(catalog,id)=>facility(catalog,id).sections[0];
function seed(base=local) {
  const x=structuredClone(base);
  x.facilities=x.facilities.filter(f=>ids.includes(f.id));
  delete x.cardThumbnails;
  return x;
}
function replay(x,bodies={},now=at) {
  const diagnostics=[];
  return refreshNordicCatalogue(x,{now,report:message=>diagnostics.push(message),fetchImpl:async input=>{
    const key=Object.keys(ryfylkeSources).find(k=>ryfylkeSources[k]===String(input));
    assert.ok(key,String(input));
    const data=bodies[key]??fixture[key];
    return typeof data==="number"?new Response("unavailable",{status:data}):
      new Response(data,{headers:{"content-type":key==="sp"?"image/png":"text/html"}});
  }}).then(result=>({result,diagnostics}));
}
const bounds=r=>r?.map(({start,end,restricted})=>[start,end,!!restricted]);
const water=(s,date)=>bounds(hoursFor(s,s.hours[0],date));
const gate=(s,date)=>hoursFor(s,s.hours[1],date);

test("exact public scope, holidays, no assumed last entry or timed lap length",{skip:!liveReplay},async()=>{
  const base=seed(),{result,diagnostics}=await replay(base);
  assert.deepEqual(diagnostics,[]);
  const sa=section(result,ids[0]),su=section(result,ids[1]);
  assert.equal(sa.sources.hours.checkedAt,at.toISOString());
  assert.equal(su.sources.hours.checkedAt,at.toISOString());
  for(const s of [sa,su]) {
    assert.equal(s.hours[0].facilityOnly,true);
    assert.equal(s.hours[0].poolLength,undefined);
    assert.equal(s.hours[0].poolName,undefined);
    assert.deepEqual(s.photos,section(base,s.id).photos);
    for(const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
      assert.deepEqual(water(s,date),[],date);
      assert.deepEqual(gate(s,date),[],date);
    }
    const plan={date:"2026-12-29",minute:1020,duration:20,length:25};
    assert.equal(gate(s,plan.date),null);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,plan),[]);
    assert.equal(availability(facility(result,s.id),at,true,[s],plan).kind,"unconfirmed");
  }
  assert.deepEqual(water(sa,"2026-12-21"),[[405,465,false],[1020,1125,false],[1140,1260,true]]);
  assert.deepEqual(water(sa,"2026-12-22"),[[1020,1125,false],[1140,1260,true]]);
  assert.deepEqual(water(sa,"2026-12-23"),[[405,465,false]]);
  assert.deepEqual(water(sa,"2026-12-27"),[[780,1020,false]]);
  assert.deepEqual(water(sa,"2026-12-29"),[[960,1200,false]]);
  assert.deepEqual(water(sa,"2027-01-02"),[[660,720,true],[780,1020,false]]);
  assert.deepEqual(water(sa,"2027-01-03"),[]);
  assert.equal(water(sa,"2027-01-04"),undefined);
  assert.equal(water(su,"2026-12-16"),undefined);
  assert.deepEqual(water(su,"2026-12-21"),[[540,660,true]]);
  assert.deepEqual(water(su,"2026-12-22"),[]);
  assert.deepEqual(water(su,"2026-12-29"),[[720,1050,false]]);
  assert.equal(water(su,"2027-01-02"),undefined);
  assert.equal(sa.amenities.accessible.available,true);
  assert.equal(su.amenities.hotTub.available,true);
  assert.equal(su.pools[0].length,25);
  assert.equal(su.pools[0].lanes,6);
  assert.match(su.visit.notes.join(" "),/rullestolrampe/);
  assert.match(su.visit.notes.join(" "),/185 kr i 2026/);
  assert.ok(sa.visit.links.some(x=>x.url.endsWith("/IMG_8610.jpg")));
  assert.ok(su.visit.links.some(x=>x.url.endsWith("/1Z7A8472.jpg")));
  assert.strictEqual(sa.admission,undefined);
  assert.strictEqual(su.admission,undefined);
});

test("visible date/banner/photo conflicts, image change or failure preserve target programme and healthy sibling",{skip:!liveReplay},async()=>{
  const {result:last}=await replay(seed());
  const cases=[
    ["sa","sa",fixture.sa.replace(/<\/main>/u,"<section><div><h2>27. desember</h2></div><div>Stengt hele dagen.</div></section></main>")],
    ["sa","sa",fixture.sa.replace(/<\/main>/u,"</main><div role=alert>Saudahallen er stengt inntil vidare.</div>")],
    ["sa","sa",fixture.sa.replace(/<\/main>/u,"<div><img src=\"https://saudahallen.no/ny-juleplakat.png\"></div></main>")],
    ["sa","sa",fixture.sa.replace("274x300.png","274x301.png")],
    ["sa","sp",Buffer.concat([fixture.sp,Buffer.from("x")])],
    ["sa","sp",404],
    ["su","su",fixture.su.replace(/<\/body>/u,"<p>Suldal Bad er stengt inntil vidare.</p></body>")],
    ["su","sh",fixture.sh.replace(/<\/body>/u,"<aside><h3>27.12.</h3><div>Stengt heile dagen.</div></aside></body>")],
    ["su","sh",404],
  ];
  for(const [target,key,data] of cases) {
    assert.notDeepEqual(data,fixture[key]);
    const id=ids[target==="sa"?0:1],sib=ids[target==="sa"?1:0];
    const {result,diagnostics}=await replay(last,{[key]:data},next);
    assert.ok(diagnostics.some(x=>x.startsWith(id+" hours:")),diagnostics.join("\n"));
    assert.deepEqual(facility(result,id),facility(last,id),key);
    assert.equal(section(result,sib).sources.hours.checkedAt,next.toISOString(),key);
  }
  const hidden=fixture.sa.replace(/<\/main>/u,"<section style=\"display:none\"><h2>Romjul</h2><p>Stengt</p></section></main>");
  const {result}=await replay(last,{sa:hidden},next);
  assert.equal(section(result,ids[0]).sources.hours.checkedAt,next.toISOString());
});

test("incompatible venue identities, non-owned programme and future compatible facts remain untouched",{skip:!liveReplay},async()=>{
  const blank=seed();
  for(const f of blank.facilities) f.operator="Replacement company";
  assert.deepEqual((await replay(blank)).result,blank);
  const {result:last}=await replay(seed());
  for(const id of ids) {
    const s=section(last,id);
    s.exceptions.find(r=>r.kind==="swim").intervals=[];
    s.exceptions.find(r=>r.kind==="entry").unconfirmed=undefined;
    s.exceptions.find(r=>r.kind==="entry").intervals=[];
    s.visit.notes.push("Separate verified visitor note.");
    s.sources.visit={...s.sources.visit,checkedAt:"2026-12-12T12:05:00Z"};
  }
  const {result}=await replay(last,{},next);
  assert.deepEqual(result,last);
  const newer=seed();
  for(const id of ids) {
    const s=section(newer,id);
    s.sources.hours={url:s.sources.hours.url,checkedAt:"2026-12-12T12:05:00Z"};
    s.exceptions=[{from:"2026-12-22",to:"2026-12-22",kind:"swim",intervals:[]}];
    s.pools=[{name:"Independently reviewed"}];
  }
  const refreshed=(await replay(newer,{},next)).result;
  for(const id of ids) {
    for(const key of ["hours","exceptions","pools","photos"]) assert.deepEqual(section(refreshed,id)[key],section(newer,id)[key]);
    assert.deepEqual(section(refreshed,id).sources.hours,section(newer,id).sources.hours);
  }
});

test("bad visitor-only evidence cannot overwrite a reviewed visit section or impede hours",{skip:!liveReplay},async()=>{
  const {result:last}=await replay(seed());
  const bad=fixture.sf.replace(/<\/body>/u,"<aside role=alert>Terapibassenget og rampa er permanent fjerna.</aside></body>");
  const {result,diagnostics}=await replay(last,{sf:bad},next);
  assert.ok(diagnostics.some(x=>x.startsWith(ids[1]+" visitor facts:")));
  for(const key of ["visit","pools","photos","amenities"]) assert.deepEqual(section(result,ids[1])[key],section(last,ids[1])[key]);
  for(const id of ids) assert.equal(section(result,id).sources.hours.checkedAt,next.toISOString());
});

test("offline: invalid Saudahallen bytes cannot publish hours; Suldal remains independent",async()=>{
  const base=seed();
  const {result,diagnostics}=await replay(base,{sp:Buffer.from("changed")});
  const sa=section(result,ids[0]),su=section(result,ids[1]);
  assert.ok(diagnostics.some(x=>x.startsWith(ids[0]+" hours:")));
  assert.deepEqual(sa.pools,section(base,ids[0]).pools);
  assert.deepEqual(sa.hours,[]);
  assert.deepEqual(sa.sources.hours,section(base,ids[0]).sources.hours);
  assert.deepEqual(water(su,"2026-12-29"),[[720,1050,false]]);
  assert.equal(gate(su,"2026-12-29"),null);
  assert.deepEqual(water(su,"2026-12-24"),[]);
  assert.equal(su.pools[0].length,25);
  assert.deepEqual(sa.photos,section(base,ids[0]).photos);
  const conflict=fixture.sh.replace(/<\/body>/u,"<aside><h3>29. desember</h3><div>Stengt heile dagen.</div></aside></body>");
  const nextRun=await replay(result,{sh:conflict,sp:404},next);
  assert.deepEqual(section(nextRun.result,ids[1]),su);
  assert.ok(nextRun.diagnostics.some(x=>x.startsWith(ids[1]+" hours:")));
});

// Opt-in because CI must not need the operator sites. Uses one pinned public
// immutable release and today's native source responses, never writes remote.
test("actual immutable NO with native source replay and independent failure",{
  skip:!liveReplay,
},async()=>{
  const root="https://voltura.se/swim/data/no/";
  const release="20261211T104838547Z";
  const get=async url=>{
    const response=await fetch(url);
    assert.equal(response.status,200,url);
    return response;
  };
  const live=await (await get(root+"releases/"+release+"/catalog.v1.json")).json();
  assert.equal(live.facilities.length,216);
  const documents=new Map(await Promise.all(Object.entries(ryfylkeSources).map(async ([key,url])=>{
    const response=await get(url);
    return [url,{
      body:key==="sp"?new Uint8Array(await response.arrayBuffer()):await response.text(),
      contentType:response.headers.get("content-type"),
    }];
  })));
  const run=(snapshot,now,updates={})=>refreshNordicCatalogue(snapshot,{
    now,report(){},download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input), value=documents.get(url);
      return value?
        new Response(updates[url]??value.body,{headers:{"content-type":value.contentType}}):new Response("",{status:404});
    },
  });
  const first=await run(live,at);
  const changed=first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(live.facilities[i])).map(f=>f.id).sort();
  assert.deepEqual(changed,ids);
  for(const id of ids) {
    const s=section(first,id);
    assert.equal(s.sources.hours.checkedAt,at.toISOString(),id);
    assert.deepEqual(s.photos,section(live,id).photos,id);
    assert.equal(availability(facility(first,id),at,true,[s],{date:"2026-12-29",minute:1020,duration:20,length:25}).kind,"unconfirmed");
    for(const link of s.visit.links.filter(item=>item.title.includes("foto av"))) {
      const result=await fetch(link.url,{method:"HEAD"});
      assert.equal(result.status,200,link.url);
      assert.match(result.headers.get("content-type"),/^image\//u);
    }
  }
  for(const [id,sibling,key,change] of [
    [ids[0],ids[1],"sa",value=>value.replace(/<\/main>/u,"</main><section><h2>27. desember</h2><p>Badet er stengt.</p></section>")],
    [ids[0],ids[1],"sp",()=>Uint8Array.of(1,2,3)],
    [ids[1],ids[0],"su",value=>value.replace(/<\/body>/u,"<aside><h3>Ny driftsmelding</h3>Suldal Bad er stengt inntil vidare.</aside></body>")],
    [ids[1],ids[0],"sh",value=>value.replace(/<\/body>/u,"<section><div><h2>27.12.</h2></div><div>Stengt heile dagen.</div></section></body>")],
  ]) {
    const url=ryfylkeSources[key];
    const value=documents.get(url).body,update=change(value);
    assert.notDeepEqual(update,value,key);
    const second=await run(first,next,{[url]:update});
    assert.deepEqual(facility(second,id),facility(first,id),key);
    assert.equal(section(second,sibling).sources.hours.checkedAt,next.toISOString(),key);
  }
});

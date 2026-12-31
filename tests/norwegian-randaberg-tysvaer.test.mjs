import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { randabergTysvaerSources as src } from "../scripts/norwegian-randaberg-tysvaer.mjs";

const ids=["no-randaberghallen","no-tysvaertunet-badeanlegg"];
const fixture=Object.fromEntries(await Promise.all(Object.keys(src).map(async key=>
  [src[key],await readFile(new URL("./fixtures/randaberg-tysvaer-"+key+".html",import.meta.url),"utf8")])));
const local=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T12:20:00Z");
const next=new Date("2026-12-11T12:35:00Z");
const facility=(catalog,id)=>catalog.facilities.find(f=>f.id===id);
const section=(catalog,id)=>facility(catalog,id).sections[0];
function seed() {
  const x=structuredClone(local);
  x.facilities=x.facilities.filter(f=>ids.includes(f.id));
  // Start with the independent gallery update in place so the hours
  // replay still has to preserve every photo and the full last-good record.
  applyReviewedPhotos(x.facilities);
  delete x.cardThumbnails;
  return x;
}
function replay(base,now,updates={},native={}) {
  const logs=[];
  return refreshNordicCatalogue(base,{
    now,report:message=>logs.push(message),download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input),body=updates[url]??native[url]??fixture[url];
      if(body===undefined||typeof body==="number") return new Response("",{status:body??404});
      return new Response(body,{headers:{"content-type":"text/html"}});
    },
  }).then(result=>({result,logs}));
}
const bounds=r=>r?.map(({start,end,restricted})=>[start,end,!!restricted]);
const water=(s,date)=>bounds(hoursFor(s,s.hours[0],date));
const gate=(s,date)=>hoursFor(s,s.hours[1],date);

test("only dated Christmas editions; annual conflicting line and January typo cannot set dates",async()=>{
  const base=seed(),{result,logs}=await replay(base,at);
  const r=section(result,ids[0]),t=section(result,ids[1]);
  assert.deepEqual(logs,[]);
  for(const s of [r,t]) {
    assert.equal(s.sources.hours.checkedAt,at.toISOString());
    assert.equal(s.hours[0].facilityOnly,true);
    assert.deepEqual(s.photos,section(base,s.id).photos);
    for(const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31"]) assert.deepEqual(water(s,date),[],date);
    for(const date of ["2026-12-19","2027-01-04","2027-06-01"]) assert.equal(water(s,date),undefined,date);
    const plan={date:"2026-12-29",minute:800,duration:20,length:25};
    assert.notEqual(availability(facility(result,s.id),at,true,[s],plan).kind,"open");
    if(s.id===ids[0]) assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,plan),[]);
  }
  assert.equal(availability(facility(result,ids[1]),at,true,[t],{date:"2027-01-03",minute:800}).kind,"unconfirmed");
  assert.notEqual(availability(facility(result,ids[1]),at,true,[t],{date:"2026-12-29",minute:800}).kind,"open");
  assert.equal(t.reservationOnly,true);
  assert.deepEqual(t.booking,section(base,ids[1]).booking);
  assert.deepEqual(t.sources.hoursSupplement,{url:src.tb,checkedAt:at.toISOString()});
  assert.equal(water(t,"2027-01-03"),undefined);
  assert.deepEqual(water(t,"2026-12-23"),[[390,690,false],[690,1080,false]]);
  assert.deepEqual(water(t,"2027-01-01"),[[660,1080,false]]);
  assert.deepEqual(water(r,"2026-12-23"),[[380,480,true],[480,570,false],[570,630,true],[660,840,false],[1020,1170,false],[1170,1245,true]]);
  assert.deepEqual(water(r,"2026-12-29"),[[660,1125,false]]);
  assert.equal(gate(r,"2026-12-29"),null);
  assert.deepEqual(water(r,"2027-01-01"),[]);
  assert.deepEqual(water(r,"2027-01-03"),[[600,900,false],[900,945,false]]);
  assert.match(hoursFor(r,r.hours[0],"2027-01-02")[0].note,/To baner reservert/);
  assert.equal(r.pools[0].temperatureApproximate,28);
  assert.deepEqual(t.pools[0].temperature,[30,30]);
  assert.match(r.visit.notes.join(" "),/18 år 70 kr/);
  assert.match(t.visit.notes.join(" "),/4 kr ekstra per billett/);
  assert.match(t.visit.notes.join(" "),/ingen sammenlignbar fast voksenpris/);
});

test("conflicting body notices and ownership fail closed, allowing healthy sibling",async()=>{
  const {result:last}=await replay(seed(),at);
  for(const [id,sibling,key,body] of [
    [ids[0],ids[1],"r",fixture[src.r].replace(/<\/main>/u,"</main><section><div><h2>27. desember</h2></div><div>Stengt hele dagen.</div></section>")],
    [ids[1],ids[0],"t",fixture[src.t].replace(/<\/main>/u,"</main><section><div><h2>27.12.</h2></div><p>Ingen bading.</p></section>")],
    [ids[1],ids[0],"tb",fixture[src.tb].replace(/<\/main>/u,"<section><p>Ny regel: drop-in uten bestilling.</p></section></main>")],
  ]) {
    assert.notEqual(body,fixture[src[key]]);
    const {result,logs}=await replay(last,next,{[src[key]]:body});
    assert.ok(logs.some(log=>log.startsWith(id+" hours:")),logs.join("\n"));
    assert.deepEqual(facility(result,id),facility(last,id));
    assert.equal(section(result,sibling).sources.hours.checkedAt,next.toISOString());
  }
  const hidden=fixture[src.r].replace(/<\/main>/u,'<aside hidden><h3>27. desember</h3><div>Stengt</div></aside></main>');
  const normal=await replay(last,next,{[src.r]:hidden});
  assert.equal(section(normal.result,ids[0]).sources.hours.checkedAt,next.toISOString());

  for(const [id,sibling] of [[ids[0],ids[1]],[ids[1],ids[0]]]) {
    const foreign=seed(),f=facility(foreign,id);
    f.sections[0].sources.hours={url:"https://example.test/other",checkedAt:""};
    const run=await replay(foreign,next);
    assert.deepEqual(facility(run.result,id),f);
    assert.equal(section(run.result,sibling).sources.hours.checkedAt,next.toISOString());
    const renamed=structuredClone(last),d=facility(renamed,id);
    d.sections[0].name="Replacement pool";
    assert.deepEqual(facility((await replay(renamed,next)).result,id),d);
    const different=structuredClone(last),s=section(different,id);
    s.exceptions.find(x=>x.kind==="swim").intervals=[];
    assert.deepEqual(facility((await replay(different,next)).result,id),facility(different,id));
  }
});

test("opt-in exact public immutable plus all native documents and independently healthy sibling",{
  skip:!process.env.RANDABERG_TYSVAER_LIVE_REPLAY,
},async()=>{
  const baseUrl="https://voltura.se/swim/data/no/";
  const get=async url=>{
    const response=await fetch(url);
    assert.equal(response.status,200,url);
    return response;
  };
  const release=process.env.RANDABERG_TYSVAER_REPLAY_RELEASE ?? (await (await get(baseUrl+"current.v1.json")).json()).release;
  assert.match(release,/^\d{8}T\d{9}Z$/u);
  const base=await (await get(baseUrl+"releases/"+release+"/catalog.v1.json")).json();
  assert.equal(base.market,"no");
  base.facilities=base.facilities.filter(f=>ids.includes(f.id));
  assert.equal(base.facilities.length,ids.length);
  delete base.cardThumbnails;
  applyReviewedPhotos(base.facilities);
  // Current immutable release and live authority pages must be checked
  // against the same current clock. Older editions are covered offline.
  const at=new Date(),next=new Date(+at+60000);
  const docs=Object.fromEntries(await Promise.all(Object.values(src).map(async url=>[url,await (await get(url)).text()])));
  const {result:first,logs}=await replay(base,at,{},docs);
  assert.deepEqual(logs.filter(log=>ids.some(id=>log.startsWith(id))),[]);
  const changed=first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(base.facilities[i])).map(f=>f.id).sort();
  assert.deepEqual(changed,ids);
  for(const id of ids) {
    assert.deepEqual(section(base,id).photos,section(first,id).photos);
    assert.equal(section(first,id).sources.hours.checkedAt,at.toISOString());
  }
  const assets=[
    "https://landsbyenrandaberg.no/wp-content/uploads/2024/07/Randaberghallen.jpg",
    "https://mff.dx.no/74539.jpg","https://mff.dx.no/129385.jpg",
  ];
  for(const url of assets) {
    const photo=await fetch(url,{method:"HEAD"});
    assert.equal(photo.status,200,url);
    assert.match(photo.headers.get("content-type"),/^image\//u);
  }
  for(const [id,sibling,key,update] of [
    [ids[0],ids[1],"r",docs[src.r].replace(/<\/main>/u,"</main><aside role=alert><h2>27. desember</h2><p>Stengt i hele dag.</p></aside>")],
    [ids[1],ids[0],"t",docs[src.t].replace(/<\/main>/u,"</main><section><h2>27.12.</h2><p>Ingen publikumsbading.</p></section>")],
    [ids[1],ids[0],"tb",docs[src.tb].replace(/<\/main>/u,"</main><aside role=alert>Forhåndsbestilling er ikke lenger nødvendig.</aside>")],
    [ids[1],ids[0],"t",docs[src.t].replace("https://tysvertunet.kulturhus.no/bad","https://tysvertunet.kulturhus.no/replacement")],
  ]) {
    assert.notDeepEqual(update,docs[src[key]]);
    const {result}=await replay(first,next,{[src[key]]:update},docs);
    assert.deepEqual(facility(result,id),facility(first,id));
    assert.equal(section(result,sibling).sources.hours.checkedAt,next.toISOString());
  }
});

test("Randaberg and Tysvær current December 31 sources extend January without accepting the contradictory dates",async()=>{
  const current=JSON.parse(await readFile(new URL("./fixtures/randaberg-tysvaer-2026-12-31/facilities.json",import.meta.url),"utf8"));
  const native={...fixture};
  for(const key of ["r","t"])native[src[key]]=await readFile(new URL("./fixtures/randaberg-tysvaer-2026-12-31/"+key+".html",import.meta.url),"utf8");
  const input={...seed(),facilities:current};
  const day=Date.parse("2026-12-31T00:00:00Z");
  const today=Array.from({length:48},(_,i)=>new Date(day+i*1800000)).find(t=>
    nordicReviewedArticles("no",facility(input,ids[0]),t.toISOString()).some(p=>p.url===src.r&&p.keys.includes("admission")));
  assert.ok(today,"independent tariff check must have a scheduled slot");
  // The hours replay intentionally has no separate filter download.
  // A failure in that due route must not abort the current timetable.
  const {result,logs}=await replay(input,today,{},native);
  assert.equal(logs.length,1);
  assert.ok(logs[0].startsWith("Randaberghallen · filters · " + src.r +
    " · Missing required official source page: " + src.r + " · "),logs[0]);
  const r=section(result,ids[0]),t=section(result,ids[1]),rRegular=r.hours.find(h=>h.validFrom==="2027-01-04"&&h.kind==="swim"),
    tRegular=t.hours.find(h=>h.validFrom==="2027-01-04"&&h.kind==="swim");
  assert.equal(r.sources.hours.checkedAt,today.toISOString());assert.equal(t.sources.hours.checkedAt,today.toISOString());
  assert.deepEqual(water(r,"2026-12-31"),[]);assert.deepEqual(water(t,"2026-12-31"),[]);
  assert.equal(water(t,"2027-01-03"),undefined);assert.equal(hoursFor(t,tRegular,"2027-01-03"),null);
  assert.deepEqual(bounds(hoursFor(r,rRegular,"2027-01-04")),[[1140,1200,false],[1200,1245,true]]);
  assert.deepEqual(bounds(hoursFor(r,rRegular,"2027-01-05")),[]);
  assert.deepEqual(bounds(hoursFor(r,rRegular,"2027-01-06")),[[380,480,true],[480,570,false],[570,630,true],[660,840,false],[1020,1170,false],[1170,1245,true]]);
  assert.deepEqual(bounds(hoursFor(r,rRegular,"2027-01-08")),[[900,1170,false],[1170,1245,true]]);
  assert.equal(hoursFor(r,rRegular,"2027-02-01"),null);assert.equal(hoursFor(t,tRegular,"2027-02-01"),null);
  const friday=hoursFor(t,tRegular,"2027-01-08");
  assert.deepEqual(friday.map(x=>[x.start,x.end,!!x.publicBookable]),[[390,690,true],[960,1110,true],[1110,1230,false]]);
  assert.ok(hoursFor(t,t.hours[0],"2027-01-02").every(x=>x.publicBookable&&x.restricted));
  assert.equal(availability(facility(result,ids[1]),today,true,[t],{date:"2027-01-02",minute:800}).kind,"booking");
  for(const s of [r,t]){
    assert.deepEqual(s.pools,section(input,s.id).pools);assert.deepEqual(s.photos,section(input,s.id).photos);
    assert.deepEqual(s.booking,section(input,s.id).booking);
  }
  const again=new Date(+today+10*60000);
  const rechecked=await replay(result,again,{},native);
  assert.equal(section(rechecked.result,ids[0]).sources.hours.checkedAt,again.toISOString());
  assert.equal(section(rechecked.result,ids[1]).sources.hours.checkedAt,again.toISOString());
  const old=await replay(result,again,{[src.r]:fixture[src.r]},native);
  assert.deepEqual(section(old.result,ids[0]).hours,r.hours);
  const conflicting=structuredClone(result);
  section(conflicting,ids[0]).exceptions.push({from:"2027-01-04",to:"2027-01-04",kind:"swim",intervals:[]});
  assert.deepEqual(section((await replay(conflicting,again,{},native)).result,ids[0]).hours,r.hours);
});

import { assertNorwegianReplay } from "./helpers/norwegian-replay.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { applyKarmoyBryneHours, karmoyBryneSources as src, karmoyBryneVenue } from "../scripts/norwegian-karmoy-bryne.mjs";

const ids=["no-bryne-svommehall","no-karmoyhallen"];
const [b,k,index]=await Promise.all(["b","k","school-index"].map(key=>readFile(new URL("./fixtures/karmoy-bryne-"+key+".html",import.meta.url),"utf8")));
const local=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T12:15:00Z");
const next=new Date("2026-12-11T12:20:00Z");
const schoolDigest="fdcd9418e1bfcaafc25b1bec992b69936314dbd2ec56506e04fad2ed6b3babbf";
const school={index,digest:schoolDigest};
const facility=(catalog,id)=>catalog.facilities.find(f=>f.id===id);
const section=(catalog,id)=>facility(catalog,id).sections[0];
function seed() {
  const x=structuredClone(local);
  x.facilities=x.facilities.filter(f=>ids.includes(f.id));
  delete x.cardThumbnails;
  return x;
}
function replay(base,now,updates={},native={}) {
  const logs=[];
  const baseBodies={[src.k]:k,[src.b]:b,[src.schoolIndex]:index,[src.school]:new Uint8Array([37,80,68,70]),...native};
  return refreshNordicCatalogue(base,{
    now,report:message=>logs.push(message),download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input),body=updates[url]??baseBodies[url];
      if(body===undefined||typeof body==="number") return new Response("",{status:body??404});
      return new Response(body,{headers:{"content-type":url===src.school?"application/pdf":"text/html"}});
    },
  }).then(result=>({result,logs}));
}
const bounds=r=>r?.map(({start,end,restricted})=>[start,end,!!restricted]);
const water=(s,date)=>bounds(hoursFor(s,s.hours[0],date));
const gate=(s,date)=>hoursFor(s,s.hours[1],date);

test("Karmøyhallen exact public windows with audience restrictions; Bryne authentic school-calendar requirement",async()=>{
  const base=seed(),{result,logs}=await replay(base,at);
  const karmoy=section(result,ids[1]), bryne=section(result,ids[0]);
  assert.equal(karmoy.sources.hours.checkedAt,at.toISOString());
  assert.deepEqual(water(karmoy,"2026-12-22"),[[420,480,false],[1020,1200,false],[1200,1320,true]]);
  assert.equal(water(karmoy,"2026-12-21"),undefined);
  assert.deepEqual(water(karmoy,"2026-12-19"),[[600,660,true],[660,960,false]]);
  assert.deepEqual(water(karmoy,"2026-12-24"),[]);
  assert.deepEqual(water(karmoy,"2026-12-27"),[[780,960,false]]);
  assert.deepEqual(water(karmoy,"2027-01-09"),[]);
  assert.deepEqual(water(karmoy,"2027-01-10"),[]);
  assert.deepEqual(water(karmoy,"2027-01-17"),[[780,960,false]]);
  assert.equal(water(karmoy,"2027-01-19"),undefined);
  assert.equal(gate(karmoy,"2026-12-22"),null);
  assert.equal(karmoy.hours[0].facilityOnly,true);
  assert.deepEqual(karmoy.pools.map(p=>[p.length,p.temperature,p.lanes]),[[25,undefined,undefined],[12.5,undefined,undefined]]);
  assert.equal(karmoy.amenities.hotTub.available,true);
  assert.deepEqual(karmoy.photos,section(base,ids[1]).photos);
  assert.match(karmoy.visit.notes.join(" "),/voksen 60 kr/);
  assert.ok(logs.some(message=>message.includes("Time school calendar changed")));
  assert.deepEqual(bryne.hours,[]);
  assert.equal(bryne.pools[0].temperatureSource.url,src.b);
  assert.deepEqual(bryne.pools[0].temperature,[27,27]);
  assert.deepEqual(bryne.photos,section(base,ids[0]).photos);
  assert.match(bryne.visit.notes.join(" "),/65 kr/);
  assert.equal(applyKarmoyBryneHours("b",b,school,bryne,at.toISOString()),true);
  assert.deepEqual(water(bryne,"2026-12-22"),[[1080,1140,true],[1140,1200,true]]);
  assert.equal(gate(bryne,"2026-12-22"),null);
  assert.deepEqual(water(bryne,"2026-12-23"),[]);
  assert.deepEqual(water(bryne,"2027-01-04"),[]);
  assert.equal(water(bryne,"2027-01-05"),undefined);
  for(const s of [bryne,karmoy]) {
    const plan={date:"2026-12-22",minute:1110,duration:20,length:25};
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,plan),[]);
    assert.notEqual(availability(facility(result,s.id),at,true,[s],plan).kind,"open");
    assert.deepEqual(s.admission,section(local,s.id).admission);
  }
});

test("visible broad body notice and changed Bryne accordion preserve last good; hidden control accepted",async()=>{
  const {result:last}=await replay(seed(),at);
  const notice="<section><div><h2>27. desember</h2></div><div>Stengt hele dagen.</div></section>";
  for(const changed of [
    k.replace(/<\/main>/u,notice+"</main>"),
    k.replace(/<\/main>/u,"</main>"+notice),
    k.replace(/<\/body>/u,"<p>Karmøyhallen er stengt inntil vidare.</p></body>"),
    k.replace(/<\/main>/u,"<div><img src=\"https://www.karmoy.kommune.no/ny-plakat.png\"></div></main>"),
  ]) {
    assert.notEqual(changed,k);
    assert.deepEqual(facility((await replay(last,next,{[src.k]:changed})).result,ids[1]),facility(last,ids[1]));
  }
  const hidden=k.replace(/<\/main>/u,"<div hidden>"+notice+"</div></main>");
  assert.equal(section((await replay(last,next,{[src.k]:hidden})).result,ids[1]).sources.hours.checkedAt,next.toISOString());
  const s=section(last,ids[0]);
  assert.equal(applyKarmoyBryneHours("b",b,school,s,at.toISOString()),true);
  const before=structuredClone(s);
  for(const mutated of [
    b.replace(/<\/body>/u,notice+"</body>"),
    b.replace("18.00 - 19.00","12.00 - 13.00"),
    b.replace("badingibryne.ticketco.events","replacement.ticketco.events"),
  ]) {
    assert.notEqual(mutated,b);
    assert.throws(()=>applyKarmoyBryneHours("b",mutated,school,s,next.toISOString()));
    assert.deepEqual(s,before);
  }
  assert.throws(()=>applyKarmoyBryneHours("b",b,{...school,digest:"bad digest"},s,next.toISOString()));
  assert.deepEqual(s,before);
});

test("incompatible venue identity and independently added exceptions cannot be overwritten",async()=>{
  const blank=seed();
  for(const f of blank.facilities) {
    f.operator="Other owner";
    assert.equal(karmoyBryneVenue("no",f,f.sections[0]),undefined);
  }
  assert.deepEqual((await replay(blank,at)).result,blank);
  const {result:last}=await replay(seed(),at);
  for(const id of ids) {
    const s=section(last,id);
    if(id===ids[0]) assert.equal(applyKarmoyBryneHours("b",b,school,s,at.toISOString()),true);
    s.exceptions.push({from:"2026-12-22",to:"2026-12-22",kind:"swim",intervals:[]});
    const before=structuredClone(s);
    assert.equal(applyKarmoyBryneHours(id===ids[0]?"b":"k",id===ids[0]?b:k,school,s,next.toISOString()),false);
    assert.deepEqual(s,before);
  }
  for(const id of ids) {
    for(const layer of ["facility","section"]) {
      const current=seed();
      const f=facility(current,id),s=f.sections[0];
      (layer==="facility"?f:s).name=layer==="facility"?"Replacement aquatics":"Other pool";
      const other=id===ids[0]?ids[1]:ids[0];
      const {result}=await replay(current,at);
      assert.deepEqual(facility(result,id),f);
      if(other===ids[1]) assert.equal(section(result,other).sources.hours.checkedAt,at.toISOString());
    }
  }
  for(const id of ids) {
    const current=seed();
    const f=facility(current,id),s=f.sections[0];
    s.sources.hours={url:"https://example.test/other",checkedAt:""};
    assert.equal(karmoyBryneVenue("no",f,s),undefined);
    assert.deepEqual(facility((await replay(current,at)).result,id),f);
  }
  const s=section(last,ids[0]);
  s.exceptions.pop();
  s.hours[0].week[1]=[];
  const previous=structuredClone(s);
  assert.equal(applyKarmoyBryneHours("b",b,school,s,next.toISOString()),false);
  assert.deepEqual(s,previous);
});

test("opt-in exact public immutable plus native municipal sources and independently healthy sibling",{
  skip:!process.env.KARMOY_BRYNE_LIVE_REPLAY,
},async()=>{
  const root="https://voltura.se/swim/data/no/";
  const get=async url=>{
    const response=await fetch(url);
    assert.equal(response.status,200,url);
    return response;
  };
  const release=process.env.KARMOY_BRYNE_REPLAY_RELEASE ?? (await (await get(root+"current.v1.json")).json()).release;
  assert.match(release,/^\d{8}T\d{9}Z$/u);
  const live=await (await get(root+"releases/"+release+"/catalog.v1.json")).json();
  assertNorwegianReplay(live);
  const docs=Object.fromEntries(await Promise.all(["k","b","schoolIndex","school"].map(async key=>{
    const response=await get(src[key]);
    return [src[key],key==="school"?new Uint8Array(await response.arrayBuffer()):await response.text()];
  })));
  const {result:first,logs}=await replay(live,at,{},docs);
  const changed=first.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(live.facilities[i])).map(f=>f.id).sort();
  assert.deepEqual(changed,ids);
  assert.deepEqual(logs.filter(log=>ids.some(id=>log.startsWith(id))),[]);
  for(const id of ids) {
    const s=section(first,id);
    assert.equal(s.sources.hours.checkedAt,at.toISOString());
    assert.deepEqual(s.photos,section(live,id).photos);
    const photo=s.visit.links.find(item=>item.title.includes("foto")).url;
    const asset=await fetch(photo,{method:"HEAD"});
    assert.equal(asset.status,200,photo);
    assert.match(asset.headers.get("content-type"),/^image\//u);
  }
  for(const [id,sibling,key,update] of [
    [ids[0],ids[1],"b",docs[src.b].replace(/<\/main>/u,"</main><section><h2>22. desember</h2><p>Ingen publikumsbading.</p></section>")],
    [ids[0],ids[1],"school",new Uint8Array([37,80,68,70])],
    [ids[0],ids[1],"b",docs[src.b].replace("/skuleruter/skuleruter.26312.aspx","/skuleruter/replacement-plan.aspx")],
    [ids[0],ids[1],"schoolIndex",docs[src.schoolIndex].replace("skulerute-26-27.pdf","replacement-school-plan.pdf")],
    [ids[0],ids[1],"schoolIndex",docs[src.schoolIndex].replace(/<\/main>/u,"</main><aside role=alert>Ny skulerute gjeld. Forskrifta er oppheva.</aside>")],
    [ids[1],ids[0],"k",docs[src.k].replace(/<\/main>/u,"</main><aside role=alert><h2>22. desember</h2><p>Stengt i hele dag.</p></aside>")],
  ]) {
    assert.notDeepEqual(update,docs[src[key]]);
    const {result}=await replay(first,next,{[src[key]]:update},docs);
    assert.deepEqual(facility(result,id),facility(first,id));
    assert.equal(section(result,sibling).sources.hours.checkedAt,next.toISOString());
  }
  for(const [id,sibling] of [[ids[0],ids[1]],[ids[1],ids[0]]]) {
    const foreign=structuredClone(live),s=section(foreign,id);
    s.sources.hours={url:"https://example.test/other",checkedAt:""};
    const run=await replay(foreign,next,{},docs);
    assert.deepEqual(facility(run.result,id),facility(foreign,id));
    assert.equal(section(run.result,sibling).sources.hours.checkedAt,next.toISOString());

    const renamed=structuredClone(first),f=facility(renamed,id);
    f.name="Replacement aquatics";
    f.sections[0].name="Other pool";
    const runRenamed=await replay(renamed,next,{},docs);
    assert.deepEqual(facility(runRenamed.result,id),f);
    assert.equal(section(runRenamed.result,sibling).sources.hours.checkedAt,next.toISOString());
  }
  const supplementary=structuredClone(first),karmoy=section(supplementary,ids[1]);
  karmoy.sources.hoursSupplement={url:"https://example.test/other",checkedAt:at.toISOString()};
  const runSupplementary=await replay(supplementary,next,{},docs);
  assert.deepEqual(section(runSupplementary.result,ids[1]),karmoy);
  assert.equal(section(runSupplementary.result,ids[0]).sources.hours.checkedAt,next.toISOString());
});

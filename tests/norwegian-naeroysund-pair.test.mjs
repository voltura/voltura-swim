import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { statusTimetables } from "../src/status-timetable.ts";
import { naeroysundSources as src } from "../scripts/norwegian-naeroysund-pair.mjs";

const ids=["no-naeroysund-arena-svommehall","no-rorvikhallen"];
const fixture=Object.fromEntries(await Promise.all(Object.keys(src).map(async key=>
  [src[key],await readFile(new URL("./fixtures/naeroysund-"+key+".html",import.meta.url),"utf8")])));
const local=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T12:56:00Z");
const next=new Date("2026-12-11T13:02:00Z");
const fac=(x,i)=>x.facilities.find(f=>f.id===ids[i]);
const sec=(x,i)=>fac(x,i).sections[0];
function seed() {
  const x=structuredClone(local);
  x.facilities=x.facilities.filter(f=>ids.includes(f.id));
  // Replay the pre-migration snapshot with the former address and coordinates.
  const legacy=sec(x,1);
  legacy.address="Nyvegen 2, 7900 Rørvik";
  legacy.location=[64.8632266,11.2305958];
  delete legacy.sources.location;
  delete x.cardThumbnails;
  return x;
}
async function replay(base,now,updates={},native=fixture) {
  const logs=[],calls=[];
  const result=await refreshNordicCatalogue(base,{
    now,report:message=>logs.push(message),download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input),body=updates[url]??native[url];
      calls.push(url);
      if(body==="HTTP_REFRESH") return new Response(native[url],{headers:{refresh:"0; url=/other/", "content-type":"text/html"}});
      if(body==="REDIRECT") return new Response("",{status:302,headers:{location:src.r+"replacement/"}});
      if(body===undefined||typeof body==="number") return new Response("",{status:body??404});
      return new Response(body,{headers:{"content-type":"text/html"}});
    },
  });
  return {result,logs:logs.filter(log=>ids.some(id=>log.startsWith(id))),calls:calls.filter(url=>Object.values(src).includes(url))};
}
const water=(s,date)=>hoursFor(s,s.hours[0],date)?.map(({start,end,restricted})=>[start,end,!!restricted]);
function changed(input,needle,value) {
  const output=input.replace(needle,value);
  assert.notEqual(output,input,String(needle));
  return output;
}
const insert=(text)=>s=>changed(s,/<\/main>/u,"</main>"+text);
const alerts={
  mixed:'<aside role="alert">Svømmehallen stengt i dag.<div><p>Kontakt kommunen for mer informasjon.</p></div></aside>',
  sibling:'<aside role="alert"><h2>Rørvik svømmehall</h2><p>Stengt i dag.</p></aside>',
  both:'<aside role="alert"><h2>Rørvik svømmehall</h2><p>Stengt i dag. Det samme gjelder den andre hallen.</p></aside>',
};
function semantics(base,first) {
  const k=sec(first,0),r=sec(first,1);
  assert.deepEqual(water(k,"2026-12-15"),[[720,780,true],[1020,1170,true],[1200,1275,true]]);
  assert.deepEqual(water(k,"2026-12-19"),[[660,900,true]]);
  assert.deepEqual(water(r,"2026-12-14"),[[1200,1275,true]]);
  const monday=statusTimetables(fac(first,1),[r],at,true,"2026-12-14");
  assert.equal(monday.length,1);
  assert.equal(monday[0].scope,"Fellesbading");
  assert.equal(monday[0].access,"unconfirmed");
  assert.deepEqual(monday[0].windows,[{start:1020,end:1170}]);
  assert.deepEqual(statusTimetables(fac(first,1),[r],at,true,"2026-12-16"),[]);
  assert.deepEqual(statusTimetables(fac(first,0),[k],at,true,"2026-12-15"),[]);
  assert.deepEqual(plannedSwimWindows(r,r.hours[1],at,{date:"2026-12-14",minute:1060,duration:20,length:25}),[]);
  assert.equal(water(r,"2026-12-19"),undefined);
  assert.equal(water(k,"2026-12-24"),undefined);
  assert.equal(water(r,"2026-12-21"),undefined);
  for(const [i,s] of [[0,k],[1,r]]) {
    assert.equal(s.sources.hours.checkedAt,at.toISOString());
    assert.deepEqual(s.sources.hoursSupplement,{url:src.ops,checkedAt:at.toISOString()});
    assert.equal(s.hours[0].facilityOnly,true);
    assert.deepEqual(s.photos,sec(base,i).photos);
    assert.deepEqual(s.booking,sec(base,i).booking);
    assert.match(s.visit.notes.join(" "),/116 kr/);
    const date=i?"2026-12-14":"2026-12-15";
    const gate=s.hours.find(group=>group.kind==="entry");
    assert.match(gate.notes.join(" "),/18.40.*20.30/);
    assert.equal(hoursFor(s,gate,date),null);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,{date,minute:1080,duration:20,length:25}),[]);
  }
  assert.deepEqual(k.pools[0],sec(base,0).pools[0]);
  assert.equal(k.pools[1].length,12.5);
  assert.deepEqual(r.pools.map(p=>p.length),[25,undefined]);
  assert.equal(r.address,"Ingebrigt Østnes gate 25, 7900 Rørvik");
  assert.deepEqual(r.location,[64.866706848144531,11.232209205627441]);
  assert.deepEqual(r.sources.location,{url:src.r,checkedAt:at.toISOString()});
}
test("exact shared operation witness fetched once; separate programmes, water/sales, unchanged photos and no confirmed Planner arrival",async()=>{
  const base=seed(),first=await replay(base,at);
  assert.deepEqual(first.logs,[]);
  assert.equal(first.calls.filter(x=>x===src.ops).length,1);
  semantics(base,first.result);
  const updated=sec(first.result,1);
  const current=sec(local,1);
  assert.equal(updated.address,current.address);
  assert.deepEqual(updated.location,current.location);
  assert.equal(updated.sources.location.url,current.sources.location.url);
  const steady=await replay(first.result,next);
  for(const i of [0,1]) assert.equal(sec(steady.result,i).sources.hours.checkedAt,next.toISOString());
  const expired=await replay(steady.result,new Date("2026-12-20T23:00:00Z"));
  assert.deepEqual(expired.calls,[]);
  assert.deepEqual(expired.result.facilities,steady.result.facilities);
});

function mutations(native) {
  return [
    ["r",[1],s=>changed(s,/<\/head>/iu,'<meta http-equiv=" Refresh " content="0;url=/elsewhere/"></head>')],
    ["r",[1],s=>changed(s,/<\/head>/iu,'<style>main {display:none!important}</style></head>')],
    ["r",[1],s=>changed(s,/<\/head>/iu,'<link rel="alternate stylesheet" href="/replacement.css"></head>')],
    ["r",[1],s=>changed(s,/<\/head>/iu,'<base href="https://example.test/"></head>')],
    ["r",[1],s=>changed(s,/<main\b/u,alerts.mixed+"<main")],
    ["r",[1],insert(alerts.mixed)],
    ["r",[1],s=>changed(s,/<footer\b[^>]*>/u,m=>m+alerts.mixed)],
    ["r",[1],s=>changed(s,/<main\b/u,"<main hidden")],
    ["k",[0],s=>s.replace(/<main\b[^>]*>[\s\S]*?<\/main>/u,m=>"<footer>"+m+"</footer>")],
    ["k",[0],s=>changed(s,'href="'+src.ops+'"','href="'+src.ops+'detached/"')],
    ["info",[0],s=>changed(s,'href="'+src.k+'"','href="'+src.k+'detached/"')],
    ["r",[1],s=>changed(s,"64.866706848144531","65.002")],
    ["ops",[1],insert(alerts.sibling)],
    ["ops",[0,1],insert(alerts.both)],
    ["ops",[],insert('<aside aria-hidden="true">'+alerts.both+'</aside>')],
  ].map(([key,frozen,mutate])=>{
    const url=src[key],body=mutate(native[url]);
    assert.notEqual(body,native[url],key);
    return [url,frozen,body];
  });
}
async function mutationReplay(first,native) {
  for(const [url,frozen,body] of mutations(native)) {
    const {result}=await replay(first,next,{[url]:body},native);
    for(const i of [0,1]) {
      if(frozen.includes(i)) assert.deepEqual(fac(result,i),fac(first,i),url);
      else assert.equal(sec(result,i).sources.hours.checkedAt,next.toISOString(),url);
    }
  }
}
test("real-source-form regressions: hidden/moved proof, visible adjacent/footer alerts, href-only change, map, scoped versus mutual operations",async()=>{
  const {result:first}=await replay(seed(),at);
  await mutationReplay(first,fixture);
});
test("prior closed/foreign and replacement identities cannot be reclaimed; healthy sibling continues",async()=>{
  const {result:first}=await replay(seed(),at);
  for(const i of [0,1]) {
    const other=1-i;
    for(const edit of [
      x=>{fac(x,i).name="Replacement aquatics";},
      x=>{sec(x,i).location=[59,12];},
      x=>{sec(x,i).exceptions=[{from:"2026-12-16",to:"2026-12-16",kind:"swim",intervals:[]}];},
      x=>{sec(x,i).sources.hoursSupplement={url:"https://example.test/other",checkedAt:at.toISOString()};},
    ]) {
      const altered=structuredClone(first); edit(altered);
      const {result}=await replay(altered,next);
      assert.deepEqual(fac(result,i),fac(altered,i));
      assert.equal(sec(result,other).sources.hours.checkedAt,next.toISOString());
    }
    const altered=seed();
    sec(altered,i).sources.hours={url:"https://example.test/other",checkedAt:""};
    const {result}=await replay(altered,next);
    assert.deepEqual(fac(result,i),fac(altered,i));
    assert.equal(sec(result,other).sources.hours.checkedAt,next.toISOString());
    const missing=await replay(first,next,{[src[i?"r":"info"]]:i?"REDIRECT":404});
    assert.deepEqual(fac(missing.result,i),fac(first,i));
    assert.equal(sec(missing.result,other).sources.hours.checkedAt,next.toISOString());
  }
});

test("opt-in exact public immutable plus all four native authorities, lossless scope and healthy sibling",{
  skip:!process.env.NAEROYSUND_LIVE_REPLAY,
},async()=>{
  const get=async url=>{
    const response=await fetch(url);
    assert.equal(response.status,200,url);
    assert.equal(response.url,url,"canonical URL");
    return response;
  };
  const root="https://voltura.se/swim/data/no/";
  const release=process.env.NAEROYSUND_REPLAY_RELEASE??(await (await get(root+"current.v1.json")).json()).release;
  assert.match(release,/^\d{8}T\d{9}Z$/u);
  const immutable=await get(root+"releases/"+release+"/catalog.v1.json");
  assert.match(immutable.headers.get("cache-control"),/immutable/u);
  const base=await immutable.json();
  for(const id of ids) assert.equal(base.facilities.filter(f=>f.id===id).length,1,id);
  const native={};
  for(const url of Object.values(src)) native[url]=await (await get(url)).text();
  const first=await replay(base,at,{},native);
  assert.deepEqual(first.logs,[]);
  semantics(base,first.result);
  assert.deepEqual(first.result.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(base.facilities[i])).map(f=>f.id).sort(),ids);
  await mutationReplay(first.result,native);
  const redirected=await replay(first.result,next,{[src.r]:"HTTP_REFRESH"},native);
  assert.deepEqual(fac(redirected.result,1),fac(first.result,1));
  assert.equal(sec(redirected.result,0).sources.hours.checkedAt,next.toISOString());
});

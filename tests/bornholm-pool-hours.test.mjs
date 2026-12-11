import test from "node:test";
import assert from "node:assert/strict";
import { bornholmEdition, bornholmPools } from "../scripts/bornholm-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const t1="2026-12-11T11:00:00.000Z", t2="2026-12-11T11:05:00.000Z";
const [ronne,gudhjem]=bornholmPools;
const get=(d,id)=>d.facilities.find(f=>f.id===id);
const section=(d,id)=>get(d,id).sections[0];
const windows=(s,label,day)=>hoursFor(s,s.hours.find(h=>h.label===label),day);
const rounded=(a,b)=>[{start:a,end:b}];

test("Bornholm reviewed edition fingerprint covers visible competing notices, head identity and poster placement",()=>{
  const text='<html><head><title>Svømmehal</title><link rel="canonical" href="https://example.com/"></head><body><main><p>Åbent 10–16.</p></main><img src="known.png"></body></html>';
  const before=bornholmEdition(text);
  for (const html of [
    text.replace("</body>",'<aside role="alert"><h3>26. december</h3><div>Ingen offentlig svømning.</div></aside></body>'),
    text.replace("known.png","other.png"),
    text.replace("<main>",'<main hidden>'),
    text.replace("Åbent 10–16.","Åbent 12–14."),
  ]) assert.notEqual(bornholmEdition(html).digest,before.digest);
  assert.notEqual(bornholmEdition(text.replace('example.com','replacement.example')).canonical,before.canonical);
  assert.equal(bornholmEdition(text.replace('</head>','<meta http-equiv="refresh" content="0"></head>')).malformed,true);
});

test("Bornholm live immutable catalogue, real official producers and sibling last good", {skip: process.env.BORNHOLM_LIVE!=="1"}, async()=>{
  const base="https://voltura.se/swim/data/dk/";
  const response=await fetch(base+"current.v1.json");
  assert.equal(response.status,200);
  const {release}=await response.json();
  const prior=await fetch(base+"releases/"+release+"/catalog.v1.json");
  assert.equal(prior.status,200);
  const full=await prior.json(), sibling="dk-vig-svoemmehal", ids=[ronne.id,gudhjem.id,sibling];
  const initial={...full,cardThumbnails:undefined,facilities:full.facilities.filter(f=>ids.includes(f.id))};
  const held=new Map();
  function fetchImpl(url,options) {
    if (!held.has(url)) held.set(url,fetch(url,options));
    return held.get(url).then(r=>r.clone());
  }
  const run=(snapshot,stamp,request=fetchImpl)=>refreshNordicCatalogue(snapshot,{now:new Date(stamp),fetchImpl:request,report:()=>{}});
  const first=await run(initial,t1), steady=await run(first,t2);
  assert.equal(held.size,8);
  for (const v of bornholmPools) {
    const old=section(initial,v.id), a=section(first,v.id), b=section(steady,v.id);
    assert.equal(a.sources.hours.checkedAt,t1);
    assert.equal(b.sources.hours.checkedAt,t2);
    assert.deepEqual(b.photos,old.photos);
    assert.equal(b.admission?.length,1);
    assert.ok(b.visit.links.some(x=>x.title==="Faciliteter og billeder"));
    assert.ok(b.amenities.sauna.available);
    for (const h of b.hours.filter(x=>x.kind==="swim")) {
      assert.equal(h.facilityOnly,true);
      assert.deepEqual(plannedSwimWindows(b,h,new Date(t2),{date:"2026-12-28",minute:670,duration:20}),[]);
    }
  }
  assert.deepEqual(get(steady,sibling),get(initial,sibling));
  const rs=section(steady,ronne.id), gs=section(steady,gudhjem.id);
  assert.equal(rs.pools.length,3);
  assert.deepEqual(gs.pools[0].temperature,[28,28]);
  assert.deepEqual(windows(rs,"Morgensvømning","2026-12-12"),rounded(480,540));
  assert.deepEqual(windows(rs,"Morgensvømning","2027-01-02"),rounded(480,600));
  assert.deepEqual(windows(rs,"Familie / svømning og leg","2026-12-26"),[]);
  assert.deepEqual(windows(rs,"Familie / svømning og leg","2026-12-28"),rounded(540,885));
  assert.deepEqual(windows(gs,"Familie / svømning og leg","2026-12-26"),rounded(780,945));
  assert.deepEqual(windows(gs,"Motionssvømning","2026-12-26"),rounded(600,780));
  assert.deepEqual(windows(gs,"Familie / svømning og leg","2026-12-12"),rounded(780,945));
  assert.deepEqual(windows(gs,"Morgensvømning","2026-12-28"),rounded(360,540));
  assert.deepEqual(windows(gs,"Familie / svømning og leg","2026-12-28"),rounded(660,900));
  assert.deepEqual(windows(gs,"Motionssvømning","2026-12-28"),rounded(960,1065));
  assert.equal(windows(gs,"Motionssvømning","2026-12-23"),null);
  assert.equal(windows(gs,"Motionssvømning","2027-01-01"),null);
  const rawn=g=>async(url,options)=>{
    const original=await fetchImpl(url,options);
    const changed=await g(url,original);
    if (!changed) return original;
    const r=new Response(changed,{headers:original.headers});
    Object.defineProperty(r,"url",{value:url});
    return r;
  };
  for (const [v,peer] of [[ronne,gudhjem],[gudhjem,ronne]]) {
    for (const change of [
      x=>{x.sections[0].location=[59,12];x.sections[0].pools=[{name:"12 m bassin",kind:"lap",length:12}];},
      x=>{x.sections[0].exceptions.push({from:"2026-12-28",to:"2026-12-28",kind:"swim",label:"Morgensvømning",intervals:[]});},
    ]) {
      const fixture=structuredClone(first); change(get(fixture,v.id));
      const blocked=await run(fixture,t2);
      assert.deepEqual(get(blocked,v.id),get(fixture,v.id));
      assert.equal(section(blocked,peer.id).sources.hours.checkedAt,t2);
    }
    const blocked=await run(first,t2,rawn(async (url,original)=>url===v.url?
      (await original.text()).replace(/<\/body>/iu,'<aside role="alert"><h3>28. december</h3><div>Ingen offentlig svømning.</div></aside></body>'):null));
    assert.deepEqual(get(blocked,v.id),get(first,v.id));
    assert.equal(section(blocked,peer.id).sources.hours.checkedAt,t2);
  }
  const bytes=await run(first,t2,rawn(async(url,original)=>url.endsWith("725x1024.png")?new Uint8Array([0,...new Uint8Array(await original.arrayBuffer())]):null));
  assert.deepEqual(get(bytes,gudhjem.id),get(first,gudhjem.id));
  assert.equal(section(bytes,ronne.id).sources.hours.checkedAt,t2);
  const rulesUrl="https://gudhjemsvoemmehal.dk/baderegler/";
  const changedRules=await run(first,t2,rawn(async(url,original)=>url===rulesUrl?
    (await original.text()).replace("15 minutter inden lukketid","25 minutter inden lukketid"):null));
  assert.deepEqual(get(changedRules,gudhjem.id),get(first,gudhjem.id));
  assert.equal(section(changedRules,ronne.id).sources.hours.checkedAt,t2);
  const missingRules=await run(first,t2,(url,opts)=>url===rulesUrl?new Response(null,{status:404}):fetchImpl(url,opts));
  assert.deepEqual(get(missingRules,gudhjem.id),get(first,gudhjem.id));
  assert.equal(section(missingRules,ronne.id).sources.hours.checkedAt,t2);
  console.log("Bornholm live immutable Denmark",release);
});

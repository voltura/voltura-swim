import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {availability,staleMs} from "../src/availability.ts";
import {refreshNorefjellBoseter,refreshNorefjellSpa,norefjellSpaProgrammes} from "../scripts/norwegian-norefjell-boseter.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-norefjell-velvaere-spa",mainUrl="https://www.norefjellskiogspa.no/apningstider/",spaUrl="https://www.norefjellskiogspa.no/spa/",bathUrl="https://www.norefjellskiogspa.no/aktiviteter/badogtrening/";
const initial="2026-12-31T12:51:49.391Z",spaInitial="2026-12-31T15:15:57.592Z";
function fixture(){
  const candidate=structuredClone(seed),f=candidate.facilities.find(f=>f.id===id),s=f.sections[0];
  const source={url:mainUrl,checkedAt:spaInitial};
  s.hours=norefjellSpaProgrammes(source);s.sources.hours=source;s.sources.hoursSupplement={url:spaUrl,checkedAt:spaInitial};
  assert.equal(f.sections[1].sources.hours.checkedAt,initial);
  return {candidate,f};
}
test("Norefjell hours check becomes due before three-hour expiry, with unchanged evidence required",async()=>{
  for(const [index,fn,start,urls] of [[0,refreshNorefjellSpa,spaInitial,[mainUrl,spaUrl]],[1,refreshNorefjellBoseter,initial,[bathUrl,mainUrl]]]){
    const {candidate,f}=fixture(),before=structuredClone(f),fetches=[],logs=[];
    const opts={candidate,reviewedSeed:seed,canStartSource:()=>true,sharedDownload:async u=>{fetches.push(u);return "<title>Unexpected</title><article>Changed source</article>";},report:x=>logs.push(x)};
    const due=Date.parse(start)+staleMs-30*60_000;
    const at=new Date(due).toISOString();
    assert.equal(await fn({...opts,checkedAt:new Date(due-1).toISOString()}),false);
    assert.deepEqual(fetches,[]);
    assert.equal(await fn({...opts,checkedAt:at,canStartSource:()=>false}),false);
    assert.deepEqual(fetches,[]);
    assert.equal(await fn({...opts,checkedAt:at}),false);
    assert.deepEqual(fetches,urls);
    assert.equal(logs.length,1);assert.deepEqual(f,before);
    assert.equal(f.sections[index].sources.hours.checkedAt,start);
  }
});
test("Norefjell partial shared source budget and source changes preserve both last-good sections",async()=>{
  const {candidate,f}=fixture(),before=structuredClone(f),calls=[],logs=[];
  const opts={candidate,reviewedSeed:seed,checkedAt:"2026-12-31T19:16:00Z",canStartSource:()=>calls.length===0,
    sharedDownload:async u=>{calls.push(u);return "<title>Unexpected</title><article>Changed source</article>";},report:x=>logs.push(x)};
  assert.equal(await refreshNorefjellBoseter(opts),false);
  assert.deepEqual(calls,[bathUrl]);
  assert.equal(await refreshNorefjellSpa(opts),false);
  assert.deepEqual(calls,[bathUrl]);assert.deepEqual(logs,[]);assert.deepEqual(f,before);
});
test("Norefjell verified current holiday and ordinary pages restore Bøseter status, not unproven spa booking",{
  skip:!process.env.VOLTURA_LIVE_NORWAY,
},async()=>{
  const {candidate,f}=fixture(),before=structuredClone(f),cache=new Map(),reads=[];
  const now=new Date("2026-12-31T19:16:00Z"),atTime={date:"2026-12-31",minute:20*60+16,localToday:"2026-12-31"};
  const status=()=>f.sections.map(s=>availability(f,now,true,[s],atTime).kind);
  assert.deepEqual(status(),["unconfirmed","unconfirmed"]);
  const opts={candidate,reviewedSeed:seed,checkedAt:now.toISOString(),canStartSource:()=>true,report:message=>assert.fail(message),
    sharedDownload:async u=>{
      if(!cache.has(u)){
        reads.push(u);cache.set(u,(async()=>{const r=await fetch(u,{signal:AbortSignal.timeout(16000)});assert.equal(r.status,200);assert.equal(r.url,u);return r.text();})());
      }return cache.get(u);
    }};
  assert.equal(await refreshNorefjellBoseter(opts),true);
  assert.equal(await refreshNorefjellSpa(opts),true);
  assert.deepEqual(reads,[bathUrl,mainUrl,spaUrl]);assert.deepEqual(status(),["unconfirmed","open"]);
  const s=f.sections[1];
  for(const key of ["facts","visit","poolMeasurements"])assert.deepEqual(s.sources[key],before.sections[1].sources[key]);
  for(const key of ["admission","amenities","pools","booking","visit"])assert.deepEqual(s[key],before.sections[1][key]);
  validateMarketCatalogue("no",candidate,true);
  // A second poll under the new threshold neither makes new requests nor
  // changes unrelated timestamps.
  assert.equal(await refreshNorefjellBoseter({...opts,checkedAt:"2026-12-31T20:00:00Z"}),false);
  assert.equal(await refreshNorefjellSpa({...opts,checkedAt:"2026-12-31T20:00:00Z"}),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishAdmissionRecoveryGroups,boundedMunicipalRecoveryFetch,FI_ADMISSION_RECOVERY_LIMIT } from "../scripts/fi-admission-recovery.mjs";
import { finnishDirectMunicipalAdmissionSource,fetchFinnishAdmissionRecoveryPage } from "../scripts/fi-browser-source.mjs";
import { finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
const item=finnishTicketTables.find(x=>x.section==="fi-valkeakosken-uimahalli");
const url=item.url;
const at="2026-12-31T16:30:00.000Z",old="2026-12-30T09:32:14.530Z";
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
function sample(){
  const candidate=structuredClone(seed),f=structuredClone(seed.facilities.find(f=>f.id===item.section)),s=f.sections[0];
  Object.assign(f,{name:item.owner,operator:item.operator,municipalityCode:item.code});
  Object.assign(s,{id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:item.updated.map(row=>({...structuredClone(row),checkedAt:old,url}))});
  delete s.closure;delete s.nonPublicAccess;
  candidate.facilities=[f];delete candidate.cardThumbnails;
  return candidate;
}
function response(text,status=200,target=url){
  const r=new Response(text,{status,headers:{"content-type":"text/html"}});
  Object.defineProperty(r,"url",{value:target});
  return r;
}
test("Reviewed municipal same-source recovery is eligible, off-slot, but altered/new/closed evidence is not",()=>{
  const candidate=sample(),s=candidate.facilities[0].sections[0];
  assert.equal(finnishTicketPages("fi",candidate.facilities[0],at).length,0);
  assert.equal(FI_ADMISSION_RECOVERY_LIMIT,8);
  assert.equal(finnishAdmissionRecoveryGroups(candidate,at).length,1);
  assert.equal(finnishAdmissionRecoveryGroups(candidate,at)[0].directMunicipal,true);
  for(const mutate of [s=>s.admission[0].prices=["Independent"],s=>s.admission[0].checkedAt=at,s=>s.closure={},s=>s.admission=[]]){
    const c=sample();mutate(c.facilities[0].sections[0]);assert.deepEqual(finnishAdmissionRecoveryGroups(c,at),[]);
  }
  assert.equal(s.admission[0].checkedAt,old);
  assert.equal(finnishDirectMunicipalAdmissionSource(url+"next"),false);
  assert.equal(finnishDirectMunicipalAdmissionSource("https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla"),false);
});
test("Municipal header recovery makes exactly one bounded ordinary GET, with no retry/redirect/403 fallback",async()=>{
  for(const status of [200,403,500,302]){
    let calls=0;
    const fetchImpl=boundedMunicipalRecoveryFetch(async (target,options)=>{
      calls++;assert.equal(target,url);
      assert.match(new Headers(options.headers).get("accept-language"),/^fi-FI/u);
      return response("<main>Municipal</main>",status);
    },url,performance.now()+1000,()=>true);
    if(status===200)assert.match(await fetchFinnishAdmissionRecoveryPage(url,{fetchImpl}),/Municipal/u);
    else await assert.rejects(fetchFinnishAdmissionRecoveryPage(url,{fetchImpl}),new RegExp("HTTP "+status));
    assert.equal(calls,1);
    assert.throws(()=>fetchImpl(url),/budget/);
  }
  const keepAlive=setTimeout(()=>{},100);
  try{
    const fetchImpl=boundedMunicipalRecoveryFetch((_u,o)=>new Promise((resolve,reject)=>{
      o.signal.addEventListener("abort",()=>reject(o.signal.reason),{once:true});
    }),url,performance.now()+25,()=>true);
    await assert.rejects(fetchImpl(url),{name:"TimeoutError"});
    assert.throws(()=>fetchImpl(url),/budget/);
  }finally{clearTimeout(keepAlive);}
});
test("Municipal recovery failure leaves exact prior admission untouched and does not repeat ordinary ticket",async()=>{
  const candidate=sample(),oldRows=structuredClone(candidate.facilities[0].sections[0].admission);
  let count=0;
  const after=await refreshNordicCatalogue(candidate,{now:new Date(at),reviewedSeed:structuredClone(candidate),enableAdmissionRecovery:true,
    fetchImpl:async (target,options)=>{assert.equal(target,url);count++;assert.match(new Headers(options.headers).get("accept-language"),/^fi-FI/u);return response("<main>Changed</main>");},
    canStartSource:()=>count===0,report:()=>{}});
  assert.equal(count,1);
  assert.deepEqual(after.facilities[0].sections[0].admission,oldRows);
});
test("Live municipal recovery renews the exact Valkeakoski price off-slot in one request",{
  skip:process.env.VOLTURA_LIVE_FI_MUNICIPAL_RECOVERY!=="1",
},async()=>{
  const candidate=sample();let count=0;
  const after=await refreshNordicCatalogue(candidate,{now:new Date(at),reviewedSeed:structuredClone(candidate),enableAdmissionRecovery:true,
    fetchImpl:async(target,options)=>{assert.equal(target,url);count++;assert.match(new Headers(options.headers).get("accept-language"),/^fi-FI/u);return fetch(target,options);},
    canStartSource:()=>count===0,report:()=>{}});
  assert.equal(count,1);
  const rows=after.facilities[0].sections[0].admission;
  assert.equal(rows[0].checkedAt,at);assert.deepEqual(rows[0].prices,item.updated[0].prices);
});

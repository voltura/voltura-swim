import { assertNorwegianReplay } from "./helpers/norwegian-replay.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { selPoolsUrl } from "../scripts/norwegian-sel-pool-hours.mjs";

const ids=["no-heidal-svommehall","no-otta-svommehall"];
const fixture=await readFile(new URL("./fixtures/sel-pool-hours.html",import.meta.url),"utf8");
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at=new Date("2026-12-11T13:07:00Z");
const next=new Date("2026-12-11T13:11:00Z");
const facility=(catalog,id)=>catalog.facilities.find(f=>f.id===id);
const section=(catalog,id)=>facility(catalog,id).sections[0];
function seed() {
  const x=structuredClone(catalogue);
  x.facilities=x.facilities.filter(f=>ids.includes(f.id));
  delete x.cardThumbnails;
  return x;
}
function replay(base,now,body=fixture) {
  const logs=[],calls=[];
  return refreshNordicCatalogue(base,{
    now,report:message=>logs.push(message),download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      const url=String(input);
      if(url!==selPoolsUrl) return new Response("",{status:404});
      calls.push(url);
      if(typeof body==="number") return new Response("",{status:body});
      return new Response(body,{headers:{"content-type":"text/html"}});
    },
  }).then(result=>({result,logs,calls}));
}
const bounds=r=>r?.map(({start,end,restricted})=>[start,end,!!restricted]);
const water=(s,date)=>bounds(hoursFor(s,s.hours[0],date));
const gate=(s,date)=>hoursFor(s,s.hours[1],date);

test("Sel publishes distinct public audiences/holidays and preserves incumbent photos and pool facts",async()=>{
  const base=seed(),{result,logs,calls}=await replay(base,at);
  const h=section(result,ids[0]),o=section(result,ids[1]);
  assert.deepEqual(logs,[]);
  assert.deepEqual(calls,[selPoolsUrl]);
  for(const s of [h,o]) {
    const old=section(base,s.id);
    assert.equal(s.sources.hours.checkedAt,at.toISOString());
    for(const key of ["photos","pools","amenities","schedules","booking"]) assert.deepEqual(s[key],old[key]);
    assert.deepEqual(s.sources.poolMeasurements,old.sources.poolMeasurements);
    assert.equal(s.hours[0].facilityOnly,true);
    for(const date of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
      assert.deepEqual(water(s,date),[],date);
      assert.deepEqual(gate(s,date),[],date);
    }
    const plan={date:"2026-12-29",minute:1090,duration:20,length:25};
    assert.equal(gate(s,plan.date),null);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,plan),[]);
    assert.notEqual(availability(facility(result,s.id),at,true,[s],plan).kind,"open");
    assert.equal(water(s,"2027-01-12"),undefined);
  }
  assert.deepEqual(water(h,"2026-12-14"),[[1080,1140,false],[1200,1260,true]]);
  assert.deepEqual(water(h,"2026-12-15"),[[1020,1080,true],[1080,1140,false],[1140,1200,false],[1200,1260,true]]);
  assert.deepEqual(water(h,"2026-12-17"),[[1020,1080,false],[1080,1140,false],[1140,1200,true]]);
  assert.deepEqual(water(o,"2026-12-15"),[[990,1050,true],[1050,1110,false],[1140,1200,false],[1200,1260,true]]);
  assert.deepEqual(water(o,"2026-12-17"),[[990,1050,true],[1050,1110,false],[1140,1200,false],[1200,1260,true]]);
  assert.match(hoursFor(o,o.hours[0],"2026-12-17")[0].note,/Pensjonist/);
  assert.match(h.visit.notes.join(" "),/voksen\/pensjonist\/ufør 77 kr/);
  assert.match(h.visit.notes.join(" "),/Mandag kl\. 19–20 er bassenget utleid/);
  assert.ok(!h.visit.notes.includes("Bassenget er utleid mellom fellesbad og voksensvømming."));
  assert.match(o.visit.notes.join(" "),/voksen\/pensjonist\/ufør 95 kr/);
  assert.match(o.visit.notes.join(" "),/ikke prisvilkår for ledsager/);
  assert.deepEqual(water(o,"2026-12-29"),water(o,"2026-12-15"));
});

function afterMain(html,notice) {
  const after=html.replace(/<\/main>/u,"</main>"+notice);
  assert.notEqual(after,html);
  return after;
}
async function checkFailures(base,html) {
  const {result:first}=await replay(base,at,html);
  for(const [id,sibling,name] of [[ids[0],ids[1],"Heidal svømmehall"],[ids[1],ids[0],"Otta svømmehall"]]) {
    const blocked=afterMain(html,"<aside role=alert><h3>"+name+" 17. desember</h3><div>Stengt hele dagen.<p>Ta kontakt ved spørsmål.</p></div></aside>");
    const {result:rejected}=await replay(first,next,blocked);
    assert.deepEqual(facility(rejected,id),facility(first,id));
    assert.equal(section(rejected,sibling).sources.hours.checkedAt,next.toISOString());

    const protectedOld=structuredClone(first),f=facility(protectedOld,id),s=f.sections[0];
    s.exceptions.push({from:"2026-12-17",to:"2026-12-17",kind:"swim",intervals:[]});
    const {result:r}=await replay(protectedOld,next,html);
    assert.deepEqual(facility(r,id),f);
    assert.equal(section(r,sibling).sources.hours.checkedAt,next.toISOString());
    for(const mutate of [
      e=>{e.name="Replacement aquatics";},e=>{e.sections[0].name="Other pool";},
      e=>{e.sections[0].location=[59,12];},
      e=>{e.sections[0].sources.hours={url:"https://example.test/other",checkedAt:""};},
    ]) {
      const wrong=structuredClone(first),wf=facility(wrong,id);
      mutate(wf);
      const {result:untouched}=await replay(wrong,next,html);
      assert.deepEqual(facility(untouched,id),wf);
      assert.equal(section(untouched,sibling).sources.hours.checkedAt,next.toISOString());
    }
  }
  for(const notice of [
    "<aside><h3>17. desember</h3><div>Ingen publikumsbading.<p>Ta kontakt ved spørsmål.</p></div></aside>",
    "<aside><h3>Heidal svømmehall</h3><p>De to badene holder stengt 17. desember.</p></aside>",
    "<aside><h3>Otta svømmehall</h3><p>Badene holder stengt hele dagen 17. desember.</p></aside>",
    "<aside><h3>Otta svømmehall</h3><p>Også Heidal er stengt hele dagen 17. desember.</p></aside>",
    "<aside role=alert><h3>Heidal svømmehall</h3><div>Stengt fredag 18. desember.<p>Det samme gjelder den andre hallen.</p></div></aside>",
    "<aside role=alert><h3>Otta svømmehall</h3><div>Stengt fredag 18. desember.<p>Det samme gjelder den andre hallen.</p></div></aside>",
    "<aside role=alert><h3>Heidal svømmehall</h3><p>Stengt fredag 18. desember. Den andre hallen held òg stengt.</p></aside>",
  ]) {
    const {result:both}=await replay(first,next,afterMain(html,notice));
    for(const id of ids) assert.deepEqual(facility(both,id),facility(first,id));
  }
  const hidden=afterMain(html,"<aside hidden><h3>17. desember</h3><p>Begge bad er stengt.</p></aside>");
  for(const id of ids) assert.equal(section((await replay(first,next,hidden)).result,id).sources.hours.checkedAt,next.toISOString());
  for(const id of ids) assert.deepEqual(facility((await replay(first,next,404)).result,id),facility(first,id));
  for(const id of ids) assert.deepEqual(facility((await replay(first,new Date("2027-01-11T13:00:00Z"),html)).result,id),facility(first,id));
}
test("named, cross-venue and hidden notices, protected identity and individual old closures",async()=>{
  await checkFailures(seed(),fixture);
});

test("opt-in exact public immutable plus shared native Sel page and independent last-good replay",{
  skip:!process.env.SEL_POOLS_LIVE_REPLAY,
},async()=>{
  const root="https://voltura.se/swim/data/no/";
  let release=process.env.SEL_POOLS_REPLAY_RELEASE;
  if (!release) {
    const current=await fetch(root+"current.v1.json",{cache:"no-store"});
    assert.equal(current.status,200);
    ({release}=await current.json());
  }
  assert.match(release,/^\d{8}T\d{9}Z$/u);
  const official=await fetch(selPoolsUrl);
  const immutable=await fetch(root+"releases/"+release+"/catalog.v1.json");
  assert.equal(official.status,200);
  assert.equal(immutable.status,200);
  const html=await official.text(),base=await immutable.json();
  assertNorwegianReplay(base);
  const {result,logs,calls}=await replay(base,at,html);
  assert.deepEqual(calls,[selPoolsUrl]);
  assert.deepEqual(logs.filter(log=>ids.some(id=>log.startsWith(id))),[]);
  assert.deepEqual(result.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(base.facilities[i])).map(f=>f.id).sort(),ids);
  for(const id of ids) {
    assert.equal(section(result,id).sources.hours.checkedAt,at.toISOString());
    for(const field of ["photos","pools","amenities","booking","schedules"]) assert.deepEqual(section(base,id)[field],section(result,id)[field]);
  }
  await checkFailures(base,html);
});

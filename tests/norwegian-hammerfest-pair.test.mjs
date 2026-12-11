import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hammerfestSources as src } from "../scripts/norwegian-hammerfest-pair.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows, timetableHoursFor } from "../src/availability.ts";

const [bId,iId,protectedId] = ["no-breidablikk-svommebasseng","no-isbjornhallen","no-sanitetsbadet"];
const fixtures=JSON.parse(await readFile(new URL("./fixtures/hammerfest-pair.json",import.meta.url),"utf8"));
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const stamp="2026-12-11T13:00:00.000Z",later="2026-12-11T13:05:00.000Z";
const keyFor=new Map(Object.entries(src).map(([k,url])=>[url,k]));
const scope=cat=>({...cat,cardThumbnails:undefined,facilities:cat.facilities.filter(f=>[bId,iId,protectedId].includes(f.id))});
const fetchFixture=async url=>{
  const h=fixtures[keyFor.get(url)];
  return new Response(h,{status:h?200:404,headers:{"content-type":"text/html"}});
};
const replay=(base,fetchImpl=fetchFixture,now=stamp,report=()=>{})=>refreshNordicCatalogue(scope(base),{fetchImpl,now:new Date(now),report});
const venue=(cat,id)=>cat.facilities.find(f=>f.id===id);
const section=(cat,id)=>venue(cat,id).sections[0];
const bounds=row=>row?.map(i=>[i.start,i.end,!!i.restricted])??null;
const schedule=(s,d,group=0)=>bounds(hoursFor(s,s.hours[group],d));
function validate(first,prior) {
  const b=section(first,bId),i=section(first,iId);
  for(const [id,s] of [[bId,b],[iId,i]]) {
    assert.equal(s.sources.hours.checkedAt,stamp);
    assert.equal(s.sources.hoursSupplement.url,src.index);
    assert.equal(s.hours[0].facilityOnly,true);
    assert.equal(s.amenities.sauna.available,true);
    assert.equal(s.amenities.accessible?.available??null,null);
    assert.match(s.visit.notes.join(" "),/prøveordning i tre år fra sommeren 2025/u);
    assert.match(s.visit.notes.join(" "),/minst 12 år og svømmedyktige/u);
    assert.equal(schedule(s,"2026-12-19"),null);
    assert.equal(schedule(s,"2026-12-24"),null);
    assert.equal(schedule(s,"2027-01-01",1),null);
    for(const k of ["photos","booking","admission","pools","closure","exceptions","schedules","holidays"]) {
      assert.deepEqual(s[k],section(prior,id)[k]);
    }
  }
  assert.equal(b.sources.hours.url,src.b);
  assert.equal(i.sources.hours.url,src.i);
  const gates=[[1020,1140,false],[1140,1200,true]];
  assert.deepEqual(schedule(b,"2026-12-14"),[[1020,1260,false]]);
  assert.deepEqual(schedule(b,"2026-12-16",1),gates);
  assert.match(b.hours[0].notes.join(" "),/oppstigningstider er ikke oppgitt/u);
  for(const day of ["2026-12-15","2026-12-17","2026-12-18"]) assert.deepEqual(schedule(i,day,1),gates);
  assert.deepEqual(schedule(i,"2026-12-15"),[[1020,1185,false],[1185,1260,true]]);
  assert.deepEqual(schedule(i,"2026-12-16"),[[390,480,true]]);
  assert.deepEqual(schedule(i,"2026-12-16",1),[[390,465,true]]);
  assert.deepEqual(schedule(i,"2026-12-18"),[[960,1020,true],[1020,1185,false],[1185,1260,true]]);
  assert.deepEqual(schedule(i,"2026-12-13"),[[840,1080,false]]);
  assert.deepEqual(schedule(i,"2026-12-13",1),[[840,1020,false]]);
  assert.match(i.hours[0].week[4][0].note,/siste innslipp ikke oppgitt/u);
  const plan=(s,date,minute,duration)=>plannedSwimWindows(s,s.hours[0],new Date(stamp),{date,minute,duration});
  assert.equal(plan(i,"2026-12-15",1130,30)[0].end,1185);
  assert.deepEqual(plan(i,"2026-12-15",1130,65),[]);
  assert.deepEqual(plan(i,"2026-12-15",1150,20),[]); // no unrestricted plan after the child gate
  assert.deepEqual(plan(i,"2026-12-18",970,20),[]); // senior-only, no universal gate
  assert.equal(timetableHoursFor(i,i.hours[0],"2026-12-18")[2].end,1260); // adult swim still shown until 21
  assert.deepEqual(venue(first,protectedId),venue(prior,protectedId));
  validateMarketCatalogue("no",first);
}

async function mutationChecks(base,first,fetchEvidence) {
  for(const [key,id,sibling] of [["b",bId,iId],["i",iId,bId]]) {
    for(const inject of [
      "<article><h3>16. desember</h3><div>Badet holder stengt hele dagen.<p>Ta kontakt ved spørsmål.</p></div></article>",
      "<aside role='alert'><h3>16. desember</h3><p>Badet holder åpent mellom 12 og 16.</p></aside>",
      "<aside><p>Siste innslipp for barn er endret til 17.30.</p></aside>",
    ]) {
      const altered=async url=>{
        const r=await fetchEvidence(url);
        if(url!==src[key])return r;
        const text=await r.text();
        assert.match(text,/<\/main>/iu);
        return new Response(text.replace(/<\/main>/iu,mark=>mark+inject),{headers:{"content-type":"text/html"}});
      };
      const cold=await replay(base,altered);
      assert.deepEqual(venue(cold,id),venue(base,id));
      const after=await replay(first,altered,later);
      assert.deepEqual(venue(after,id),venue(first,id));
      assert.equal(section(after,sibling).sources.hours.checkedAt,later);
    }
    const hidden=async url=>{
      const r=await fetchEvidence(url);
      if(url!==src[key])return r;
      const text=await r.text();
      return new Response(text.replace(/<\/main>/iu,"</main><aside hidden>Svømmehallen holder stengt.</aside>"),{headers:{"content-type":"text/html"}});
    };
    assert.equal(section(await replay(first,hidden,later),id).sources.hours.checkedAt,later);
    for(const change of [
      f=>{f.name="Other pool";},
      f=>{f.sections[0].address="Other street";},
      f=>{f.sections[0].sources.hoursSupplement={url:"https://example.test/other",checkedAt:stamp};},
      f=>{f.sections[0].exceptions.push({from:"2026-12-16",to:"2026-12-16",kind:"swim",intervals:[]});},
    ]) {
      const protectedCat=structuredClone(first),f=venue(protectedCat,id);
      change(f);
      const after=await replay(protectedCat,fetchEvidence,later);
      assert.deepEqual(venue(after,id),f);
      assert.equal(section(after,sibling).sources.hours.checkedAt,later);
    }
  }
  const redirectIndex=async url=>{
    const r=await fetchEvidence(url);
    if(url!==src.index)return r;
    const html=await r.text(), modified=html.replaceAll("/breidablikk-svommebasseng/","/replacement-pool/");
    assert.notEqual(modified,html);
    return new Response(modified,{headers:{"content-type":"text/html"}});
  };
  const detached=await replay(first,redirectIndex,later);
  for(const id of [bId,iId]) assert.deepEqual(venue(detached,id),venue(first,id));
  const expired=await replay(first,()=>assert.fail("expired Hammerfest source should not be fetched"),"2026-12-18T23:01:00Z");
  assert.deepEqual(expired,first);
}

test("Hammerfest exact pilot, admission and audience windows, ownership and rollover",async()=>{
  const first=await replay(seed);
  validate(first,seed);
  await mutationChecks(seed,first,fetchFixture);
});
test("Hammerfest current immutable and three actual municipal pages",{skip:!process.env.HAMMERFEST_LIVE},async()=>{
  const root="https://voltura.se/swim/data/no/";
  const current=await fetch(root+"current.v1.json",{redirect:"error"});
  assert.equal(current.status,200);
  const {release}=await current.json();
  const response=await fetch(root+"releases/"+release+"/catalog.v1.json",{redirect:"error"});
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control"),/immutable/u);
  const base=await response.json();
  validateMarketCatalogue("no",base,true);
  const requests=new Map(),reports=[];
  const official=async url=>{
    if(!requests.has(url))requests.set(url,fetch(url,{redirect:"error"}));
    const r=await requests.get(url);
    assert.equal(r.status,200,url);
    assert.equal(r.url,url);
    assert.match(r.headers.get("content-type"),/^text\/html/iu);
    return r.clone();
  };
  const first=await replay(base,official,stamp,m=>reports.push(m));
  assert.deepEqual(reports,[]);
  assert.deepEqual(new Set(requests.keys()),new Set(Object.values(src)));
  validate(first,base);
  await mutationChecks(base,first,official);
  console.log("Hammerfest current immutable Norway "+release);
});

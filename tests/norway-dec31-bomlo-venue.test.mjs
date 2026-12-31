import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-bomlo-symjehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Bømlo is a public destination with a separate teaching pool and documented water ramp",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-lundbadet"&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"e1cb036bc45dd8b824442d7630e718ce0857e6bf3479593e175b8dee72618680");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools[0].length,25);
  assert.equal(s.pools[0].depthMaximum,3.8);
  assert.equal(s.pools[0].lanes,6);
  assert.deepEqual(s.pools.map(p=>p.temperature),[[28,28],[32,32]]);
  for(const key of ["sauna","classes","divingTower","accessible","cafe"])assert.equal(s.amenities[key].available,true);
  assert.equal(s.amenities.babysim.available,null);
  assert.equal(s.admission,undefined);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,3);
  assert.match(s.visit.notes[0],/våtkort/);
});
test("Bømlo holiday posters take precedence over a typographical date error on the article",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-01"])assert.deepEqual(read(d),[]);
  assert.deepEqual(read("2027-01-02"),[[540,720,"Symjing i banar frå 16 år / småbarn 0–4 år med føresett",true],[720,975,"Familiebading",false]]);
  assert.deepEqual(read("2027-01-03"),[[720,975,"Familiebading",false]]);
  assert.deepEqual(read("2027-01-05"),[[390,465,"Morgonsymjing",false],[1020,1200,"Familiebading",false],[1200,1245,"Symjing i banar frå 16 år",true]]);
  assert.equal(s.hours[0].facilityOnly,undefined);
  assert.equal(read("2027-02-01"),undefined);
  assert.match(s.sources.hoursSupplement.url,/opningstider-jul-og-nyttar/);
});
test("Bømlo collector refuses a changed or unlinked timetable instead of fetching arbitrary images",async()=>{
  const f=get(),r=nordicRoute("no",f,now).norwegian,url=r.url(id),seen=[];
  const fetchImpl=async address=>{
    seen.push(String(address));
    return new Response("<html><head><title>Changed</title></head><body><main><img src='https://wrong.test/poster.png'></main></body></html>",{headers:{"content-type":"text/html"}});
  };
  await assert.rejects(r.collectTimetable({url,checkedAt:now.toISOString()},fetchImpl),/image|origin|source/i);
  assert.ok(seen.length>=1);
  assert.ok(seen.every(address=>address===url));
});
test("Bømlo does not accept a matching digest for CSS-hidden timetable images", async()=>{
  const {norwegianFirstProgrammes,norwegianScheduleDocument,winterNorwegianPool}=await import("../scripts/norwegian-winter-hours.mjs");
  const spec=norwegianFirstProgrammes.find(s=>s.id===id);
  for(const style of ["display: none","visibility: hidden"]){
    const html="<html><head><title>Bømlo</title></head><body><main>"+
      spec.posters.map(([url],i)=>`<img src="${url}"${i===0?` style="${style}"`:""}>`).join("")+"</main></body></html>";
    const route=winterNorwegianPool({...spec,proof:norwegianScheduleDocument(html,spec).digest},now);
    assert.throws(()=>route.parse(html,{url:spec.url,checkedAt:now.toISOString()},id,spec.posters.map(x=>x[1])),/image timetable hidden/u);
  }
});

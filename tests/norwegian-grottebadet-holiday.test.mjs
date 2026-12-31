import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {
  grotteHolidayPool,grotteHolidayArticle,grotteHolidayPoster,
  grotteHolidayProgramme,verifyGrotteArticle,collectGrotteHoliday,
} from "../scripts/norwegian-grottebadet-holiday.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
const checkedAt="2026-12-31T00:42:00Z",source={url:grotteHolidayArticle,checkedAt};
const html=readFileSync(new URL("./fixtures/grottebadet-holiday-2026-12-31.html",import.meta.url),"utf8");
const posterFile=new URL("../reports/overnight-20261231/no-grotte-holiday.png",import.meta.url);
const response=(body,type,url)=>Object.defineProperty(new Response(body,{headers:{"content-type":type}}),"url",{value:url});
test("Grottebadet's reviewed fourteen date poster supplies water-out, not last-admission guesses",()=>{
  const {hours,exceptions,hoursSupplement}=grotteHolidayProgramme(source);
  const section={hours,exceptions,holidays:[]};
  const get=(date,group)=>hoursFor(section,hours[group],date,"no");
  assert.equal(exceptions.length,28);
  assert.deepEqual(get("2026-12-31",0).map(x=>[x.start,x.end]),[[660,870]]);
  assert.equal(get("2026-12-31",1),null);
  assert.deepEqual(get("2027-01-01",0),[]);assert.deepEqual(get("2027-01-01",1),[]);
  assert.deepEqual(get("2027-01-02",0).map(x=>[x.start,x.end]),[[600,1050]]);
  assert.deepEqual(get("2027-01-03",0).map(x=>[x.start,x.end]),[[660,1050]]);
  assert.equal(get("2027-01-04",0),null);
  assert.equal(hoursSupplement.url,grotteHolidayPoster);
  assert.ok(exceptions.every(e=>e.source.url===grotteHolidayPoster));
});
test("Grottebadet exact news and image edition are required; wrong bytes and MIME fail closed",async()=>{
  verifyGrotteArticle(html,source);
  assert.throws(()=>verifyGrotteArticle(html.replace("Vi har åpent","Vi holder stengt"),source));
  assert.throws(()=>verifyGrotteArticle(html.replace(grotteHolidayPoster+" 960w",grotteHolidayPoster+"x 960w"),source),/poster/u);
  for(const [bytes,mime] of [[Buffer.from("changed"),"image/png"],[Buffer.from("changed"),"text/html"]]){
    const fetchImpl=async address=>address===grotteHolidayArticle?response(html,"text/html",address):response(bytes,mime,address);
    await assert.rejects(collectGrotteHoliday(source,fetchImpl),/poster/u);
  }
  await assert.rejects(collectGrotteHoliday({...source,checkedAt:"2027-01-04T00:00:00Z"},async()=>{throw Error("unexpected fetch")}),/edition/u);
});
test("Official Grottebadet poster replay restores dates and a changed poster preserves last-good",{skip:!existsSync(posterFile)},async()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  const f=seed.facilities.find(f=>f.id===grotteHolidayPool.id);
  const snapshot={...seed,facilities:[structuredClone(f)],cardThumbnails:undefined};
  const img=readFileSync(posterFile);
  const run=(data,bytes,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("fixture only");},
    fetchImpl:async address=>{
      if(address===grotteHolidayArticle)return response(html,"text/html",address);
      if(address===grotteHolidayPoster)return response(bytes,"image/png",address);
      throw Error("unrelated");
    }});
  const result=await run(snapshot,img,new Date(checkedAt)),s=result.facilities[0].sections[0];
  assert.ok(grotteHolidayPool.matches(result.facilities[0],s));assert.equal(s.exceptions.length,28);
  const failed=await run(result,Buffer.from("changed"),new Date("2026-12-31T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(failed.facilities[0].sections[0].exceptions,s.exceptions);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,s.sources.hours);
});

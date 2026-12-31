import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { fetchedAdmissionChanges } from "../scripts/nordic-fetched-admission.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewSlot } from "../scripts/nordic-review-slots.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import fixture from "./fixtures/naeroysund-tickets-current-2026-12-31/facilities.json" with {type:"json"};
const html=k=>read(new URL("./fixtures/naeroysund-tickets-current-2026-12-31/"+k+".html",import.meta.url),"utf8");
const at="2026-12-31T04:58:00Z";
const exact=(f,s=at)=>nordicReviewedArticles("no",f,s,true).find(page=>page.keys.includes("admission")&&page.url===f.sections[0].website);
test("Reuse at a missed slot preserves cadence, exact venue, source and edition",()=>{
  for (const [i,f] of fixture.entries()) {
    const k=i===0?"k":"r",page=exact(f),url=page.url,prior=f.sections[0];
    const off=new Date(Date.parse(at)+(reviewSlot(at)%page.interval===page.slot?1_800_000:0)).toISOString();
    assert.equal(nordicReviewedArticles("no",f,off).some(p=>p.url===url),false);
    assert.deepEqual(fetchedAdmissionChanges("no",f,url,html(k),off).map(s=>s.id),[prior.id]);
    const [changed]=fetchedAdmissionChanges("no",f,url,html(k),off);
    assert.equal(changed.admission[0].checkedAt,off);
    assert.deepEqual(changed.hours,prior.hours);
    assert.deepEqual(changed.amenities,prior.amenities);
    assert.deepEqual(changed.pools,prior.pools);
    const fresh={...f,sections:[changed]};
    assert.deepEqual(fetchedAdmissionChanges("no",fresh,url,html(k),new Date(Date.parse(off)+3_600_000).toISOString()),[]);
    assert.deepEqual(fetchedAdmissionChanges("no",fresh,url,html(k),new Date(Date.parse(off)+43_200_000).toISOString()).map(s=>s.id),[prior.id]);
    assert.deepEqual(fetchedAdmissionChanges("no",f,url,html(k).replace("116,-","117,-"),off),[]);
    assert.deepEqual(fetchedAdmissionChanges("no",f,url,html(k==="k"?"r":"k"),off),[]);
    assert.deepEqual(fetchedAdmissionChanges("no",f,url+"unrelated",html(k),off),[]);
    assert.deepEqual(fetchedAdmissionChanges("dk",f,url,html(k),off),[]);
    assert.deepEqual(fetchedAdmissionChanges("no",{...f,name:"Sibling"},url,html(k),off),[]);
    assert.deepEqual(fetchedAdmissionChanges("no",f,url,html(k),"2026-12-29T04:58:00Z"),[]);
    for (const x of [{...prior.admission[0],url:"https://example.org/independent"}, {...prior.admission[0],prices:["Independent offer"]}]) {
      const wrong={...f,sections:[{...prior,admission:[x]}]};
      assert.deepEqual(fetchedAdmissionChanges("no",wrong,url,html(k),off),[]);
    }
  }
});
test("Actual special route reuses one live admission page even when operations page fails",async()=>{
  for(const [i,f] of fixture.entries()){
    const k=i===0?"k":"r",page=exact(f),url=page.url,prior=f.sections[0];
    const now=new Date(Date.parse(at)+(reviewSlot(at)%page.interval===page.slot?1_800_000:0));
    const calls=[];
    const snapshot={version:1,market:"no",generatedAt:at,directories:[],facilities:[f]};
    const result=await refreshNordicCatalogue(snapshot,{now,report:()=>{},download:async()=>"",norwegianBrowser:async()=>undefined,
      fetchImpl:async input=>{
        calls.push(String(input));
        if(String(input)===url)return new Response(html(k),{headers:{"content-type":"text/html"}});
        return new Response("",{status:404});
      }});
    const updated=result.facilities[0].sections[0];
    assert.equal(updated.admission[0].checkedAt,now.toISOString());
    assert.deepEqual(updated.hours,prior.hours);
    assert.equal(calls.filter(s=>s===url).length,1);
  }
});

test("Ordinary Norwegian timetable also reuses its exact downloaded article",async()=>{
  const f=JSON.parse(read(new URL("./fixtures/austratt-current-2026-12-31/facility.json",import.meta.url),"utf8"));
  const body=read(new URL("./fixtures/austratt-current-2026-12-31/pool.html",import.meta.url),"utf8");
  const now0=new Date("2026-12-31T05:30:00Z");
  const page=nordicReviewedArticles("no",f,now0.toISOString(),true).find(p=>p.keys.includes("admission"));
  const now=new Date(now0.getTime()+(reviewSlot(now0.toISOString())%page.interval===page.slot?1_800_000:0));
  const sources=[];
  const base={version:1,market:"no",generatedAt:at,directories:[],facilities:[f]};
  const result=await refreshNordicCatalogue(base,{now,report:()=>{},download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async input=>{
      sources.push(String(input));
      if(String(input)===page.url)return new Response(body,{headers:{"content-type":"text/html"}});
      return new Response("",{status:404});
    }});
  assert.equal(result.facilities[0].sections[0].admission[0].checkedAt,now.toISOString());
  assert.equal(sources.filter(url=>url===page.url).length,1);
});

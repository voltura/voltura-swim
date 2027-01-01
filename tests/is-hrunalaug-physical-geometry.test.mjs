import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {publicLapLengths} from "../src/model.ts";
import {createHash} from "node:crypto";
import {getDocumentProxy} from "unpdf";
import {hrunalaugGeometryUrl,hrunalaugIdentityUrl,hrunalaugGeometryReview,checkHrunalaugPoolIdentity,recordHrunalaugGeometry} from "../scripts/iceland-hrunalaug-geometry.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyNordicReviewedArticle,nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {readSourceResponse} from "../scripts/source-response.mjs";
const owner=seed.facilities.find(f=>f.id==="is-hrunalaug"),entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T04:47:00.000Z",check={url:hrunalaugGeometryUrl,checkedAt:now};
const names=["Þvottapollur (Laundry pool, c.1890)","Fjárpollur (Sheep pool, 1935)","Ferðamannapollur (Tourists pool, 2017, rebuilt 2023)"];
const first={name:names[0],kind:"leisure",length:5,width:3,depthApproximate:0.8};
function incumbent(){
  const f=structuredClone(owner),s=f.sections[0];
  s.sources.poolMeasurements={url:"https://hrunalaug.is/faq.html",checkedAt:"2026-12-10T22:30:00.000Z"};
  s.pools=names.map(name=>({name,kind:"leisure"}));
  s.pools[2].temperatureRangeApproximate=[37,38];
  s.pools[2].temperatureSource={url:"https://www.south.is/en/travel-info/newsblog/hrunalaug-a-family-run-hot-spring-with-130-years-of-history",checkedAt:"2027-01-01T00:11:45.639Z"};
  return f;
}
const currentText=[
"Laundry The oldest part of the pool in its current form was built around 1890 by Stefán Jónsson (b.1857, d.1917), farmer at Ás and his family. This part of the pool was used for washing laundry and bathing the family members.",
"Sheep The second pool was built in year 1935 by Steindór Eiríksson (b.1884, d.1967), also a farmer at Ás and grandfather of current owners.",
"Tourists The third pool was constructed by the current owners in 2017 to meet the needs of the growing number of visitors eager to experience the uniqueness of this amazing place. In the summer of 2023, this section of the pool underwent a complete renovation, featuring the addition of an outer ring made of natural columnar basalt."].join(" ");
const html='<html><head><title>HRUNALAUG</title></head><body><main><h1>Three different pools</h1><p>'+currentText+'</p></main></body></html>';

test("Exact current operator distinguishes the protected historic Laundry pool from the newer reconstructed pool",()=>{
  assert.equal(checkHrunalaugPoolIdentity(html),true);
  for(const changed of [html.replace("Stefán Jónsson","Different builder"),html.replace("The third pool was constructed","The first pool was constructed"),html.replace("<p>","<p hidden>"),html.replace("<p>","<p><span hidden>"),html.replace("<p>","<div><p>").replace("</p>","</p></div>")])
    assert.throws(()=>checkHrunalaugPoolIdentity(changed));
});
test("Hrunalaug's historic survey dimensions are applied solely to the original leisure pool with an explicit approximate date qualification",()=>{
  const f=incumbent(),s=f.sections[0],prior=structuredClone(s);
  assert.equal(applyNordicPoolReview("is",f,s,entry,"2027-01-01T04:27:00Z"),false);
  assert.equal(applyNordicPoolReview("is",f,s,entry,now),true);
  assert.deepEqual(s.pools,[first,...prior.pools.slice(1)]);
  assert.deepEqual(s.sources.poolMeasurements,{url:hrunalaugGeometryUrl,checkedAt:hrunalaugGeometryReview.checkedAt});
  assert.deepEqual(publicLapLengths(f),[]);
  assert.ok(s.visit.notes.some(x=>x.includes("2015")&&x.includes("um 5 × 3 m")));
  assert.ok(s.visit.links.some(x=>x.url===hrunalaugIdentityUrl));
  assert.deepEqual({...s,pools:prior.pools,sources:{...s.sources,poolMeasurements:prior.sources.poolMeasurements},visit:prior.visit},prior);
  const a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===hrunalaugGeometryUrl);
  assert.deepEqual(a.keys,["dimensions"]);assert.equal(a.interval,336);assert.ok(a.readDocument);
  assert.throws(()=>applyNordicReviewedArticle(a,s,new Uint8Array([0]),now));
});

test("Hrunalaug exact source ownership and complete independent basin inventory are guarded",()=>{
  for(const change of [s=>s.address+=" elsewhere",s=>s.pools[0].length=6,s=>s.pools[0].name="Other",s=>s.pools[1].length=5,s=>s.sources.poolMeasurements.url="https://other.invalid/",s=>s.pools[2].kind="lap"]){
    const s=incumbent().sections[0];change(s);const p=structuredClone(s);
    assert.equal(recordHrunalaugGeometry(s,hrunalaugGeometryReview,check,true),false);assert.deepEqual(s,p);
  }
  const s=incumbent().sections[0];
  assert.equal(recordHrunalaugGeometry(s,hrunalaugGeometryReview,check,true),true);
  const count=s.visit.notes.length;
  assert.equal(recordHrunalaugGeometry(s,hrunalaugGeometryReview,{...check,checkedAt:"2027-01-01T04:48:00Z"},true),true);
  assert.equal(s.visit.notes.length,count);
});
test("The exact archive allowance does not authorize larger or unrelated files",async()=>{
  function fake(url,size,type="application/pdf"){
    const r=new Response(new Uint8Array(size),{status:200,headers:{"content-type":type}});
    Object.defineProperty(r,"url",{value:url});return r;
  }
  assert.equal((await readSourceResponse(fake(hrunalaugGeometryUrl,14_175_561),"bytes")).length,14_175_561);
  await assert.rejects(readSourceResponse(fake(hrunalaugGeometryUrl,15_000_001),"bytes"),/size limit/u);
  await assert.rejects(readSourceResponse(fake(hrunalaugGeometryUrl+"?other",14_000_000),"bytes"),/size limit/u);
  await assert.rejects(readSourceResponse(fake(hrunalaugGeometryUrl,14_000_000,"text/html"),"bytes"),/size limit/u);
});
test("Current Hrunalaug owner and official archival survey directly confirm exact named Laundry pool",{skip:process.env.IS_HRUNALAUG_GEOMETRY_LIVE!=="1"},async()=>{
  const f=incumbent(),s=f.sections[0],a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===hrunalaugGeometryUrl);
  const b=await a.readDocument(a.url,fetch);
  assert.equal(createHash("sha256").update(b).digest("hex"),hrunalaugGeometryReview.digest);
  const d=await getDocumentProxy(Uint8Array.from(b),{verbosity:0,isEvalSupported:false});
  try {
    const p=await d.getPage(hrunalaugGeometryReview.pdfPage);
    const x=(await p.getTextContent()).items.map(i=>i.str??"").join(" ").replace(/\s+/gu," ").trim();
    assert.ok(x.includes(hrunalaugGeometryReview.pools[0].proof));
    assert.match(x,/Stefán Jónsson \(1857-1886\)/u);
  }finally{await d.loadingTask.destroy();}
  applyNordicReviewedArticle(a,s,b,now);
  assert.deepEqual(s.pools[0],first);assert.ok(!s.pools[1].length&&!s.pools[2].length);
});

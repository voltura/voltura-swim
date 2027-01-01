import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {publicLapLengths} from "../src/model.ts";
import {createHash} from "node:crypto";
import {getDocumentProxy} from "unpdf";
import {hellulaugGeometryUrl,hellulaugGeometryReview,recordHellulaugGeometry} from "../scripts/iceland-hellulaug-geometry.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyNordicReviewedArticle,nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {readSourceResponse} from "../scripts/source-response.mjs";

const owner=seed.facilities.find(f=>f.id==="is-hellulaug"),entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T04:47:00.000Z";
const check={url:hellulaugGeometryUrl,checkedAt:now};
const oldSource={url:"https://www.vestfjardaleidin.is/is/moya/travel-vest/place/hellulaug",checkedAt:"2026-12-31T12:13:43.635Z"};
function incumbent(){
  const f=structuredClone(owner),s=f.sections[0];
  s.sources.poolMeasurements=structuredClone(oldSource);
  s.pools[0].depthApproximate=0.6;
  return f;
}

test("Hellulaug's independently measured small leisure basin dimensions resolve the missing geometry without a lap pool",()=>{
  const f=incumbent(),s=f.sections[0],prior=structuredClone(s);
  assert.equal(applyNordicPoolReview("is",f,s,entry,"2027-01-01T04:22:00Z"),false);
  assert.equal(applyNordicPoolReview("is",f,s,entry,now),true);
  assert.deepEqual(s.pools,[{...prior.pools[0],length:4,width:3}]);
  assert.deepEqual(s.sources.poolMeasurements,{url:hellulaugGeometryUrl,checkedAt:hellulaugGeometryReview.checkedAt});
  assert.deepEqual(publicLapLengths(f),[]);
  assert.deepEqual({...s,pools:prior.pools,sources:{...s.sources,poolMeasurements:prior.sources.poolMeasurements}},prior);
  const article=nordicReviewedArticles("is",f,now,true).find(p=>p.url===hellulaugGeometryUrl);
  assert.ok(article&&article.interval===336&&article.readDocument);
  assert.deepEqual(article.keys,["dimensions"]);
  const accepted=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(article,s,new Uint8Array([1,2,3]),now));
  assert.deepEqual(s,accepted);
});

test("Hellulaug's exact owner/date/complete leisure layout guards prevent false rewrites",()=>{
  for(const change of [s=>s.address+=" elsewhere",s=>s.website="https://another.invalid/",s=>s.pools[0].length=5,s=>s.pools[0].kind="lap",s=>s.pools.push({name:"Other"}),s=>s.sources.poolMeasurements.url="https://another.invalid/"]){
    const s=incumbent().sections[0];change(s);const prior=structuredClone(s);
    assert.equal(recordHellulaugGeometry(s,hellulaugGeometryReview,check,true),false);
    assert.deepEqual(s,prior);
  }
  const s=incumbent().sections[0];
  s.sources.poolMeasurements.checkedAt="2027-01-01T04:30:00Z";
  assert.equal(recordHellulaugGeometry(s,hellulaugGeometryReview,check),false);
  assert.equal(recordHellulaugGeometry(s,hellulaugGeometryReview,check,true),true);
  assert.equal(recordHellulaugGeometry(s,hellulaugGeometryReview,{...check,checkedAt:"2027-01-01T04:48:00Z"},true),true);
  assert.equal(s.sources.poolMeasurements.checkedAt,"2027-01-01T04:48:00Z");
});

test("The special immutable public report size allowance cannot leak to unrelated or non-PDF source bodies",async()=>{
  function response(url,type="application/pdf",length=18_266_670) {
    const r=new Response(new Uint8Array(length),{status:200,headers:{"content-type":type}});
    Object.defineProperty(r,"url",{value:url});return r;
  }
  assert.equal((await readSourceResponse(response(hellulaugGeometryUrl),"bytes")).length,18_266_670);
  await assert.rejects(readSourceResponse(response(hellulaugGeometryUrl.replace("=xbGQ","=wrong")),"bytes"),/size limit/u);
  await assert.rejects(readSourceResponse(response(hellulaugGeometryUrl,"text/html"),"bytes"),/size limit/u);
  await assert.rejects(readSourceResponse(response(hellulaugGeometryUrl,"application/pdf",19_000_001),"bytes"),/size limit/u);
});

test("The official road authority PDF directly identifies Hellulaug on the exact page",{skip:process.env.IS_HELLULAG_LIVE!=="1"},async()=>{
  const f=incumbent(),s=f.sections[0];
  const a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===hellulaugGeometryUrl);
  const b=await a.readDocument(a.url,fetch);
  assert.equal(createHash("sha256").update(b).digest("hex"),hellulaugGeometryReview.digest);
  const d=await getDocumentProxy(Uint8Array.from(b),{verbosity:0,isEvalSupported:false});
  try {
    const p=await d.getPage(hellulaugGeometryReview.pdfPage);
    const x=(await p.getTextContent()).items.map(i=>i.str??"").join(" ").replace(/\s+/gu," ").trim();
    assert.ok(x.includes(hellulaugGeometryReview.pools[0].proof));
  } finally {await d.loadingTask.destroy();}
  applyNordicReviewedArticle(a,s,b,now);
  assert.equal(s.pools[0].length,4);assert.equal(s.pools[0].width,3);
  assert.equal(s.pools[0].temperatureApproximate,38);
});

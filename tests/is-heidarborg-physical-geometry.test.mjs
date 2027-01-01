import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {createHash} from "node:crypto";
import {getDocumentProxy} from "unpdf";
import {heidarborgGeometryUrl,heidarborgPlanUrl,heidarborgGeometryReview,recordHeidarborgGeometry} from "../scripts/iceland-heidarborg-geometry.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyNordicReviewedArticle,nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";

const owner=seed.facilities.find(f=>f.id==="is-heidarborg"),entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T05:17:00.000Z",check={url:heidarborgGeometryUrl,checkedAt:now};
const measured={name:"Innisundlaug",kind:"lap",length:12.5};
function incumbent(){const f=structuredClone(owner),s=f.sections[0];s.closure={kind:"temporary",reason:"Construction - opening not yet confirmed"};return f;}
test("Heiðarborg's measured historical indoor pool geometry changes no public opening, other features or temperature",()=>{
  const f=incumbent(),s=f.sections[0],prior=structuredClone(s);
  assert.equal(applyNordicPoolReview("is",f,s,entry,"2027-01-01T04:46:00Z"),false);
  assert.equal(applyNordicPoolReview("is",f,s,entry,now),true);
  assert.deepEqual(s.pools,[measured]);
  assert.deepEqual(s.sources.poolMeasurements,{url:heidarborgGeometryUrl,checkedAt:heidarborgGeometryReview.checkedAt});
  assert.ok(s.visit.notes.some(x=>x.includes("2019–2020")&&x.includes("ekki ný mæling")));
  assert.ok(s.visit.links.some(x=>x.url===heidarborgPlanUrl));
  assert.deepEqual({...s,pools:prior.pools,sources:{...s.sources,poolMeasurements:prior.sources.poolMeasurements},visit:prior.visit},prior);
  const a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===heidarborgGeometryUrl);
  assert.deepEqual(a.keys,["dimensions"]);assert.ok(a.readDocument);
  assert.throws(()=>applyNordicReviewedArticle(a,s,new Uint8Array([0]),now));
});
test("The physical geometry rule guards exact existing basin and prior source, preserves independent observations",()=>{
  for(const change of [s=>s.address+=" elsewhere",s=>s.pools[0].length=15,s=>s.pools[0].name="Other",s=>s.pools.push({name:"New",kind:"lap"}),s=>s.sources.poolMeasurements.url="https://other.invalid/"]){
    const s=incumbent().sections[0];change(s);const p=structuredClone(s);
    assert.equal(recordHeidarborgGeometry(s,heidarborgGeometryReview,check,true),false);assert.deepEqual(s,p);
  }
  const s=incumbent().sections[0];s.pools[0].temperature=[30,30];s.pools[0].temperatureSource={url:"https://other.example/",checkedAt:now};
  assert.equal(recordHeidarborgGeometry(s,heidarborgGeometryReview,check,true),true);
  assert.deepEqual(s.pools[0].temperature,[30,30]);assert.deepEqual(s.pools[0].temperatureSource,{url:"https://other.example/",checkedAt:now});
  const noteCount=s.visit.notes.length;assert.equal(recordHeidarborgGeometry(s,heidarborgGeometryReview,{...check,checkedAt:"2027-01-01T05:18:00Z"},true),true);
  assert.equal(s.visit.notes.length,noteCount);
});
test("Changed new-building project cannot renew historical pool geometry",async()=>{
  const f=incumbent(),a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===heidarborgGeometryUrl),seen=[];
  const fetchImpl=async(url)=>{seen.push(String(url));const r=new Response(new Uint8Array([1,2]),{status:200,headers:{"content-type":"application/pdf"}});Object.defineProperty(r,"url",{value:String(url)});return r;};
  await assert.rejects(a.readDocument(a.url,fetchImpl),/project changed/u);assert.deepEqual(seen,[heidarborgPlanUrl]);
});
test("Official school PDF and 2026 municipal project confirm original 12.5 m pool excluded from rebuilding",{skip:process.env.IS_HEIDARBORG_GEOMETRY_LIVE!=="1"},async()=>{
  const f=incumbent(),s=f.sections[0],a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===heidarborgGeometryUrl);
  const [b,plan]=await Promise.all([a.readDocument(a.url,fetch),readNordicVisitorDocument(heidarborgPlanUrl,fetch)]);
  assert.equal(createHash("sha256").update(b).digest("hex"),heidarborgGeometryReview.digest);
  for(const [bytes,page,phrase] of [[b,61,heidarborgGeometryReview.pools[0].proof],[plan,10,"að undanskyldu sundlaugarsvæði.)"]]){
    const d=await getDocumentProxy(Uint8Array.from(bytes),{verbosity:0,isEvalSupported:false});try{
      const p=await d.getPage(page),text=(await p.getTextContent()).items.map(i=>i.str??"").join(" ").replace(/\s+/gu," ").trim();assert.ok(text.includes(phrase));
    }finally{await d.loadingTask.destroy();}
  }
  applyNordicReviewedArticle(a,s,b,now);assert.deepEqual(s.pools,[measured]);assert.equal(s.closure.reason,"Construction - opening not yet confirmed");
});

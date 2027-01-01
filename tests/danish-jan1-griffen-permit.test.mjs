import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";

const id="dk-griffen",at="2027-01-01T10:48:00Z";
const rule=nordicPoolReviews.get(id).find(r=>r.pdfPage===14);
const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
const make=()=>({id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{poolMeasurements:structuredClone(rule.geometryPriorSource)},pools:structuredClone(rule.geometryPrior)});
const source={url:rule.url,checkedAt:rule.checkedAt};

test("Griffen historic indoor permit fills only existing indoor basin geometry",()=>{
  const section=make();
  assert.ok(recordNordicPoolReview(section,rule,source));
  assert.deepEqual(section.pools,[{name:"Varmtvandspool",kind:"leisure",length:8.5,width:4,depth:[1.22,1.32]},...rule.geometryPrior.slice(1)]);
  assert.deepEqual(section.sources.poolMeasurements,source);
  assert.ok(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:at},true));
  assert.deepEqual(section.sources.poolMeasurements,{url:rule.url,checkedAt:at});
  const incompatible=make();incompatible.pools[0].length=10;
  assert.equal(recordNordicPoolReview(incompatible,rule,source),false);
  assert.equal(incompatible.pools[0].length,10);
});

test("Griffen exact PDF guarded against unrelated edition and venue",()=>{
  const section=make(),facility={id,name,operator,municipalityCode,sections:[section]};
  const page=nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url);
  assert.equal(typeof page.readDocument,"function");
  const prior=structuredClone(section);
  assert.throws(()=>applyNordicReviewedArticle(page,section,Buffer.from("%PDF-1.7 replacement"),at),/changed/);
  assert.deepEqual(section,prior);
  assert.equal(nordicReviewedArticles("dk",{...facility,name:"Different hotel"},at,true).some(p=>p.url===rule.url),false);
});

test("Griffen independent winter-hours route accepts the exact new geometry but no other dimension",async()=>{
  const {readFile}=await import("node:fs/promises");
  const {griffenWinterProgramme,holbaekGriffenPools}=await import("../scripts/holbaek-griffen-hours.mjs");
  const original=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url))).facilities.find(f=>f.id===id);
  const route=holbaekGriffenPools.find(x=>x.id===id);
  const f=structuredClone(original),s=f.sections[0];
  Object.assign(s,make());
  const prior={url:route.url,checkedAt:"2026-12-31T17:21:00Z"};
  const programme=griffenWinterProgramme(prior);
  Object.assign(s,{hours:programme.hours,exceptions:programme.exceptions});
  s.sources.hours=prior;
  assert.ok(recordNordicPoolReview(s,rule,source));
  let calls=0;
  const collect=()=>route.collect({facility:f,section:s,source:{url:route.url,checkedAt:at},fetchImpl:async()=>{calls++;throw Error("synthetic transport");}});
  await assert.rejects(collect(),/synthetic transport/);
  assert.equal(calls,1);
  s.pools[0].length=9;
  await assert.rejects(collect(),/venue identity/);
  assert.equal(calls,1);
});

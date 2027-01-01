import assert from "node:assert/strict";
import test from "node:test";
import {collectColdBathRelax,coldBathRelaxRules,verifyColdBathPage,verifyColdBathProductShell,verifyColdBathProductVisible,readColdBathProduct} from "../scripts/swedish-coldbath-relax.mjs";
const now="2027-01-01T17:20:00Z";
const esc=s=>s.replace(/&/gu,"&amp;").replace(/</gu,"&lt;").replace(/>/gu,"&gt;");
const html=(p,lines=p.evidence??[p.provider],canonical=p.canonical??p.url)=>"<html><head><title>"+esc(p.title)+"</title>"+(canonical?"<link rel='canonical' href='"+canonical+"'>":"")+"</head><body><main>"+(p.headings??[p.title]).map(x=>"<h1>"+esc(x)+"</h1>").join("")+lines.map(x=>"<p>"+esc(x)+"</p>").join("")+"</main></body></html>";
const map=new Map(coldBathRelaxRules.flatMap(r=>[...r.pages.map(p=>[p.url,html(p)]),...(r.product?[[r.product.url,html(r.product,[r.product.provider],"")]]:[])]));
const visible=p=>({url:p.url,title:p.title,text:[p.title,p.provider,...p.rendered].join("\n")});
const product=async u=>visible(coldBathRelaxRules.find(r=>r.product?.url===u).product);
const fetch=async u=>map.get(u),attempt=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
function target(r){
 const s={id:r.id,name:r.name,website:r.site,environment:"outdoor",address:r.address,amenities:{sauna:{available:true},accessible:{available:true,source:{url:r.site,checkedAt:now}}},visit:{notes:["Annan uppgift"],links:[{title:"Övrig info",url:r.site}]}};
 return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[s]};
}
test("exact public cold bath relaxation proof and current identity only, other fields preserved",async()=>{
 for(const r of coldBathRelaxRules){
  const f=target(r),s=f.sections[0],a=await collectColdBathRelax(f,s,now,fetch,attempt,product);
  assert.deepEqual(a.sections[0].amenities.relaxArea,{available:true,source:{url:r.source,checkedAt:now},validTo:"2027-06-30",guidance:r.guidance});
  assert.deepEqual(a.sections[0].amenities.sauna,s.amenities.sauna);
  assert.deepEqual(a.sections[0].amenities.accessible,s.amenities.accessible);
  assert.ok(a.sections[0].visit.notes.includes("Annan uppgift"));
  assert.ok(a.sections[0].visit.notes.includes(r.guidance));
  assert.ok(a.sections[0].visit.links.some(l=>l.title==="Övrig info"));
  for(const p of r.pages){
   assert.equal(verifyColdBathPage(html(p),p),true);
   assert.equal(verifyColdBathPage(html(p,[]),p),false);
   assert.equal(verifyColdBathPage(html(p,p.evidence,"https://example.com/"),p),false);
  }
  if(r.product){
   const p=r.product;
   assert.equal(verifyColdBathProductShell(html(p,[p.provider],""),p),true);
   assert.equal(verifyColdBathProductShell(html(p,[],""),p),false);
   assert.equal(verifyColdBathProductVisible(visible(p),p),true);
   assert.equal(verifyColdBathProductVisible({...visible(p),text:p.title+" "+p.provider},p),false);
   assert.equal(verifyColdBathProductVisible({...visible(p),url:"https://example.com/"},p),false);
   assert.equal(verifyColdBathProductVisible({...visible(p),text:visible(p).text+" ".repeat(20001)},p),false);
  }
  const wrong={...f,sections:[{...s,address:"Fel adress"}]};
  assert.deepEqual(await collectColdBathRelax(wrong,s,now,()=>assert.fail("wrong identity"),attempt,product),wrong);
 }
 await assert.rejects(readColdBathProduct("https://example.com/"));
});
test("owned recent proof caches with original stamp, mismatch retires exact value, expiry and independent sources respected",async()=>{
 for(const r of coldBathRelaxRules){
  const f=target(r),s=f.sections[0],a=await collectColdBathRelax(f,s,now,fetch,attempt,product),prior=a.sections[0],later="2027-01-02T18:00:00Z";
  const cache=await collectColdBathRelax(f,prior,"2027-01-01T18:00:00Z",()=>assert.fail("recent cache"),attempt,()=>assert.fail("recent browser"));
  assert.equal(cache.sections[0].amenities.relaxArea.source.checkedAt,now);
  const mismatch=await collectColdBathRelax(a,prior,later,async u=>u===r.pages[0].url?html(r.pages[0],[]):fetch(u),attempt,product);
  assert.equal(mismatch.sections[0].amenities.relaxArea.available,null);
  assert.ok(!mismatch.sections[0].visit.notes.includes(r.guidance));
  assert.ok(mismatch.sections[0].visit.notes.includes("Annan uppgift"));
  const transport=await collectColdBathRelax(f,prior,later,async()=>{throw Error("transport")},attempt,product);
  assert.equal(transport.sections[0].amenities.relaxArea.source.checkedAt,now);
  const expired=await collectColdBathRelax(a,prior,"2027-07-01T00:00:00Z",()=>assert.fail("expired"),attempt,product);
  assert.equal(expired.sections[0].amenities.relaxArea.available,null);
  for(const available of [true,false]){
   const independent={...s,amenities:{...s.amenities,relaxArea:{available,source:{url:"https://example.com/actual-relax",checkedAt:now}}}};
   const keep=await collectColdBathRelax(f,independent,now,()=>assert.fail("independent"),attempt,product);
   assert.deepEqual(keep.sections[0].amenities.relaxArea,independent.amenities.relaxArea);
  }
 }
});

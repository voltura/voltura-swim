import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import test from "node:test";
import { load } from "cheerio";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { publishCardThumbnails } from "../deploy/lenovo-refresh/card-thumbnails.mjs";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
registerHooks({resolve(specifier,context,next){
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)?specifier+".ts":specifier,context);
},load(url,context,next){
  if(url.startsWith("file:") && /\.(?:svg|png|jpe?g|webp)$/iu.test(url))return {format:"module",source:"export default "+JSON.stringify(url),shortCircuit:true};
  if(url.endsWith("/src/live-catalogue.ts"))return {format:"module-typescript",source:"import.meta.env = {};\n"+readFileSync(new URL(url),"utf8"),shortCircuit:true};
  return next(url,context);
}});
const {facilityDetail,cardThumbnail}=await import("../src/views.ts");
const {gallery,facilityThumbnails}=await import("../src/photos.ts");
const venue=catalogue.facilities.find(f=>f.id==="is-sundholl-seydisfjardar");
const initial=venue.sections[0].photos[0], old=initial.url;
const live="https://sundlaugar.is/wp-content/uploads/2026/12/Seydisfjordur-Custom.jpg";
const append=()=>"append-only";
test("Seyðisfjörður replacement gallery preview preserves exact source, independent photos and original thumbnail identity",()=>{
  const f=structuredClone(venue), s=f.sections[0], other={...initial,url:"https://example.invalid/independent.jpg",cover:false};
  s.photos=[initial,other];
  assert.equal(applyReviewedPhotos([f],undefined,append),1);
  assert.deepEqual(s.photos,[{...initial,preview:live},other]);
  assert.equal(applyReviewedPhotos([f],undefined,append),0);
  assert.equal(gallery(f)[0].preview,live);
  const html=load(facilityDetail(f,[f],"photos",{now:new Date("2027-01-02T11:50:00Z"),online:true,units:"metric",locale:"en",t:key=>key}));
  const image=html(".photo-grid img").first();
  assert.equal(image.attr("src"),old);assert.equal(image.attr("data-preview"),live);
  assert.equal(html(".photo-grid figure").first().find("a").attr("href"),initial.source);
  const cover=facilityThumbnails([f]).get(s.id);
  const hosted="https://voltura.se/swim/data/thumbs/"+ "9".repeat(64);
  assert.deepEqual(cardThumbnail(cover,{[old]:hosted},new Map(),new Date()),{url:hosted+"-400.webp",key:hosted});
  for(const edit of [n=>{n.municipalityCode="9999";},n=>{n.sections[0].address="Other";},n=>{n.sections[0].photos=[{...initial,preview:other.url}];},n=>{n.sections[0].photos=[{...initial,url:live}];}]){
    const n=structuredClone(venue);edit(n);const before=structuredClone(n.sections[0].photos);
    assert.equal(applyReviewedPhotos([n],undefined,append),0);assert.deepEqual(n.sections[0].photos,before);
  }
  const skipped=structuredClone(venue);assert.equal(applyReviewedPhotos([skipped],undefined,()=>"skip"),0);
  assert.deepEqual(skipped.sections[0].photos,[initial]);
});
test("Seyðisfjörður cached thumbnail survives failed replacement and refresh uses exact live preview",async t=>{
  const f=structuredClone(venue);assert.equal(applyReviewedPhotos([f],undefined,append),1);
  const state=await mkdtemp(join(tmpdir(),"seydis-photo-test-"));t.after(()=>rm(state,{recursive:true,force:true}));
  const oldHash="9".repeat(64), oldPath="thumbs/"+oldHash+"-400.webp", bytes=Buffer.from("Verified test thumbnail");
  const newHash=createHash("sha256").update(bytes).digest("hex");
  await writeFile(join(state,"thumbnails.json"),JSON.stringify({[old]:{hash:oldHash,retryAt:0}}));
  const assets=new Map([[oldPath,Buffer.from("Previous thumb")]]), dirs=new Set(["thumbs"]);
  const remote={url:"https://voltura.se/swim/data/",exists:p=>assets.has(p)||dirs.has(p),mkdir:p=>dirs.add(p),dir:()=>undefined,get:p=>assets.get(p),putAtomic:(p,b)=>assets.set(p,b)};
  let fail=true;const attempted=[];
  const generate=async(_,url)=>{attempted.push(url);if(url===old||fail)throw Object.assign(new Error("Unavailable"),{stderr:Buffer.from("404")});return bytes;};
  const failed=await publishCardThumbnails(remote,state,{facilities:[f]},{now:1,generate});
  assert.equal(failed[old],remote.url+"thumbs/"+oldHash);assert.deepEqual(attempted,[old,live]);
  fail=false;
  const recovered=await publishCardThumbnails(remote,state,{facilities:[f]},{now:32*86400000,generate});
  assert.equal(recovered[old],remote.url+"thumbs/"+newHash);assert.equal(recovered[live],undefined);
  assert.equal(assets.get(oldPath).toString(),"Previous thumb");assert.deepEqual(attempted,[old,live,old,live]);
});

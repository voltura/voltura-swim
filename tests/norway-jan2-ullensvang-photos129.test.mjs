import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import reviewed from "../data/reviewed-photos.json" with {type:"json"};
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
const ids=["no-odda-folkebad","no-jondal-symjehall"];
test("Odda actual pool photo and Jondal clearly labelled school exterior have exact source and real JPEG cover and thumbnail",async()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url)));
 const facilities=cat.facilities.filter(f=>ids.includes(f.id));
 const source=Object.fromEntries(ids.map(id=>[id,reviewed[id]]));
 for(const f of facilities)for(const s of f.sections)s.photos=[];
 const before=structuredClone(facilities);
 assert.equal(applyReviewedPhotos(facilities,source),2);
 const covers=facilityThumbnails(facilities);
 for(const f of facilities){
  const [s]=f.sections,r=source[s.id][0],cover=s.photos[0];
  assert.deepEqual(cover,r);assert.equal(covers.has(s.id),true);assert.ok(gallery(f).some(p=>p.url===r.url));
  assert.ok(r.publisher&&r.caption&&r.source.startsWith("https://"));
  for(const [key,min] of [["url",1000],["preview",400]]){
   const path=new URL(r[key]).pathname;
   assert.ok(path.startsWith("/photos/"));
   const file=new URL("../public"+path,import.meta.url);
   const img=await sharp(readFileSync(file)).metadata();
   assert.equal(img.format,"jpeg");assert.ok(img.width>=min&&img.height>250);
  }
  assert.deepEqual({...s,photos:[]},before.find(x=>x.id===f.id).sections[0]);
 }
 assert.match(source["no-jondal-symjehall"][0].caption,/viser ikkje basseng/);
 assert.match(source["no-odda-folkebad"][0].source,/plakat-9\.pdf$/);
});

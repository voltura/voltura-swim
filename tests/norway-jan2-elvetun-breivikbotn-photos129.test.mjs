import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import reviewed from "../data/reviewed-photos.json" with {type:"json"};
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
const ids=["no-elvetun-svommebasseng","no-breivikbotn-folkebad"];
test("pending northern school pools have exact school-site photos with honest source and distinct real thumbs",async()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url)));
 const facilities=cat.facilities.filter(f=>ids.includes(f.id));
 const source=Object.fromEntries(ids.map(id=>[id,reviewed[id]]));
 for(const f of facilities)for(const s of f.sections)s.photos=[];
 const before=structuredClone(facilities);
 assert.equal(applyReviewedPhotos(facilities,source),2);
 const covers=facilityThumbnails(facilities);
 for(const f of facilities){
  const [s]=f.sections,r=source[s.id][0];assert.deepEqual(s.photos,[r]);
  assert.equal(covers.has(s.id),true);assert.ok(gallery(f).some(p=>p.url===r.url));
  assert.ok(r.publisher&&r.caption&&r.source.startsWith("https://"));
  const cover=await sharp(readFileSync(new URL("../public"+new URL(r.url).pathname,import.meta.url))).metadata();
  const thumb=await sharp(readFileSync(new URL("../public"+new URL(r.preview).pathname,import.meta.url))).metadata();
  assert.equal(cover.format,"jpeg");assert.equal(thumb.format,"jpeg");assert.ok(thumb.width<cover.width);
  assert.deepEqual({...s,photos:[]},before.find(x=>x.id===f.id).sections[0]);
 }
 assert.match(source[ids[0]][0].caption,/navneemblem/);
 assert.match(source[ids[1]][0].caption,/2022–2023.*ikke basseng.*dagens tilstand/);
});

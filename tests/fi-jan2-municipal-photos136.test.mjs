import test from "node:test";
import assert from "node:assert/strict";
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
import catalog from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import reviews from "../data/reviewed-photos.json" with {type:"json"};
const ids=["fi-saunalaituri-hoyry-uusikaupunki","fi-santtion-talviuintipaikka-uusikaupunki", "fi-vasatokan-avantosauna-inari", "fi-zoolandian-savusauna-lieto", "fi-kallvikin-talviuintipaikka-espoo", "fi-haukilahden-talviuintipaikka-espoo", "fi-westendin-talviuintipaikka-espoo", "fi-oittaan-talviuintipaikka-espoo", "fi-matinkylan-talviuintipaikka-espoo", "fi-kuusijarven-talviuimapaikka"];
test("Ten Finnish municipality and operator photos only fill the exact venue, preserving existing covers",()=>{
 for(const id of ids){
  const original=catalog.facilities.find(f=>f.id===id);
  assert.ok(original,id);
  const facility=structuredClone(original);
  const section=facility.sections[0];
  section.photos=[];
  assert.equal(applyReviewedPhotos([facility]),1,id);
  assert.equal(section.photos.length,1,id);
  assert.equal(section.photos[0].url,reviews[id][0].url,id);
  assert.equal(section.photos[0].source,id==="fi-saunalaituri-hoyry-uusikaupunki"?"https://saunalaiturihoyry.fi/":section.website,id);
  assert.equal(section.photos[0].cover,true,id);
  assert.ok(section.photos[0].publisher,id);
  const prior={url:"https://example.test/other.jpg",source:section.website,publisher:"Original",cover:true};
  section.photos=[prior];
  assert.equal(applyReviewedPhotos([facility]),1,id);
  assert.deepEqual(section.photos[0],prior,id);
  assert.equal(section.photos[1].cover,false,id);
  section.photos=[]; section.address+=" changed";
  assert.equal(applyReviewedPhotos([facility]),0,id);
  assert.deepEqual(section.photos,[],id);
 }
});

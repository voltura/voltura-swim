import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import reviewed from "../data/reviewed-photos.json" with {type:"json"};
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const ids=["no-sandviken-sjobad","no-skuret-sauna","no-halsa-svommehall","no-kyrksaeterora-svommehall","no-askoy-arena","no-askoy-terapibad"];
test("current exact publisher-embedded Norway inventory covers stay section-specific",()=>{
  const catalogue=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url)));
  const facilities=catalogue.facilities.filter(f=>f.sections.some(s=>ids.includes(s.id)));
  const prior=structuredClone(facilities);
  for(const f of facilities)for(const s of f.sections)if(ids.includes(s.id))s.photos=[];
  assert.equal(applyReviewedPhotos(facilities,Object.fromEntries(ids.map(id=>[id,reviewed[id]]))),ids.length);
  for(const f of facilities)for(const s of f.sections){
    const previous=prior.find(p=>p.id===f.id).sections.find(p=>p.id===s.id);
    const {photos:actualPhotos,...actualOther}=s;
    const {photos:priorPhotos,...priorOther}=previous;
    assert.deepEqual(actualOther,priorOther);
    assert.ok(actualPhotos===undefined||Array.isArray(actualPhotos));
    assert.ok(priorPhotos===undefined||Array.isArray(priorPhotos));
    if(!ids.includes(s.id))continue;
    assert.equal(s.photos.length,1);
    assert.equal(s.photos[0].cover,true);
    assert.equal(s.photos[0].source,s.website);
    assert.ok(s.photos[0].publisher&&s.photos[0].caption);
    assert.equal(new URL(s.photos[0].url).protocol,"https:");
    assert.equal(s.photos[0].license,undefined);
  }
  for(const id of ["no-lavik-symjehall","no-elvetun-svommebasseng","no-breivikbotn-folkebad","no-skjervoy-svommehall"])assert.ok(reviewed[id]?.some(p=>p.cover&&p.publisher&&p.source&&p.caption));
  assert.equal(reviewed["no-sandviken-sjobad"][0].credit,"Trude Haugen");
  assert.notEqual(reviewed["no-sandviken-sjobad"][0].url,reviewed["no-skuret-sauna"][0].url);
});

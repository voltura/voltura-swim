import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";

const at = "2027-01-01T08:07:00Z";
const get = id=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply = (f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);

test("Solf's recurring summer swim schools do not promise 2027 dates or winter lessons",()=>{
  const id="fi-sulvan-maauimala",url="https://www.folkhalsan.fi/halsoframjande-arbete/foreningsverksamhet/lokalforeningar/folkhalsan-i-solf-sundom";
  const f=get(id),s=f.sections[0],before=structuredClone(s);
  apply(f);
  assert.equal(s.amenities.classes.available,true);
  assert.equal(s.amenities.classes.source.url,url);
  assert.match(s.amenities.classes.guidance,/kesäisin Sulvan maauimalassa/);
  assert.match(s.amenities.classes.guidance,/Kesän 2027 päivämääriä tai ilmoittautumista ei ole vielä vahvistettu/);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.sectionId===id&&p.keys.includes("classes")&&p.url===url));
  for (const key of ["hours","schedules","admission","pools","closure","exceptions"]) assert.deepEqual(s[key],before[key]);
  const wrong=get(id);wrong.sections[0].address="Wrong road";apply(wrong);
  assert.notEqual(wrong.sections[0].amenities.classes?.source?.url,url);
  const old=get(id);apply(old,"2027-01-01T07:45:00Z");
  assert.notEqual(old.sections[0].amenities.classes?.source?.url,url);
});

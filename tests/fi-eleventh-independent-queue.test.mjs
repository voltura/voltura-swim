import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";

test("Paanu exact full-body temperatures stay in the separately admitted spa section",()=>{
  const now="2027-01-01T04:17:00Z",next="2027-01-01T04:18:00Z";
  const review=finnishVisitorReviews.find(r=>r.section==="fi-paanu-relax-spa"),entry=review.entries.find(e=>e.url==="https://harmankylpyla.fi/paanun-kylvyt/"&&e.inventory&&e.pools?.length===3);
  assert.ok(entry);
  assert.equal(entry.checkedAt,"2027-01-01T04:11:30.309Z");
  const laterGym=review.entries.find(e=>e.url==="https://harmankylpyla.fi/ukk-paanu-relax-spa/"&&e.amenities?.gym===false);
  assert.equal(laterGym.checkedAt,"2027-01-01T15:16:54.806Z");
  const s={id:review.section,name:review.name,address:review.address,website:review.website,environment:review.environment,
    amenities:{},sources:{},pools:[],hours:[],exceptions:[],holidays:[],admission:[],notices:[],visit:{notes:[],links:[]}};
  const main={...structuredClone(s),id:"fi-harman-kylpyla",name:"Härmän kylpylä",website:"https://harmankylpyla.fi/kylpyla/",pools:[{name:"Pääallas",length:25}]};
  const f={id:review.facility,municipalityCode:review.code,sections:[main,s]};
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["temperature"]);
  assert.ok(!finnishVisitorPages("fi",f,now,true).some(p=>p.entry===laterGym));
  const example="<title>Paanu baths</title><article>Three separate full-body baths</article>";
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(example,page.url).digest}};
  const before=structuredClone(s),mainBefore=structuredClone(main);
  assert.throws(()=>applyFinnishVisitorPage(page,s,example,now));assert.deepEqual(s,before);
  assert.throws(()=>applyFinnishVisitorPage(verified,main,example,now));assert.deepEqual(main,mainBefore);
  applyFinnishVisitorPage(verified,s,example,now);
  assert.deepEqual(s.pools.map(p=>p.temperature),[[34,34],[38,38],[6,8]]);
  assert(s.pools.every(p=>p.temperatureSource.url===entry.url&&p.temperatureSource.checkedAt===now));
  assert(s.pools.every(p=>p.length===undefined&&p.swimLength===undefined));
  assert.deepEqual({...s,pools:[],sources:{}},before);
  applyFinnishVisitorPage(verified,s,example,next);
  assert(s.pools.every(p=>p.temperatureSource.checkedAt===next));
  const amended=structuredClone(s);amended.pools[0].temperature=[35,35];const independent=structuredClone(amended);
  applyFinnishVisitorPage(verified,amended,example,"2027-01-01T04:19:00Z");assert.deepEqual(amended,independent);
});

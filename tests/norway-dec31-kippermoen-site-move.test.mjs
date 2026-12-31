import assert from "node:assert/strict";
import test from "node:test";
import norway from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import fixture from "./fixtures/kippermoen-current-2026-12-31/facility.json" with {type:"json"};
import {migrateNordicSite} from "../scripts/nordic-site-moves.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {kippermoenCurrentRoute,parseKippermoenCurrent} from "../scripts/norwegian-kippermoen-current.mjs";
import {swimOrganiserPages} from "../scripts/swim-organisers.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const id="no-kippermoen-idrettssenter",old="https://www.fritidivefsn.no/aktivitet/svommehall/",current="https://kippermoen.no/";
const seed=norway.facilities.find(f=>f.id===id),entry={facility:seed,section:seed.sections[0]};
const at="2026-12-31T18:15:00Z";
const pages=f=>nordicReviewedArticles("no",f,at,true).map(p=>[p.url,p.keys]);
const organise=f=>swimOrganiserPages(f,f.sections[0],at.slice(0,10));
function migrate(f,stamp=at){return migrateNordicSite("no",f,f.sections[0],entry,stamp);}
test("Kippermoen navigation correction preserves all independent evidence and routes",()=>{
  const f=structuredClone(fixture),s=f.sections[0];
  const before=structuredClone(f),plan=pages(f),organisers=organise(f),route=kippermoenCurrentRoute(f,new Date(at));
  assert.ok(plan.some(([u,k])=>u.includes("facility.html")&&k.includes("admission")));
  assert.ok(plan.some(([u,k])=>u.includes("alle-kan-leie")&&k.includes("visitor")));
  assert.ok(organisers.length);
  assert.ok(route.matches(f,s));
  assert.equal(migrate(f,"2026-12-31T18:13:59Z"),false);
  assert.equal(migrate(f),true);
  assert.equal(migrate(f),false);
  assert.equal(s.website,current);
  const expected=before.sections[0];expected.website=current;
  for(const l of expected.visit?.links??[])if(l.url===old)l.url=current;
  assert.deepEqual(f,before);
  assert.deepEqual(pages(f),plan);assert.deepEqual(organise(f),organisers);
  assert.ok(route.matches(f,s));
  assert.equal(s.amenities.gym?.available??null,null);
  for(const field of ["address","location","name","website"]){
    const wrong=structuredClone(fixture);
    wrong.sections[0][field]=field==="location"?[65.8291,13.2256]:"Different pool";
    assert.equal(migrate(wrong),false);
  }
  const wrong=structuredClone(fixture);wrong.operator="Other operator";assert.equal(migrate(wrong),false);
  const inserted=structuredClone(fixture);inserted.sections.push({...inserted.sections[0],id:"no-other"});assert.equal(migrate(inserted),false);
});
test("Live operator homepage proves the redirected pool opening menu",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const previous=await fetch(old,{redirect:"follow"});assert.equal(previous.url,"https://www.vefsn.kommune.no/");await previous.body.cancel();
  const f=structuredClone(fixture),route=kippermoenCurrentRoute(f,new Date(at));assert.equal(migrate(f),true);
  const [parent,body]=await Promise.all([fetchNordicSource(current,{retries:0}),fetchNordicSource(route.url(id),{retries:0})]);
  const parsed=parseKippermoenCurrent(body,{url:route.url(id),checkedAt:at},id,parent);
  assert.ok(parsed.hours.length);assert.equal(parsed.hoursSupplement.url,current);
  assert.ok(route.matches(f,f.sections[0]));
});

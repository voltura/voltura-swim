import {test} from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterOperatorReviews} from "../scripts/fi-winter-operator-hours.mjs";
import {finnishWinterTickets} from "../scripts/fi-winter-tickets.mjs";
const now="2027-01-01T23:00:00Z";
const h="<html><head><title>Reviewed current named sauna</title></head><body><main><h1>Test sauna</h1><p>Verified current ordinary and holiday programme.</p></main></body></html>";
const e="<html><head><title>Reviewed independent supplement</title></head><body><main>Same sauna premises.</main></body></html>";
const jid="fi-jatkankampan-savusauna",j=winterOperatorReviews[jid],ticket=finnishWinterTickets.find(x=>x.section===jid);
const jatka={...j,id:jid,code:ticket.code,name:ticket.name,environment:ticket.environment,website:ticket.website,url:ticket.url,before:ticket.previousUrl,supplement:{url:j.supplementUrl,proof:j.supplementProof}};
const mustan=saunaReviews.find(r=>r.id==="fi-mustan-sauna-raahe");
const yks=saunaReviews.find(r=>r.id==="fi-ykslammin-talviuimapaikka-hausjarvi");
const cases=[
[jatka,"f74dd1224eed48b3cdf4f6703c58e327d8ec52f06a45de05fe955cde9602a98e","2027-02-28"],
[mustan,"bfb048b5a8ffd1ab84bb95ed965dddcad5e021c0e028d901660d21adc5025f7f","2027-01-31"],
[yks,"f3e31ffff3e0589c5a1bc7ee666b0cf5486a7fb068a70111890e81feb039800c","2027-01-07"],
];
for(const [r,proof,through] of cases){
 test(r.id+" binds exact current native whole-document proof, no shifted or invented schedule",()=>{
  assert.equal(r.proof,proof);assert.equal(r.through,through);
  const source={checkedAt:now,url:r.url},actual=saunaHours(r);
  assert.throws(()=>actual.parse(h,source,r.id,e),/needs review/);
  const scoped=saunaHours({...r,proof:saunaDocument(h,r).digest,supplement:r.supplement&&{...r.supplement,proof:saunaDocument(e).digest}});
  const out=scoped.parse(h,source,r.id,e);
  assert.ok(out.hours.some(x=>x.validTo===through));
  assert.ok(out.hours.find(x=>x.kind==="entry").week.every(x=>x===null));
  assert.ok(!Object.hasOwn(out,"admission"));
  assert.throws(()=>scoped.parse(h.replace("Verified current","Changed current"),source,r.id,e),/needs review/);
  if(r.supplement)assert.throws(()=>scoped.parse(h,source,r.id,e.replace("Same sauna","Other sauna")),/needs review/);
  assert.throws(()=>scoped.parse(h,{...source,checkedAt:"2027-07-01T00:00:00Z"},r.id,e),/needs review/);
  assert.throws(()=>scoped.parse(h,source,"fi-other",e),/needs review/);
 });
}
test("Jätkänkämpän date gate, Mustan access scope, Ykslammi attendance gate unchanged",()=>{
 assert.equal(jatka.supplement.proof,"806f150858ec79c47a96c57729880d6bebf98d7ac7fd88ff22f17ce5c54373bc");
 assert.equal(jatka.sessions[0].end,"2027-01-18");
 assert.equal(jatka.sessions[1].start,"2027-01-19");
 assert.equal(jatka.sessions[1].times,"- 16-21 - - - - -");
 assert.equal(mustan.sessions[0].times,"16-22 16-22 16-22 16-22 16-22 16-22 16-22");
 assert.match(mustan.sessions[1].label,/Pukutilat/);
 assert.equal(mustan.sessions[1].waterOpen,undefined);
 assert.ok(Object.values(mustan.sessionChanges).every(x=>x["Talvikauden yleinen saunavuoro"]==="?"));
 assert.equal(yks.sessions[0].end,"2027-01-06");
 assert.equal(yks.sessions[1].start,"2027-01-07");
 assert.equal(yks.sessions[1].times,"? ? ? ? ? ? ?");
 assert.deepEqual(yks.changes,{"2027-01-07":"17-20"});
});

import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {recordFinnishVisitorFacts,matchesFinnishVisitorReview} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";

test("Saimaan Rauha: scoped new English owner geometry preserves unmeasured conflicting depth and existing independent facts",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-saimaan-rauhan-kylpyla"),[entry]=review.entries;
  const now="2027-01-01T02:20:00Z";
  const section={id:review.section,name:review.name,website:review.website,environment:review.environment,address:review.address,
    amenities:{hotTub:{available:true}},hours:[{kind:"swim"}],exceptions:[],pools:[],admission:[{title:"Independent ticket"}],
    sources:{},notices:[{text:"Independent notice"}],visit:{notes:["Independent scope"],links:[]}};
  const facility={id:review.section,municipalityCode:review.code,sections:[section]};
  assert(matchesFinnishVisitorReview(review,facility,section));
  assert(!matchesFinnishVisitorReview(review,facility,{...section,address:"Unrelated venue"}));
  const before=structuredClone(section);
  assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T02:01:00Z"));
  assert.deepEqual(section,before);
  const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);
  assert(page); assert.deepEqual(page.keys,["dimensions"]);
  assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>Different edition</title>",now));
  assert.deepEqual(section,before);
  const synthetic="<title>Exact spa</title><article>Independent measured layout.</article>";
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
  applyFinnishVisitorPage(proof,section,synthetic,now);
  assert.deepEqual(section.pools.map(p=>[p.name,p.depth]),[["Vauva-allas",[0.26,0.26]],["Lastenallas",[0.7,0.7]],["Virtaava allas",[1.3,1.3]],["Hyppyallas",undefined],["Poreallas",undefined]]);
  assert.equal(section.poolCount,undefined);
  assert.deepEqual(section.sources.poolMeasurements,{url:entry.url,checkedAt:now});
  const {pools:_pools,sources:_sources,...rest}=section;
  assert.deepEqual(rest,Object.fromEntries(Object.entries(before).filter(([k])=>!["pools","sources"].includes(k))));
  section.pools=[{name:"Independent pool",kind:"leisure",length:15}];
  section.sources.poolMeasurements={url:review.website,checkedAt:now};
  const preserved=structuredClone(section);
  applyFinnishVisitorPage(proof,section,synthetic,"2027-01-01T02:21:00Z");
  assert.deepEqual(section,preserved);
});

test("Tervo: current municipality winter access replaces the exact unproven note, not independent ticket or sauna",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-tervon-avantouintipaikka"),entry=review.entries.find(e=>e.priorNote);
  const now="2027-01-01T02:20:00Z";
  const section={id:review.section,name:review.name,website:review.website,environment:review.environment,address:review.address,
    amenities:{sauna:{available:true,note:"Independent harbour scope"}},hours:[],exceptions:[],pools:[],
    admission:[{title:"Avantouinnin kausimaksu",prices:["18,33 €"],url:entry.url,checkedAt:now}],
    sources:{},notices:[],visit:{notes:[entry.priorNote],links:[{title:"Official source",url:review.website}]}};
  const facility={id:review.section,municipalityCode:review.code,sections:[section]};
  const before=structuredClone(section);
  const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);
  assert(page); assert.deepEqual(page.keys,["visitor"]);
  assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>Different edition</title>",now));
  assert.deepEqual(section,before);
  const synthetic="<title>Winter swimming</title><article>Paid swimming and key.</article>";
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
  applyFinnishVisitorPage(proof,section,synthetic,now);
  assert.deepEqual(section.visit.notes,[entry.note]);
  assert.match(section.visit.notes[0],/maksullinen talviuinti.*uintioikeus ja pukutilojen avain/u);
  assert.equal(section.sources.visit.url,entry.url);
  assert.deepEqual(section.admission,before.admission);
  assert.deepEqual(section.amenities,before.amenities);
  assert.deepEqual(section.hours,before.hours);
  section.visit.notes=["New independent source"];
  section.sources.visit={url:review.website,checkedAt:now};
  const preserved=structuredClone(section);
  applyFinnishVisitorPage(proof,section,synthetic,"2027-01-01T02:21:00Z");
  assert.deepEqual(section,preserved);
});

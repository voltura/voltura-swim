import test from "node:test";
import assert from "node:assert/strict";
import {sliteGeometry154 as r,verifySliteQuestionnaire154,verifySliteCurrentPool154,verifySlitePhoto154,sliteGeometryRoute154,refreshSliteGeometry154} from "../scripts/swedish-slite-pool-geometry-154.mjs";
const html=(url,title,body)=>`<!doctype html><html><head><title>${title}</title><link rel="canonical" href="${url}"></head><body><main>${body}</main></body></html>`;
const rows=[["Location of the pool:","Outdoor pool"],["Pool surface size:","144 m2"],["Pool minimum depth:","0,1 m"],["Pool maximum depth:","1,4 m"],["Pool maximum length:","18 m"]];
const row=(q,a)=>`<div class="QuestionnaireText_container__Xhwt6 QuestionnaireText_containerHidden__Rvyr6"><span class="QuestionnaireText_question__vP_ZP">${q}</span><span class="QuestionnaireText_answer__ObJWS">${a}</span></div>`;
const good=html(r.url,r.title,`<h1>Slite Strand resort</h1><span class="TopSection_addressText__Fm_gR">,</span><span class="TopSection_addressText__Fm_gR">${r.address}</span>
 <div class="CategoriesList_categoryItem__MqOfd"><div class="CategoryInfo_titleContainer__0YPNW">Pool</div>
 <div class="CategoryInfo_questionnaireHeader__pdaa2">Questionnaire<div class="CategoryInfo_lastUpdated__q_t8F">Answers last updated by Slite Strand resort</div></div>
 <div class="CollectionQuestionnaire_contentContainer__03Dur"></div><div class="CollectionQuestionnaire_contentContainer__03Dur CollectionQuestionnaire_hidden__NpOgm">${rows.map(([q,a])=>row(q,a)).join("")}</div><span class="CategoryInfo_showMoreButton__KqQSc">Show more...</span></div>`);
test("Read only unique named owner questionnaire, never summaries or wrong address",()=>{
 assert.ok(verifySliteQuestionnaire154(good));
 for(const bad of [
   good.replace("Answers last updated by Slite Strand resort","AI-generated"),
   good.replace("Strandvägen 4","Strandvägen 8"),
   good.replace("18 m","99 m"),
   good.replace("Show more...","No disclosure"),
   good.replace(row(...rows[4]),row(...rows[4])+row(...rows[4])),
   good.replace(row(...rows[4]),row(...rows[4]).replace("<div","<div hidden")),
   good.replace("Pool maximum length:","Pool maximum depth:"),
   good.replace(r.url,"https://wrong.test/")
 ])assert.throws(()=>verifySliteQuestionnaire154(bad));
});
const owner=html(r.owner,r.ownerTitle,`<article><p>Uteservering på bryggan, pool, vedbastu</p><figure class="articleImg"><img src="/media/1793/poolen-pa-slite-strand.jpeg"></figure></article>`);
const season=html(r.website,"Poolen på Strandbaren - Slite Strand Resort","<h1>Poolen på strandbaren</h1><p>För att bada i poolen måste du boka och betala för en fast solsäng.</p><p>Vi har begränsat antal badande i vår pool till dom 14 fasta solsängar vi har runt poolen</p>");
test("Current exact pool article must bind reviewed full-pool photo, not hidden or unrelated media",()=>{
 assert.ok(verifySliteCurrentPool154(owner,season));
 assert.throws(()=>verifySliteCurrentPool154(owner.replace("<figure","<figure hidden"),season),/footprint/);
 assert.throws(()=>verifySliteCurrentPool154(owner.replace("poolen-pa-slite-strand.jpeg","other.jpeg"),season),/footprint/);
 assert.throws(()=>verifySliteCurrentPool154(owner,season.replace("14 fasta solsängar","10 solsängar")),/footprint/);
 assert.throws(()=>verifySlitePhoto154(new Uint8Array(r.photoBytes)),/photograph/);
});
const stamp="2027-01-02T12:30:00Z",today="2027-01-02";
const mk=()=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[{id:r.id,name:r.name,address:r.address,website:r.website,environment:"outdoor",reservationOnly:true,pools:[{name:"Utomhuspool",kind:"leisure"}],sources:{facts:{url:r.website,checkedAt:stamp}},amenities:{accessible:{available:true}}}]});
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
test("Exact current reviewed geometry, stale-hour and unrelated dimensions untouched",async()=>{
 const f=mk(),s=f.sections[0],before=structuredClone(s);
 assert.equal(sliteGeometryRoute154(f,s,today),r.url);
 assert.ok(await refreshSliteGeometry154([f],new Map(),assert.fail,safe,stamp,today));
 assert.deepEqual(s.pools, [{name:"Utomhuspool",kind:"leisure",length:18,depth:[0.1,1.4]}]);
 assert.deepEqual(s.sources.poolMeasurements,{url:r.url,checkedAt:r.checkedAt});
 delete s.pools[0].length;delete s.pools[0].depth;delete s.sources.poolMeasurements;assert.deepEqual(s,before);
 const wrong=mk();wrong.sections[0].address="Annan plats";assert.equal(sliteGeometryRoute154(wrong,wrong.sections[0],today),undefined);
 assert.equal(await refreshSliteGeometry154([wrong],new Map(),assert.fail,safe,stamp,today),false);
 const conflicting=mk();conflicting.sections[0].pools[0].length=20;const original=structuredClone(conflicting);
 assert.equal(await refreshSliteGeometry154([conflicting],new Map(),assert.fail,safe,stamp,today),false);assert.deepEqual(conflicting,original);
});
test("Expired or conflicting source is never reapplied; transient failure preserves own last verified receipt",async()=>{
 const f=mk(),s=f.sections[0],before=structuredClone(s);
 await refreshSliteGeometry154([f],new Map(),assert.fail,safe,stamp,today);
 const own=structuredClone(s),later="2027-01-10T12:00:00Z",laterDay="2027-01-10";let reads=0;
 const read=async()=>{reads++;throw Error("transport")};
 assert.ok(await refreshSliteGeometry154([f],new Map(),read,safe,later,laterDay));assert.deepEqual(s,own);assert.equal(reads,4);
 assert.ok(await refreshSliteGeometry154([f],new Map(),async()=>"changed",safe,later,laterDay));assert.deepEqual(s,before);
 assert.ok(await refreshSliteGeometry154([f],new Map(),assert.fail,safe,stamp,today));
 assert.ok(await refreshSliteGeometry154([f],new Map(),assert.fail,safe,"2028-01-01T12:00:00Z","2028-01-01"));
 assert.deepEqual(s,before);
});

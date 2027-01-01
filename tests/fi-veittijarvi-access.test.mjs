import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-veittijarven-sauna-ylojarvi",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T09:05:00Z";
function fresh(){
 const cat=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))),f=cat.facilities.find(f=>f.id===id),s=f.sections[0];
 s.amenities.accessible={available:null};
 return {cat,f,s};
}
const primary='<title>'+r.primaryTitle+'</title><link rel="canonical" href="'+r.url+'"><meta property="article:published_time" content="'+r.primaryPublished+'"><main><article id="post-126002" class="category-lukijalta status-publish"><h1>'+r.primaryHeading+'</h1><div class="entry-content">'+[...r.primaryEvidence,"Other paragraph","Signature context"].map(v=>"<p>"+v+"</p>").join("")+'</div></article></main>';
const secondary='<title>Yhteystiedot - Ylöjärven Avantouimarit ry</title><link rel="canonical" href="'+r.supplement+'"><main><h1>Yhteystiedot</h1><p>'+r.evidence.join(" ")+'</p></main>';
const data={primary,secondary};
test("Veittijärvi club's dated built adaptations apply only original sauna, never later third sauna or water-entry lift",()=>{
 const {cat,f,s}=fresh();
 applyFinnishVisitorFacts(cat,"2027-01-01T09:00:00Z");
 const before=structuredClone(s);
 assert.deepEqual(s.amenities.accessible,{available:null});
 assert.ok(applyFinnishVisitorFacts(cat,at));
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.deepEqual({...s.amenities,accessible:before.amenities.accessible},before.amenities);
 assert.match(s.amenities.accessible.note,/paineilmatoiminen nostettava laudeosa/u);
 assert.match(s.amenities.accessible.note,/ei joulukuussa 2026 avattua kolmatta saunaa/u);
 assert.match(s.amenities.accessible.note,/nykyistä veteen siirtymistä ei ole vahvistettu/u);
 assert.ok(isCatalogue(cat));
 applyFinnishVisitorFacts(cat,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.source.checkedAt,entry.checkedAt);
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.closure={reason:"Closed"};},(f)=>{f.operator="Other";}]) {
  const x=fresh();mutate(x.f,x.s);
  assert.ok(!finnishVisitorPages("fi",x.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Veittijärvi signed letter, exact dated paragraphs and current same operator location required",async()=>{
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 assert.deepEqual(p.keys,["accessible"]);
 const verified={...p,entry:{...p.entry,digest:adaptedAccessPairFingerprint(id,r.url,data)}};
 for(const changed of [{...data,primary:primary.replace(r.primaryPublished,"2027-01-01")},
  {...data,primary:primary.replace(r.primaryEvidence[2],"Lift planned")},
  {...data,primary:primary.replace(r.primaryEvidence[4],"Other author")},
  {...data,primary:primary.replace('<p>'+r.primaryEvidence[2],'<p hidden>'+r.primaryEvidence[2])},
  {...data,secondary:secondary.replace("Viljakkalantie 140","Other address")}])
  assert.throws(()=>applyFinnishVisitorPage(verified,s,changed,at));
 // Newspaper's unrelated ad or recommendation content is not the signed letter.
 assert.doesNotThrow(()=>adaptedAccessPairFingerprint(id,r.url,{...data,primary:primary.replace("</article>","<aside>Other recommendation</aside></article>")}));
 applyFinnishVisitorPage(verified,s,data,at);
 assert.equal(s.amenities.accessible.source.checkedAt,at);
 s.amenities.accessible={available:false,source:{url:"https://example.invalid/new",checkedAt:at}};
 applyFinnishVisitorPage(verified,s,data,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.available,false);
 const seen=[],fake=async(url)=>{const u=String(url);seen.push(u);const res=new Response(u===r.url?primary:secondary,{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:u});return res;};
 assert.deepEqual(await readAdaptedAccessPair(id,r.url,fake),data);
 assert.deepEqual(seen,[r.url,r.supplement]);
 await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));
});

import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {vierumakiAccessibilityFingerprint} from "../scripts/fi-vierumaki-accessibility.mjs";

const now="2027-01-01T04:17:00Z";
const next="2027-01-01T04:18:00Z";
const make=review=>{
  const s={id:review.section,name:review.name,address:review.address,website:review.website,environment:review.environment,reservationOnly:review.reservationOnly,
    amenities:{},sources:{},pools:[],hours:[{kind:"swim"}],exceptions:[],holidays:[],admission:[],notices:[],visit:{notes:[],links:[]}};
  return [{id:review.facility??review.section,municipalityCode:review.code,sections:[s]},s];
};
const url="https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli";

function nuxtPage({path=new URL(url).pathname,title="Uimahalli & kylpylä",entryName="Uimahalli Hyvä tietää teksti",extra=false,rows=["Current wheelchair access stops at the pool steps","No accessible sauna","A shower wheelchair is available"]}={}){
  const a=[null];const add=x=>(a.push(x),a.length-1);
  const refText=value=>add({nodeType:add("text"),value:add(value)});
  const line=(nodeType,content)=>add({nodeType:add(nodeType),content:add(content.map(refText))});
  const heading=line("heading-4",["Hyvä tietää:"]);
  const label=line("paragraph",["ESTEETTÖMYYS"]);
  const list=add({nodeType:add("unordered-list"),content:add(rows.map(row=>add({nodeType:add("list-item"),content:add([line("paragraph",[row])])})))});
  const components=()=>{
    const doc=add({nodeType:add("document"),content:add([heading,label,list])});
    const fields=add({entryName:add(entryName),content:doc});
    const text=add({contentType:add("wysiwygBlock"),fields});
    return add({contentType:add("imageHalfTextHalf"),text});
  };
  const page=add({title:add(title),data:add(extra?[components(),components()]:[components()])});
  const state=add({content:page,ignored:add({irrelevant:"unrelated"})});
  const root=add({path:add(path),pinia:add(["Reactive",state])});
  a[0]=["ShallowReactive",root];
  return `<title>Uimahalli &amp; kylpylä - Vierumäki</title><article>Public pool page</article><script type="application/json" id="__NUXT_DATA__">${JSON.stringify(a)}</script>`;
}

test("Poukama mobility information belongs to the exact pool, not all destination services",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-kemijarven-uimahalli-poukama"),entry=review.entries.find(e=>e.url.includes("visitkemijarvi.fi"));
  const [f,s]=make(review),before=structuredClone(s);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["accessible"]);
  const example="<title>Poukama access</title><article>Verified swimming pool guidance</article>";
  assert.throws(()=>applyFinnishVisitorPage(page,s,example,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(example,page.url).digest}};
  applyFinnishVisitorPage(verified,s,example,now);
  assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.amenities.accessible.source,{url:entry.url,checkedAt:now});
  assert.deepEqual({...s,amenities:{}},before);
  applyFinnishVisitorPage(verified,s,example,next);assert.equal(s.amenities.accessible.source.checkedAt,next);
});

test("Vierumäki exact public Nuxt accessibility block, not unrelated data or another venue",()=>{
  const html=nuxtPage(),proof=vierumakiAccessibilityFingerprint(html,url);
  assert.equal(proof.rows.length,3);
  assert.throws(()=>vierumakiAccessibilityFingerprint(html,url+"/other"));
  for(const options of [{path:"/other"},{title:"Another spa"},{entryName:"Another block"},{extra:true},{rows:["not enough rows"]}]){
    assert.throws(()=>vierumakiAccessibilityFingerprint(nuxtPage(options),url));
  }
  assert.notEqual(vierumakiAccessibilityFingerprint(nuxtPage({rows:["Changed access","No sauna","Other guidance"]}),url).digest,proof.digest);
  assert.throws(()=>vierumakiAccessibilityFingerprint(html.replace("__NUXT_DATA__","other"),url));
  assert.throws(()=>vierumakiAccessibilityFingerprint(html.replace("<script ","<div ").replace("</script>","</div>"),url));
  assert.throws(()=>vierumakiAccessibilityFingerprint(nuxtPage({rows:["x".repeat(13000),"b","c"]}),url));
  const oversized=nuxtPage({rows:["short","b","c"]});
  const m=oversized.match(/(<script[^>]+>)(.*)(<\/script>)/u);
  const a=JSON.parse(m[2]),textIndex=a.findIndex(v=>v==="short"),textRef=a.findIndex(v=>v&&typeof v==="object"&&!Array.isArray(v)&&v.value===textIndex);
  const parentRef=a.findIndex(v=>Array.isArray(v)&&v.length===1&&v[0]===textRef);
  // One short node expanded 100 times through each of three levels
  // would otherwise amplify a tiny serialized reference graph.
  const textNodeType=a[textRef].nodeType;
  const branchType=a.findIndex(v=>v==="paragraph");
  const add=v=>(a.push(v),a.length-1);
  const first=add({nodeType:branchType,content:add(Array(100).fill(textRef))});
  const second=add({nodeType:branchType,content:add(Array(100).fill(first))});
  assert(Number.isInteger(textNodeType)&&parentRef>=0);a[parentRef]=Array(100).fill(second);
  assert.throws(()=>vierumakiAccessibilityFingerprint(oversized.replace(m[2],JSON.stringify(a)),url),/expansion exceeds limit/u);

  const review=finnishVisitorReviews.find(r=>r.section==="fi-vierumaen-uimahalli"),entry=review.entries.find(e=>e.vierumakiAccessibility);
  const [f,s]=make(review),before=structuredClone(s),page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["accessible"]);
  assert.throws(()=>applyFinnishVisitorPage(page,s,html,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:proof.digest}};
  applyFinnishVisitorPage(verified,s,html,now);
  assert.equal(s.amenities.accessible.available,false);
  assert.deepEqual(s.amenities.accessible.source,{url:entry.url,checkedAt:now});
  assert.deepEqual({...s,amenities:{}},before);
  applyFinnishVisitorPage(verified,s,html,next);assert.equal(s.amenities.accessible.source.checkedAt,next);
  const independent=structuredClone(before);independent.amenities.accessible={available:true,source:{url:"https://other.example/",checkedAt:now}};
  const original=structuredClone(independent);
  applyFinnishVisitorPage(verified,independent,html,now);assert.deepEqual(independent,original);
  const moved=structuredClone(f);moved.sections[0].address="Another street";
  assert(!finnishVisitorPages("fi",moved,now,true).some(p=>p.entry===entry));
});

test("Vihkosaari outdoor natural-water course is only scoped detail, not a built pool or winter-lane guarantee",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-vihkosaaren-talviuintipaikka");
  const entry=review.entries[0],[f,s]=make(review);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["dimensions"]);
  const example="<title>Natural-water swimming course</title><article>Four rope-separated marked swimming lanes near a year-round dock.</article>";
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(example,page.url).digest}};
  const before=structuredClone(s);
  assert.throws(()=>applyFinnishVisitorPage(page,s,example,now));assert.deepEqual(s,before);
  applyFinnishVisitorPage(verified,s,example,now);
  assert.equal(s.pools.length,1);const [course]=s.pools;
  assert.equal(course.swimLength,25);assert.equal(course.restricted,true);
  assert(!("length" in course));assert(!("width" in course));assert(!("depth" in course));assert(!("lanes" in course));
  assert.equal(s.sources.poolMeasurements.url,entry.url);
  assert.deepEqual({...s,pools:[],sources:{}},before);
  s.pools[0].swimLength=20;const changed=structuredClone(s);
  applyFinnishVisitorPage(verified,s,example,next);
  assert.deepEqual(s,changed,"new geometry must not renew old proof");
});

test("Häyrylän municipal LIPAS natural-water distance pins exact name, city, point and type",async()=>{
  const {hayrylaCourseFingerprint,hayrylaCourseUrl}=await import("../scripts/fi-hayryla-course.mjs");
  const reviewed=finnishVisitorReviews.find(r=>r.section==="fi-hayrylan-avantouintipaikka"),entry=reviewed.entries[0];
  const [f,s]=make(reviewed),page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  const proof={"lipas-id":618026,name:"Häyrylän avantouintipaikka",status:"active",owner:"city",type:{"type-code":3240},
    location:{city:{"city-code":275},address:"Satamatie 59","postal-code":"44300",geometries:{features:[{geometry:{type:"Point",coordinates:[26.34426772886142,62.62487413761887]}}]}},
    "event-date":"2026-11-09T10:35:32.553Z",comment:"Avantouintipaikalla harjoitellaan tässä synteettisessä testissä. Unrelated text."};
  const text=JSON.stringify(proof),hash=hayrylaCourseFingerprint(text,hayrylaCourseUrl);
  const changed=structuredClone(proof);changed.comment+=" Additional unrelated text.";
  assert.equal(hayrylaCourseFingerprint(JSON.stringify(changed),hayrylaCourseUrl),hash);
  for(const field of ["lipas-id","name","status","owner"]){
    const changed={...proof,[field]:"other"};assert.throws(()=>hayrylaCourseFingerprint(JSON.stringify(changed),hayrylaCourseUrl));
  }
  const moved=structuredClone(proof);moved.location.geometries.features[0].geometry.coordinates=[26.34,62.62];
  assert.throws(()=>hayrylaCourseFingerprint(JSON.stringify(moved),hayrylaCourseUrl));
  assert.throws(()=>hayrylaCourseFingerprint(text,hayrylaCourseUrl+"1"));
  const before=structuredClone(s);
  assert.throws(()=>applyFinnishVisitorPage(page,s,text,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:hash}};
  applyFinnishVisitorPage(verified,s,text,now);
  assert.deepEqual(s.pools, [entry.newPool]);
  assert.equal(s.sources.poolMeasurements.url,entry.url);
  assert.deepEqual({...s,pools:[],sources:{}},before);
  applyFinnishVisitorPage(verified,s,text,next);assert.equal(s.sources.poolMeasurements.checkedAt,next);
});

test("Tykkimäen natural-water length does not imply a built pool or year-round terrace temperature",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-tykkimaen-sauna-kouvola"),entry=review.entries[0];
  const [f,s]=make(review),page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["dimensions"]);
  const example="<title>Sauna and Swimming</title><article>Natural-water swimming course and separate seasonal plunge pool.</article>";
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(example,page.url).digest}};
  const before=structuredClone(s);
  assert.throws(()=>applyFinnishVisitorPage(page,s,example,now));assert.deepEqual(s,before);
  applyFinnishVisitorPage(verified,s,example,now);
  assert.deepEqual(s.pools, [entry.newPool]);
  assert.equal(s.pools[0].swimLength,25);assert.equal(s.pools[0].restricted,true);
  assert(!("temperatureSource" in s.pools[0]));
  assert.deepEqual({...s,pools:[],sources:{}},before);
});

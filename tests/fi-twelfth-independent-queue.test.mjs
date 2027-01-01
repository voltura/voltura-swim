import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";

test("municipal gym and city bathing accessibility extend only exact reviewed Finnish amenities",()=>{
  const now="2027-01-01T04:40:00Z",next="2027-01-01T04:41:00Z";
  for(const [id,key,available,source] of [
    ["fi-hotel-kalevala","relaxArea",true,"https://hotellikalevala.fi/wellness/"],
    ["fi-utsjoen-uimahalli","gym",true,"https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/kuntosalit/"],
    ["fi-loyly-helsinki","accessible",false,"https://www.myhelsinki.fi/fi/vieraile/helsinki-opas/esteettomia-ravintoloita-helsingissa/"],
  ]){
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.url===source);
    const s={id,name:review.name,address:review.address,website:review.website,environment:review.environment,
      amenities:{},sources:{},pools:[],hours:[],exceptions:[],holidays:[],admission:[],notices:[],visit:{notes:[],links:[]}};
    const corrected=review.entries.find(e=>e.correctedAddress);
    if(corrected){s.address=corrected.correctedAddress;s.sources.address={url:corrected.url,checkedAt:corrected.checkedAt};}
    const f={id,municipalityCode:review.code,sections:[s]};
    const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
    assert.deepEqual(page.keys,[key]);
    assert(!finnishVisitorPages("fi",{...f,sections:[{...s,address:"another location"}]},now,true).some(p=>p.entry===entry));
    const example="<title>Public venue</title><article>Independent visitor evidence</article>";
    const verified={...page,entry:{...entry,digest:nordicPageFingerprint(example,page.url).digest}};
    const before=structuredClone(s),wrong={...structuredClone(s),id:"another-venue"},wrongBefore=structuredClone(wrong);
    assert.throws(()=>applyFinnishVisitorPage(page,s,example,now));assert.deepEqual(s,before);
    assert.throws(()=>applyFinnishVisitorPage(verified,wrong,example,now));assert.deepEqual(wrong,wrongBefore);
    applyFinnishVisitorPage(verified,s,example,now);
    assert.equal(s.amenities[key].available,available);
    assert.equal(s.amenities[key].note,entry.amenityNotes[key]);
    assert.deepEqual(s.amenities[key].source,{url:source,checkedAt:now});
    assert.deepEqual({...s,amenities:{}},before);
    applyFinnishVisitorPage(verified,s,example,next);
    assert.equal(s.amenities[key].source.checkedAt,next);
    const independent=structuredClone(s);
    independent.amenities[key]={available:!available,source:{url:"https://another.example/verified",checkedAt:now}};
    const independentBefore=structuredClone(independent);
    applyFinnishVisitorPage(verified,independent,example,next);
    assert.deepEqual(independent,independentBefore);
  }
});

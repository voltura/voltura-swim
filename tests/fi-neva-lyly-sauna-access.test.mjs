import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-neva-lylyn-sauna-karvia",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0];
const at="2027-01-01T09:52:00Z";
function seed(){
 const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>f.id===id);const f=c.facilities[0],s=f.sections[0];return {c,f,s};
}
function synthetic(){
 const source={"lipas-id":620484,name:"Neva-Lylyn saunatupa (avoin)",owner:"city",status:"active","event-date":"2026-06-26T12:53:59.710Z",
   type:{"type-code":302},location:{city:{"city-code":230},address:"Alkkiantie 1454","postal-code":"39750","postal-office":"Karvia",geometries:{features:[{geometry:{type:"Point",coordinates:[22.842635440097784,62.19509667353876]}}]}},
   activities:{"outdoor-recreation-facilities":{accessibility:{fi:"Saunaan ei ole esteetöntä pääsyä."},images:[{"alt-text":{fi:"Saunan vieressä on esteetön ulkokäymälä ja kaivo."}}]}}};
 const secondary='<html><head><title>Neva-Lyly - Willi Karvia</title><link rel="canonical" href="'+r.supplement+'"></head><body><main><h1>Neva-Lyly</h1><p>'+r.evidence.join(" ")+'</p></main></body></html>';
 return {primary:JSON.stringify(source),secondary};
}
const page=f=>finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
test("exact sauna entry negative and separately accessible outdoor toilet preserve other venue facts",()=>{
 const {c,s}=seed(),before=structuredClone(s);
 assert.equal(s.amenities.accessible.available,null);
 applyFinnishVisitorFacts(c,"2027-01-01T09:51:00Z");
 assert.deepEqual(s.amenities.accessible,before.amenities.accessible);
 applyFinnishVisitorFacts(c,at);
 assert.deepEqual(s.amenities.accessible,{available:false,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.ok(isCatalogue(c));
 assert.deepEqual(s.amenities,{...before.amenities,accessible:s.amenities.accessible});
 assert.deepEqual(s.pools,before.pools);
 assert.deepEqual(s.admission,before.admission);
 assert.match(s.amenities.accessible.note,/esteetön ulkokäymälä/);
 const independent=seed();independent.s.amenities.accessible={available:true,source:{url:"https://example.invalid/newer",checkedAt:at}};
 applyFinnishVisitorFacts(independent.c,"2027-01-01T10:00:00Z");
 assert.equal(independent.s.amenities.accessible.available,true);
 const wrong=seed();wrong.s.location=[0,0];assert.equal(page(wrong.f),undefined);
});
test("exact official negative, adjacent WC, event date, point and current site identity are required",()=>{
 const {f,s}=seed(),p=page(f),d=synthetic();assert.ok(p);
 const verified={...p,entry:{...p.entry,digest:adaptedAccessPairFingerprint(id,r.url,d)}};
 const before=structuredClone(s);
 for(const [old,current] of [["Saunaan ei ole esteetöntä pääsyä.","Saunaan on esteetön pääsy."],["Saunan vieressä on esteetön ulkokäymälä ja kaivo.","Alueella on käymälä."],["2026-06-26T12:53:59.710Z","2027-01-01T08:00:00.000Z"],["22.842635440097784","0"]]){
   assert.throws(()=>applyFinnishVisitorPage(verified,s,{...d,primary:d.primary.replace(old,current)},at));
   assert.deepEqual(s,before);
 }
 assert.throws(()=>applyFinnishVisitorPage(verified,s,{...d,secondary:d.secondary.replace(r.evidence[0],"Different site")},at));
 applyFinnishVisitorPage(verified,s,d,at);
 assert.equal(s.amenities.accessible.available,false);
 assert.equal(s.amenities.accessible.source.checkedAt,at);
});
test("live exact municipal LIPAS and tourism witnesses match", {skip:process.env.VOLTURA_LIVE_FI_NEVA_LYLY!=="1"},async()=>{
 const proof=await readAdaptedAccessPair(id,r.url);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,proof),entry.digest);
});

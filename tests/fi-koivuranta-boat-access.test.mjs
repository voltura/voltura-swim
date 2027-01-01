import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-koivurannan-saunalautta-oulu",rule=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T10:12:00Z";
function fresh(){
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id);
 // Current official public sauna mode is applied by the existing collection migration.
 s.reservationOnly=false;return {cat,f,s};
}
test("Koivuranta wheelchair boarding is scoped to the named boat rental listing",()=>{
 const {cat,f,s}=fresh();assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,"2027-01-01T10:09:00Z");assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.accessible.available,true);
 assert.ok(isCatalogue(cat));assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:entry.checkedAt});
 assert.match(s.amenities.accessible.note,/risteily- ja saunatilatuotteelle/u);assert.match(s.amenities.accessible.note,/ei vahvista kaikkien kulkusiltojen/u);
 assert.equal(Boolean(s.reservationOnly),false);
 for(const mutate of [(f,s)=>{s.reservationOnly=true;},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";}]){
   const t=fresh();mutate(t.f,t.s);applyFinnishVisitorFacts(t.cat,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);assert.ok(!finnishVisitorPages("fi",t.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Koivuranta requires visible exact labelled positive row, not hidden or other product",()=>{
 const html=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main>'+body+'</main></body></html>';
 const rows=rule.rows.map(([label,val])=>'<div class="product-content-inforow"><div class="product-content-infolabel">'+label+'</div><div class="product-content-infovalue">'+val+'</div></div>').join("");
 const data={primary:html(rule.url,rule.primaryTitle,"<h1>"+rule.primaryHeading+"</h1><p>"+rule.primaryEvidence.join(" ")+"</p>"+rows),secondary:html(rule.supplement,rule.secondaryTitle,"<h1>Operator</h1><p>"+rule.evidence.join(" ")+'</p><a href="'+rule.publicLink+'">Public sauna</a>')};
 const digest=adaptedAccessPairFingerprint(id,rule.url,data);assert.equal(digest,entry.digest);
 assert.equal(adaptedAccessPairFingerprint(id,rule.url,{...data,primary:data.primary.replace("</main>","<p>New calendar</p></main>")}),digest);
 for(const bad of [{...data,primary:data.primary.replace("Pääsy pyörätuolilla","Ei pääsyä pyörätuolilla")},{...data,primary:data.primary.replace('>Pääsy pyörätuolilla',' hidden>Pääsy pyörätuolilla')},{...data,secondary:data.secondary.replace(rule.publicLink,"https://other.invalid")}])
   assert.throws(()=>adaptedAccessPairFingerprint(id,rule.url,bad));
});
test("live Koivuranta same owner public sauna listing on Visit Oulu confirms same boat",{skip:process.env.VOLTURA_LIVE_FI_KOIVURANTA!=="1"},async()=>{
 const data=await readAdaptedAccessPair(id,rule.url);assert.equal(adaptedAccessPairFingerprint(id,rule.url,data),entry.digest);
 const url="https://visitoulu.johku.com/fi_FI/kauden-suosituimmat/koivurannansaunalautta-yleinen-saunavuoro";
 const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);
 const p=nordicPageFingerprint(await readSourceResponse(r,"html"),url);
 assert.equal(p.title,"Yleinen saunavuoro - Visit Oulu");assert.ok(p.text.includes("Kasarmintie 51, kohdalla, 90230 Oulu"));
 assert.ok(p.text.includes("Tiedustelut KS-Lautta Oy"));assert.ok(p.text.includes("Y-tunnus: 3496433-4"));
 const {f,s}=fresh(),page=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 applyFinnishVisitorPage(page,s,data,at);assert.equal(s.amenities.accessible.available,true);
});

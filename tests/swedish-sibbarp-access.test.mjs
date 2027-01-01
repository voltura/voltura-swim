import assert from "node:assert/strict";
import test from "node:test";
import {collectSibbarpAccess,verifySibbarpDocument,verifySibbarpDocumentText,verifySibbarpPage,sibbarpAccess as r} from "../scripts/swedish-sibbarp-access.mjs";
const now="2027-01-01T17:20:00Z";
const html=(u,title,h,body)=>"<html><head><title>"+title+"</title><link rel='canonical' href='"+u+"'></head><body><main><h1>"+h+"</h1>"+body+"</main></body></html>";
const pages=new Map([
 [r.site,html(r.site,"Classes — Sibbarps Kallbadhus","","<p>Hela anläggningen är mixad dessa dagar, dvs det finns ingen dam eller herrsida. Detta gäller bad, bastu, omklädningsrum samt duschar.</p>")],
 [r.city,html(r.city,"Sibbarpsstranden - Malmö stad","Sibbarpsstranden","<p>På Sibbarps kallbadhus har du möjlighet att kallbada mot öppet hav året runt.</p>")],
 [r.association,html(r.association,"Medlemssida | sibbarpsbastuvänner.se","sibbarpsbastuvänner.se","<p>2026-06-23 Återkoppling resterande punkter från SBV, Sibbarps kallbadhus 15 april 2026</p><a href='"+r.june+"'>Läs här</a><p>2026-11-17 Minnesanteckningar från brukarråd den 13 oktober</p><a href='"+r.november+"'>Minnesanteckningar</a>")]
]);
const juneText=["Ramp för funktionshindrade – hela badet är tillgänglighetsanpassad med ramper och lift. Vänligen återkom mer specifikt var ni önskar ramp."];
const novText=["","","Föreningen tog också upp att det större utrymmet avsett för personer med funktionsnedsättning används till förvaring och önskade att verksamheten ser över möjligheten att rensa det. Frågorna hann inte behandlas under mötet.","","","",""];
const pdfs=new Map([[r.june,juneText],[r.november,novText]]);
const verify=async(b,u)=>verifySibbarpDocumentText(b,u);
const fetch=async(u,format)=>{if(format==="bytes")return pdfs.get(u);return pages.get(u);};
const attempt=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
function target(){
 const s={id:r.id,name:r.name,website:r.site,environment:"outdoor",address:"Strandgatan 85",amenities:{sauna:{available:true},cafe:{available:true}},visit:{notes:["Annan uppgift"],links:[{title:"Övrig info",url:r.site}]}};
 return {id:r.id,name:r.name,operator:r.name,municipalityCode:"1280",sections:[s]};
}
test("exact dated municipal ramps and lift evidence with unresolved storage limitation; no generic access or wrong venue",async()=>{
 const f=target(),s=f.sections[0],a=await collectSibbarpAccess(f,s,now,fetch,attempt,verify);
 assert.deepEqual(a.sections[0].amenities.accessible,{available:true,source:{url:r.june,checkedAt:now},validTo:r.validTo,guidance:r.guidance});
 assert.ok(a.sections[0].visit.notes.includes("Annan uppgift"));
 assert.ok(a.sections[0].visit.notes.includes(r.guidance));
 assert.ok(r.guidance.includes("typ av lift, aktuell funktion och självständigt vatteninträde är inte verifierade"));
 assert.ok(r.guidance.length<=500,"Catalogue amenity guidance limit");
 assert.deepEqual(a.sections[0].amenities.sauna,s.amenities.sauna);
 assert.deepEqual(a.sections[0].amenities.cafe,s.amenities.cafe);
 for(const [u,h] of pages)assert.equal(verifySibbarpPage(h,u),true);
 assert.equal(verifySibbarpPage(pages.get(r.association).replace(r.november,"https://example.com/"),r.association),false);
 assert.equal(verifySibbarpDocumentText(juneText,r.june),true);
 assert.equal(verifySibbarpDocumentText(novText,r.november),true);
 assert.equal(verifySibbarpDocumentText(juneText,r.november),false);
 assert.equal(await verifySibbarpDocument(new Uint8Array([37,80,68,70,45]),r.june),false);
 const wrong={...f,sections:[{...s,address:"Fel adress"}]};
 assert.deepEqual(await collectSibbarpAccess(wrong,s,now,()=>assert.fail("wrong identity"),attempt,verify),wrong);
});
test("prior evidence retained only with bounded cache/transport; exact mismatch and expiry retire it, independent proof survives",async()=>{
 const f=target(),s=f.sections[0],a=await collectSibbarpAccess(f,s,now,fetch,attempt,verify),prior=a.sections[0],later="2027-01-02T18:00:00Z";
 const cached=await collectSibbarpAccess(f,prior,"2027-01-01T18:00:00Z",()=>assert.fail("cache"),attempt,verify);
 assert.equal(cached.sections[0].amenities.accessible.source.checkedAt,now);
 const mismatch=await collectSibbarpAccess(a,prior,later,async(u,type)=>u===r.november?[]:fetch(u,type),attempt,verify);
 assert.equal(mismatch.sections[0].amenities.accessible.available,null);
 assert.ok(!mismatch.sections[0].visit.notes.includes(r.guidance));
 assert.ok(mismatch.sections[0].visit.notes.includes("Annan uppgift"));
 const transport=await collectSibbarpAccess(f,prior,later,async()=>{throw Error("transport")},attempt,verify);
 assert.equal(transport.sections[0].amenities.accessible.source.checkedAt,now);
 const expired=await collectSibbarpAccess(a,prior,"2027-07-01T00:00:00Z",()=>assert.fail("expired"),attempt,verify);
 assert.equal(expired.sections[0].amenities.accessible.available,null);
 for(const available of [true,false]){
  const independent={...s,amenities:{...s.amenities,accessible:{available,source:{url:"https://example.com/actual-access",checkedAt:now}}}};
  const keep=await collectSibbarpAccess(f,independent,now,()=>assert.fail("independent"),attempt,verify);
  assert.deepEqual(keep.sections[0].amenities.accessible,independent.amenities.accessible);
 }
 const {collectVerifiedSwedishFilters}=await import("../scripts/swedish-verified-visitor-filters.mjs");
 const piped=await collectVerifiedSwedishFilters(f,prior,"2027-01-01T18:00:00Z",async()=>{throw Error("unrelated fixture")},attempt);
 assert.deepEqual(piped.sections[0].amenities.accessible,prior.amenities.accessible);
});

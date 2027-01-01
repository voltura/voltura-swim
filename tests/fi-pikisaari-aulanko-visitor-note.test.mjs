import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {finnishPoolFilterSource} from "../scripts/finnish-pool-filters.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const pika="fi-pikisaaren-sauna-masku",aul="fi-scandic-aulangon-kylpyla",at="2027-01-01T09:38:00Z";
function fixture(id){const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));const f=cat.facilities.find(f=>f.id===id);cat.facilities=[f];delete cat.cardThumbnails;return{cat,f,s:f.sections[0]};}
test("Pikisaari current temporary sauna and ownership update replace two exact stale notes without inventing operation",()=>{for(const legacy of [false,true]){const {cat,f,s}=fixture(pika);if(legacy)s.visit.notes=["Yleinen saunavuoro. Tarkista vuorot, hinnat ja mahdollinen varaus ylläpitäjältä."];const previous=structuredClone({admission:s.admission,hours:s.hours,amenities:s.amenities});applyFinnishVisitorFacts(cat,at);assert.equal(s.visit.notes.length,3);assert.match(s.visit.notes[0],/väliaikainen sauna.*vuoroja, hintoja, lämmitystä tai varausehtoja ei ole vahvistettu/u);assert.match(s.visit.notes[1],/yksin Maskun kunnan omistukseen 28\.9\.2026/u);assert.match(s.visit.notes[2],/vaurioitui tulipalossa 3\.7\.2025/u);assert.deepEqual({admission:s.admission,hours:s.hours,amenities:s.amenities},previous);assert.equal(s.closure,undefined);assert.equal(f.operator,"");assert.ok(isCatalogue(cat));const notes=structuredClone(s.visit);applyFinnishVisitorFacts(cat,at);assert.deepEqual(s.visit,notes);} });
test("Aulanko historical equipment is a visit note only and never a current filter",()=>{const {cat,s}=fixture(aul);const original=structuredClone(s.amenities.accessible),pools=structuredClone(s.pools);applyFinnishVisitorFacts(cat,at);assert.ok(s.visit.notes.some(t=>t.includes("13.12.2020")&&t.includes("nykyistä saatavuutta tai toimintaa ei ole vahvistettu")));assert.deepEqual(s.amenities.accessible,original);assert.deepEqual(s.pools,pools);assert.ok(isCatalogue(cat));});
test("live exact Pikisaari and Aulanko articles match pinned reviewed facts",{skip:process.env.VOLTURA_LIVE_FI_PIKA_AULA!=="1"},async()=>{const get=async url=>{const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);assert.equal(r.url,url);return readSourceResponse(r,"html");};const {f,s}=fixture(pika);const review=finnishVisitorPages("fi",f,at,true).filter(p=>p.url.startsWith("https://masku.fi/")||p.url.startsWith("https://www.vakka.fi/"));assert.equal(review.length,4);for(const p of new Map(review.map(p=>[p.url,p])).values()){const html=await get(p.url);assert.equal(nordicPageFingerprint(html,p.url).digest,p.entry.digest);assert.deepEqual(p.keys,["visitor"]);assert.throws(()=>applyFinnishVisitorPage(p,s,"<title>Different</title><p>Different facts</p>",at));}const a=fixture(aul),p=finnishVisitorPages("fi",a.f,at,true).find(p=>p.url.includes("palmuasema.fi"));assert.deepEqual(p.keys,["visitor"]);const html=await get(p.url);assert.equal(nordicPageFingerprint(html,p.url).digest,p.entry.digest);const operator=nordicPageFingerprint(await get(a.s.website),a.s.website);assert.ok(operator.text.includes("kuntouintiallas, monitoimiallas porepenkkeineen"));applyFinnishVisitorPage(p,a.s,html,at);assert.equal(a.s.amenities.accessible.available,null);assert.ok(a.s.visit.notes.some(t=>t.includes("levyallasnostimet")));});

test("Pikisaari former operator alias preserves exact historical routing without claiming current ownership",()=>{
 const {cat,f,s}=fixture(pika),old=structuredClone(f);
 assert.equal(f.operator,"Nousiaisten kunta");
 assert.equal(finnishPoolFilterSource("fi",f,s).url,s.website);
 applyFinnishVisitorFacts(cat,"2026-12-11T09:00:00Z");
 assert.deepEqual(f,old);
 assert.equal(finnishPoolFilterSource("fi",f,s).url,s.website);
 applyFinnishVisitorFacts(cat,at);
 assert.equal(f.operator,"");
 assert.equal(finnishPoolFilterSource("fi",f,s).url,s.website);
 const wrong=structuredClone(f);wrong.operator="Different municipality";
 assert.equal(finnishPoolFilterSource("fi",wrong,wrong.sections[0]),undefined);
});

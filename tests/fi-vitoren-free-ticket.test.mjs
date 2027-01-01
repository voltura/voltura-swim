import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {vitorenFreeTicket,vitorenFreeTickets,vitorenWitnesses,vitorenDocument} from "../scripts/fi-vitoren-free-ticket.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";

const ticket=vitorenFreeTickets[1];
const at="2027-01-01T09:15:00Z";
function seed(){
 const c=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>f.id===ticket.section);
 return c;
}
const rule=(f,when=at)=>finnishTicketPages("fi",f,when,true).find(p=>p.item===ticket);
test("Vitören independent zero-fee review preserves exact venue and requires its actual reviewed date",()=>{
 const c=seed(),f=c.facilities[0],s=f.sections[0],before=structuredClone(s);
 assert.deepEqual(s.admission,ticket.initialAdmission);
 assert.equal(applyReviewedFinnishTickets(c,"2027-01-01T09:14:00Z"),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.equal(isCatalogue(c),true);
 assert.deepEqual(s.admission,[{...ticket.updated[0],url:ticket.url,checkedAt:ticket.checkedAt}]);
 assert.deepEqual({...s,admission:before.admission},before);
 assert.match(s.admission[0].scope,/ei venematka/);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 for(const mutate of [s=>{s.location=[0,0];},s=>{s.nonPublicAccess=true;},s=>{s.closure={reason:"Closed"};},s=>{s.memberSwimming=true;}]) {
   const other=structuredClone(f);mutate(other.sections[0]);assert.equal(rule(other),undefined);
 }
 const edited=seed();edited.facilities[0].sections[0].admission[0].terms.push("Independent update");
 assert.equal(applyReviewedFinnishTickets(edited,at),false);
 const production=seed();production.facilities[0].sections[0].admission=structuredClone(vitorenFreeTicket.initialAdmission);
 assert.equal(applyReviewedFinnishTickets(production,at),true);
 assert.deepEqual(production.facilities[0].sections[0].admission,s.admission);
});
test("Vitören renewal requires each exact witness and does not restamp changed evidence",()=>{
 const c=seed(),f=c.facilities[0],s=f.sections[0],p=rule(f);
 assert.ok(p);
 const clean={checkedAt:at,digests:vitorenWitnesses.map(w=>w.digest)};
 for(const wrong of [{...clean,digests:clean.digests.slice(0,-1)},{...clean,checkedAt:"2027-01-01T09:16:00Z"}]){
   assert.throws(()=>applyFinnishTicketPage(p,s,wrong,at));
   assert.deepEqual(s.admission,ticket.initialAdmission);
 }
 assert.equal(applyFinnishTicketPage(p,s,clean,at),true);
 assert.equal(s.admission[0].checkedAt,at);
 for(const w of vitorenWitnesses){
   const make=(phrase,identity=w.url)=>'<html><head><title>'+w.title+'</title><link rel="canonical" href="'+identity+'"></head><body><main><h1>Sauna Vitören</h1><p>'+phrase+'</p></main></body></html>';
   const html=make(w.phrases.join(" "));
   assert.equal(vitorenDocument(html,w,nordicPageFingerprint(html,w.url).digest),nordicPageFingerprint(html,w.url).digest);
   const altered=make(w.phrases.slice(1).join(" "));
   assert.throws(()=>vitorenDocument(altered,w,nordicPageFingerprint(altered,w.url).digest));
   const wrong=make(w.phrases.join(" "),"https://example.test/other");
   assert.throws(()=>vitorenDocument(wrong,w,nordicPageFingerprint(wrong,w.url).digest));
 }
});
test("all four live exact Vitören witnesses match before renewal", {skip:process.env.VOLTURA_LIVE_FI_VITOREN!=="1"},async()=>{
 const fetchPage=async url=>{
   const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});
   assert.equal(r.status,200);assert.equal(r.url,url);
   assert.ok(r.headers.get("content-type").startsWith("text/html"));
   return readSourceResponse(r,"html");
 };
 const p=await ticket.read({url:ticket.url,html:await fetchPage(ticket.url),checkedAt:at,ordinaryDownload:true,readPage:fetchPage,canStartSource:()=>true});
 assert.equal(ticket.verify(p,at),true);
});

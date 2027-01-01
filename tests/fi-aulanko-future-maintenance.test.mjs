import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import {fetchFinnishPage} from "../scripts/fi-browser-source.mjs";
const id="fi-scandic-aulangon-kylpyla",url="https://www.scandichotels.com/en/hotels/scandic-aulanko",at="2027-01-01T09:00:00Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply=(f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);
test("Aulanko revised current Finnish and English maintenance dates remain a future notice, not todays closure or a changed amenity",()=>{
 const f=get(),s=f.sections[0],before=structuredClone(s);
 apply(f);
 const n=s.notices.find(n=>n.url===url);assert.equal(n.from,"2027-03-30");assert.equal(n.to,"2027-04-03");
 assert.match(n.text,/30\.3\. klo 11.*3\.4\.2027 klo 14/);assert.match(n.text,/Hotelli palvelee normaalisti/);assert.doesNotMatch(n.text,/16\.4/);
 for(const key of ["hours","schedules","closure","exceptions","pools"])assert.deepEqual(s[key],before[key]);
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===url&&p.keys.includes("visitor"));assert.ok(page);
 const original=structuredClone(s.notices);assert.throws(()=>applyFinnishVisitorPage(page,s,"<html><head><title>Changed</title></head><body>Changed edition</body></html>",at),/changed/);assert.deepEqual(s.notices,original);
 const old=get();apply(old,"2027-01-01T08:56:00Z");assert.equal(old.sections[0].notices.some(n=>n.url===url),false);
 const expired=get();apply(expired,"2027-04-04T00:00:00Z");assert.equal(expired.sections[0].notices.some(n=>n.url===url),false);
 const wrong=get();wrong.sections[0].address="Other road";apply(wrong);assert.equal(wrong.sections[0].notices.some(n=>n.url===url),false);
});
test("Aulanko notice requests the exact English page once and does not retry blocked or redirected requests",async()=>{
 let count=0;
 const fetchImpl=async(target,options)=>{count++;assert.equal(target,url);assert.equal(options.headers["Accept-Language"],"en-GB,en;q=0.9");return new Response("denied",{status:403,headers:{"Content-Type":"text/html"}});};
 await assert.rejects(fetchFinnishPage(url,{fetchImpl,retries:0}),/Unexpected Scandic public hotel response/);
 assert.equal(count,1);
});

import assert from "node:assert/strict";
import {test} from "node:test";
import {collectElisefarmAccess,elisefarmAccessPages,elisefarmCardEvidence,verifyElisefarmAccessPage} from "../scripts/swedish-elisefarm-common-access.mjs";
const now="2027-01-01T16:20:00Z",later="2027-01-02T16:20:00Z";
const byUrl=new Map(elisefarmAccessPages.map(p=>[p.url,p]));
const portfolio=elisefarmAccessPages[0].url,member=elisefarmAccessPages[3].url;
const card='<div class="brxe-div hotellista__div"><h2>Elisefarm</h2><p>'+elisefarmCardEvidence.join(" ")+'</p><a href="'+member+'">Om hotellet</a></div>';
const html=(p,content)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main><h1>'+p.h1+'</h1>'+(content??(p.url===portfolio?card:'<p>'+p.evidence.join(" ")+'</p>'))+'</main></body></html>';
const read=async u=>html(byUrl.get(u)),attempt=async(_name,fn)=>{try{return await fn()}catch{return undefined;}};
function facility(){return {id:"elisefarm-spa",name:"Elisefarm Spa",operator:"Elisefarm",municipalityCode:"1267",sections:[{id:"elisefarm-spa",name:"Elisefarm Spa",address:"Elisefarm",website:elisefarmAccessPages[2].url,environment:"outdoor",amenities:{gym:{available:null}},pools:[{name:"Pool",kind:"leisure"}],visit:{notes:["Annan uppgift"],links:[{title:"Besöksregler",url:elisefarmAccessPages[2].url}]}}]}}
test("four exact owner/member identities and scoped common reception; no wet access inference",async()=>{
 const x=facility(),out=await collectElisefarmAccess(x,undefined,now,read,attempt),s=out.sections[0];
 assert.equal(s.amenities.accessible.available,true);
 assert.equal(s.amenities.accessible.source.url,portfolio);
 assert.equal(s.amenities.accessible.source.checkedAt,now);
 assert.equal(s.amenities.accessible.validTo,"2027-06-30");
 assert.match(s.amenities.accessible.guidance,/västra flygeln/);
 assert.match(s.amenities.accessible.guidance,/mer begränsad/);
 assert.match(s.amenities.accessible.guidance,/vatteninträde.*inte bekräftade/);
 assert.deepEqual(s.pools,x.sections[0].pools);
 assert.deepEqual(s.amenities.gym,x.sections[0].amenities.gym);
 for(const p of elisefarmAccessPages){
  assert.equal(verifyElisefarmAccessPage(html(p),p),true);
  assert.equal(verifyElisefarmAccessPage(html(p,"Annan anläggning"),p),false);
  assert.deepEqual(await collectElisefarmAccess(x,undefined,now,async u=>u===p.url?html(p,"Annan anläggning"):read(u),attempt),x);
 }
 const p=elisefarmAccessPages[0];
 assert.equal(verifyElisefarmAccessPage(html(p,card.replace("Elisefarm</h2>","Annat hotell</h2>")),p),false);
 assert.equal(verifyElisefarmAccessPage(html(p,card.replace("<p>","<p hidden>")),p),false);
 assert.equal(verifyElisefarmAccessPage(html(p,card+card),p),false);
 assert.equal(verifyElisefarmAccessPage(html(p,card.replace(member,"https://example.org/")),p),false);
 const wrong=facility();wrong.sections[0].address="Annan fastighet";
 assert.deepEqual(await collectElisefarmAccess(wrong,undefined,now,read,attempt),wrong);
});
test("prior evidence retained only during short transport outage, never refreshed; expiry and changed source retract owned only",async()=>{
 const x=facility(),first=await collectElisefarmAccess(x,undefined,now,read,attempt),s=first.sections[0];
 const retained=await collectElisefarmAccess(x,s,later,async()=>{throw Error("transport")},attempt);
 assert.deepEqual(retained.sections[0].amenities.accessible,s.amenities.accessible);
 const changed=await collectElisefarmAccess(first,s,later,async u=>u===portfolio?html(byUrl.get(u),"Ändrad entré"):read(u),attempt);
 assert.deepEqual(changed,x);
 const expired=await collectElisefarmAccess(first,s,"2027-07-01T00:00:00Z",async()=>assert.fail("no post-expiry fetch"),attempt);
 assert.deepEqual(expired,x);
 const independent=facility();independent.sections[0].amenities.accessible={available:false,source:{url:elisefarmAccessPages[2].url,checkedAt:now}};
 assert.deepEqual(await collectElisefarmAccess(independent,undefined,later,read,attempt),independent);
 assert.deepEqual(await collectElisefarmAccess(x,independent.sections[0],later,read,attempt),independent);
});

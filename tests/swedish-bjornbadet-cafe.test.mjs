import test from "node:test";
import assert from "node:assert/strict";
import {collectBjornbadetCafe,bjornbadetCafePages,verifyBjornbadetCafe} from "../scripts/swedish-bjornbadet-cafe.mjs";
const now="2027-01-01T16:35:00Z",later="2027-01-02T16:35:00Z",id="bjornbadet",name="Björnbadet",site="https://bjornrikeskiclub.se/bjornbadet";
const schedule=bjornbadetCafePages[0].url,byUrl=new Map(bjornbadetCafePages.map(p=>[p.url,p]));
const html=(p,body)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main>'+p.headings.map(h=>'<h1>'+h+'</h1>').join("")+'<p>'+(body??p.evidence.join(" "))+'</p></main></body></html>';
const read=async u=>html(byUrl.get(u)),attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
function facility(){return {id,name,operator:"Björnrike Ski Club",municipalityCode:"2361",sections:[{id,name,address:"Björnrike Björnvägen 100",website:site,environment:"mixed",amenities:{gym:{available:true}},pools:[{name:"Pool",kind:"leisure"}],visit:{notes:["Annan uppgift"],links:[]}}]}}
test("exact new seasonal café in same public Ski Club building; no pooled access or hours assumption",async()=>{
 const x=facility(),old=x.sections[0],out=await collectBjornbadetCafe(x,undefined,now,read,attempt),s=out.sections[0];
 assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.cafe.source.url,schedule);
 assert.equal(s.amenities.cafe.source.checkedAt,now);assert.equal(s.amenities.cafe.validTo,"2027-06-30");
 assert.match(s.amenities.cafe.guidance,/samma fastighet.*vintersäsongen/);
 assert.match(s.amenities.cafe.guidance,/inte bekräftat.*inne i badet eller ingår i badentrén/);
 assert.deepEqual(s.amenities.gym,old.amenities.gym);assert.deepEqual(s.pools,old.pools);
 for(const p of bjornbadetCafePages){
  assert.equal(verifyBjornbadetCafe(html(p),p),true);
  assert.equal(verifyBjornbadetCafe(html(p,"Annan anläggning"),p),false);
  assert.deepEqual(await collectBjornbadetCafe(x,undefined,now,async u=>u===p.url?html(p,"Annan anläggning"):read(u),attempt),x);
 }
 const wrong=facility();wrong.sections[0].address="Annan gata";
 assert.deepEqual(await collectBjornbadetCafe(wrong,undefined,now,read,attempt),wrong);
});
test("daily reuse does not renew timestamp, exact source changes/expiry remove owned only",async()=>{
 const x=facility(),out=await collectBjornbadetCafe(x,undefined,now,read,attempt),s=out.sections[0];
 const cached=await collectBjornbadetCafe(x,s,"2027-01-01T20:00:00Z",async()=>assert.fail("no repeat"),attempt);
 assert.deepEqual(cached,out);
 const retained=await collectBjornbadetCafe(x,s,later,async()=>{throw Error("transport");},attempt);
 assert.deepEqual(retained,out);
 const changed=await collectBjornbadetCafe(out,s,later,async u=>u===schedule?html(byUrl.get(u),"Ny säsong"):read(u),attempt);
 assert.deepEqual(changed,x);
 const expired=await collectBjornbadetCafe(out,s,"2027-07-01T00:00:00Z",async()=>assert.fail("no post-expiry fetch"),attempt);
 assert.deepEqual(expired,x);
 const independent=facility();independent.sections[0].amenities.cafe={available:false,source:{url:site,checkedAt:now}};
 assert.deepEqual(await collectBjornbadetCafe(independent,undefined,later,read,attempt),independent);
 assert.deepEqual(await collectBjornbadetCafe(x,independent.sections[0],later,read,attempt),independent);
});

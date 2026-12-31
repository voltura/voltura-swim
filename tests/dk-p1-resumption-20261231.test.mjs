import assert from "node:assert/strict";
import test from "node:test";
import {danishP1ResumptionRoute,danishP1Programme} from "../scripts/danish-p1-public-resumption.mjs";
import prior from "./fixtures/dk-p1-public-resumption-prior.json" with {type:"json"};
const now=new Date("2026-12-31T11:05:00Z");
for(const f0 of prior){
  test(f0.id+" resumption preserves exact existing evidence and valid restrictions",async()=>{
    const f=structuredClone(f0),s=f.sections[0],route=danishP1ResumptionRoute(f,now),source={url:route.url,checkedAt:now.toISOString()};
    assert.equal(route.matches(f,s),true);
    const old=structuredClone(s),p=danishP1Programme(f.id,s,source);
    await assert.rejects(route.collect({facility:f,section:s,source,fetchImpl:async()=>new Response("<html><head><title>Other</title></head><main><h1>Other</h1></main></html>")}));
    assert.deepEqual(s,old);
    if(f.id==="dk-hedenstedcentret"){
      assert.deepEqual(p.hours.slice(0,3),old.hours);
      assert.equal(p.hours[3].validFrom,"2027-01-04");
      assert.equal(p.hours[3].validTo,"2027-01-31");
      assert.deepEqual(p.hoursSupplement,old.sources.hoursSupplement);
      assert.deepEqual(p.exceptions,old.exceptions);
    }else if(f.id==="dk-arden-svoemmehal"){
      assert.deepEqual(p.hours[0].week[3].at(-1),{start:1200,end:1260,restricted:true,note:"Kun voksne"});
      assert.deepEqual(p.exceptions,old.exceptions);
      assert.deepEqual(p.hoursSupplement,old.sources.hoursSupplement);
    }else{
      assert.deepEqual(p.hours[0].week[1][0],{start:1200,end:1305,restricted:true,note:"Kun voksne; vipper tidligst kl. 21"});
      assert.equal(p.hours[0].week[6][0].end,600);
      assert.deepEqual(p.exceptions.find(x=>x.from==="2026-12-23").intervals,[]);
      assert.equal(p.exceptions.find(x=>x.from==="2027-01-03").intervals[0].restricted,true);
    }
    Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
    assert.equal(route.matches(f,s),true);
    s.exceptions.push({from:"2027-01-10",to:"2027-01-10",intervals:[]});
    assert.equal(route.matches(f,s),false);
    assert.equal(danishP1ResumptionRoute(f,new Date("2027-02-01T12:00:00Z")),undefined);
  });
}

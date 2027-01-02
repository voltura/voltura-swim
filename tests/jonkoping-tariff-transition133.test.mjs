import test from "node:test";
import assert from "node:assert/strict";
import admission from "../data/admission-sources.json" with {type:"json"};
import {refreshAdmission} from "../scripts/admission.mjs";
const ids=["norrahammar-sportcenter","stadsgardsbadet"];
const table=(caption,amount)=>`<table>${caption?`<caption>${caption}</caption>`:""}<tr><th>Besökare</th><th>Enkelbesök</th></tr><tr><td>Bad vuxen</td><td>${amount} SEK</td></tr></table>`;
test("Jönköping exact date-gated old and new tariff are each read only in their actual period",async()=>{
  for(const id of ids){
    const [old,current]=admission[id],previous=new Map();
    for(const date of ["2027-01-01","2027-01-02"]){
      const f={id,name:id,sections:[{id}]},calls=[];
      const body=date==="2027-01-01"?`<div id="${old.selector.slice(1)}">${table("",80)}</div>`:
        `${current.heading?`<h2>${current.heading}</h2>`:""}${table(current.caption,90)}`;
      await refreshAdmission([f],admission,previous,async url=>{calls.push(url);assert.equal(url,old.url);return `<main>${body}</main>`;},async(_,fn)=>fn(),date+"T09:00:00Z",date);
      assert.equal(calls.length,1);
      const offers=f.sections[0].admission;
      assert.equal(offers.length,1);
      assert.equal(offers[0].title,date==="2027-01-01"?old.title:current.title);
      assert.deepEqual(offers[0].prices,[`Bad vuxen (Enkelbesök) – ${date==="2027-01-01"?80:90} SEK`]);
      previous.set(id,structuredClone(f.sections[0]));
    }
  }
});

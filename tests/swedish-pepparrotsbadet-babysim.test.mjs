import test from "node:test";
import assert from "node:assert/strict";
import { refreshBabysim } from "../scripts/babysim.mjs";
import { pepparrotsRehabUrl as url } from "../scripts/pepparrotsbadet-rehab-se.mjs";
import { pepparrotsBabysimEnd } from "../scripts/pepparrotsbadet-babysim.mjs";
import rules from "../data/babysim.json" with {type:"json"};
const id="pepparrotsbadet",rule=rules[id];
const today="2027-01-01",stamp=today+"T03:08:00Z",later=today+"T04:05:00Z";
const resource="Pepparrotsbadet / Rehabbassäng";
function entry(date,from,to,audience){
  return {startDate:date,startTime:from,endDate:date,endTime:to,Aktivitet:"Allmänhetens simning",Resurs:resource,Verksamhet:audience};
}
const baby=entry("2027-01-02","08:00","13:00","Babysim (0-3 år)");
const other=entry("2027-01-04","11:00","13:30","Allmänhetens tider");
const card=r=>'<li><article><div><time datetime="'+r.startDate+'">'+r.startDate+'</time><time datetime="'+r.startTime+'">'+r.startTime+'</time><time datetime="'+r.endTime+'">'+r.endTime+'</time></div><div><h3>'+r.Aktivitet+'</h3>'+(r.Verksamhet===null?'':'<p class="activity">'+r.Verksamhet+'</p>')+'</div><div>'+r.Resurs+'</div></article></li>';
const state=(data,start=today,end="2027-01-31")=>'<script>AppRegistry.registerInitialState(\'12.3692a09b19cfa6511fde5f3\', '+JSON.stringify({headerLevel:"h3",backgroundColor:"#fff",data,start,end})+');</script>';
const page=(rows=[baby,other],visible=rows,initial=state(rows))=>'<html><head><title>Rehabbassängen – Pepparrotsbadet – Enköpings kommun</title><link rel="canonical" href="'+url+'"></head><body><main><h1>Rehabbassängen</h1><h2>Tider för träning och motion</h2><ul>'+visible.map(card).join("")+'</ul>'+initial+'</main></body></html>';
const attempt=async(_,fn)=>{try{return await fn();}catch{return undefined;}};
const refresh=(content,prior,at=later,date=today)=>refreshBabysim(id,rule,prior,async u=>{assert.equal(u,url);if(!content)throw Error("transport");return content;},attempt,at,date);
test("Pepparrotsbadet babysim follows the dated complete public calendar, not just its first rendered page",async()=>{
  assert.equal(pepparrotsBabysimEnd(page(),url,today),"2027-01-02");
  assert.equal(pepparrotsBabysimEnd(page([baby,other],[other]),url,today),"2027-01-02");
  assert.equal(pepparrotsBabysimEnd(page(),url,"2027-01-03"),null);
  const old=await refresh(page(),undefined,stamp);
  assert.deepEqual(old,{url,checkedAt:stamp,validTo:"2027-01-02"});
  assert.deepEqual(await refresh(page([baby,other],[other]),old),{...old,checkedAt:later});
  assert.equal(await refresh(page([other]),old),null);
  assert.equal(await refresh(page(),old,"2027-01-03T03:08:00Z","2027-01-03"),null);
});
test("inconclusive transport or partial/incorrect source preserves only the exact dated previous evidence and its timestamp",async()=>{
  const old={url,checkedAt:stamp,validTo:"2027-01-02"};
  for(const broken of [
    undefined,
    page().replace(url,"https://example.invalid"),
    page().replace("<h1>Rehabbassängen</h1>","<h1>Other pool</h1>"),
    page([baby,other],[],state([baby,other])),
    page([baby,other],[other],"<script></script>"),
    page([other],[baby],state([other])),
    page([baby,baby],[baby]),
    page([baby,other],[baby],state([baby,other],"2026-12-01","2026-12-31")),
    page([{...baby,startDate:"2027-01-32"}],[baby]),
    page([baby,other],[baby]).replace("<li><article>","<li hidden><article>"),
  ])assert.deepEqual(await refresh(broken,old),old);
  assert.equal(await refresh(undefined,old,"2027-01-03T03:08:00Z","2027-01-03"),null);
  assert.equal(await refresh(undefined,{url,checkedAt:stamp}),null);
  assert.equal(await refresh(undefined,{...old,checkedAt:"2027-01-03T03:08:00Z"}),null);
  assert.equal(await refresh(undefined,{...old,url:"https://other.invalid"}),undefined);
});

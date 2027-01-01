import assert from "node:assert/strict";
import test from "node:test";
import rules from "../data/admission-sources.json" with {type:"json"};
import { boras2027Agenda, boras2027Protocol, cachedBorasApprovedAdmission, collectBorasApprovedAdmission } from "../scripts/boras-adopted-2027-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";

const ids = ["stadsparksbadet", "boras-simarena", "alidebergsbadet"];
const rule = id => rules[id].find(x => x.format === "borasAdopted2027");
const stamp = "2026-12-31T23:38:01.094Z";
const protocol = new Uint8Array([1]), agenda = new Uint8Array([2]);
const fingerprint = bytes => bytes === protocol ? "d3e382403c9943301265908e71e079e608c06024852dfef5c79d392f8159e80e"
  : bytes === agenda ? "a88b7338ef0078260d87e11cf095867014cd7ea49b1e1bff6f2cffeceb7154f2" : "changed";
const read = async url => url === boras2027Protocol ? protocol : agenda;
test("the adopted exact 2027 Borås attachment covers only three named ordinary tariff owners", async () => {
  assert.deepEqual(await collectBorasApprovedAdmission(rule(ids[0]), read, "2026-12-31", fingerprint), {prices:[],terms:[]});
  const results = await Promise.all(ids.map(id => collectBorasApprovedAdmission(rule(id),read,"2027-01-01",fingerprint)));
  assert.deepEqual(results.map(r=>r.prices.length),[8,8,3]);
  assert.deepEqual(results.map(r=>r.prices.slice(0,3)), [
    ["Vuxen – 124 kr","Ungdom (12–17 år) – 84 kr","Barn (3–11 år) – 72 kr"],
    ["Vuxen – 104 kr","Ungdom (12–17 år) – 73 kr","Barn (3–11 år) – 62 kr"],
    ["Vuxen – 65 kr","Ungdom (12–17 år) – 45 kr","Barn (3–11 år i vuxens sällskap) – 32 kr"],
  ]);
  assert.deepEqual(await collectBorasApprovedAdmission(rule(ids[0]), read, "2028-01-01", fingerprint), {prices:[],terms:[]});
  await assert.rejects(collectBorasApprovedAdmission({...rule(ids[0]), url:rule(ids[1]).url},read,"2027-01-01",fingerprint),/owner/u);
  await assert.rejects(collectBorasApprovedAdmission(rule(ids[0]),read,"2027-01-01"),/minutes changed/u);
  await assert.rejects(collectBorasApprovedAdmission(rule(ids[0]),async url=>url===boras2027Protocol?protocol:new Uint8Array([3]),"2027-01-01",fingerprint),/attachment changed/u);
});

test("reuse original confirmed exact edition only within 23h and its 2027 period", async () => {
  const r=rule(ids[0]), result=await collectBorasApprovedAdmission(r,read,"2027-01-01",fingerprint);
  const previous={...result,checkedAt:stamp,title:r.title,scope:r.heading,url:r.url};
  assert.equal(cachedBorasApprovedAdmission(ids[0],r,previous,"2027-01-01T20:00:00Z","2027-01-01"),previous);
  for(const args of [
    [ids[1],r,previous,"2027-01-01T20:00:00Z","2027-01-01"],
    [ids[0],r,{...previous,prices:previous.prices.slice(1)},"2027-01-01T20:00:00Z","2027-01-01"],
    [ids[0],r,previous,"2027-01-01T22:38:01.094Z","2027-01-01"],
    [ids[0],r,previous,"2027-01-01T20:00:00Z","2028-01-01"],
  ]) assert.equal(cachedBorasApprovedAdmission(...args),undefined);
  const section={id:ids[0]}, prior=new Map([[section.id,{admission:[previous]}]]), calls=[];
  await refreshAdmission([{sections:[section]}],{[section.id]:[r]},prior,async url=>{calls.push(url);throw Error("offline");},
    async (_label, fn)=>{try{return await fn()}catch{return undefined}},"2027-01-01T20:00:00Z","2027-01-01");
  assert.deepEqual(calls,[]);assert.deepEqual(section.admission,[previous]);
  await refreshAdmission([{sections:[section]}],{[section.id]:[r]},prior,async url=>{calls.push(url);throw Error("offline");},
    async (_label, fn)=>{try{return await fn()}catch{return undefined}},"2027-01-01T23:00:00Z","2027-01-01");
  assert.deepEqual(calls,[boras2027Protocol]);
  assert.equal(section.admission[0].checkedAt,stamp);
  assert.deepEqual(section.admission[0].prices,[]);
});

test("only the exact reviewed Borås agenda PDF can exceed the normal 10 MB byte limit",async()=>{
  const make=(url,size,contentType="application/pdf")=>{
    const r=new Response(new Uint8Array(size),{headers:{"Content-Type":contentType}});
    Object.defineProperty(r,"url",{value:url});
    return r;
  };
  assert.equal((await readSourceResponse(make(boras2027Agenda,15_723_074),"bytes")).length,15_723_074);
  await assert.rejects(readSourceResponse(make(boras2027Agenda,16_000_001),"bytes"),/size limit/u);
  await assert.rejects(readSourceResponse(make(boras2027Agenda.replace("1790232363014","1790232363015"),10_000_001),"bytes"),/size limit/u);
  await assert.rejects(readSourceResponse(make(boras2027Agenda,10_000_001,"text/html"),"bytes"),/size limit/u);
});

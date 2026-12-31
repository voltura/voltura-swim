import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { oltermanniExerciseTicket } from "../scripts/fi-oltermanni-waterexercise-ticket.mjs";
import { violaCourseTicket } from "../scripts/fi-viola-course-ticket.mjs";
import { finnishAdmissionRecoveryGroups, boundedLinkedPublicationFetch } from "../scripts/fi-admission-recovery.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const at = "2026-12-31T17:46:16.000Z";
const oldAt = "2026-12-12T22:57:00.000Z";
const items = [oltermanniExerciseTicket, violaCourseTicket];
const partners = ["https://fysiotreenari.com/kuntoutuspalvelut/", "https://tatu.fi/uimakoulut/uimarikoulu-6-12-v/"];
function sample(subset=items) {
  const c = structuredClone(seed);
  c.facilities = subset.map(item => {
    const f = structuredClone(seed.facilities.find(f => f.id===item.section));
    const s = f.sections.find(s => s.id===item.section);
    Object.assign(f,{operator:item.operator});
    Object.assign(s,{website:item.website,address:item.address,environment:item.environment,reservationOnly:item.reservationOnly});
    if (item.initialAdmission) s.admission=structuredClone(item.initialAdmission);
    else s.admission=item.supplementalAdmission.offers.map(row=>({...structuredClone(row),url:item.supplementalAdmission.url,checkedAt:oldAt}));
    return f;
  });
  delete c.cardThumbnails;
  return c;
}
test("Linked first-publication occupies only two unused units, one pair at most, exact unpriced state only",()=>{
  const c=sample();
  const g=finnishAdmissionRecoveryGroups(c,at);
  const old=g.filter(group=>!group.linkedInitial);
  assert.equal(g.filter(group=>group.linkedInitial).length,1);
  assert.equal(g.find(group=>group.linkedInitial).sectionId,oltermanniExerciseTicket.section);
  assert.ok(old.some(group=>group.entries.some(entry=>entry.page.sectionId===violaCourseTicket.section)));
  assert.ok(g.at(-1).linkedInitial||g[0].linkedInitial);
  assert.deepEqual(finnishAdmissionRecoveryGroups(c,at,old.length+1),old);
  assert.ok(!finnishAdmissionRecoveryGroups(c,at,old.length+1).some(g=>g.linkedInitial));
  for (const f of c.facilities) f.sections[0].admission=[{title:"Independent correction",prices:["10 €"],terms:[],url:"https://example.invalid/",checkedAt:oldAt}];
  assert.ok(!finnishAdmissionRecoveryGroups(c,at).some(g=>g.linkedInitial));
  assert.ok(!finnishAdmissionRecoveryGroups(sample(),"2027-01-02T00:00:00Z").some(g=>g.linkedInitial));
});
test("Linked first-publication transport rejects unknown destinations, repeated requests and non-GET before network",async()=>{
  for (const [i,item] of items.entries()) {
    const calls=[];
    const get=boundedLinkedPublicationFetch((url,options)=>{calls.push(String(url));assert.equal(options.redirect,"manual");return Promise.resolve(new Response("test"));},item.section,item.url,performance.now()+5000,()=>true);
    assert.throws(()=>get("https://example.invalid"),/budget/);
    assert.throws(()=>get(item.url,{method:"POST"}),/budget/);
    await get(item.url);
    assert.throws(()=>get(item.url),/budget/);
    await get(partners[i]);
    assert.throws(()=>get(partners[i]),/budget/);
    assert.deepEqual(calls,[item.url,partners[i]]);
    assert.throws(()=>boundedLinkedPublicationFetch(fetch,item.section,partners[i],performance.now()+5000,()=>true),/Unexpected/);
  }
});
test("Live linked first-publication resolves Oltermanni unpriced question using exactly two GETs, keeps rental terms",{
  skip:process.env.VOLTURA_LIVE_FI_LINKED_FIRST_PUBLICATION!=="1",
},async()=>{
  const c=sample([oltermanniExerciseTicket]);
  const calls=[];
  const old=structuredClone(c.facilities[0].sections[0].admission[0]);
  const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
    fetchImpl:async(url,options)=>{if(![oltermanniExerciseTicket.url,partners[0]].includes(String(url)))return new Response("Unrelated",{status:404});calls.push(String(url));return fetch(url,options);},canStartSource:()=>true,report:()=>{}});
  assert.deepEqual(calls,[oltermanniExerciseTicket.url,partners[0]]);
  assert.deepEqual(after.facilities[0].sections[0].admission,[old,{...oltermanniExerciseTicket.offers[0],url:oltermanniExerciseTicket.url,checkedAt:at}]);
});

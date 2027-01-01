import test from "node:test";
import assert from "node:assert/strict";
import { collectParkmollanCourseAccess, verifyParkmollanOwner, verifyParkmollanCourse } from "../scripts/swedish-parkmollan-course-access.mjs";
const id="trampoolin-parkmollan",name="Trampoolin Parkmöllan",owner="https://trampoolin.com/malmo-friskis-svettis/",course="https://neuro.se/forening/foereningar-a-oe/malmoe/aktiviteter/bassaengtraening-i-malmoe-2027/";
const ownerHtml=`<html><head><title>Simskola i Malmö, Friskis &amp; Svettis Parkmöllan - Trampoolin</title><link rel="canonical" href="${owner}"></head><body><h1>Simskola i Malmö, Friskis &amp; Svettis Parkmöllan</h1><h1>Simskola i Malmö, Friskis &amp; Svettis Parkmöllan</h1><p>Friskis &amp; Svettis Parkmöllan, har en härlig stor pool där vi har småbarnssim och simskolegrupper. Bassängen är 12,5 * 6 meter och håller en temperatur på 32 grader.</p><li>Friisgatan 45, Malmö (ingång för dig med barnvagn hiss en våning ner)</li><p>Entré: Det finns två olika ingångar till anläggningen, en från Friisgatan 45 (om man har barnvagn med sig) och en från Barkgatan 24.</p></body></html>`;
const courseHtml=`<html><head><title>Bassängträning i Malmö 2027 | Neuro</title><link rel="canonical" href="${course}"></head><body><h1>Bassängträning i Malmö VT -27</h1><p>Vårens bassängträning börjar vecka 3 och pågår till och med vecka 22. Nu har vi tre pass per vecka :-)</p><p>Var: Varmvattenbassängen Trampoolin/Friskis &amp; Svettis Parkmöllan, Barkgatan 24, Malmö (hiss Friisgatan 45).<br>När: En grupp börjar måndagen den 18 januari och två grupper onsdagen den 20 januari. Perioden är mellan vecka 3 och vecka 22.</p><p>I simhallen finns en trappa alternativt lift för att ta dig ner i bassängen. Egen rullstol får tas med in i simhallen men för att minimera smuts i bassängen så används lånerollator från Trampoolin inne i simhallen.</p><p>Denna aktivitet erbjuds endast medlemmar i Neuroförbundet Malmö.</p></body></html>`;
const s={id,name,website:owner,environment:"indoor",address:"Barkgatan 24",pools:[{name:"Bassäng",length:12.5,width:6}], amenities:{accessible:{available:null,source:{url:owner,checkedAt:"2026-12-30T12:00:00Z"}},cafe:{available:true}},visit:{notes:["Operatörens äldre vägledning; Barkgatan osäker."],links:[]}};
const f={id,name,operator:"Trampoolin",municipalityCode:"1280",sections:[s]},stamp="2027-01-01T14:00:00Z",today="2027-01-01";
const attempt=async(_,fn)=>fn();
const fetch=async u=>u===owner?ownerHtml:u===course?courseHtml:assert.fail("Unexpected source");
test("exact operator and separately published member course proof only",()=>{
  assert.equal(verifyParkmollanOwner(ownerHtml),true);assert.equal(verifyParkmollanCourse(courseHtml),true);
  assert.equal(verifyParkmollanOwner(ownerHtml.replace("Barkgatan 24","Barkgatan 26")),false);
  assert.equal(verifyParkmollanCourse(courseHtml.replace("lift för att","stege för att")),false);
  assert.equal(verifyParkmollanCourse(courseHtml.replace("<p>I simhallen","<p hidden>I simhallen")),false);
  assert.equal(verifyParkmollanCourse(courseHtml.replace("2027 | Neuro","2026 | Neuro")),false);
  assert.equal(verifyParkmollanCourse(courseHtml.replace("endast medlemmar","alla gäster")),false);
  assert.equal(verifyParkmollanCourse(courseHtml.replace(course,"https://neuro.se/other/")),false);
});
test("scoped accessible course evidence preserves unknown other route and unrelated facts",async()=>{
  const result=await collectParkmollanCourseAccess(f,s,stamp,today,fetch,attempt),a=result.sections[0];
  assert.equal(a.amenities.accessible.available,true);assert.equal(a.amenities.accessible.validTo,"2027-06-06");assert.equal(a.amenities.accessible.source.url,course);
  assert.match(a.amenities.accessible.guidance,/för medlemmar/);assert.match(a.amenities.accessible.guidance,/andra bokade pass/);assert.match(a.amenities.accessible.guidance,/Barkgatan 24 är inte bekräftad/);
  assert.deepEqual(a.pools,s.pools);assert.deepEqual(a.amenities.cafe,s.amenities.cafe);assert.ok(a.visit.notes.includes(s.visit.notes[0]));
  const wrong={...f,sections:[{...s,address:"Barkgatan 26"}]};assert.equal(await collectParkmollanCourseAccess(wrong,s,stamp,today,()=>assert.fail("wrong identity"),attempt),wrong);
});
test("carry exact source on bounded outage, retire on changed evidence or season end, keep independent source",async()=>{
  const first=await collectParkmollanCourseAccess(f,s,stamp,today,fetch,attempt),prior=first.sections[0],later="2027-01-03T14:00:00Z";
  const fail=async()=>{throw Error("transport")};
  const carried=await collectParkmollanCourseAccess(f,prior,later,"2027-01-03",fail,attempt);assert.deepEqual(carried.sections[0].amenities.accessible,prior.amenities.accessible);
  const recent=await collectParkmollanCourseAccess(f,prior,"2027-01-01T15:00:00Z",today,()=>assert.fail("recent source"),attempt);assert.deepEqual(recent.sections[0].amenities.accessible,prior.amenities.accessible);
  const changed=await collectParkmollanCourseAccess(first,prior,later,"2027-01-03",async u=>u===owner?ownerHtml:courseHtml.replace("alternativt lift","utan lift"),attempt);assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,s.visit.notes);
  const expired=await collectParkmollanCourseAccess(first,prior,"2027-06-07T12:00:00Z","2027-06-07",()=>assert.fail("past season"),attempt);assert.equal(expired.sections[0].amenities.accessible.available,null);
  const independent={...s,amenities:{...s.amenities,accessible:{available:true,source:{url:owner,checkedAt:stamp}}}};assert.deepEqual((await collectParkmollanCourseAccess(f,independent,stamp,today,()=>assert.fail("independent"),attempt)).sections[0].amenities.accessible,independent.amenities.accessible);
});

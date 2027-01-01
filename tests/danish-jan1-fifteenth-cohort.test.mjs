import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {projectCafeRegistration,readDanishFoodCafe} from "../scripts/danish-food-cafe-source.mjs";
import {projectOebroFofCourses,readOebroFofCourses,oebroFofPortalUrl} from "../scripts/danish-fof-relax-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {sourceChecks,sourceBodies} from "../scripts/source-response.mjs";

const at="2027-01-01T06:48:00Z";
const ruleFor=(id,time)=>nordicVisitorReviews.get(id).find(r=>r.checkedAt.startsWith("2027-01-01T"+time));
const sections=[["dk-bellahoej","06:40"],["dk-kastrup-sobad","06:38"],["dk-valby","06:25"],["dk-bogense-soebad","06:23"],["dk-oebro-hallen-kurbad","06:33"]];
function destination(rule){
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const route=(facility,rule,when=at)=>nordicReviewedArticles("dk",facility,when,true).find(p=>p.url===rule.url&&p.sectionId===rule.sectionId);
function response(url,body,contentType){
  const r=new Response(body,{status:200,headers:{"content-type":contentType}});
  Object.defineProperty(r,"url",{value:String(url)});
  return r;
}
const cafeRecords=[
  {idnummer:1358786,virksomhed:"Valbyhallen Cafe og catering",adresse:"Julius Andersens Vej 1A",postnummer:"2450",by:"København SV"},
  {idnummer:1406770,virksomhed:"Ajax Københavns Cafeteria",adresse:"Enghavevej 90",postnummer:"2450",by:"København SV"},
].map((r,i)=>({...r,branche:"Restauranter, kantiner, takeaway, værtshuse m.fl.",virksomhedstype:"Detail",kontroller:[{kontroldato:i?"09-09-2026":"27-06-2024",internal:"omit-me"}]}));
const courses=[["27130224","12:30"],["27130225","13:10"],["27130226","13:50"]];
const heading='<!doctype html><html><head><title>Varmtvandstræning i København - aftenskole.nu</title></head><body><h1>"Varmtvandstræning" - Kursus i København</h1>';
const courseRow=([id,start])=>'<div class="row">Varmtvandstræning 01-02-2027 '+start+' Mandag København Ø Optager løbende</div>'+
  '<div class="row" id="detail_'+id+'"><div class="classTPdiv">Undervisningssted: Øbro-hallen Gunnar Nu Hansens Plads 3 2100 København Ø Ugedag: Mandag Næste mødegang: 01-02-2027 kl. '+start+
  ' Underviser: omit-me Lokale: Relaxbassin Holdnr: '+id+' Lektioner: 11 Mødegange: 12</div><div>Kontakt kursusudbyder: FOF København og Nordsjælland</div></div>';
const portal=heading+courses.map(courseRow).join("")+'</body></html>';

test("new shared-complex cafe registrations require exact names, venue addresses, restaurant branch and IDs",async()=>{
  for(const record of cafeRecords){
    const url="https://www.findsmiley.dk/app/"+record.idnummer;
    const projected=projectCafeRegistration(url,record);
    assert.equal(projected.address,record.adresse);
    assert.equal(projected.name,record.virksomhed);
    assert.ok(!JSON.stringify(projected).includes("omit-me"));
    for(const input of [{...record,idnummer:123},{...record,adresse:"Wrong street"},{...record,branche:"Skolekantine"},
      {...record,virksomhed:"Another cafe"},{...record,kontroller:[]}])assert.throws(()=>projectCafeRegistration(url,input));
    if(record.idnummer===1406770){assert.equal(ruleFor("dk-bavnehoej","06:25"),undefined);continue;}
    const rule=ruleFor("dk-valby","06:25"),[facility,section]=destination(rule);
    const page=route(facility,rule);
    assert.equal(page.readDocument,readDanishFoodCafe);
    // Exact registration without the separate current venue corroboration is insufficient.
    assert.throws(()=>applyNordicReviewedArticle(page,section,Buffer.from(JSON.stringify(projected)),at));
    assert.equal(section.amenities.cafe,undefined);
    assert.equal(recordNordicVisitorFacts(section,rule,{url,checkedAt:rule.checkedAt}),true);
    assert.equal(section.amenities.cafe.available,true);
    assert.match(section.amenities.cafe.guidance,/ikke inde i/u);
  }
});

test("FOF portal proof requires all three exact individually scoped courses, room and start date",()=>{
  const projected=projectOebroFofCourses(portal);
  assert.deepEqual(projected.courses,courses.map(([id,start])=>({id,start})));
  assert.equal(projected.room,"Relaxbassin");
  assert.ok(!JSON.stringify(projected).includes("omit-me"));
  for(const html of [
    portal.replace("Gunnar Nu Hansens Plads 3","Gunnar Nu Hansens Plads 5"),
    portal.replace("Lokale: Relaxbassin","Lokale: Motionsrum"),
    portal.replace("01-02-2027 13:10","01-03-2027 13:10"),
    portal.replace("Holdnr: 27130225","Holdnr: 27130229"),
    portal.replace('class="classTPdiv"','class="classTPdiv" hidden'),
    portal.replace("Mødegange: 12","Mødegange: 2"),
    portal.replace("Kontakt kursusudbyder: FOF København og Nordsjælland","Kontakt kursusudbyder: Another provider"),
    heading+courseRow(courses[0])+courseRow(courses[0])+courseRow(courses[1])+courseRow(courses[2]),
    portal.replace("</head>",'<meta http-equiv="refresh" content="0;url=https://example.org"></head>'),
  ])assert.throws(()=>projectOebroFofCourses(html));
});
test("FOF exact public reader projects only scoped facts and publishes only query-free transport outcome",async()=>{
  const rule=ruleFor("dk-oebro-hallen-kurbad","06:33"),[facility,section]=destination(rule);
  const checks=[],bodies=[],requests=[];
  const onCheck=e=>checks.push(e),onBody=e=>bodies.push(e);
  sourceChecks.subscribe(onCheck);sourceBodies.subscribe(onBody);
  try{
    const bytes=await readOebroFofCourses(oebroFofPortalUrl,async (u,o)=>{
      requests.push(String(u));assert.equal(o.redirect,"error");
      return response(u,portal,"text/html; charset=utf-8");
    });
    assert.equal(requests.length,1);
    assert.equal(checks.length,1);
    assert.equal(bodies.length,0);
    assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
    const page=route(facility,rule);
    assert.equal(page.readDocument,readOebroFofCourses);
    assert.throws(()=>applyNordicReviewedArticle(page,section,Buffer.concat([bytes,Buffer.from("x")]),at));
    applyNordicReviewedArticle(page,section,bytes,at);
    assert.equal(section.amenities.classes.available,true);
    assert.equal(section.amenities.classes.validTo,"2027-02-01");
    assert.match(section.amenities.classes.guidance,/Ikke inkluderet i almindelig kurbadentré/u);
    assert.equal(route(facility,rule,"2027-02-02T00:00:00Z"),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,section,bytes,"2027-02-02T00:00:00Z"));
  }finally{sourceChecks.unsubscribe(onCheck);sourceBodies.unsubscribe(onBody);}
  await assert.rejects(readOebroFofCourses("https://example.org/",async()=>{throw Error("must not request");}));
});
test("all five reviewed answers remain pinned to exact destinations and preserve newer independent facts",()=>{
  for(const [id,time] of sections){
    const rule=ruleFor(id,time),[facility,section]=destination(rule);
    assert.ok(route(facility,rule)?.rules.includes(rule));
    const key=Object.keys(rule.amenities)[0];
    assert.equal(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
    assert.equal(section.amenities[key].available,true);
    section.amenities[key]={available:false,source:{url:"https://example.org/fresher",checkedAt:at}};
    recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt},true);
    assert.equal(section.amenities[key].available,false);
    section.address="Wrong facility";
    assert.equal(route(facility,rule),undefined);
  }
  assert.match(ruleFor("dk-bogense-soebad","06:23").amenityGuidance.cafe,/særskilt fra søbadet/);
  assert.equal(ruleFor("dk-morud-friluftsbad","06:19"),undefined);
});

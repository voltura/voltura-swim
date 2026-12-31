import test from "node:test";
import assert from "node:assert/strict";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {badenymfeneBolerUrl,badenymfeneBolerArticle,fetchBadenymfeneBoler} from "../scripts/norwegian-badenymfene-public-swim.mjs";
const row=swimOrganiserReviews.find(r=>r.url===badenymfeneBolerUrl);
const id="666a165199c0660351d940cf";
const place={_id:id,name:"Bøler bad",address:"Bølerlia 3B",zipCode:"0691",place:"Oslo",info:"Bøler bad er et kommunalt bad. https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/billettpriser-for-badene"};
const course=(idCourse,age,dayStrings,time)=>({id:idCourse,place:{_id:id},participantsAge:age,experienceLevel:"Nybegynner",
 dates:dayStrings.map(d=>d+"T"+time+":00.000Z"),startDate:Date.parse(dayStrings[0]+"T"+time+":00.000Z")});
const courses=[
 course("6a7db17d2c12c4278f9b852a","2-12 mnd",["2027-01-12","2027-01-19","2027-01-26","2027-02-02","2027-02-09","2027-02-16","2027-03-02","2027-03-09"],"14:30"),
 course("6b211ee9f2a2bdef3d990eb3","0-12 mnd",["2027-03-18","2027-04-01","2027-04-08","2027-04-15","2027-04-22","2027-04-29","2027-05-13"],"13:30")
];
const fixture=()=>JSON.stringify({places:[place],courses});
function response(body,url,type="application/json",status=200,headers={}){
 const r=new Response(body,{status,headers:{"content-type":type,...headers}});Object.defineProperty(r,"url",{value:String(url)});return r;
}
test("Bøler exact public course projection validates the venue and dates and omits unrelated fields",async()=>{
 const p=badenymfeneBolerArticle(fixture(),badenymfeneBolerUrl);
 assert.equal(p.digest,row.digest);assert.ok(p.text.includes(row.proof));assert.ok(p.text.includes("2027-05-13"));
 const irrelevant=structuredClone(courses);irrelevant[0].participants=20;irrelevant[0].instructors=["ignored synthetic value"];
 assert.deepEqual(badenymfeneBolerArticle(JSON.stringify({places:[{...place,irrelevant:"ignored"}],courses:irrelevant}),badenymfeneBolerUrl),p);
 const requests=[];
 assert.deepEqual(await fetchBadenymfeneBoler(badenymfeneBolerUrl,async(url,options)=>{
  requests.push([url,options]);return response(JSON.stringify(url.includes("/places?")?[place]:courses),url);
 }),p);
 assert.equal(requests.length,2);
 for(const [url,opts] of requests){assert.ok(new URL(url).pathname.startsWith("/api/v1/"));assert.equal(opts.redirect,"error");assert.deepEqual(opts.headers,{accept:"application/json"});}
 await assert.rejects(fetchBadenymfeneBoler(badenymfeneBolerUrl+"/wrong",async()=>assert.fail("unexpected fetch")),/Unknown/u);
 for(const [places,coursesChanged] of [[[ {...place,address:"Other pool"}],courses],[[place],courses.slice(1)],[[place],[{...courses[0],place:{_id:"other"}},courses[1]]]]){
   assert.throws(()=>badenymfeneBolerArticle(JSON.stringify({places,courses:coursesChanged}),badenymfeneBolerUrl),/changed/u);
 }
 for(const [type,status,headers] of [["text/html",200,{}],["application/json",404,{}],["application/json",200,{"content-length":"65537"}]]){
  await assert.rejects(fetchBadenymfeneBoler(badenymfeneBolerUrl,async url=>response("[]",url,type,status,headers)));
 }
 await assert.rejects(fetchBadenymfeneBoler(badenymfeneBolerUrl,async url=>response("x".repeat(65537),url)),/size limit/u);
});
test("Bøler baby course filter is exact, term limited and not an ordinary admission claim",async()=>{
 const [name,operator,municipalityCode,pool,address,environment,reservationOnly]=row.destination;
 const section={id:row.sectionId,name:pool,website:row.website,address,environment,reservationOnly,amenities:{classes:{available:true}},admission:[]};
 const f={id:row.facilityId,name,operator,municipalityCode,sections:[section]},candidate={market:"no",facilities:[f]},reviewedSeed=structuredClone(candidate);
 const c=swimOrganiserCollector([row]),at="2026-12-31T15:50:22.000Z";
 const options={candidate,reviewedSeed,checkedAt:at,canStartSource:()=>true,sharedDownload:async()=>fixture(),report:assert.fail};
 assert.equal(c.swimOrganiserPages(f,{...section,address:"Wrong pool"},"2026-12-31").length,0);
 assert.equal(await c.refreshNordicSwimOrganisers(options),true);
 assert.equal(section.amenities.babysim.available,true);assert.equal(section.amenities.babysim.validTo,"2027-05-13");
 assert.deepEqual(section.amenities.classes,{available:true});assert.deepEqual(section.admission,[]);
 assert.equal(await c.refreshNordicSwimOrganisers({...options,checkedAt:"2027-05-14T12:00:00Z"}),true);
 assert.deepEqual(section.amenities.babysim,{available:null});
});
test("Live public provider API verifies current Bøler baby courses",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const p=await fetchBadenymfeneBoler(badenymfeneBolerUrl);assert.equal(p.digest,row.digest);assert.ok(p.text.includes(row.proof));
});

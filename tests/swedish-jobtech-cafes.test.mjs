import test from "node:test";
import assert from "node:assert/strict";
import {jobtechCafeArticle,fetchJobtechCafeArticle,swedishJobtechCafeReviews as rows,swedishJobtechCafePages,refreshSwedishJobtechCafes} from "../scripts/swedish-jobtech-cafes.mjs";
import {sourceBodies} from "../scripts/source-response.mjs";
const now="2027-01-02T03:30:00Z",today="2027-01-02";
const identities=[
 {headline:"Bad- och idrottshallsarbetare till Heby Arena, vikariat 75%",employer:{name:"Heby kommun",organization_number:"2120002049"},publication_date:"2026-09-17T11:23:27",application_deadline:"2026-09-25T23:59:59",description:{text:"vilket innefattar kassa/kiosk, gym och simhall. perioden 1 oktober 2026 till 26 februari 2027 Här finns simhall, ett välutrustat gym och sporthallar som allmänheten kan hyra."}},
 {headline:"Badmästare till Råneå badhus",employer:{name:"Luleå kommun",organization_number:"2120002742"},publication_date:"2026-11-19T10:15:24",application_deadline:"2026-12-06T23:59:59",description:{text:"Café och försäljning: I arbetet ingår även att arbeta i vår caféverksamhet. Råneå badhus bemannas av en medarbetare i taget. Tjänsten är en tillsvidare anställning."}},
 {headline:"Handledare/servicemedarbetare Kågebadet",employer:{name:"Kågebadets Vänner",organization_number:"8024533369"},publication_date:"2026-02-21T08:51:50",application_deadline:"2026-05-24T23:59:59",description:{text:"Kågebadets vänner kommer att driva badet även under 2026. I kiosken jobbar vi med Paypal till försäljning av glass, dryck, godis och enklare mat såsom korv och Panpizza."}},
 {headline:"Trivselvärdar utomhusbad",employer:{name:"ÖSTRA GÖINGE KOMMUN",organization_number:"2120000860"},publication_date:"2026-01-14T16:15:34",application_deadline:"2026-02-15T23:59:59",description:{text:"Utomhusbaden ligger i orterna Glimåkra (Trollabadet) samt Hanaskog (Hanskogsbadet). Du kommer att arbeta med många förekommande arbetsuppgifter i kommunens utomhusbad, såsom till exempel trivselvärd vid utomhusbassängen samt ansvara för entré, kiosk och kassatjänst."}},
];
const attempt=async(_name,fn)=>{try{return await fn()}catch{return undefined;}};
for(const [i,r] of rows.entries()){
 const a={...identities[i],id:r.url.split("/").at(-1)};
 test(r.sectionId+" typed official job evidence rejects the wrong employer/term/content and discards all contact fields",()=>{
  const text=JSON.stringify(a),f=jobtechCafeArticle(text,r.url);
  assert.deepEqual(Object.keys(f).sort(),["digest","text","url"]);
  assert.equal(f.text,r.proof);assert.notEqual(f.digest,r.digest);
  assert.deepEqual(jobtechCafeArticle(JSON.stringify({...a,application_contacts:[{name:"Synthetic Field"}]}),r.url),f);
  for(const changed of [{...a,id:"wrong"},{...a,employer:{...a.employer,name:"Other"}},{...a,publication_date:"2026-01-01"},{...a,description:{text:"Gym and swim"}}]){
   assert.throws(()=>jobtechCafeArticle(JSON.stringify(changed),r.url));
  }
  assert.notEqual(jobtechCafeArticle(JSON.stringify({...a,description:{text:a.description.text+" Updaterad"}}),r.url).digest,f.digest);
  assert.throws(()=>jobtechCafeArticle(text+" ".repeat(65537),r.url));
  assert.throws(()=>jobtechCafeArticle(text,"https://example.test/other"));
 });
 test(r.sectionId+" exact public scope and independent cafe evidence preserved, with finite date",async()=>{
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:null},gym:{available:true}},pools:[{name:"existing"}],hours:[],admission:[]};
  const sibling={...structuredClone(s),id:"other"};
  const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},old=structuredClone(s);
  assert.deepEqual(swedishJobtechCafePages(f,s,today),[{url:r.url,keys:["cafe"],validTo:r.validTo}]);
  assert.deepEqual(swedishJobtechCafePages(f,{...s,address:"Other"},today),[]);
  assert.deepEqual(swedishJobtechCafePages(f,sibling,today),[]);
  await refreshSwedishJobtechCafes([f],new Map(),assert.fail,attempt,now,today,assert.fail);
  assert.deepEqual(s.amenities.cafe,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
  old.amenities.cafe=structuredClone(s.amenities.cafe);assert.deepEqual(s,old);
  assert.deepEqual(sibling.amenities.cafe,{available:null});
  const independent={available:false,source:{url:"https://example.test/independent",checkedAt:now}};
  s.amenities.cafe=independent;
  await refreshSwedishJobtechCafes([f],new Map(),assert.fail,attempt,now,today,assert.fail);
  assert.deepEqual(s.amenities.cafe,independent);
  s.amenities.cafe=structuredClone(old.amenities.cafe);
  const later=new Date(Date.parse(r.validTo+"T12:00:00Z")+86400000);
  await refreshSwedishJobtechCafes([f],new Map(),assert.fail,attempt,later.toISOString(),later.toISOString().slice(0,10),assert.fail);
  assert.deepEqual(s.amenities.cafe,{available:null});
 });
 test(r.sectionId+" bounded direct JSON source never publishes bodies",async()=>{
  const make=(body,contentType="application/json",url=r.url)=>{
   const response=new Response(body,{status:200,headers:{"content-type":contentType}});
   Object.defineProperty(response,"url",{value:url});return response;
  };
  let bodyCount=0;const listener=()=>bodyCount++;sourceBodies.subscribe(listener);
  try{
   assert.equal((await fetchJobtechCafeArticle(r.url,async()=>make(JSON.stringify(a)))).text,r.proof);
   await assert.rejects(fetchJobtechCafeArticle(r.url,async()=>make(JSON.stringify(a),"text/html")));
   await assert.rejects(fetchJobtechCafeArticle(r.url,async()=>make(JSON.stringify(a),"application/json","https://example.test/other")));
   await assert.rejects(fetchJobtechCafeArticle(r.url,async()=>make(" ".repeat(65537))));
   assert.equal(bodyCount,0);
  }finally{sourceBodies.unsubscribe(listener);}
 });
}

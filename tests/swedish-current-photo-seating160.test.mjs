import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {currentPhotoSeatingDossiers160 as dossiers,currentPhotoSeatingReviews160 as rows,verifyCurrentPhotoSeating160 as verify,verifiedCurrentPhotoBytes160 as bytes,readCurrentPhotoSeating160 as read} from "../scripts/swedish-current-photo-seating160.mjs";
const html=(title,canonical,proof,tail="")=>'<html><head><title>'+title+'</title>'+(canonical?'<link rel="canonical" href="'+canonical+'">':'')+'</head><body><main><h1>'+title+'</h1><p>'+proof+'</p>'+tail+'</main></body></html>';
const own=d=>html(d.title,d.canonical,d.proof,'<img '+d.photoAttr+'="'+d.photo+'" alt="'+d.alt+'">');
const others=d=>d.other.map(([,t,c,p])=>html(t,c,p));
test("Current exact photograph records fail closed on changed bindings or identity",()=>{
 for(const d of dossiers){
  const a=own(d),b=others(d);
  assert.ok(verify(d.url,a,b).includes(d.proof));
  for(const [i,wrong] of [a.replace(d.photo,d.photo+"?different"),a.replace("<img ","<img hidden "),a.replace("<img ",'<img style="display:none" '),a.replace("<img ",'<img aria-hidden="true" '),a.replace('alt="'+d.alt+'"','alt="Other photo"'),a.replace(d.proof,"Other venue"),a.replace("</main>",'<img '+d.photoAttr+'="'+d.photo+'" alt="'+d.alt+'"></main>'),a.replace("<head>",'<head><base href="https://invalid.test/">')].entries())assert.throws(()=>verify(d.url,wrong,b),d.sectionId+" case "+i);
  assert.throws(()=>verify(d.url,a,b.slice(1)));
  assert.throws(()=>verify(d.url,a,b.map((v,i)=>i===0?v.replace(d.other[0][3],"Other venue"):v)));
  assert.throws(()=>bytes(d.url,new Uint8Array([255,216,255])));
 }
});
test("Arena child pool expires before full renovation and guards siblings and previous claims",async()=>{
 const collector=reviewedFilterArticles(rows,x=>x,"swedishAmenities");
 for(const r of rows){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 // A deterministic observation clock for every added exact evidence row.
 const clock=new Date(Math.max(Date.parse(r.checkedAt)+60000,Date.parse("2027-01-02T15:15:00Z"))).toISOString();
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,clock,clock.slice(0,10));
 assert.equal(s.amenities.relaxArea?.available,true);delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 const old={available:false,source:{url:"https://example.test/other",checkedAt:clock}};
 s.amenities.relaxArea=old;await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,clock,clock.slice(0,10));assert.deepEqual(s.amenities.relaxArea,old);
 delete s.amenities.relaxArea;await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,clock,clock.slice(0,10));
 const expiry=r.sectionId==="arena-skovde-barnbassang"?"2027-02-22":"2027-07-01";
 await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,expiry+"T14:00:00Z",expiry);assert.deepEqual(s.amenities.relaxArea,{available:null});
 }
});
test("Failed image fetch does not refresh review evidence",async()=>{
 const d=dossiers[0];await assert.rejects(read(d.url,async u=>u===d.url?own(d):others(d)[d.other.findIndex(x=>x[0]===u)],async()=>new Response(new Uint8Array([255,216,255]),{status:404})));
});
test("Göteborg routing bases are accepted only for the named exact root-relative venue photos",()=>{
 for(const id of ["askims-simhall","hammarbadet","karra-simhall"]){
  const d=dossiers.find(r=>r.sectionId===id),b=others(d);
  const a=own(d).replace(d.photo,new URL(d.photo).pathname+new URL(d.photo).search);
  const good=a.replace("<head>",'<head><base href="'+d.url+'/!ut/p/z1/abc123/">');
  assert.ok(verify(d.url,good,b).includes(d.proof));
  assert.throws(()=>verify(d.url,good.replace(d.url+"/!ut/p/z1/abc123/","https://goteborg.se/wps/portal/enheter/other-pool/!ut/p/z1/abc123/"),b));
  assert.throws(()=>verify(d.url,good.replace('src="/dx/','src="dx/'),b));
 }
});
test("Sala root-relative photo requires exact same-origin base, and WebP remains byte-pinned",()=>{
 const d=dossiers.find(r=>r.sectionId==="larkans-familjebad"),b=others(d);
 const a=own(d).replace(d.photo,new URL(d.photo).pathname);
 const good=a.replace("<head>",'<head><base href="https://www.sala.se/">');
 assert.ok(verify(d.url,good,b).includes(d.proof));
 assert.throws(()=>verify(d.url,good.replace('href="https://www.sala.se/"','href="https://www.sala.se/other/"'),b));
 assert.throws(()=>verify(d.url,good.replace('src="/resources/files/','src="resources/files/'),b));
 for(const r of dossiers.filter(r=>r.mime==="image/webp"))assert.throws(()=>bytes(r.url,new Uint8Array([82,73,70,70,0,0,0,0,87,69,66,80])));
});
test("Vårby uses exact absolute photo despite the root base; private Vattenhuset scope remains booked",()=>{
 const d=dossiers.find(r=>r.sectionId==="varby-simhall"),b=others(d);
 const good=own(d).replace("<head>",'<head><base href="/">');
 assert.ok(verify(d.url,good,b).includes(d.proof));
 assert.throws(()=>verify(d.url,good.replace('href="/"','href="https://invalid.test/"'),b));
 for(const r of dossiers.filter(r=>r.sectionId.startsWith("vattenhuset-"))){
  assert.equal(r.destination[6],true);
  assert.match(r.guidance,/bokade/);
  assert.doesNotMatch(r.guidance,/fri tillgång/);
 }
});
test("Tyresö gzip transport length never replaces the exact decoded byte digest",async()=>{
 const d=dossiers.find(r=>r.sectionId==="medley-tyreso-aquarena");
 const reply=encoding=>{
  const r=new Response(new Uint8Array([82,73,70,70,0,0,0,0,87,69,66,80]),{status:200,headers:{"content-type":"image/webp","content-length":"123","content-encoding":encoding}});
  Object.defineProperty(r,"url",{value:d.photo});return r;
 };
 const get=url=>url===d.url?own(d):others(d)[0];
 await assert.rejects(read(d.url,get,async()=>reply("gzip")),/Changed current seating photo bytes/);
 await assert.rejects(read(d.url,get,async()=>reply("br")),/unavailable or changed/);
});
test("Munksund municipal image alias rejects alternate locations and preserves decoded digest verification",async()=>{
 const d=dossiers.find(r=>r.sectionId==="munksunds-simhall");
 const exact="/contentassets/9655781fb219423c9a2da6251b4cd66b/munksunds-simhall-04-800x334.jpg?width=800&height=334";
 const fake=location=>async url=>{
  url=String(url);
  const r=url===d.photo?new Response(null,{status:301,headers:{location}}):new Response(new Uint8Array([255,216,255]),{status:200,headers:{"content-type":"image/jpeg"}});
  Object.defineProperty(r,"url",{value:url});return r;
 };
 const get=url=>url===d.url?own(d):others(d)[0];
 await assert.rejects(read(d.url,get,fake("https://example.test/other.jpg")),/Changed exact Munksund image alias/);
 await assert.rejects(read(d.url,get,fake(exact)),/Changed current seating photo bytes/);
});
test("Exact Liljewall dual-canonical AVIF project keeps blank SEO only and decoded bytes pinned",()=>{
 for(const id of ["hertso-badhus","burlovsbadet"]){
  const d=dossiers.find(r=>r.sectionId===id),b=others(d);
  const a=own(d).replace("<h1>"+d.title+"</h1>","<h1>"+d.destination[0]+"</h1>").replace("</head>",'<link rel="canonical" href=""></head>');
  assert.ok(verify(d.url,a,b).includes(d.proof));
  assert.throws(()=>verify(d.url,a.replace('href=""','href="https://example.test/other"'),b));
  assert.throws(()=>verify(d.url,a.replace("<h1>"+d.destination[0]+"</h1>","<h1>Other venue</h1>"),b));
  assert.throws(()=>bytes(d.url,new Uint8Array([0,0,0,28,102,116,121,112,97,118,105,102])),/Changed current seating photo bytes/);
 }
});
test("Exact Jörn theme normalizes only its duplicate identical title",()=>{
 const d=dossiers.find(r=>r.sectionId==="jorns-badhus"),b=others(d);
 const a=own(d).replace("</head>","<title>"+d.title+"</title></head>");
 assert.ok(verify(d.url,a,b).includes(d.proof));
 assert.throws(()=>verify(d.url,a.replace("<title>"+d.title+"</title></head>","<title>Other venue</title></head>"),b));
 assert.throws(()=>verify(d.url,a.replace("<h1>"+d.title+"</h1>","<h1>Other venue</h1>"),b));
 assert.throws(()=>verify(d.url,a.replace("</head>","<title>"+d.title+"</title></head>"),b));
 const unrelated=dossiers.find(r=>r.sectionId==="osmo-simhall");
 assert.throws(()=>verify(unrelated.url,own(unrelated).replace("</head>","<title>"+unrelated.title+"</title></head>"),others(unrelated)));
});
test("Västertorp image optimizer keeps exact request and returned MIME and digest guards",async()=>{
 const d=dossiers.find(r=>r.sectionId==="vastertorps-simhall"),get=u=>u===d.url?own(d):others(d)[0];
 const fake=mime=>async(url,init)=>{
  assert.equal(String(url),d.photo);assert.equal(new Headers(init.headers).get("accept"),"image/jpeg");
  const r=new Response(new Uint8Array([82,73,70,70,0,0,0,0,87,69,66,80]),{status:200,headers:{"content-type":mime}});
  Object.defineProperty(r,"url",{value:d.photo});return r;
 };
 await assert.rejects(read(d.url,get,fake("image/jpeg")),/Changed current seating photo bytes/);
 await assert.rejects(read(d.url,get,fake("image/png")),/unavailable or changed/);
 await assert.rejects(read(d.url,get,fake("image/webp")),/Changed current seating photo bytes/);
});

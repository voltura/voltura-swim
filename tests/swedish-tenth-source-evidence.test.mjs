import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {verifiedSupplierDimensions,collectSwedishProjectGeometry} from "../scripts/swedish-reviewed-project-geometry.mjs";
import {collectVillaLovikWinterWater,reviewedVillaLovikWinterWater} from "../scripts/villa-lovik-winter-water.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";

const stamp="2027-01-01T04:05:00Z",later="2027-01-02T04:05:00Z";
const url="https://poolwater.se/spa-och-hotell/selma-spa/";
const rule={source:url,title:"Selma Spa",pools:[["Infinitypool","leisure","larger","11 x 5 m"],["Varma källan","leisure","smaller","4 x 5 m"]],proof:[
  "Selma Spa är ett av nordens största spahotell och har under 2019 byggt ut och utvecklat sin utomhusdel. Anläggningen har byggts ut med två nya varma pooler i rostfritt stål och nya utomhusmiljöer att slappna av i.",
  "Den större utomhuspoolen är 11 x 5 m och har ett djup på 1,25 m. Längs ena kortsidan har poolen infinitykant med utsikt över Fryken.",
  "Den lite mindre poolen är 4 x 5 m och grundare. Poolen har en lite högre kant att luta huvudet mot.",
]};
const page=(r=rule)=>'<head><title>'+r.title+' - Poolwater</title><link rel="canonical" href="'+r.source+'"></head><main><h1>'+r.title+'</h1><p>'+r.proof.join(" ")+'</p><h2>Teknisk information</h2><p>Other details.</p></main>';
const pool=(name,kind="leisure")=>({name,kind});
test("completed supplier renovation measurements require exact named article and unique scoped measurement proof",()=>{
  const html=page();
  assert.deepEqual(verifiedSupplierDimensions(html,rule),[
    {name:"Infinitypool",kind:"leisure",length:11,width:5},{name:"Varma källan",kind:"leisure",length:5,width:4}
  ]);
  for(const wrong of [
    html.replace(url,url+"neighbor"),
    html.replace("<h1>Selma Spa</h1>","<h1>Another spa</h1>"),
    html.replace("2019","2027"),
    html.replace("11 x 5 m","12 x 5 m"),
    html.replace("4 x 5 m","3 x 5 m"),
    html.replace("<p>","<p hidden>"),
    html.replace("</p><h2>"," "+rule.proof[1]+"</p><h2>"),
    html.replace("<p>"+rule.proof.join(" ")+"</p>","<p>Some unrelated text</p>").replace("Other details.",rule.proof.join(" ")),
  ])assert.throws(()=>verifiedSupplierDimensions(wrong,rule));
  const f={id:"selma-spa-sunne",sections:[{id:"selma-spa-sunne",website:"https://selmaspa.se/dagspa-selma-spa-sunne/",pools:[pool("Inomhuspool"),pool("Infinitypool"),pool("Varma källan"),pool("Bubbelpool")],amenities:{}}]};
  const trySource=async(_,fn)=>{try{return await fn();}catch{return undefined;}};
  return (async()=>{
    const result=await collectSwedishProjectGeometry(f,undefined,stamp,async()=>html,trySource);
    assert.deepEqual(result.sections[0].pools,[pool("Inomhuspool"),{...pool("Infinitypool"),length:11,width:5,depth:[1.25,1.25]},{...pool("Varma källan"),length:5,width:4},pool("Bubbelpool")]);
    let calls=0;
    assert.deepEqual(await collectSwedishProjectGeometry(f,result.sections[0],later,async()=>{calls++;throw Error("unexpected");},trySource),result);
    assert.equal(calls,0);
    const existingDepth=structuredClone(f);existingDepth.sections[0].pools[1].depth=[1.1,1.2];
    const exactIndependent=await collectSwedishProjectGeometry(existingDepth,undefined,stamp,async()=>html,trySource);
    assert.deepEqual(exactIndependent.sections[0].pools[1].depth,[1.1,1.2]);
    assert.equal(exactIndependent.sections[0].pools[2].depth,undefined);
    const independent=structuredClone(f);independent.sections[0].pools[1].length=10;
    assert.deepEqual(await collectSwedishProjectGeometry(independent,undefined,stamp,async()=>html,trySource),independent);
    assert.deepEqual(await collectSwedishProjectGeometry(f,result.sections[0],"2027-01-09T04:05:00Z",async()=>{throw Error("offline");},trySource),result);
  })();
});

test("supplier public inventory matches the exact completed Villa Lovik project without generic similar records",()=>{
  const r={projectId:"Villa Lovik Spa",title:"Villa Lovik Spa",source:"https://www.hogsbyrf.se/api/projects.php",
    proof:["Infinity-varmvattenpool på 38°C med helautomatisk vattenrening. Poolen 7,0x3,0m djup 1,4m levererades färdig från fabrik med kakel, överloppsrännor och lamellpooltäckning."],
    pools:[["Uppvärmd utomhuspool","leisure","outdoor","7,0 x 3,0 m"]]};
  const record={id:r.projectId,name:r.title,category:"pool",description:r.proof[0]};
  assert.deepEqual(verifiedSupplierDimensions(JSON.stringify([record]),r),[{name:r.pools[0][0],kind:"leisure",length:7,width:3}]);
  for(const data of [[{...record,id:"Other"}],[{...record,category:"private"}],[{...record,description:record.description.replace("7,0x3,0m","8,0x3,0m")}],[record,record],[{...record,description:"Planned installation"}]])assert.throws(()=>verifiedSupplierDimensions(JSON.stringify(data),r));
});

test("SKR fixed document edition cannot be substituted or reinterpreted",()=>{
  const bytes=new TextEncoder().encode("reviewed synthetic edition");
  const rule={documentSha:createHash("sha256").update(bytes).digest("hex"),pools:[["Simbassäng","lap","Bredbyn","20 x 6 m"]]};
  assert.deepEqual(verifiedSupplierDimensions(bytes,rule),[{name:"Simbassäng",kind:"lap",length:20,width:6}]);
  assert.throws(()=>verifiedSupplierDimensions(new TextEncoder().encode("different PDF"),rule));
  assert.throws(()=>verifiedSupplierDimensions("not bytes",rule));
});

test("Villa Lovik publishes a winter nominal temperature only and never carries it into an unknown summer",async()=>{
  const u="https://www.lovik.se/spa/";
  const f={id:"villa-lovik-spa",sections:[{id:"villa-lovik-spa",website:u,pools:[pool("Uppvärmd utomhuspool"),pool("Other pool")]}]};
  const html='<head><title>Spa by Villa Lovik | Lidingö, Stockholm</title><link rel="canonical" href="'+u+'"></head><main><p>Vår spaavdelning erbjuder en varm och inbjudande atmosfär. Här finns:</p><p>Utomhuspool som är 38 grader varm under vintern och något svalare under sommaren.</p></main>';
  assert.equal(reviewedVillaLovikWinterWater(html),38);
  const read=async(input,content,prior,at=stamp)=>(await collectVillaLovikWinterWater(input,prior,at,async candidate=>{assert.equal(candidate,u);if(!content)throw Error("offline");return content;},async(_,fn)=>{try{return await fn()}catch{return undefined}})).sections[0];
  const out=await read(f,html);
  assert.equal(out.pools[0].temperatureApproximate,38);
  assert.deepEqual(out.pools[0].temperatureSource,{url:u,checkedAt:stamp});
  assert.deepEqual(out.pools[1],f.sections[0].pools[1]);
  assert.equal((await read(f,undefined,out,later)).pools[0].temperatureApproximate,38);
  assert.equal((await read(f,undefined,out,later)).pools[0].temperatureSource.checkedAt,stamp);
  for(const wrong of [html.replace(u,"https://wrong.invalid"),html.replace("38 grader","48 grader"),html.replace("vinter","sommar"),html.replace("<p>Utomhus","<p hidden>Utomhus"),html.replace("något svalare","38 grader")])assert.deepEqual((await read(f,wrong)).pools,f.sections[0].pools);
  const next={id:f.id,sections:[out]};
  const summer=await read(next,html,out,"2027-07-01T04:05:00Z");
  assert.equal(summer.pools[0].temperatureApproximate,undefined);
  assert.equal(summer.pools[0].temperatureSource,undefined);
  assert.equal((await read(f,undefined,out,"2027-12-01T04:05:00Z")).pools[0].temperatureSource,undefined);
});

test("reviewed supplier and municipality amenities preserve exact site scope and independent evidence",async()=>{
  const keys=new Set(["bredbyns-simhall/accessible","husums-simhall/accessible"]);
  const rows=swedishAmenityReviews.filter(r=>keys.has(r.sectionId+"/"+r.key));
  for(const id of ["fagelbro-sateri","loka-brunn-vattensalongen","vana-spa-karlstad","vana-spa-kiruna"])
    assert.ok(!swedishAmenityReviews.some(r=>r.sectionId===id&&r.key==="hotTub"&&r.checkedAt.startsWith("2027-01-01T04:04:47.")));
  assert.equal(rows.length,keys.size);
  assert.equal(new Set(swedishAmenityReviews.map(r=>r.sectionId+"/"+r.key)).size,swedishAmenityReviews.length);
  const {refreshSweden,pages}=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities");
  for(const r of rows){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const sibling={...s,id:s.id+"-other",amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]};
    const now=new Date(Date.parse(r.checkedAt)+1000).toISOString();
    await refreshSweden([f],new Map(),async()=>assert.fail("no download"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities[r.key],{available:true,source:{url:r.url,checkedAt:r.checkedAt},guidance:r.guidance});
    assert.deepEqual(sibling.amenities,{});
    assert.deepEqual(pages(f,{...s,address:address+" unrelated"},now.slice(0,10)),[]);
    const prior={available:false,source:{url:"https://example.invalid",checkedAt:now}};
    s.amenities[r.key]=prior;
    await refreshSweden([f],new Map(),async()=>assert.fail("no download"),async()=>false,now,now.slice(0,10));
    assert.deepEqual(s.amenities[r.key],prior);
  }
});

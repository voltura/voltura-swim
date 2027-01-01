import assert from "node:assert/strict";
import { test } from "node:test";
import { collectPartialOutdoorGeometry, partialOutdoorGeometryRoute, verifyPartialOutdoorGeometry } from "../scripts/swedish-partial-outdoor-geometry.mjs";

const stamp="2027-01-01T08:33:00.000Z";
const later="2027-01-10T08:33:00.000Z";
const arken={id:"arken-art-garden-spa",name:"Arken Art Garden Spa",owner:"Arken Hotel",municipality:"1480",environment:"mixed",address:"Oljevägen 100",website:"https://arkenhotel.com/erbjudanden/njuta-halvdag/",site:"https://arkenhotel.com/art-garden-spa/bad-bastu/",url:"https://www.berndorf-baederbau.com/en/referenzen/2277",project:"Arken Hotel & Art Garden Spa",projectAddress:"Oljevägen 100, 41834, Göteborg, Schweden",title:"Bad & bastu | Spa i Göteborg | Arken Hotel & Art Garden Spa",heading:"BAd & bastu",proof:["Njut av våra två varma utomhuspooler – den ena i skyddat läge alldeles utanför dörren – och den andra inbäddad bland klipporna med utsikt över Göteborgs hamninlopp.","Boka spa med övernattning boka spa över dagen"],cards:[["Hotel Freibecken","40 m²","New construction","10,9 x 4 m","2020"]],group:"Utomhuspooler",size:[10.9,4]};
const naas={id:"naas-fabriker-badhuset",name:"Badhuset – Nääs Fabriker",owner:"Nääs Fabriker",municipality:"1441",environment:"outdoor",address:"Spinnerivägen 1",website:"https://www.naasfabriker.se/hotell/badhuset/",site:"https://www.naasfabriker.se/hotell/badhuset/",url:"https://www.berndorf-baederbau.com/en/referenzen/1997",project:"Nääs-Fabriker",projectAddress:"Spinnerivägen 1, 44851, Tollered, Schweden",title:"Badhus med bastu och varma pooler vid sjön - Nääs Fabriker",heading:"Badhuset vid sjön Sävelången",proof:["två varma bubbelpooler utomhus som håller 38 grader året om","Vill du komma utan paket kan du köpa drop in i mån av plats"],cards:[["Außenbecken","7,22 m²","New construction","3,8 x 1,9 m","2017"],["Warmsprudelbecken","2,93 m²","New construction","1,93 x 1,93 m","2026"]],group:"Uppvärmda bubbelpooler utomhus",size:[1.93,1.93],water:true};
const doc=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const card=values=>'<div class="grid">'+["Pool types","Water surface","Construction","Dimensions","Year of completion","Construction time"].map((k,i)=>'<div class="border"><span>'+k+'</span><span>'+(values[i]??"- Month(s)")+'</span></div>').join("")+'</div>';
const project=r=>doc(r.url,r.project+" | Berndorf Bäderbau",r.project,'<p>'+r.projectAddress+'</p><span>Hotel</span><span>Outdoor pool</span><div><p>Client</p><p>'+r.project+'</p></div><section>'+r.cards.map(card).join("")+'</section>');
const operator=r=>doc(r.site,r.title,r.heading,r.proof.map(p=>'<p>'+p+'</p>').join(""));
const fetch=r=>async u=>u===r.url?project(r):operator(r);
const attempt=async(_u,read)=>{try{return await read()}catch{return undefined}};
const fixture=r=>({id:r.id,name:r.name,operator:r.owner,municipalityCode:r.municipality,sections:[{id:r.id,name:r.name,address:r.address,website:r.website,environment:r.environment,pools:[{name:r.group,kind:"leisure",quantity:2,...(r.water&&{temperature:[38,38],temperatureSource:{url:r.site,checkedAt:stamp}})},...(!r.water?[{name:"Kallkar",kind:"leisure",temperature:[4,7]}]:[])],amenities:{sauna:{available:true}},sources:{facts:{url:r.site,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[{title:"Besöksida",url:r.website}]}}]});
test("Arken and Nääs each verify one completed outdoor size without assuming its informal name or the other pool dimensions",async()=>{
  for(const r of [arken,naas]){
    const f=fixture(r),s=f.sections[0],result=await collectPartialOutdoorGeometry(f,undefined,stamp,fetch(r),attempt),v=result.sections[0];
    assert.equal(partialOutdoorGeometryRoute(f,s),r.url);
    assert.deepEqual([v.pools[0].length,v.pools[0].width],r.size);
    assert.equal(v.pools[1].length,undefined);
    assert.equal(v.pools[1].width,undefined);
    assert.ok(v.pools[0].name.includes("dokumenterat mått"));
    assert.equal(v.pools.length,s.pools.length+1);
    assert.ok(v.visit.notes.some(n=>n.includes("Mått för den andra poolen är inte bekräftat")));
    assert.deepEqual(v.pools.slice(2),s.pools.slice(1));
    assert.deepEqual(v.amenities,s.amenities);
    assert.deepEqual(v.sources.poolMeasurements,{url:r.url,checkedAt:stamp});
    assert.equal(partialOutdoorGeometryRoute(result,v),r.url);
    if(r.water)for(const p of v.pools){assert.deepEqual(p.temperatureSource,s.pools[0].temperatureSource);assert.deepEqual(p.temperature,[38,38]);}
    assert.equal(s.pools[0].quantity,2);
  }
});
test("reject ambiguous projects, changed type, hidden source proof, unrelated owner or inventory",async()=>{
  for(const r of [arken,naas]){
    const p=project(r),o=operator(r);
    assert.throws(()=>verifyPartialOutdoorGeometry(r.id,p.replace("Outdoor pool","Indoor pool"),o));
    assert.throws(()=>verifyPartialOutdoorGeometry(r.id,p.replace("<p>Client</p>","<p>Supplier</p>"),o));
    assert.throws(()=>verifyPartialOutdoorGeometry(r.id,p.replace("New construction","Renovation"),o));
    assert.throws(()=>verifyPartialOutdoorGeometry(r.id,p.replace("</section>",card(r.cards[0])+"</section>"),o));
    assert.throws(()=>verifyPartialOutdoorGeometry(r.id,p,o.replace("<p>"+r.proof[1],"<p hidden>"+r.proof[1])));
    const f=fixture(r);f.operator="Wrong";const offline=async()=>{throw Error("must not request")};
    assert.equal(partialOutdoorGeometryRoute(f,f.sections[0]),undefined);
    assert.deepEqual(await collectPartialOutdoorGeometry(f,undefined,stamp,offline,attempt),f);
    const capacity=fixture(r);capacity.sections[0].pools[0].capacity=30;
    assert.equal(partialOutdoorGeometryRoute(capacity,capacity.sections[0]),undefined);
  }
});
test("retain prior measurement stamp on bounded transport failure and retire only owned geometry after source contradiction",async()=>{
  for(const r of [arken,naas]){
    const f=fixture(r),known=await collectPartialOutdoorGeometry(f,undefined,stamp,fetch(r),attempt);
    const offline=async()=>{throw Error("offline")};
    const fallback=await collectPartialOutdoorGeometry(f,known.sections[0],later,offline,attempt);
    assert.deepEqual(fallback.sections[0].sources.poolMeasurements,{url:r.url,checkedAt:stamp});
    const changed=async u=>u===r.url?project(r):operator(r).replace(r.proof[0],"Changed inventory");
    assert.deepEqual(await collectPartialOutdoorGeometry(f,known.sections[0],later,changed,attempt),f);
    const retired=await collectPartialOutdoorGeometry(known,undefined,later,changed,attempt);
    assert.deepEqual(retired.sections[0].pools,f.sections[0].pools);
    assert.equal(retired.sections[0].sources.poolMeasurements,undefined);
    assert.deepEqual(retired.sections[0].visit.notes,f.sections[0].visit.notes);
    assert.deepEqual(retired.sections[0].visit.links,f.sections[0].visit.links);
    const independent=fixture(r);independent.sections[0].sources.poolMeasurements={url:"https://example.org/source",checkedAt:stamp};
    assert.deepEqual(await collectPartialOutdoorGeometry(independent,undefined,later,offline,attempt),independent);
  }
});

import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const source=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T08:28:00.000Z";
// The separately tested new Kasnäs PDF and Uusi Sauna proprietor interview have different proof shapes.
const ids=Object.keys(adaptedAccessSpecs).filter(id=>!["operator-public-building-route-html","completed-men-sauna-doors-html","hotel-spa-lift-html","municipal-pool-ladder-html","dated-spa-lobby-route-html","municipal-manager-pdf","dated-outdoor-level-html","club-history-html","municipal-spa-access-html","municipal-tourism-provider-html","boat-operator-product-html","club-programme-html","lipas-neva","municipal-pdf","interview-html","operator-list-html","signed-letter-html","municipal-award-html","municipal-tourism-interview-html"].includes(adaptedAccessSpecs[id].kind));
function example(id){
  const r=adaptedAccessSpecs[id],facility=structuredClone(source.facilities.find(f=>f.id===id)),section=facility.sections.find(s=>s.id===id);
  Object.assign(facility,{id,name:r.name,operator:r.owner,municipalityCode:r.code});
  delete facility.upcoming;
  Object.assign(section,{id,name:r.name,website:r.website,environment:r.environment??"indoor"});
  if(r.address)section.address=r.address;else delete section.address; if(r.point)section.location=r.point;else delete section.location;
  delete section.closure;delete section.reservationOnly;delete section.nonPublicAccess;delete section.memberSwimming;delete section.sources.accessibility;
  section.amenities.accessible={available:null};
  return {r,facility,section,cat:{...source,facilities:[facility],cardThumbnails:undefined}};
}
const tags=["Esteetön pysäköintimahdollisuus","Esteetön sisäänpääsy ja kulku tilasta toiseen","Esteetön wc",
  "Vammaiskortilla avustaja maksutta","Vammaiskortin A-merkinnällä avustaja maksutta"];
const page=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main>'+body+'</main></body></html>';
function synthetic(id,r){
  const supplement=page(r.supplement,"Exact current operator",'<h1>Operator site</h1><p>'+r.evidence.join(" ")+'</p><a href="'+r.website+'">Current venue</a>');
  let primary;
  if(r.kind==="registry"){
    primary=page(r.url,r.registryName+" – Vammaiskortti",'<article class="location-card" id="content"><header><h2>'+r.registryName+'</h2> <p>'+r.registryTown+'</p></header><ul class="location-card__list">'+tags.map(x=>'<li>'+x+'</li>').join(" ")+'</ul><div class="location-card__link"><a href="'+r.registryLink+'">Kohteen verkkosivut</a></div></article>');
  }else if(r.kind==="municipal-html"){
    primary=page(r.url,"Järvelän avanto ja Villa Järvelä",'<h1>Järvelän avanto ja Villa Järvelä</h1><p>'+r.primaryEvidence.join(" ")+'</p><a href="https://www.jarvela.fi/">Official venue</a>');
  }else if(r.kind==="lipas-v1"){
    primary=JSON.stringify({sportsPlaceId:505842,name:r.name,type:{typeCode:3110},owner:"Kunta",
      location:{city:{cityCode:245},address:"Tuusulantie 45",postalCode:"04200",coordinates:{wgs84:{lat:r.point[0],lon:r.point[1]}}},
      lastModified:"2023-09-11 09:01:38.668",properties:{accessibilityInfo:"Kohteeseen on tehty esteettömyyskartoitus",
        infoFi:"Erillispukuhuoneet, pesuhuoneet ja saunat soveltuvat liikuntaesteisille ja ovat varattavissa käyttöön avustajan kanssa tai itsenäisesti."}});
  }else{
    primary=JSON.stringify({"lipas-id":510581,name:r.name,type:{"type-code":3110},owner:"city",status:"active","event-date":"2024-09-12T08:34:38.543Z",
      location:{city:{"city-code":761},address:"Kiiruuntie 6","postal-code":"31400",geometries:{features:[{geometry:{type:"Point",coordinates:[r.point[1],r.point[0]]}}]}},
      saunas:[{type:"sauna","accessible?":true},{type:"sauna"},{type:"sauna","accessible?":true},{type:"sauna"}]});
  }
  return {primary,secondary:supplement};
}
test("each scoped Finnish adaptation is published once at the genuine reviewed timestamp and preserves the exact other sections",()=>{
  for(const id of ids){
    const {r,facility,section,cat}=example(id),entry=adaptedAccessReviews.find(x=>x.section===id).entries[0];
    applyFinnishVisitorFacts(cat,"2027-01-01T08:13:00.000Z");
    const prior=structuredClone(section),siblings=structuredClone(facility.sections.filter(s=>s!==section));
    assert.deepEqual(section.amenities.accessible,{available:null});
    applyFinnishVisitorFacts(cat,at);
    assert.deepEqual(section.amenities.accessible,{available:r.available??true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
    assert.deepEqual(facility.sections.filter(s=>s!==section),siblings);
    assert.deepEqual(section.amenities,{...prior.amenities,accessible:section.amenities.accessible});
    assert.ok(isCatalogue(cat));
    const review=structuredClone(section.amenities.accessible);
    applyFinnishVisitorFacts(cat,"2027-01-02T09:00:00Z");
    assert.deepEqual(section.amenities.accessible,review);
  }
});
test("no card-only, hidden accessibility label, changed pool identity or contradictory proof can renew an adaptation",()=>{
  for(const id of ids){
    const {r,facility,section}=example(id),data=synthetic(id,r);
    const original=structuredClone(section);
    const current=finnishVisitorPages("fi",facility,at,true).find(p=>p.entry.adaptedAccessPair===id);
    assert.ok(current);assert.deepEqual(current.keys,["accessible"]);
    const verified={...current,entry:{...current.entry,digest:adaptedAccessPairFingerprint(id,r.url,data)}};
    assert.throws(()=>applyFinnishVisitorPage(verified,section,{...data,secondary:data.secondary.replace(r.evidence[0],"Different service")},at));
    let wrong;
    if(r.kind==="registry"){
      wrong={...data,primary:data.primary.replace('<li>'+tags[1],'<li hidden>'+tags[1])};
      assert.throws(()=>applyFinnishVisitorPage(verified,section,wrong,at));
      wrong={...data,primary:data.primary.replace('<li>'+tags[1]+'</li>','')};
    }else if(r.kind==="municipal-html"){
      wrong={...data,primary:data.primary.replace(r.primaryEvidence[2],"Esteettömyys on huomioitu.")};
    }else if(r.kind==="lipas-v1"){
      wrong={...data,primary:data.primary.replace("liikuntaesteisille","muille asiakkaille")};
    }else{
      wrong={...data,primary:data.primary.replace('"accessible?":true','"accessible?":false')};
    }
    assert.throws(()=>applyFinnishVisitorPage(verified,section,wrong,at));
    assert.deepEqual(section,original);
    section.address="Different address";
    assert.throws(()=>applyFinnishVisitorPage(verified,section,data,at));
    if(r.address)section.address=r.address;else delete section.address;
    applyFinnishVisitorPage(verified,section,data,at);
    assert.equal(section.amenities.accessible.source.checkedAt,at);
    section.amenities.accessible={available:!(r.available??true),source:{url:"https://example.invalid/current",checkedAt:at}};
    applyFinnishVisitorPage(verified,section,data,"2027-01-02T09:00:00Z");
    assert.equal(section.amenities.accessible.available,!(r.available??true));
  }
});
test("adaptation routes refuse closure, different operator and location; read exactly two approved URLs",async()=>{
  for(const id of ids){
    const {r,facility,section}=example(id);
    for(const mutate of [()=>{facility.operator="Other owner";},()=>{section.location=[0,0];},()=>{section.closure={from:"2027-01-01",ongoing:true,text:"Closed"};}]) {
      const current=example(id); // use the actual mutation target and restore it between checks
      mutate();assert.ok(!finnishVisitorPages("fi",facility,at,true).some(p=>p.entry.adaptedAccessPair===id));
      facility.operator=current.r.owner;if(current.r.point)section.location=current.r.point;else delete section.location;delete section.closure;
    }
    const p=finnishVisitorPages("fi",facility,at,true).find(p=>p.entry.adaptedAccessPair===id),data=synthetic(id,r),requests=[];
    const fake=async(url)=>{const u=String(url);requests.push(u);const type=u===r.url&&r.kind.startsWith("lipas")?"application/json":"text/html";const res=new Response(u===r.url?data.primary:data.secondary,{status:200,headers:{"content-type":type}});Object.defineProperty(res,"url",{value:u});return res;};
    assert.deepEqual(await p.readDocument(r.url,fake),data);
    assert.deepEqual(requests,[r.url,r.supplement]);
    await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid/other",fake));
    assert.deepEqual(requests,[r.url,r.supplement]);
    const bad=async(url)=>{const res=new Response("rate limited",{status:429,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:String(url)});return res;};
    await assert.rejects(p.readDocument(r.url,bad),/Unexpected adapted venue source/);
  }
});

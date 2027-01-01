import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFoodRegistryModule,projectCafeRegistration,verifyCafeLicense,readDanishFoodCafe,danishFoodCafeUrls,readDragoerCafe,dragoerCafeUrl} from "../scripts/danish-food-cafe-source.mjs";
import {sourceChecks,sourceBodies} from "../scripts/source-response.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";

const at="2027-01-01T05:18:00Z";
const origin="https://appsmiley.gold.extension.gopublic.dk";
const selector="11111111-2222-4333-8444-555555555555"; // synthetic public selector, not source content
const pageHtml='<head><title>Find Smiley | app</title><link rel="canonical" href="https://www.findsmiley.dk/app"></head><body>'+
  '<div id="gb_'+selector+'" class="module extension" data-config=\'{"title":"'+selector+'","url":"'+origin+'/"}\'><iframe title="'+selector+'" src="'+origin+'/?config=synthetic"></iframe></div></body>';
const branch="Restauranter, kantiner, takeaway, værtshuse m.fl.";
const record={idnummer:575609,virksomhed:"Cafe Vestbad",adresse:"Nykær 26",postnummer:"2605",by:"Brøndby",
  branche:branch,virksomhedstype:"Detail",kontroller:[{kontroldato:"26-08-2024",internal:"omit-me"}],extra:"omit-me"};
const license='<section class="js-accordion-item"><button class="js-accordion-header">9750 Østervrå</button>'+
  '<div class="js-accordion-body"><h2>Alkoholbevillinger i postnummer 9750 Østervrå</h2><table><tr><td>1</td><td>Østervrå Idrætsforening Cafeteria</td><td>Bredgade 6</td><td>Restaurant</td></tr></table></div></section>';

function destination(rule) {
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website??rule.url,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const ruleFor=(id)=>nordicVisitorReviews.get(id).find(r=>r.checkedAt.startsWith("2027-01-01T04:5")||r.checkedAt.startsWith("2027-01-01T05:0")||r.checkedAt.startsWith("2027-01-01T05:1"));
function response(url,body,contentType){
  const r=new Response(body,{status:200,headers:{"content-type":contentType}});
  Object.defineProperty(r,"url",{value:String(url)});
  return r;
}

test("food registry widget requires exact public origin, visible matching page and selector",()=>{
  assert.equal(readFoodRegistryModule(pageHtml),selector);
  for(const html of [
    pageHtml.replace('class="module extension"','hidden class="module extension"'),
    pageHtml.replace('<iframe','<iframe hidden'),
    pageHtml.replace(origin+'/?config=',"https://example.org/?config="),
    pageHtml.replace(origin+'/"','https://example.org/"'),
    pageHtml.replace('title="'+selector+'"','title="different"'),
    pageHtml.replace('href="https://www.findsmiley.dk/app"','href="https://example.org/"'),
    pageHtml.replace('?config=synthetic','?config=synthetic&x=1'),
    pageHtml.replace('</head>','<meta http-equiv="refresh" content="0;url=https://example.org"></head>'),
    pageHtml.replace('</body>','<div class="module extension" data-config="{}"></div></body>'),
  ])assert.throws(()=>readFoodRegistryModule(html));
});
test("registry projection proves an exact food service with no personal or inspection detail leakage",()=>{
  const url=danishFoodCafeUrls[0];
  const projected=projectCafeRegistration(url,record);
  assert.deepEqual(projected,{authority:"Fødevarestyrelsen",name:record.virksomhed,address:record.adresse,postcode:record.postnummer,city:record.by,branch,latestInspection:"26-08-2024"});
  for(const input of [
    {...record,idnummer:999}, {...record,virksomhed:"Another cafe"}, {...record,adresse:"Nykær 28"},
    {...record,branche:"Dagligvarebutikker"}, {...record,virksomhedstype:"Engros"},
    {...record,kontroller:[{kontroldato:"31-02-2024"}]}, {...record,kontroller:[]},
  ])assert.throws(()=>projectCafeRegistration(url,input));
  assert.throws(()=>projectCafeRegistration("https://example.org/",record));
});
test("current municipality's public licence must identify the cafeteria and exact address",()=>{
  assert.equal(verifyCafeLicense(license),"Østervrå Idrætsforening Cafeteria · Bredgade 6 · 9750");
  for(const html of [license.replace("Bredgade 6","Bredgade 8"),license.replace("Østervrå Idrætsforening Cafeteria","Another hall"),
    license.replace("<tr>","<tr hidden>"),license.replace("<button","<button hidden"),license.replace("9750 Østervrå</button>","9999 Elsewhere</button>"),
    license.replace("</table>","<tr><td>2</td><td>Østervrå Idrætsforening Cafeteria</td><td>Bredgade 6</td><td>Cafe</td></tr></table>"),
  ])assert.throws(()=>verifyCafeLicense(html));
});
test("food registry checks only allowlisted public routes and does not monitor raw bodies or selectors",async()=>{
  const url=danishFoodCafeUrls[0],requests=[],checks=[],bodies=[];
  const request=async(u,o)=>{
    requests.push(String(u));assert.equal(o.redirect,"error");
    if(String(u)===url)return response(u,pageHtml,"text/html; charset=utf-8");
    assert.equal(String(u),origin+"/api/v1/virksomhedskontroller/575609?module_id="+selector);
    return response(u,JSON.stringify(record),"application/json");
  };
  const observeCheck=event=>checks.push(event),observeBody=event=>bodies.push(event);
  sourceChecks.subscribe(observeCheck);sourceBodies.subscribe(observeBody);
  try{
    const bytes=await readDanishFoodCafe(url,request);
    assert.deepEqual(JSON.parse(bytes),projectCafeRegistration(url,record));
    assert.equal(requests.length,2);
    assert.equal(bodies.length,0);
    assert.equal(checks.length,2);
    assert.ok(checks.every(c=>!c.key.includes("?")&&!c.key.includes(selector)));
    assert.ok(!bytes.toString().includes(selector)&&!bytes.toString().includes("omit-me"));
    const rule=ruleFor("dk-vestbad");
    assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
    const [facility,section]=destination(rule);
    const page=nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===url);
    assert.equal(page.readDocument,readDanishFoodCafe);
    assert.throws(()=>applyNordicReviewedArticle(page,section,Buffer.concat([bytes,Buffer.from("x")]),at));
    assert.equal(section.amenities.cafe,undefined);
    applyNordicReviewedArticle(page,section,bytes,at);
    assert.equal(section.amenities.cafe.available,true);
    assert.match(section.amenities.cafe.guidance,/ikke dagens åbningstider/);
  }finally{sourceChecks.unsubscribe(observeCheck);sourceBodies.unsubscribe(observeBody);}
  await assert.rejects(readDanishFoodCafe("https://example.org/",request));
  await assert.rejects(readDanishFoodCafe(url,async(u)=>response(u,pageHtml,"application/json")));
  await assert.rejects(readDanishFoodCafe(url,async()=>response("https://example.org/",pageHtml,"text/html")));
});
test("scoped cafe and swimming accessibility sources fill only exact missing fields",()=>{
  for(const [id,key] of [
    ["dk-vestbad","cafe"],["dk-oestervraa-svoemmehal","cafe"],["dk-taastrup-svoemmehal","cafe"],
    ["dk-dragoer-svoemmehal","cafe"],["dk-frederiksberg-svoemmehal-kurbad","cafe"],["dk-helle-hallen","accessible"],["dk-slangerup-svoemmehal","babysim"],["dk-brolokke","classes"],["dk-fjordgaarden","classes"],
  ]){
    const rule=ruleFor(id),[facility,section]=destination(rule);
    const independent={available:false,source:{url:"https://example.org/independent",checkedAt:at}};
    section.amenities.sauna=independent;
    const source={url:rule.url,checkedAt:rule.checkedAt};
    assert.ok(nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url)?.rules.includes(rule));
    assert.equal(recordNordicVisitorFacts(section,rule,source),true);
    assert.equal(section.amenities[key].available,true);
    assert.deepEqual(section.amenities[key].source,source);
    assert.ok(section.amenities[key].guidance);
    assert.deepEqual(section.amenities.sauna,independent);
    section.amenities[key]=independent;
    recordNordicVisitorFacts(section,rule,source,true);
    assert.deepEqual(section.amenities[key],independent);
  }
  assert.match(ruleFor("dk-frederiksberg-svoemmehal-kurbad").amenityGuidance.cafe,/ikke inde i kurbadet/);
  assert.match(ruleFor("dk-helle-hallen").amenityGuidance.accessible,/Spørg hallen om brug af lift/);
  assert.match(ruleFor("dk-slangerup-svoemmehal").amenityGuidance.babysim,/Kæret i Frederikssund er et andet bassin/);
  const event=ruleFor("dk-fjordgaarden"),[eventFacility,eventSection]=destination(event);
  recordNordicVisitorFacts(eventSection,event,{url:event.url,checkedAt:event.checkedAt});
  assert.equal(eventSection.amenities.classes.validTo,"2027-01-17");
  assert.ok(!nordicReviewedArticles("dk",eventFacility,event.until,true).some(p=>p.url===event.url));
  assert.match(ruleFor("dk-brolokke").amenityGuidance.classes,/ikke vandgymnastik/);
  const [,wrongEvent]=destination(event);
  recordNordicVisitorFacts(wrongEvent,{...event,courseValidTo:"2027-02-17"},{url:event.url,checkedAt:event.checkedAt});
  assert.equal(wrongEvent.amenities.classes,undefined);
  recordNordicVisitorFacts(wrongEvent,event,{url:event.url,checkedAt:event.until},true);
  assert.equal(wrongEvent.amenities.classes,undefined);
});
test("Sakskøbing's measured angle basin retains its geometry and uses only the 28°C observation",()=>{
  const id="dk-sakskoebing-svoemmehal",rule=nordicPoolReviews.get(id).find(r=>r.checkedAt.startsWith("2027-01-01T04:5")||r.checkedAt.startsWith("2027-01-01T05:0")||r.checkedAt.startsWith("2027-01-01T05:1"));
  const [facility,section]=destination(rule);
  const geometry={url:"https://saxsport.dk/svoemmehal/",checkedAt:"2026-12-30T04:35:46.885Z"};
  section.sources.poolMeasurements=geometry;
  section.pools=[{name:"Vinkelbassin",length:25}];
  const source={url:rule.url,checkedAt:rule.checkedAt};
  assert.ok(nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url)?.rules.includes(rule));
  assert.equal(recordNordicPoolReview(section,rule,source,true),true);
  assert.deepEqual(section.pools,[{name:"Vinkelbassin",length:25,temperature:[28,28],temperatureSource:source}]);
  assert.deepEqual(section.sources.poolMeasurements,geometry);
  section.pools[0].temperature=[29,29];section.pools[0].temperatureSource=geometry;
  recordNordicPoolReview(section,rule,source,true);
  assert.deepEqual(section.pools[0].temperature,[29,29]);
});

import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
test("Farum and Fladså prices were fetched after 2027 begins, so no future-price assumption",()=>{
  for(const [id,adult] of [["dk-farum-svoemmehal",48],["dk-fladsaa-svoemmehal",45]]){
    const rules=nordicTicketReviews.get(id),rule=rules.findLast(r=>r.checkedAt.startsWith("2027-01-01T05:0")||r.checkedAt.startsWith("2027-01-01T05:1"));
    const [facility,section]=destination(rule);
    assert.ok(rule.checkedAt>"2026-12-31T23:00:00Z");
    assert.equal(rule.from,undefined);
    assert.equal(rules.find(r=>r.from==="2026-12-31T23:00:00Z").until,rule.checkedAt);
    assert.equal(rule.until,"2027-12-31T23:00:00Z");
    assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:"2026-12-31T22:59:59Z"}),false);
    assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
    assert.ok(section.admission[0].prices.some(p=>p.includes(adult+" kr")));
    assert.ok(nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url)?.rules.includes(rule));
    assert.equal(recordNordicTicket({id},rule,{url:rule.url,checkedAt:rule.until},true),false);
  }
});

test("Dragør café requires a fresh concession and current restaurant proof",async()=>{
  const rule=ruleFor("dk-dragoer-svoemmehal"),[facility,section]=destination(rule);
  const page=nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===dragoerCafeUrl);
  assert.equal(page.readDocument,readDragoerCafe);
  const bytes=Buffer.from(JSON.stringify({guests:"der fremover står for mad og drikke i både Hollænderhallen og Dragør Svømmehal.",
    restaurant:"AddressePizzaria Estadio Halvejen 3 2791 Dragør Denmark"}));
  assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  applyNordicReviewedArticle(page,section,bytes,at);
  assert.equal(section.amenities.cafe.available,true);
  await assert.rejects(readDragoerCafe("https://example.org/"));
  const calls=[];
  await assert.rejects(readDragoerCafe(dragoerCafeUrl,async u=>{calls.push(String(u));return response(u,"<main>unreviewed article</main>","text/html");}));
  assert.deepEqual(calls,[dragoerCafeUrl]);
});

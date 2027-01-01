import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {load} from "cheerio";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-01T04:47:00Z";
const pairs=[
 ["no-tysvaertunet-badeanlegg","gym","https://tysvervk.no/nyheter/","treningslokale i Tysværtunet kulturhus"],
 ["no-skjak-svommehall","classes","https://skjakil.no/symjegruppa/","Våre kurs startar i januar"],
 ["no-husoy-svommebasseng","classes","https://ndf.no/klubb/klubboversikt/troms-og-finnmark/","ukentlig svømmetrening"],
 ["no-orklandbadet","hotTub","https://www.godeidrettsanlegg.no/forbildeanlegg/orklandbadet","Boblebad med plass til"],
 ["no-roa-bad","hotTub","https://www.brucestudios.com/nb/studio/roabadet-velvaere-8990","to jacuzzi"],
 ["no-roa-bad","gym","https://www.sats.no/artikler/sats-roa-bad-faq","fortsatt deler garderobe"],
];
for(const [id,key,url,changed] of pairs){
  const rule=nordicVisitorReviews.get(id).find(r=>r.url===url),seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),source={url,checkedAt:rule.checkedAt};
  test(id+" verified independently scoped "+key,()=>{
    const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
    assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",{...f,operator:"Other operator"},s,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",f,{...s,address:"Other venue"},entry,rule,at));
    s.amenities[key]={available:null};const before=structuredClone(s);
    assert.ok(recordNordicVisitorFacts(s,rule,source));assert.equal(s.amenities[key].available,true);
    before.amenities[key]=s.amenities[key];assert.deepEqual(s,before);
    s.amenities[key]={available:false,source:{url:rule.website,checkedAt:at}};
    assert.ok(!recordNordicVisitorFacts(s,rule,source));
  });
  if(process.env.VOLTURA_NORWAY_SNAPSHOT)test(id+" actual "+key+" was unknown",()=>{
    const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
    assert.equal(s.amenities[key].available,null);assert.ok(recordNordicVisitorFacts(s,rule,source));validateMarketCatalogue("no",c,true);
  });
  if(process.env.VOLTURA_LIVE_NORWAY)test(id+" direct "+key+" source and changed-content refusal",async()=>{
    const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
    const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);assert.equal(r.url,url);
    const html=await r.text();s.amenities[key]={available:null};
    applyNordicReviewedArticle(page,s,html,at);assert.equal(s.amenities[key].available,true);
    const $=load(html);const nodes=$("p").filter((_,e)=>$(e).text().includes(changed));
    if(id==="no-husoy-svommebasseng"){assert.equal(nodes.length,1);nodes.text(nodes.text().replace(changed,"different facility"));}
    const altered=id==="no-husoy-svommebasseng"?$.html():html.replaceAll(changed,"different facility");
    s.amenities[key]={available:null};assert.throws(()=>applyNordicReviewedArticle(page,s,altered,at),/article changed/);assert.equal(s.amenities[key].available,null);
  });
}

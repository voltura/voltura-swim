import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianNewVenue129Reviews as reviews,norwegianNewVenue129Readers as readers,newVenue129Tuples} from "../scripts/norwegian-new-venue-physical129.mjs";
import {norwegianTicketReviews} from "../scripts/norwegian-ticket-reviews.mjs";
import {heimHalsaTariffUrl,heimKyrksaeteroraTariffUrl,framsiktTariffEvidence,readFramsiktTariff} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
const at="2027-01-02T03:00:00Z";
const f=r=>structuredClone(seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)));
const hash=b=>createHash("sha256").update(b).digest("hex");
test("Exact new ordinary sites: outdoor grassy rest and separate warm whirlpool absence; no cross-section transfer",async()=>{
 for(const r of reviews){
  const venue=f(r),s=venue.sections.find(s=>s.id===r.sectionId),key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  s.amenities[key]={available:null};
  const before=structuredClone(venue),p=nordicReviewedArticles("no",venue,at,true).find(p=>p.rules.includes(r)),read=readers.get(r.sectionId);
  assert.equal(p.readDocument,read);
  await assert.rejects(read("https://other.invalid",()=>assert.fail("wrong route")));
  await assert.rejects(read(r.url,async()=>new Response("<main>New pool</main>",{status:200})));
  assert.equal(recordNordicVisitorFacts({...s,address:"Another site"},r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,pools:[...s.pools,{name:"Other basin"}]},r,source),false);
  assert.equal(recordNordicVisitorFacts(s,r,source,false,"2027-07-01T12:00:00Z"),false);
  const bytes=Buffer.from(JSON.stringify(newVenue129Tuples[r.sectionId]));assert.equal(hash(bytes),r.digest);
  assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("changed"),at));
  applyNordicReviewedArticle(p,s,bytes,at);
  const b=before.sections.find(x=>x.id===s.id);
  b.amenities[key]={available:!r.absent.includes(key),source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]};
  if(s.id==="no-halsa-svommehall"){b.pools[0].width=8;b.sources.poolMeasurements=source;}
  assert.deepEqual(venue,before);assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.equal(recordNordicVisitorFacts(s,r,source),false);
  assert.equal(nordicReviewedArticles("no",venue,"2027-07-01T12:00:00Z",true).some(p=>p.rules.includes(r)),false);
 }
});
const plan="https://pub.framsikt.net/2027/heim/bm-2027-geb-27";
const adoption="Følgende satser ble vedtatt av Heim kommunestyre 10.12.2026 og gjelder fra 01.01.2027:";
const municipal='<main><h1>Gebyrregulativ</h1><p>'+adoption+'</p><a href="'+plan+'#/generic/summary/feesmanagemant?scrollTo=FeesManagemant-FeesSummary&returnScrollId=%23frontPageCentralChap0">Plan</a></main>';
const title={documentTitle1:"Gebyrregulativ 2027",documentTitle2:"Heim kommune"};
const cols=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"];
const data=[
 [heimHalsaTariffUrl,"t-246","Billettpriser svømmehallen Liabø - fritatt for MVA","feemangementcitylevel-5852-16842",[
 ["01 Baby (inkl. bleie)","Pr. besøk","60","60","0","0%",""],["02 Barn","Pr. besøk","40","40","0","0%",""],["03 Voksne","Pr. besøk","80","90","10","13%",""],["04 Familie","Pr. besøk","250","260","10","4%",""],["05 Barn - klippekortordning (10 klipp gir 10 % rabatt)","","360","360","0","0%",""],["06 Voksne - klippekortordning (10 klipp gir 10 % rabatt)","","720","810","90","13%",""],["07 Utleie uten egne badevakter - treningsbasseng","Pr. time","403","420","17","4%",""],["08 Utleie uten egne badevakter - terapibasseng","Pr. time","403","420","17","4%",""]]],
 [heimKyrksaeteroraTariffUrl,"t-243","Billettpriser svømmehallen Kyrksæterøra - fritatt for MVA","feemangementcitylevel-5852-16841",[["Fri bruk Hemne Revmatikerforening","Bestemmelser","0","0","0","0%",""],["Voksne","Pr. besøk","30","30","0","0%",""]]]
];
test("Exact separate adopted Heim tariff tables, dated and guarded against changed scope or rows",async()=>{
 for(const [url,id,label,tableName,rows] of data){
  const rule=norwegianTicketReviews.find(r=>r.url===url),venue=f(rule),s=venue.sections[0];
  const chapter='<section id="'+id+'" tooltiptext="'+label+'"><div role="heading">'+label+'</div><div type="table" dataid="/summary/feesmanagemant/'+tableName+'"></div></section>';
  const table={caption:"Gebyrliste",tableName,type:"table",column:cols.map((x,i)=>({title:x,field:"column"+i})),data:rows.map((row,ri)=>Object.fromEntries(row.map((v,i)=>["column"+i,'<span class="content2 left">'+((url===heimKyrksaeteroraTariffUrl&&ri===0&&i===0)?'<span class="grid-tooltip" data-role="tooltip"><a class="kendo-tooltip-style" href="javascript:void(0)"><img class="margin-right5" alt="info" src="images/icon-tooltip.png"></a></span>':"")+v+'</span>'])))};
  const b=framsiktTariffEvidence(url,municipal,title,chapter,table);assert.equal(hash(b),rule.digest);
  const page=nordicReviewedArticles("no",venue,at,true).find(x=>x.rules.includes(rule));assert.equal(page.readDocument,readFramsiktTariff);
  assert.throws(()=>framsiktTariffEvidence(url,municipal.replace("ble vedtatt","var et forslag"),title,chapter,table));
  assert.throws(()=>framsiktTariffEvidence(url,municipal,title,chapter.replace(tableName,"other"),table));
  const other=structuredClone(table);other.data.at(-1).column3='<span class="content2 left">999</span>';
  const changed=framsiktTariffEvidence(url,municipal,title,chapter,other);
  assert.throws(()=>applyNordicReviewedArticle(page,s,changed,at));
  const before=structuredClone(s);applyNordicReviewedArticle(page,s,b,at);before.admission=[{...rule.offer,url,checkedAt:at}];
  assert.deepEqual(s,before);
  assert.ok(!nordicReviewedArticles("no",venue,"2028-01-01T12:00:00Z",true).some(p=>p.rules.includes(rule)));
 }
});

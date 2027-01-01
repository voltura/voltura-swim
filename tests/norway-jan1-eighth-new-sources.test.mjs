import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,voldabadetTariffUrl,fordeOnlineTariffUrl,fordeSaunaTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {senjaAdmissionEvidence,senjaAdmissionUrl} from "../scripts/norwegian-senja-admission.mjs";
import {rjukanAccessEvidence,rjukanAccessUrl,rjukanAccessProof} from "../scripts/norwegian-rjukan-access.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-01T03:16:00Z",date=new Date(at),hash=b=>createHash("sha256").update(b).digest("hex");
const tickets=["no-voldabadet","no-finnsnes-folkebad","no-fordehuset-svommehall"].map(id=>nordicTicketReviews.get(id).find(r=>r.checkedAt>="2027-01-01T03:00:00Z"));
const visitors=["no-froya-svommehall","no-rjukanbadet","no-fordehuset-svommehall"].map(id=>nordicVisitorReviews.get(id).find(r=>r.checkedAt>="2027-01-01T03:00:00Z"));
const pool=nordicPoolReviews.get("no-rakkestad-folkebad").find(r=>r.checkedAt>="2027-01-01T03:00:00Z");
const get=(c,r)=>{const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId));return {facility,section:facility.sections.find(s=>s.id===r.sectionId)};};
const source=r=>({url:r.url,checkedAt:r.checkedAt});
const v=tickets[0],plan=voldabadetTariffUrl.split("#")[0],tableName="feemangementcitylevel-7969-24223";
const municipal='<main><h1>Vedteken økonomiplan 2027–2030 og årsbudsjett 2027</h1><p>Kommunestyret vedtok økonomiplanen for 2027–2030 og årsbudsjettet for 2027 i møtet 17. desember 2026.</p><a href="'+plan+'#/">Vedtatt</a></main>';
const title={documentTitle1:"Økonomiplan 2027-2030 og Årsbudsjett 2027",documentTitle2:"Vedtatt i kommunestyret 17.12.2026 - Sak 102/26"};
const chapter='<section id="t-183" tooltiptext="Voldabadet"><h2 role="heading">Voldabadet</h2></section><section id="t-185" tooltiptext="Dagskort"><h2 role="heading">Dagskort</h2><div type="table" dataid="/summary/feesmanagemant/'+tableName+'"></div></section>';
const columns=["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"];
const rows=[["Baby 0-2 år","Kr pr kort","50","50","0","0%","","Sikrer bruk av riktig badebleie ved dagskort inkl badebleie"],["Born 3-17 år","Kr pr kort","80","100","20","25%","","Born under 12 år må vere saman med vaksen"],["Honnør 68 år og eldre","Kr pr kort","100","120","20","20%","",""],["Student","Kr pr kort","100","120","20","20%","",""],["Vaksen 18-67 år","Kr pr kort","120","140","20","17%","",""]];
const info='<span class="grid-tooltip" data-role="tooltip" id="synthetic"><a class="kendo-tooltip-style" href="javascript:void(0)" onclick="synthetic"><img class="margin-right5" alt="info" src="images/icon-tooltip.png"></a></span>';
const tariff=()=>({caption:"Betalingssatsar",tableName,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),
 data:rows.map((row,j)=>Object.fromEntries(row.map((v,i)=>["column"+i,'<span class="content2 left">'+v+(i===0&&j<2?info:"")+'</span>'])))});
const observed=(fees=tariff(),doc=municipal,ch=chapter)=>framsiktTariffEvidence(voldabadetTariffUrl,doc,title,ch,fees);
test("Volda's exact adopted daily tariff removes only decorative tooltip controls, never price or age wording",()=>{
  assert.equal(hash(observed()),v.digest);
  assert.throws(()=>observed(tariff(),municipal.replace("vedtok","foreslo")));
  assert.throws(()=>observed(tariff(),municipal,chapter.replace("Voldabadet","Other pool")));
  const wrong=tariff();wrong.data[0].column0=wrong.data[0].column0.replace('alt="info"','alt="restriction"');assert.throws(()=>observed(wrong));
  const price=tariff();price.data[4].column3='<span class="content2 right">150</span>';assert.notEqual(hash(observed(price)),v.digest);
  assert.ok(!observed().toString().includes("synthetic"));
});
test("Førdehuset online and sauna tables cannot be confused with identical reception labels",()=>{
  const plan=fordeOnlineTariffUrl.split("#")[0],municipal='<main><h1>Kommunestyret har vedteke budsjett og økonomiplan for 2027–2030</h1><p>Kommunestyret vedtok årsbudsjettet og økonomi- og handlingsplanen for 2027–2030 i møtet 17. desember, i samsvar med framlegget frå kommunedirektøren.</p><a href="'+plan+'#/home">Plan</a></main>';
  const title={documentTitle1:"Årsbudsjett, økonomi- og handlingsplan 2027-2030",documentTitle2:"Sunnfjord kommune"};
  const section=(id,label,table)=>'<section id="'+id+'" tooltiptext="'+label+'"><h2 role="heading">'+label+'</h2>'+(table?'<div type="table" dataid="/summary/feesmanagemant/'+table+'"></div>':"")+"</section>";
  const ids=[["t-167","Idrettsdel - Førdehuset"],["t-169","Ekstrautstyr"],["t-172","Symjehall"],["t-177","Symjehall, nettkjøp"],["t-181","Badstue","feemangementcitylevel-5511-15908"],["t-184","Offentleg bading","feemangementcitylevel-5511-15859"],["t-187","Symjehall, kjøp i resepsjonen"],["t-189","Badstue","feemangementcitylevel-5535-15908"],["t-192","Offentleg bading","feemangementcitylevel-5535-15859"]];
  const chapter=ids.map(args=>section(...args)).join("");
  const cols=["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %"];
  const make=(tableName,rows)=>({caption:"Gebyrliste",tableName,type:"table",column:cols.map((title,i)=>({title,field:"column"+i})),
    data:rows.map(row=>Object.fromEntries(row.map((v,i)=>["column"+i,'<span class="content2 left">'+v+(i===0&&v==="Familie"?info:"")+'</span>'])))});
  const online=make(ids[5][2],[["Born 2 - 16 år/student","Kr per billett","62","65","3","5%"],["Born under 2 år","","Gratis","Gratis","",""],["Familie","Kr per billett","-20","-20","0","0%"],["Honnør","Kr per billett","75","80","5","7%"],["Vaksen","Kr per billett","97","100","3","3%"]]);
  const sauna=make(ids[4][2],[["Vaksen Alle","Kr per billett","50","55","5","10%"]]);
  assert.equal(hash(framsiktTariffEvidence(fordeOnlineTariffUrl,municipal,title,chapter,online)),tickets[2].digest);
  assert.equal(hash(framsiktTariffEvidence(fordeSaunaTariffUrl,municipal,title,chapter,sauna)),visitors[2].digest);
  assert.throws(()=>framsiktTariffEvidence(fordeOnlineTariffUrl,municipal,title,chapter.replaceAll("Symjehall, nettkjøp","Symjehall, kjøp i resepsjonen"),online));
  assert.throws(()=>framsiktTariffEvidence(fordeSaunaTariffUrl,municipal,title,chapter.replaceAll("Idrettsdel - Førdehuset","Idrettsdel - Other venue"),sauna));
});
test("Senja final decision and original named fee annex both required",()=>{
  const annex="8a81496f7c15f5b446cfb005d6b0e4232ec08a5666b4f4dbf07d133397478b56",decision="8a4c4d6905fc4a061ad9914fb13eb41d753670434780b553c275e0b0204116f2";
  assert.equal(hash(senjaAdmissionEvidence(senjaAdmissionUrl,annex,decision)),tickets[1].digest);
  assert.throws(()=>senjaAdmissionEvidence(senjaAdmissionUrl,annex,"changed"));assert.throws(()=>senjaAdmissionEvidence(senjaAdmissionUrl,"changed",decision));
});
test("Three ordinary tickets are exact named destinations and expire without a new tariff edition",()=>{
  for(const r of tickets){const o=get(catalogue,r),f=structuredClone(o.facility),s=f.sections.find(s=>s.id===r.sectionId);
    s.admission=[];const before=structuredClone(s);
    assert.ok(isNordicReviewDestination("no",f,s,o,r,at),r.sectionId);
    assert.ok(!isNordicReviewDestination("no",{...f,municipalityCode:"9999"},s,o,r,at));
    assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
    assert.ok(recordNordicTicket(s,r,source(r)));before.admission=s.admission;assert.deepEqual(s,before);
    s.admission[0].url=r.website;assert.ok(!recordNordicTicket(s,r,source(r)));
  }
});
test("Rjukan accessibility proof checks visible heading, physical identity and exact aid statement",()=>{
  const data={title:"Fasiliteter – Rjukanbadet | Rjukanbadet",canonical:"https://rjukanbadet.no/",sectionCount:1,headingCount:1,site:true,text:"Tilgjengelighet "+rjukanAccessProof};
  assert.ok(rjukanAccessEvidence(rjukanAccessUrl,data));
  for(const bad of [{site:false},{headingCount:2},{canonical:"https://example.org/"},{text:"Tilgjengelighet Ikke bekreftet"}])assert.throws(()=>rjukanAccessEvidence(rjukanAccessUrl,{...data,...bad}));
});
test("Reviewed visitor filters are additive, exact, and do not overwrite independent evidence",()=>{
  for(const r of visitors){const o=get(catalogue,r),f=structuredClone(o.facility),s=f.sections.find(s=>s.id===r.sectionId),key=Object.keys(r.amenities)[0];
    assert.ok(isNordicReviewDestination("no",f,s,o,r,at));
    s.amenities[key]={available:null};const before=structuredClone(s);
    assert.ok(recordNordicVisitorFacts(s,r,source(r)));before.amenities[key]=s.amenities[key];assert.deepEqual(s,before);
    const independent={available:true,source:{url:r.website,checkedAt:at}};s.amenities[key]=independent;
    assert.ok(!recordNordicVisitorFacts(s,r,source(r)));assert.deepEqual(s.amenities[key],independent);
  }
});
test("Rakkestad size preserves independent weekday heating information",()=>{
  const o=get(catalogue,pool),s=structuredClone(o.section),temperatureSource={url:pool.website,checkedAt:"2026-12-31T10:37:52.501Z"};
  s.pools=[{name:"Svømmebasseng",kind:"teaching",temperatureRangeApproximate:[28,34],temperatureSource}];delete s.sources.poolMeasurements;
  const before=structuredClone(s);assert.ok(recordNordicPoolReview(s,pool,source(pool)));
  assert.equal(s.pools[0].length,12.5);assert.deepEqual(s.pools[0].temperatureSource,temperatureSource);
  before.pools[0].length=12.5;before.sources.poolMeasurements=s.sources.poolMeasurements;assert.deepEqual(s,before);
  const mismatch=structuredClone(s);mismatch.pools[0].name="Other basin";assert.ok(!recordNordicPoolReview(mismatch,pool,source(pool),true));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual physical catalogue yields only the named new fields with the base unchanged otherwise",async()=>{
  const snapshot=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  const c=await refreshNordicCatalogue(snapshot,{now:date,reviewedSeed:catalogue,canStartSource:()=>false,report:()=>{}});validateMarketCatalogue("no",c,true);
  const q=(await collectionHealth(c,date)).queue;
  for(const r of [...tickets,...visitors,pool]){
    const field=r.offer?"admission":r.pools?"dimensions":Object.keys(r.amenities)[0];
    assert.ok(!q.some(x=>x.section===r.sectionId&&x.field===field&&x.action==="research"),r.sectionId+":"+field);
  }
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Each real source repeats through the production reader and exact route",async()=>{
  for(const r of [...tickets,...visitors,pool]){const {facility,section}=get(catalogue,r);
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(r));assert.ok(page,r.sectionId);
    const raw=page.readDocument?await page.readDocument(page.url):await fetchNordicSource(page.url,{retries:0});
    const copy=structuredClone(section);
    if(r.offer)copy.admission=[];
    if(r.amenities)for(const key of Object.keys(r.amenities))copy.amenities[key]={available:null};
    if(r.pools){copy.pools=[{name:"Svømmebasseng",kind:"teaching",temperatureRangeApproximate:[28,34],temperatureSource:{url:r.website,checkedAt:"2026-12-31T10:37:52.501Z"}}];delete copy.sources.poolMeasurements;}
    applyNordicReviewedArticle(page,copy,raw,at);
    if(r.offer)assert.equal(copy.admission[0].url,r.url);
    if(r.amenities)for(const key of Object.keys(r.amenities))assert.equal(copy.amenities[key].available,true);
    if(r.pools)assert.equal(copy.pools[0].length,12.5);
  }
});

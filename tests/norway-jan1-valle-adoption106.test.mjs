import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,valleTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket,applyNordicTicketReview,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-valle-kultursenter-symjehall",rule=nordicTicketReviews.get(id).find(r=>r.url===valleTariffUrl);
const at="2027-01-01T16:17:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),t="feemangementcitylevel-4044-11701",plan=valleTariffUrl.split("#")[0];
const heading="Familiebading/vaksenbading/badstove",municipal='<main><h1>Prisar og gebyr</h1><h2>Gebyrregulativ 2026 og 2027</h2><a href="'+plan+'">Her finn du gebyrlista for 2026 og 2027</a></main>';
const title={documentTitle1:"Gebyrliste 2027",documentTitle2:""},chapter='<section id="t-7" tooltiptext="'+heading+'"><h2 role="heading">'+heading+'</h2><div type="table" dataid="/summary/feesmanagemant/'+t+'"></div></section>';
const columns=["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],data=[
 ["Enkeltbillett, under 16 år","20","20","0","0%",""],
 ["Enkeltbillett, Ungdom, vgs.-alder","30","30","0","0%","Gjeld frå. 1.8."],
 ["Enkeltbillett, vaksen","45","45","0","0%","Gjeld frå. 1.8."],
 ["Årskort, familie","Gratis","Gratis","","","Gratis for familiar."],
 ["Årskort, under 16 år","300","300","0","0%","Gjeld fom. 1.8."],
 ["Årskort, ungdom - vgs.-alder","400","400","0","0%","Gjeld frå. 1.8."],
 ["Årskort, vaksen","700","700","0","0%","Gjeld frå. 1.8."]
];
const tooltip='<span class="grid-tooltip" data-role="tooltip"><a class="kendo-tooltip-style" href="javascript:void(0)"><img class="margin-right5" alt="info" src="images/icon-tooltip.png"></a></span>';
const tariff=()=>({caption:"Gebyrliste",tableName:t,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),
 data:data.map((row,j)=>Object.fromEntries(row.map((v,i)=>["column"+i,'<span class="content2 left">'+(i===0&&[1,2,3,5,6].includes(j)?tooltip:"")+v+"</span>"])))});
const evidence=(doc=municipal,fees=tariff(),edition=title)=>framsiktTariffEvidence(rule.url,doc,edition,chapter,fees);
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
test("Valle only exact adopted municipal edition and all named tariff rows",()=>{
 assert.equal(hash(evidence()),rule.digest);
 assert.throws(()=>evidence(municipal.replace(plan,plan+"-draft")));
 assert.throws(()=>evidence(municipal,tariff(),{...title,documentTitle1:"Forslag 2027"}));
 const changed=tariff();changed.data[0].column2='<span class="content2 left">25</span>';
 assert.notEqual(hash(evidence(municipal,changed)),rule.digest);
 const badTooltip=tariff();badTooltip.data[1].column0=badTooltip.data[1].column0.replace("alt=\"info\"","alt=\"different\"");
 assert.throws(()=>evidence(municipal,badTooltip));
});
test("Valle adopts two unambiguous exact product categories only, replaces historical receipt only",()=>{
 const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
 assert.ok(nordicReviewedArticles("no",f,"2026-12-31T14:00:00Z",true).some(p=>p.rules.some(r=>r.url===rule.website)));
 assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T15:54:03.552Z",true).some(p=>p.rules.includes(rule)));
 assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
 const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.equal(p.readDocument,readFramsiktTariff);
 s.admission=[structuredClone(rule.previous)];const old=structuredClone(s);
 applyNordicReviewedArticle(p,s,evidence(),at);
 assert.deepEqual(s.admission[0].prices,["Enkeltbillett under 16 år 20 kr","Årskort for familie gratis"]);
 assert.match(s.admission[0].terms[0],/1\. august/);
 assert.ok(isSupersededNordicTicket(s,old.admission[0]));
 old.admission=structuredClone(s.admission);assert.deepEqual(s,old);
 const independent=seed().sections[0];independent.admission=[{...rule.previous,title:"Other"}];
 assert.ok(!recordNordicTicket(independent,rule,{url:rule.url,checkedAt:at},true));
 const other=seed(),bad=other.sections[0];bad.address="Other address";
 assert.ok(!applyNordicTicketReview("no",other,bad,entry,at));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Valle expired or absent receipt gains two adopted named products only",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],old=structuredClone(s);
 assert.ok(applyNordicTicketReview("no",f,s,{facility:seed(),section:seed().sections[0]},at));
 assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
 old.admission=structuredClone(s.admission);assert.deepEqual(s,old);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live Valle final adopted table digest unchanged",async()=>{
 assert.equal(hash(await readFramsiktTariff(rule.url)),rule.digest);
});

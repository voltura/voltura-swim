import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {gardabaer2027TariffDigest} from "../scripts/gardabaer-2027-tariff-proof.mjs";
import {fetchedAdmissionChanges,icelandFetchedAdmissionEligible} from "../scripts/nordic-fetched-admission.mjs";
import {icelandRenewableTickets} from "../scripts/iceland-renewable-tickets.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const before="2026-12-31T23:59:59Z",after="2027-01-01T00:16:54Z";
const ids=["is-alftaneslaug","is-asgardslaug","is-urridaholtslaug"],names=["Álftaneslaug","Ásgarðslaug","Urriðaholtslaug"];
const rows=[["Þjónusta","2026Gjald (kr.)","2027Gjald(kr.)"],["Stakt gjald í sundlaug","1.350","1.380"],["10 miðar","6.000","6.150"],["30 miðar","12.400","12.700"],["6 mánaða kort","27.600","28.300"],["Árskort í sund og þrek","49.000","50.200"],["Sundfatnaður til leigu","800","820"],["Handklæði til leigu","800","820"],["Garðakort (plastkort)","1.250","1.280"]];
const terms=["Börn 0–17 ára, 67 ára og eldri og öryrkjar (gegn framvísun örorkuskírteinis) fá gjaldfrían aðgang (með Garðakorti/plastkorti eða stafrænu korti þar sem við á).",'Allir sem fá ,,ókeypis" aðgang þurfa Garðakort.'];
// Minimal deterministic semantic markup from reviewed facts; not a captured page.
function article(name,url,daily="Gamlársdagur"){
 return `<html><head><title>${name} - Garðabær</title><link rel="canonical" href="${url}"></head><body><main><h1>${name}</h1><p>${daily}</p><section><h2>Gjaldskrá</h2><div><div><table>${rows.map(r=>"<tr>"+r.map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")}</table></div><p>Forsendur og skýringar</p><ul>${terms.map(x=>"<li>"+x+"</li>").join("")}</ul></div></section></main></body></html>`;
}
const entries=ids.map((id,i)=>({
 facility:seed.facilities.find(f=>f.id===id),name:names[i],rule:icelandRenewableTickets.find(r=>r.sectionId===id&&r.gardabaerTariff2027),
}));
test("Only exact named Garðabær 2027 tariff table and terms survive unrelated daily label changes",()=>{
 for(const {facility,name,rule} of entries){
  const {url}=rule,html=article(name,url);
  assert.equal(gardabaer2027TariffDigest(html,url),rule.digest);
  assert.equal(gardabaer2027TariffDigest(article(name,url,"Nýársdagur: Lokað"),url),rule.digest);
  assert.deepEqual(fetchedAdmissionChanges("is",facility,url,html,before),[]);
  assert.equal(icelandFetchedAdmissionEligible(facility,url,before),false);
  assert.equal(icelandFetchedAdmissionEligible(facility,url,after),true);
  const changes=fetchedAdmissionChanges("is",facility,url,html,after);
  assert.equal(changes.length,1);
  const old=facility.sections[0],next=changes[0];
  assert.deepEqual(next.admission[0].prices,rule.offer.prices);
  for(const field of ["hours","exceptions","closure","sources","amenities","pools"])assert.deepEqual(next[field],old[field]);
  validateMarketCatalogue("is",{...seed,cardThumbnails:undefined,facilities:[{...facility,sections:[next]}]});
  const page=nordicReviewedArticles("is",facility,after,true).find(p=>p.url===url&&p.rules.includes(rule))??nordicReviewedArticles("is",facility,after,true).find(p=>p.url===url&&p.rules.some(r=>r.gardabaerTariff2027));
  const scheduled=structuredClone(old);
  applyNordicReviewedArticle({...page,rules:page.rules.filter(r=>r.gardabaerTariff2027)},scheduled,html,after);
  assert.deepEqual(scheduled.admission,next.admission);
  for(const changed of [
   html.replace("1.380","1.381"),html.replace("67 ára","68 ára"),html.replace("10 miðar","10 takmarkaðir miðar"),
   html.replace("<table>","<table hidden>"),html.replace("<ul>","<ul style='display:none'>"),
   html.replace("<h1>"+name,"<h1>Another venue"),html.replace(url,"https://www.gardabaer.is/unrelated"),
   html.replace("</section>","<p>New additional price condition</p></section>"),html.replace("<table>","<table><tr><td>Duplicate</td></tr>"),
   html.replace("</main>","<table hidden><tr><td>Stakt gjald í sundlaug</td></tr></table></main>"),
  ]) assert.deepEqual(fetchedAdmissionChanges("is",facility,url,changed,after),[]);
 }
});
test("Live scoped Garðabær review matches all three official pages",{skip:process.env.IS_GARDABAER_TARIFF_LIVE!=="1"},async()=>{
 for(const {facility,rule} of entries){
  const r=await fetch(rule.url,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
  assert.equal(r.status,200);assert.equal(r.headers.has("refresh"),false);
  const html=await r.text();
  assert.equal(gardabaer2027TariffDigest(html,rule.url),rule.digest);
  assert.equal(fetchedAdmissionChanges("is",facility,rule.url,html,after).length,1);
  assert.equal(fetchedAdmissionChanges("is",facility,rule.url,html,before).length,0);
  const $=load(html);$("main h1").append(" wrong");
  assert.deepEqual(fetchedAdmissionChanges("is",facility,rule.url,$.html(),after),[]);
 }
});

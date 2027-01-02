import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {framsiktTariffEvidence,ullensvangTariffUrl144} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {ullensvangPools,ullensvangReviewedSeed,ullensvangUrl,ullensvangSchoolUrl,ullensvangTariffRows,ullensvangSchoolRows,ullensvangAdopted144,applyUllensvangAdopted144,reviewUllensvangAdopted144} from "../scripts/norwegian-ullensvang-public-pools.mjs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
const ids=ullensvangPools.map(r=>r.id),at="2027-01-02T10:30:00Z";
const municipal='<main><h1>Økonomiplanar og rapportar</h1><p>Budsjett 2027 og økonomiplan 2027-2030 (Kommunestyret sitt vedtak)</p><a href="https://pub.framsikt.net/2027/ullensvang/bm-2027-gebyrliste_2027#/generic/summary/feesmanagemant?scrollTo=FeesManagemant-FeesSummary&amp;returnScrollId=%23frontPageCentralChap0">Gebyrliste 2027</a></main>';
const title={documentTitle1:"Gebyrliste 2027",documentTitle2:"Ullensvang kommune"};
const chapter='<section id="t-107" tooltiptext="Bading"><div role="heading">Bading</div><section id="t-109"><div type="table" dataid="/summary/feesmanagemant/feemangementcitylevel-8207--1"></div></section></section>';
// Synthetic normalized exact observed public tariff cells; no raw source.
const rows=[
 ["Aquajog enkeltbillett vaksen","100","110","10","10%","ikkje mva-pliktig"],
 ["Babysymjing pr kurs","1 500","1 500","0","0%","Ikkje mva-pliktig"],
 ["Enkeltbillett barn","45","50","5","11%","ikkje mva-pliktig"],
 ["Enkeltbillett familie","200","220","20","10%","ikkje mva-pliktig"],
 ["Enkeltbillett honnør","65","70","5","8%","ikkje mva-pliktig"],
 ["Enkeltbillett vaksen","90","100","10","11%","ikkje mva-pliktig"],
 ["Klippekort barn","180","200","20","11%","Ikkje mva-pliktig"],
 ["Klippekort familie","800","880","80","10%","Ikkje mva-pliktig"],
 ["Klippekort honnør","260","280","20","8%","Ikkje mva-pliktig"],
 ["Klippekort vaksen","360","400","40","11%","Ikkje mva-pliktig"],
 ["Leige basseng pr dag","6 000","6 000","0","0%","Ikkje mva-pliktig"],
 ["Leige basseng pr time","1 000","1 000","0","0%","Ikkje mva-pliktig"],
 ["Vassgym enkeltbillett honnør","65","70","5","8%","ikkje mva-pliktig"],
 ["Vassgym enkeltbillett vaksen","120","120","0","0%","ikkje mva-pliktig"],
 ["Årskort barn","270","300","30","11%","ikkje mva-pliktig"],
 ["Årskort familie","1 350","1 400","50","4%","ikkje mva-pliktig"],
 ["Årskort honnør","390","420","30","8%","ikkje mva-pliktig"],
 ["Årskort vaksen","540","600","60","11%","ikkje mva-pliktig"]];
const table={caption:"Gebyrliste",tableName:"feemangementcitylevel-8207--1",type:"table",
 column:["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"].map((x,i)=>({title:x,field:"column"+i})),
 data:rows.map(([label,...cells])=>Object.fromEntries([label,"",...cells].map((x,i)=>["column"+i,'<span class="content2 left">'+x+'</span>'])))};
const observed=()=>framsiktTariffEvidence(ullensvangTariffUrl144,municipal,title,chapter,table);
test("The adopted 2027 Bading table is exact and not a proposed budget or a different table",()=>{
 assert.equal(createHash("sha256").update(observed()).digest("hex"),ullensvangAdopted144.digest);
 for(const [m,t,c,d]of [[municipal.replace("Kommunestyret sitt vedtak","framlegg"),title,chapter,table],[municipal,title,chapter.replace("t-109","t-110"),table],[municipal,title,chapter,{...table,column:table.column.toReversed()}]])assert.throws(()=>framsiktTariffEvidence(ullensvangTariffUrl144,m,t,c,d),/tariff changed/u);
 const changed=structuredClone(table);changed.data[5].column3='<span class="content2 left">105</span>';
 assert.notEqual(createHash("sha256").update(framsiktTariffEvidence(ullensvangTariffUrl144,municipal,title,chapter,changed)).digest("hex"),ullensvangAdopted144.digest);
});
test("Six exact old fees replaced only after observed approval; no lecture, rental, club or new age entitlement",()=>{
 for(const r of ullensvangPools){
  const f=ullensvangReviewedSeed().find(x=>x.id===r.id),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
  const prior=structuredClone(s);
  assert.equal(reviewUllensvangAdopted144("no",f,s,entry,"2027-01-02T06:42:00Z"),false);assert.deepEqual(s,prior);
  const wrong={...s,address:"Other"};assert.equal(reviewUllensvangAdopted144("no",f,wrong,entry,at),false);
  const independent={title:"Independent",url:"https://example.test/other",checkedAt:at,prices:["80 kr"],terms:[]};s.admission.push(independent);
  assert.equal(reviewUllensvangAdopted144("no",f,s,entry,at),true);
  assert.deepEqual(s.admission[0],independent);assert.equal(s.admission.length,4);
  const [day,year,clip]=s.admission.slice(1);
  assert.deepEqual(day.prices,["Barn frå 1. klasse til fylte 16 år 50 kr","Vaksen 100 kr","Honnør 70 kr","Familie (2 vaksne og 2 barn) 220 kr","Barn under skulealder gratis","Familiar i introduksjonsprogram gratis"]);
  assert.deepEqual(year.prices,["Barn 300 kr","Vaksen 600 kr","Honnør 420 kr","Familie (2 vaksne og 2 barn) 1 400 kr"]);
  assert.deepEqual(clip.prices,["Barn 200 kr","Vaksen 400 kr","Honnør 280 kr","Familie (2 vaksne og 2 barn) 880 kr"]);
  for(const [i,row]of [day,year,clip].entries()){assert.equal(row.scope,prior.admission[i].scope);assert.equal(row.checkedAt,ullensvangAdopted144.checkedAt);assert.equal(row.url,ullensvangTariffUrl144);assert.deepEqual(row.terms.slice(0,-1),prior.admission[i].terms);}
  assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.amenities,prior.amenities);assert.deepEqual(s.pools,prior.pools);
  const stale=structuredClone(s);assert.equal(applyUllensvangAdopted144(r,s,at,"changed"),false);assert.deepEqual(s,stale);
  assert.equal(applyUllensvangAdopted144(r,s,at,observed()),true);
  assert.equal(s.admission[1].checkedAt,at);assert.equal(s.sources.admission.checkedAt,at);
  const future=structuredClone(s);assert.equal(applyUllensvangAdopted144(r,s,"2027-07-01T10:00:00Z",observed()),false);assert.deepEqual(s,future);
  const unrelated=structuredClone(prior);unrelated.admission[0].prices[0]="different";assert.equal(applyUllensvangAdopted144(r,unrelated,at,observed()),false);
 }
});
test("Actual static refresh applies all six and leaves other catalogue rows untouched",async()=>{
 const instance=structuredClone(seed),before=instance.facilities.filter(x=>ids.includes(x.id));
 const out=await refreshNordicCatalogue(instance,{now:new Date(at),reviewedSeed:seed,canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected network")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",out,true);
 for(const f of before){const x=out.facilities.find(v=>v.id===f.id).sections[0];assert.equal(x.admission[0].url,ullensvangTariffUrl144);assert.ok(x.admission[0].prices.includes("Vaksen 100 kr"));assert.ok(x.visit.links.some(l=>l.url===ullensvangUrl));}
});
test("Current collector uses each exact native adopted table resource once for multiple ordinary school baths",async()=>{
 const fixtures=ullensvangReviewedSeed().filter(x=>["no-hauso-folkebading","no-roldal-folkebading","no-skare-folkebading"].includes(x.id));
 const trs=rs=>"<table>"+rs.map(row=>"<tr>"+row.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</table>";
 const panel=(name,id,body)=>`<button aria-controls="${id}" aria-expanded="false">${name}</button><div id="${id}" aria-hidden="true">${body}</div>`;
 const page='<head><title>Folkebading - Ullensvang kommune</title></head><body><main><h1>Folkebading</h1>'+
  ullensvangPools.filter(r=>fixtures.some(v=>v.id===r.id)).map((r,i)=>panel(r.name,`panel-${i}`,trs(r.rows)+"<p>Følgjer skuleruta</p>"+
   (r.proof?"<p>"+r.proof+"</p>":"")+(r.sauna?"<p>"+r.sauna.split("|").join("</p><p>")+"</p>":"")+
   (r.id==="no-roldal-folkebading"?"<p>Born til og med 4. klasse må vera i følgje med ein vaksen.</p><p>Born i 1. og 2. kan velga</p>":""))).join("")+
  trs(ullensvangTariffRows)+"<p>Årskort gjeld i 1 år frå den datoen du kjøper det og gir adgang til alle bassenga i kommunen.</p>"+
  "<p>Barn under skulealder har gratis inngang. Det same har familiar i introduksjonsprogram.</p><p>Barn nr. 3 får halv pris.</p></main></body>";
 const school='<head><title>Skule- og feriedagar - Ullensvang kommune</title></head><body><h1>Skule- og feriedagar</h1><h2>Barnehage- og skuleruta 2026 - 2027</h2>'+trs(ullensvangSchoolRows)+'</body>';
 const plan=ullensvangTariffUrl144.split("#")[0],docs={
  "https://ullensvang.kommune.no/tenester/politikk-administrasjon-og-okonomi/okonomi-prisar-og-avgifter/okonomiplanar-og-rapportar/":municipal,
  [plan+"/content/data/title.json"]:JSON.stringify(title),[plan+"/content/html/summary/feesmanagemant/content.html"]:chapter,
  [plan+"/content/data/summary/feesmanagemant/feemangementcitylevel-8207--1.json"]:JSON.stringify(table)
 };
 const requests=[],ordinary=[];
 const out=await refreshNordicCatalogue({...seed,facilities:fixtures,cardThumbnails:undefined},{now:new Date(at),
  report:()=>{},
  download:async url=>{ordinary.push(url);if(url===ullensvangUrl)return page;if(url===ullensvangSchoolUrl)return school;throw Error("unexpected ordinary page")},
  fetchImpl:async u=>{const url=String(u);assert.ok(Object.hasOwn(docs,url),url);requests.push(url);
   const r=new Response(docs[url],{status:200,headers:{"content-type":url.endsWith(".json")?"application/json":"text/html"}});Object.defineProperty(r,"url",{value:url});return r;}
 });
 assert.deepEqual(requests.sort(),Object.keys(docs).sort());assert.deepEqual(ordinary.sort(),[ullensvangUrl,ullensvangSchoolUrl].sort());
 validateMarketCatalogue("no",out);
 for(const f of out.facilities){assert.equal(f.sections[0].admission[0].url,ullensvangTariffUrl144);assert.equal(f.sections[0].admission[0].checkedAt,new Date(at).toISOString());assert.equal(f.sections[0].sources.hours.url,ullensvangUrl);}
});

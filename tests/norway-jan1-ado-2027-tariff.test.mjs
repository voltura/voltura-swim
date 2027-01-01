import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {ado2027TariffUrl,ado2027TariffProjection,readAdo2027Tariff} from "../scripts/norwegian-ado-2027-tariff.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {admissionVisible} from "../src/model.ts";
const id="no-ado-arena",at="2027-01-01T06:47:00Z",rule=nordicTicketReviews.get(id).find(r=>r.ado2027Tariff);
const rows=[["Enkeltbilletter","Man-Fre","Uti til lunsj! (hverdager kl.11-14)*","Helg/Ferie"],["Småbarn (0-3 år)","55,-","30,-","55,-"],["Barn (4-12 år)","90,-","45,-","100,-"],["Ungdom (13-19 år)","100,-","50,-","110,-"],["Voksen","185,-","90,-","215,-"],["Familie (2+2)","420,-","210,-","470,-"]];
const terms=["60 kr per ekstra barn på en familiebillett","Ledsagerbevis kan benyttes.","Barn kan ikke gå i garderoben av motsatt kjønn fra om med skolealder (6 år og 1.klasse).","*Gjelder ikke i skoleferier/på helligdager"];
const row=(values,tag)=>"<tr>"+values.map(x=>"<"+tag+">"+x+"</"+tag+">").join("")+"</tr>";
const html='<html><head><title>Billetter og priser | AdO arena</title></head><body><h1>Gjeldende priser for året 2027</h1><div class="prices-container"><table><thead>'+row(rows[0],"th")+'</thead><tbody>'+rows.slice(1).map(x=>row(x,"td")).join("")+'</tbody></table><div class="prices-details">'+terms.map(x=>"<p>"+x+"</p>").join("")+'</div></div><p>Besøkende 7, Hovedbasseng 28°C</p></body></html>';
test("AdO 2027 exact audience, three price columns and terms reject stale years and hidden/changed table cells",()=>{
 const projection=ado2027TariffProjection(html);assert.deepEqual(projection,{heading:"Gjeldende priser for året 2027",rows,terms});
 assert.deepEqual(ado2027TariffProjection(html.replace("Besøkende 7","Besøkende 94").replace("28°C","29°C")),projection);
 for(const bad of [html.replace("året 2027","året 2026"),html.replace("185,-","180,-"),html.replace("185,-","<del>185,-</del>"),html.replace("Man-Fre","Helg/Ferie"),html.replace("*Gjelder ikke i skoleferier/på helligdager","Gjelder alltid")])assert.throws(()=>ado2027TariffProjection(bad));
});
test("The verified 2027 table replaces only its exact predecessor, not independent offers, and expires before 2028",async()=>{
 const mock=async(u,opts)=>{assert.equal(String(u),ado2027TariffUrl);assert.equal(opts.method??"GET","GET");const r=new Response(html,{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(r,"url",{value:ado2027TariffUrl});return r;};
 const data=await readAdo2027Tariff(ado2027TariffUrl,mock),c=structuredClone(catalogue),f=c.facilities.find(f=>f.id===id),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
 applyNordicReviewedArticle(page,s,data,at);assert.equal(s.admission.length,1);assert.deepEqual(s.admission[0].prices,rule.offer.prices);assert.match(s.admission[0].terms[0],/Lunsjprisen gjelder ikke/);validateMarketCatalogue("no",c,true);
 const independent=structuredClone(s);independent.admission=[{url:"https://independent.invalid",checkedAt:at,title:"Independent current rate",scope:"Ordinary",prices:["999 kr"],terms:[]}];assert.equal(recordNordicTicket(independent,rule,{url:rule.url,checkedAt:at},true),false);
 assert.ok(nordicReviewedArticles("no",f,new Date(Date.parse(rule.until)-1).toISOString(),true).some(p=>p.rules.includes(rule)));
 assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
 assert.equal(admissionVisible({checkedAt:new Date(Date.parse(rule.until)-1).toISOString()},new Date("2027-12-31T23:00:00Z")),false);
 if(process.env.VOLTURA_LIVE_NORWAY)assert.deepEqual(await readAdo2027Tariff(ado2027TariffUrl),data);
});

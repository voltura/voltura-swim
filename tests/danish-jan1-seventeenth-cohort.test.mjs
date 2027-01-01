import test from "node:test";
import assert from "node:assert/strict";
import {projectBellahoejOutdoorIdentity,readBellahoejOutdoorTariff} from "../scripts/danish-bellahoej-outdoor-tariff.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const at="2027-01-01T07:48:00Z";
const outdoor="https://svoemkbh.kk.dk/swimming-facilities/open-air-pools/bellahoej";
const title="Bellahøj Friluftsbad";
const html=`<html><head><title>${title} | SvømKBH</title><link rel="canonical" href="${outdoor}"></head><body>
<div class="hero-box__wrapper"><h1 class="page-title">${title}</h1> Bellahøjvej 1-3 • 2700 Brønshøj • Indgang via: <a href="/svoemmeanlaeg/svoemmehaller/bellahoej-svoemmestadion">Bellahøj Svømmestadion</a></div>
<h2>Lukket for i år - på gensyn sommeren 2027</h2>
<a class="cta-box__link" href="https://computicket.dk/kbhswc">Billetter Sæson: 1. juni til 31. august Køb billet online</a>
<article class="node--type-news"><a href="/nyheder/nye-priser-i-2027">Nye priser</a><a href="/nyheder/nye-priser-i-2027"><h3 class="node-title">Nye priser i 2027</h3></a></article></body></html>`;
function destination(rule,pools=[],source){
 const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
 const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:source?{poolMeasurements:source}:{},pools:structuredClone(pools),admission:[]};
 return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const route=(facility,rule,when=at)=>nordicReviewedArticles("dk",facility,when,true).find(p=>p.url===rule.url&&p.sectionId===rule.sectionId);
test("Bellahøj outdoor ticket needs exact venue, same indoor entrance and ticket link, summer season and current 2027 tariff link",async()=>{
 assert.equal(projectBellahoejOutdoorIdentity(html).title,title);
 for(const changed of [
   html.replace(outdoor,outdoor+"-other"),
   html.replace("Bellahøjvej 1-3","Bellahøjvej 1-5"),
   html.replace("class=\"hero-box__wrapper\"","class=\"hero-box__wrapper\" hidden"),
   html.replace("bellahoej-svoemmestadion","other"),
   html.replace("sommeren 2027","sommeren 2026"),
   html.replace("1. juni","1. juli"),
   html.replace("https://computicket.dk/kbhswc","https://example.com/"),
   html.replace("class=\"cta-box__link\"","class=\"cta-box__link\" style=\"display:none\""),
   html.replaceAll("/nyheder/nye-priser-i-2027","/nyheder/nye-priser-i-2026"),
   html.replace("</head>","<meta http-equiv='refresh' content='0;url=https://example.com'></head>")
 ])assert.throws(()=>projectBellahoejOutdoorIdentity(changed));
 let requests=0;
 await assert.rejects(readBellahoejOutdoorTariff("https://example.com/",async()=>{requests++;throw Error("unexpected");}));
 assert.equal(requests,0);
 const rule=nordicTicketReviews.get("dk-bellahoej").find(r=>r.bellahoejOutdoorTariff);
 const [facility,section]=destination(rule);
 const page=route(facility,rule);
 assert.equal(page.readDocument,readBellahoejOutdoorTariff);
 assert.ok(page.rules.includes(rule));
 assert.equal(route(facility,rule,rule.until),undefined);
 assert.ok(recordNordicTicket(section,rule,{url:rule.url,checkedAt:at}));
 assert.deepEqual(section.admission[0].prices,["Voksen 60 kr.","Barn 7–14 år 32 kr.","Børn under 7 år gratis"]);
 assert.match(section.admission[0].terms.join(" "),/Vinterlukket/u);
 const [,independent]=destination(rule);independent.admission=[{title:"Independent ticket",url:"https://example.com",checkedAt:at}];
 assert.equal(recordNordicTicket(independent,rule,{url:rule.url,checkedAt:at},true),false);
 assert.throws(()=>applyNordicReviewedArticle(page,section,Buffer.from("changed proof"),at));
 facility.sections[0].address="Other address";
 assert.equal(route(facility,rule),undefined);
});
test("Slagelse only stamps the restricted baby swimming basin and preserves the independently sourced 25m pool",()=>{
 const rule=nordicPoolReviews.get("dk-slagelse-svoemmehal").find(r=>r.url==="https://www.aqua-baby.dk/slagelse");
 const priorSource={url:"https://svommetider.dk/",checkedAt:"2026-12-01T00:00:00Z"};
 const prior=[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:priorSource}];
 const [facility,section]=destination(rule,prior,priorSource);const page=route(facility,rule);
 assert.ok(page.rules.includes(rule));const src={url:rule.url,checkedAt:at};
 assert.ok(recordNordicPoolReview(section,rule,src));
 assert.deepEqual(section.pools[0],prior[0]);
 assert.deepEqual(section.sources.poolMeasurements,priorSource);
 assert.deepEqual(section.pools[1],{name:rule.pools[0].name,kind:"teaching",restricted:true,temperature:[33,34],temperatureSource:src});
 assert.equal(section.pools[0].temperature,undefined);
 assert.ok(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:"2027-01-02T07:48:00Z"},true));
 assert.equal(section.pools.length,2);
 const [,other]=destination(rule,[{name:"Different pool",kind:"lap"}],priorSource);
 assert.equal(recordNordicPoolReview(other,rule,src),false);
 assert.throws(()=>applyNordicReviewedArticle(page,section,"<html><body>Changed wording</body></html>",at));
});

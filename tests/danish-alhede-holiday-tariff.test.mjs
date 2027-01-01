import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {retireExpiredAlhedeHolidayAdmission} from "../scripts/danish-year-tariff-expiry.mjs";
import {alhedeHolidayPost,alhedeHolidayPoster,alhedeHolidayFrom,alhedeHolidayUntil,inspectAlhedeHolidayPost,readAlhedeHolidayPoster} from "../scripts/danish-alhede-holiday-tariff.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const id="dk-alhede-hallernes-svoemmehal",r=nordicTicketReviews.get(id).find(x=>x.url===alhedeHolidayPoster),at="2027-01-02T09:00:00Z";
function candidate(){const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];s.admission=[];return {f,s,c:{...seed,facilities:[f]}};}
test("Alhede future holiday prices need a recheck inside Jan 2–3",()=>{
 const {f,s,c}=candidate(),source={url:r.url,checkedAt:at};
 assert.ok(!nordicReviewedArticles("dk",f,r.checkedAt,true).some(p=>p.rules.includes(r)));
 assert.equal(recordNordicTicket(s,r,{...source,checkedAt:r.checkedAt},true),false);
 assert.equal(recordNordicTicket(s,r,source,false),false);
 const page=nordicReviewedArticles("dk",f,alhedeHolidayFrom,true).find(p=>p.rules.includes(r));assert.equal(page.readDocument,readAlhedeHolidayPoster);
 assert.throws(()=>applyNordicReviewedArticle(page,s,new TextEncoder().encode("changed picture"),at));
 assert.equal(recordNordicTicket(s,r,source,true),true);assert.deepEqual(s.admission,[{...source,...r.offer}]);
 assert.deepEqual(s.admission[0].prices,["Voksen 45 kr.","Barn 40 kr."]);assert.match(s.admission[0].terms[0],/ikke aldersgrænsen/u);
 assert.equal(retireExpiredAlhedeHolidayAdmission(c,at),false);assert.equal(retireExpiredAlhedeHolidayAdmission(c,alhedeHolidayUntil),true);assert.deepEqual(s.admission,[]);
 assert.ok(!nordicReviewedArticles("dk",f,alhedeHolidayUntil,true).some(p=>p.rules.includes(r)));
});
test("Alhede expiry leaves independent or mixed admission and changed images untouched",async()=>{
 const {s,c}=candidate(),source={url:r.url,checkedAt:at};assert.equal(recordNordicTicket(s,r,source,true),true);
 s.admission.push({url:"https://example.com/independent",checkedAt:at,title:"Independent",scope:"Ordinary",prices:["88 kr."],terms:[]});const before=structuredClone(s);
 assert.equal(retireExpiredAlhedeHolidayAdmission(c,alhedeHolidayUntil),false);assert.deepEqual(s,before);
 const html=`<html><head><title>Julens åbningstider i svømmehallen – Alhedens Idræts- og Kulturcenter</title></head><body><article class="fl-post post-125404"><h1>Julens åbningstider i svømmehallen</h1><div class="fl-post-content"><figure class="wp-block-image"><img src="${alhedeHolidayPoster.replace("https:","http:")}" srcset="${alhedeHolidayPoster} 1200w"></figure></div></article></body></html>`;
 assert.match(inspectAlhedeHolidayPost(html),/^[0-9a-f]{64}$/u);
 assert.throws(()=>inspectAlhedeHolidayPost(html.replace("<figure", "<figure hidden")));
 assert.throws(()=>inspectAlhedeHolidayPost(html.replace("1200w","800w")));
 assert.throws(()=>inspectAlhedeHolidayPost(html.replace("<h1>","<h1>Changed ")));
 let calls=0;await assert.rejects(readAlhedeHolidayPoster(alhedeHolidayPost,async()=>{calls++;throw Error("unexpected fetch");}));assert.equal(calls,0);
});

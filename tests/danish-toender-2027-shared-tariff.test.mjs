import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nordicTicketReviews,recordNordicTicket,applyNordicTicketReview,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const f0=seed.facilities.find(f=>f.id==="dk-toender-svoemmehal"),old=nordicTicketReviews.get(f0.id)[0],r=nordicTicketReviews.get(f0.id).find(x=>x.pdfPage===9),at="2027-01-01T14:17:00Z";
const source={url:r.url,checkedAt:r.checkedAt},entry={facility:f0,section:f0.sections[0]};
function candidate(){const f=structuredClone(f0),s=f.sections[0];s.admission=[structuredClone(r.previous),...structuredClone(r.previousAlternatives)];return {f,s};}
test("Tønder 2027 replacement restores only the corroborated adult and child tariff",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),before=await collectionHealth({...seed,facilities:[f]},new Date(at));
 assert.ok(before.queue.some(q=>q.section===s.id&&q.field==="admission"));
 assert.equal(old.until,r.checkedAt);
 assert.ok(!nordicReviewedArticles("dk",f,r.checkedAt,true).some(p=>p.rules.includes(old)));
 assert.ok(nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(r)));
 assert.ok(applyNordicTicketReview("dk",f,s,entry,at));
 assert.deepEqual(s.admission,[{...source,...r.offer}]);
 assert.deepEqual(s.admission[0].prices,["Voksen 16–64 år 60 kr.","Barn 3–15 år 30 kr."]);
 assert.match(s.admission[0].terms[0],/0–2 år/u);assert.match(s.admission[0].terms[0],/ikke enige/u);
 for(const row of prior.sections[0].admission)assert.ok(isSupersededNordicTicket(s,row));
 prior.sections[0].admission=structuredClone(s.admission);assert.deepEqual(f,prior);
 const after=await collectionHealth({...seed,facilities:[f]},new Date(at));assert.ok(!after.queue.some(q=>q.section===s.id&&q.field==="admission"));
 assert.ok(!nordicReviewedArticles("dk",f,r.until,true).some(p=>p.rules.includes(r)));
});
test("Tønder exact previous duplicate set and municipal PDF digest fail closed",()=>{
 const {f,s}=candidate(),page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
 assert.throws(()=>applyNordicReviewedArticle(page,s,new TextEncoder().encode("%PDF changed table"),at));
 assert.equal(recordNordicTicket(s,r,{...source,checkedAt:r.until},true),false);
 s.admission.push({url:"https://example.com/independent",checkedAt:at,title:"Independent",scope:"Other product",prices:["85 kr."],terms:[]});const before=structuredClone(s);
 assert.equal(recordNordicTicket(s,r,source),false);assert.deepEqual(s,before);
 s.admission=[structuredClone(r.previous),structuredClone(r.previous)]; const duplicate=structuredClone(s);
 assert.equal(recordNordicTicket(s,r,source),false); assert.deepEqual(s,duplicate);
 s.address="Other hall";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(r)));
});

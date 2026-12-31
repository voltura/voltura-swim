import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const ids=["dk-birkeroed-svoemmehal","dk-rundforbi-svoemmehal"];
const before="2026-12-31T22:59:59Z",start="2026-12-31T23:00:00Z";
for(const id of ids)test(id+" date-gated municipal 2027 tariff and guard against premature pricing",()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0],hours=structuredClone(s.hours);
 const r=nordicTicketReviews.get(id).find(r=>r.pdfPage===220);
 assert.ok(r);
 assert.ok(!nordicReviewedArticles("dk",f,before,true).some(p=>p.rules.includes(r)));
 assert.ok(nordicReviewedArticles("dk",f,start,true).some(p=>p.rules.includes(r)));
 s.admission=[structuredClone(r.previous)];
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:before},true),false);
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:start},false),false);
 assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:start},true));
 assert.deepEqual(s.admission[0].prices.slice(0,2),["Voksen 50 kr.","Barn 0–18 år eller pensionist 30 kr."]);
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2027-12-31T23:00:00Z"},true),false);
 assert.deepEqual(s.hours,hours);assert.ok(isCatalogue(d));
});

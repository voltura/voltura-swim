import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const ids=["dk-bov-svoemmehal","dk-roedekro-svoemmehal","dk-tinglev-svoemmehal","dk-albertslund-svoem-og-fitness"];
const before="2026-12-31T22:59:59Z",start="2026-12-31T23:00:00Z";
for(const id of ids)test(id+" scope and date-gated official 2027 tariff",()=>{
 const d=structuredClone(data),f=d.facilities.find(f=>f.id===id),s=f.sections[0];
 const r=nordicTicketReviews.get(id).find(r=>r.from===start && (r.pdfPage===8||r.url.includes("takster-2026-2027")));
 assert.ok(r);
 assert.ok(!nordicReviewedArticles("dk",f,before,true).some(p=>p.rules.includes(r)));
 const routes=nordicReviewedArticles("dk",f,start,true);assert.ok(routes.some(p=>p.rules.includes(r)));
 s.admission=[structuredClone(r.previous)];
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:before},true),false);
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:start},false),false);
 assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:start},true));
 assert.match(s.admission[0].scope,/2027/);
 if(id===ids[3])assert.ok(s.admission[0].prices.includes("Familie 2 voksne og 2 børn 130 kr."));
 else assert.ok(s.admission[0].prices.includes("Barn 0–17 år 35 kr."));
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2027-12-31T23:00:00Z"},true),false);
 assert.ok(isCatalogue(d));
});

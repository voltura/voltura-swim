import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {admissionVisible} from "../src/model.ts";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-siuntion-uimahalli",item=finnishTicketTables.find(x=>x.section===id);
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:00:00Z",prior="2027-01-02T04:19:00.355Z";
function sample(){
 const f=structuredClone(seed.facilities.find(x=>x.id===id));f.operator=item.operator;
 const s=f.sections[0];s.address=item.address;s.website=item.website;
 s.admission=[{...item.offers[0],url:item.url,checkedAt:"2027-01-01T02:45:42.175Z"}];
 const cat={...seed,facilities:[f]};delete cat.cardThumbnails;
 return {cat,f,s};
}
test("Siuntio current exact municipal tariff restores source-owned prices without altering terms",async()=>{
 const {cat,s}=sample(),before=structuredClone(cat);
 assert.equal(admissionVisible(s.admission[0],new Date(at)),false);
 assert.equal(applyReviewedFinnishTickets(cat,prior),false);assert.deepEqual(cat,before);
 assert.equal(applyReviewedFinnishTickets(cat,at),true);
 assert.ok(isCatalogue(cat));
 assert.equal(admissionVisible(s.admission[0],new Date(at)),true);
 assert.deepEqual(s.admission,[{...item.offers[0],url:item.url,checkedAt:item.currentProof.checkedAt}]);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(x=>x.section===id&&x.field==="admission"));
 assert.ok((await collectionHealth(cat,new Date("2027-01-03T04:19:00.357Z"))).queue.some(x=>x.section===id&&x.field==="admission"));
 s.admission=before.facilities[0].sections[0].admission;
 assert.deepEqual(cat,before);
});
test("Siuntio keeps independent and changed owned products, and rejects changed live source",()=>{
 const {cat,f,s}=sample(),p=finnishTicketPages("fi",f,at,true).find(x=>x.item===item);
 assert.throws(()=>applyFinnishTicketPage(p,s,"<main>Unreviewed price</main>",at));
 s.admission.push({title:"Independent product",prices:["10 €"],terms:[],url:"https://example.com/new",checkedAt:"2027-01-02T03:00:00Z"});
 const independent=structuredClone(s.admission[1]);applyReviewedFinnishTickets(cat,at);assert.deepEqual(s.admission[1],independent);
 s.admission[0].prices=["Independent correction"];s.admission[0].checkedAt="2027-01-02T01:00:00Z";
 const before=structuredClone(cat);assert.equal(applyReviewedFinnishTickets(cat,at),false);assert.deepEqual(cat,before);
 assert.equal(item.digest,"428f0b07b32524691877cb0c7e34431bd9ca82fece8ba5de148c7daa76dfd347");
});

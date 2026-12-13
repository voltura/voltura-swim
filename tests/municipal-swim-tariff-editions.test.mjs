import { refreshAdmission } from "../scripts/admission.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import admission from "../data/admission-sources.json" with {type:"json"};
const ids=["delsbo-simhall","hudik-bad-relax","iggesunds-badhus","skultunabadet"];
const table=price=>"<main><table><caption>Badentré</caption><tr><th>För vem</th><th>Pris</th></tr><tr><td>Vuxna 20-64 år</td><td>"+price+" kronor</td></tr></table></main>";
const outdoor='<main><div class="sv-text-portlet-content"><h2>Öppettider 2026</h2><h3 id="h-Entreavgifter">Entréavgifter</h3><ul><li>0 - 4 år: gratis</li><li>5 år och uppåt: 20 kronor (10-kort kostar 180 kr)</li></ul></div></main>';
const refresh=async d=>{const venues=ids.map(id=>({id,name:id,sections:[{id}]}));await refreshAdmission(venues,admission,new Map(),async url=>url.includes("skultunabadet")?outdoor:table(url.includes("-2027.html")?75:70),async(_u,f)=>await f(),d+"T09:00:00Z",d);return venues.map(f=>f.sections[0].admission.flatMap(a=>a.prices));};
test("Municipal tariffs switch only on the stated edition and never project Skultuna summer prices",async()=>{
    const current=await refresh("2026-12-31"),next=await refresh("2027-01-01");
    for(let i=0;i<3;i++){assert.deepEqual(current[i],["Vuxna 20-64 år – 70 kronor"]);assert.deepEqual(next[i],["Vuxna 20-64 år – 75 kronor"]);}
    assert(current[3].some(x=>x.includes("20 kronor")));
    assert.deepEqual(next[3],[]);
});

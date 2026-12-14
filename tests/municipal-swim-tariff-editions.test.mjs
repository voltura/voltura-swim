import { refreshAdmission } from "../scripts/admission.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import admission from "../data/admission-sources.json" with {type:"json"};
const ids=["delsbo-simhall","hudik-bad-relax","iggesunds-badhus","skultunabadet","delsbo-utebad"];
const table=(caption,price)=>"<table><caption>"+caption+"</caption><tr><th>För vem</th><th>Pris</th></tr><tr><td>Vuxna 20-64 år</td><td>"+price+" kronor</td></tr></table>";
const outdoor='<main><div class="sv-text-portlet-content"><h2>Öppettider 2026</h2><h3 id="h-Entreavgifter">Entréavgifter</h3><ul><li>0 - 4 år: gratis</li><li>5 år och uppåt: 20 kronor (10-kort kostar 180 kr)</li></ul></div></main>';
const html=(next)=>"<main>"+table("Badentré",next?75:70)+table("Badentré med relax",next?120:115)+table("Sommarkort utebadet",next?675:630)+"</main>";
const refresh=async d=>{
    const venues=ids.map(id=>({id,name:id,sections:[{id}]}));
    await refreshAdmission(venues,admission,new Map(),async url=>url.includes("skultunabadet")?outdoor:html(url.includes("-2027.html")),async(_u,f)=>await f(),d+"T09:00:00Z",d);
    return venues.map(f=>f.sections[0].admission);
};
test("Municipal tariffs switch by edition and keep swim, relax and season cards separate",async()=>{
    const current=await refresh("2026-12-31"),next=await refresh("2027-01-01");
    for(let i=0;i<3;i++){
        assert.deepEqual(current[i].find(row=>row.scope==="Badentré").prices,["Vuxna 20-64 år – 70 kronor"]);
        assert.deepEqual(next[i].find(row=>row.scope==="Badentré").prices,["Vuxna 20-64 år – 75 kronor"]);
    }
    assert.deepEqual(current[1].find(row=>row.scope==="Badentré med relax").prices,["Vuxna 20-64 år – 115 kronor"]);
    assert.deepEqual(next[1].find(row=>row.scope==="Badentré med relax").prices,["Vuxna 20-64 år – 120 kronor"]);
    assert.deepEqual(current[4].find(row=>row.scope==="Sommarkort utebadet").prices,["Vuxna 20-64 år – 630 kronor"]);
    assert.deepEqual(next[4].find(row=>row.scope==="Sommarkort utebadet").prices,["Vuxna 20-64 år – 675 kronor"]);
    assert(current[3].flatMap(a=>a.prices).some(x=>x.includes("20 kronor")));
    assert.deepEqual(next[3].flatMap(a=>a.prices),[]);
});

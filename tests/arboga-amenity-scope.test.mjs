import { load } from "cheerio";
import { facilityPageText, reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
const url="https://arboga.se/uppleva-och-gora/simma-och-bada/ekbacksbadet/om-badet.html";
const ids=["ekbacksbadet","ekbacksbadet-utebad"], stamp="2026-12-13T08:36:00Z";
const html="<main><h2>Inomhusbadet</h2><p>Dessutom finns torrbastu, ångbastu och relaxavdelning.</p>"+
  "<h2>Utomhusbadet</h2><ul><li>Hoppbassäng med ett fem meter högt hopptorn och sviktar på en respektive tre meter.</li></ul></main>";
test("Ekbacksbadet attaches the tower outdoors and relax indoors, with no inherited crossed flags",async()=>{
    const $=load(html);
    const scoped=id=>{const page=venues.find(x=>x.id===id).amenitiesPages.find(p=>p.url===url);return reviewedAmenityOffers(facilityPageText($,page.heading),"Ekbacksbadet",page);};
    assert.equal(scoped(ids[0]).relaxArea.available,true);assert(!scoped(ids[0]).divingTower);
    assert.equal(scoped(ids[1]).divingTower.available,true);assert(!scoped(ids[1]).relaxArea);
    const make=(id,amenities)=>({id,sections:[{id,amenities,sources:{hours:{url,checkedAt:stamp}},hours:[],notices:[],pools:[]} ]});
    const old=[make(ids[0],{divingTower:{available:true,source:{url,checkedAt:stamp}},sauna:{available:true}}),make(ids[1],{relaxArea:{available:true},cafe:{available:true}})];
    const out=await importRegistered(async()=>{throw new Error("offline");},async()=>undefined,{facilities:old},stamp,"2026-12-13");
    assert.deepEqual(out.flatMap(x=>x.sections).find(x=>x.id===ids[0]).amenities,{sauna:{available:true}});
    assert.deepEqual(out.flatMap(x=>x.sections).find(x=>x.id===ids[1]).amenities,{cafe:{available:true}});
});

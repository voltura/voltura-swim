import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {refreshSpaAmenities} from "../scripts/visitor-amenities.mjs";
const venue=venues.find(v=>v.id==="maryhill-estate-pool-club"),url="https://maryhillestate.com/pool-club-spa/",stamp="2026-12-31T14:07:00Z";
const answer="Ja! Vår Pool Club erbjuder både underbara, saltiga smårätter och dryck. Ta gärna en titt ovanför, så hittar du vår Pool Club Menu.";
const card=(q,a)=>'<div class="fusion-panel"><div class="panel-heading"><button>'+q+'</button></div><div class="panel-collapse"><div><div class="toggle-content"><div><p>'+a+'</p></div></div></div></div></div>';
const question="Jag har bokat dagspa. Kan jag beställa mat i er Pool Club?";
const read=async html=>refreshSpaAmenities({amenities:{},sources:{facts:{checkedAt:stamp}}},undefined,venue,()=>Promise.resolve(html),async(_l,f)=>{try{return await f()}catch{return undefined}},stamp);
test("Maryhill migrated current FAQ scopes café to exact public day-spa question",async()=>{
 const proof=await read('<main><h1>Pool Club &amp; Spa i Skåne</h1>'+card(question,answer)+'</main>');
 assert.deepEqual(proof.cafe,{available:true,source:{url,checkedAt:stamp}});
 const unrelated=await read('<main>'+card("Kan hotellgäster beställa mat?",answer)+card(question,"Endast för boende.")+'</main>');
 assert.equal(unrelated.cafe,undefined);
});

import test from "node:test";
import assert from "node:assert/strict";
import {refreshTjarnhedenPlan160,tjarnhedenPlanNote160,tjarnhedenPlanLink160} from "../scripts/swedish-tjarnheden-plan160.mjs";
const id="tjarnhedsbadet",name="Tjärnhedsbadet",stamp="2027-01-02T13:52:00.000Z";
const f=()=>({id,name,operator:"Transtrands Besparingsskog",municipalityCode:"2023",sections:[{id,name,address:"Tjärnhedens idrottsplats",environment:"outdoor",website:"https://www.svenskalag.se/salensif/sida/73635/tjarnhedsbadet",pools:[{name:"Bassäng",length:25}],filters:{},visit:{notes:["Stängt för säsongen."],links:[]}}]});
test("Tjärnheden owner plan is a visitor note only, not current sauna, access or dimensions",()=>{
 const x=f(),s=x.sections[0],before=structuredClone(s);
 assert.equal(refreshTjarnhedenPlan160([x],null,null,null,stamp,"2027-01-02"),true);
 assert.equal(s.visit.notes.includes(tjarnhedenPlanNote160),true);
 assert.equal(s.visit.links.some(l=>l.url===tjarnhedenPlanLink160.url),true);
 assert.match(tjarnhedenPlanNote160,/förslag, inte färdiga faciliteter/);
 assert.deepEqual(s.filters,before.filters);assert.deepEqual(s.pools,before.pools);
 assert.equal(refreshTjarnhedenPlan160([x],null,null,null,stamp,"2027-01-02"),false);
 assert.equal(refreshTjarnhedenPlan160([x],null,null,null,"2027-06-01T00:00:00Z","2027-06-01"),true);
 assert.deepEqual(s.visit,before.visit);
 const wrong=f();wrong.operator="Another owner";
 assert.equal(refreshTjarnhedenPlan160([wrong],null,null,null,stamp,"2027-01-02"),false);
});

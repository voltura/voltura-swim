import assert from "node:assert/strict";
import test from "node:test";
import {importRegistered} from "../scripts/registered.mjs";
const id="strandangsbadet";
const kalix="https://www.kalix.se/Uppleva/Strandangsbadet/Strandangsbadet/";
const stamp="2026-12-13T10:00:00Z";
const indoors="https://www.kalix.se/Uppleva/SportCity/";
const proof=url=>({available:true,source:{url,checkedAt:stamp}});
const prior={id,name:"Strandängsbadet",sections:[{id,name:"Strandängsbadet",website:kalix,hours:[],exceptions:[],holidays:[],notices:[],
  amenities:{relaxArea:proof(indoors),sauna:proof(kalix),cafe:proof(kalix),accessible:proof(kalix)},sources:{hours:{url:kalix,checkedAt:stamp}}}]};
async function offline(venue){
 const out=await importRegistered(async()=>{throw Error("offline");},async(_name,f)=>{try{return await f()}catch{return undefined}},
 {facilities:[venue]},"2026-12-13T11:00:00Z","2026-12-13");
 return out.find(x=>x.id===id).sections[0];
}
test("Strandängsbadet removes only the indoor SportCity source fingerprint even offline",async()=>{
 const repaired=await offline(prior);
 assert.equal(repaired.amenities.relaxArea,undefined);
 assert.deepEqual(repaired.amenities.sauna,prior.sections[0].amenities.sauna);
 assert.deepEqual(repaired.amenities.accessible,prior.sections[0].amenities.accessible);
 assert.deepEqual(repaired.sources.hours,prior.sections[0].sources.hours);
 const unrelated=structuredClone(prior);
 unrelated.sections[0].amenities.relaxArea=proof(kalix);
 assert.deepEqual((await offline(unrelated)).amenities.relaxArea,proof(kalix));
});

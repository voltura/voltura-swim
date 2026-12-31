import test from "node:test";
import assert from "node:assert/strict";
import {verifyMustikkamaaShop} from "../scripts/fi-mustikkamaa-current-programme.mjs";
const product=(id,name,canonical,price,description)=>({deleted:"0",archived:"0",enable_catalog:"fi_FI;en_US",product:{id,name,canonical,price,currency:"EUR",hide_pricing:"0",hide_price_in_lists:"0",multiple_prices:"0",description}});
const data={categories:[{products:[
  product("465","Talviuinnin kausikortti 26/27 - Mustikkamaa","talviuinnin-kausikortti-mustikkamaa","99","Itsenäinen pääsy Mustikkamaan Laguunin talviuntipaikalle ja kevyesti lämmitettyihin pukuhuoneisiin"),
  product("466","Talviuinnin kausikortti 26/27 - Keilis & Mustikkamaa","talviuinnin-kausikortti-keilis-mustikkamaa","120","sekä Keilaniemen että Mustikkaman Laguunin talviuintipaikoille ja pukuhuoneisiin"),
]}]};
test("Mustikkamaa current listed season offers require exact product scope and do not assume one-off price",()=>{
  const verified=verifyMustikkamaaShop(data,"2026-12-31T12:00:00Z");
  assert.deepEqual(verified.prices,["Mustikkamaan kausikortti 99 €","Keilaniemi ja Mustikkamaa yhdistelmäkausikortti 120 €"]);
  assert.match(verified.terms[0],/ei ole vahvistettu kertalipun saatavuutta eikä hintaa/);
  for(const field of ["price","currency","description","id","hide_pricing"]){
    const changed=structuredClone(data);changed.categories[0].products[0].product[field]="unexpected";
    assert.throws(()=>verifyMustikkamaaShop(changed,verified.checkedAt));
  }
  const changed=structuredClone(data);changed.categories[0].products.push({product:{name:"Kertakäynti talviuintiin - Mustikkamaa"}});
  assert.throws(()=>verifyMustikkamaaShop(changed,verified.checkedAt));
});

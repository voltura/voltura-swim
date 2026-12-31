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

test("Laguuni exact shared public HTML saves two requests without changing either separately proved programme",async()=>{
 const {mustikkamaa,mustikkamaaCurrentPool}=await import("../scripts/fi-mustikkamaa-current-programme.mjs");
 const {saunaHours,saunaDocument}=await import("../scripts/fi-sauna-hours.mjs");
 const {saunaReviews}=await import("../scripts/fi-reviewed-sauna-hours.mjs");
 const {finnishHoursPageReader,sharedFinnishHoursUrls}=await import("../scripts/fi-hours-source-cache.mjs");
 const {fetchNordicSource}=await import("../scripts/nordic-source-resilience.mjs");
 const now="2026-12-31T12:00:00Z",blog="https://laguuniin.fi/talvikausi-2026-2027-laguunilla-on-alkanut/";
 const docs=new Map([[mustikkamaa.url,"<title>Main</title><article>Exact shared programme</article>"],[mustikkamaa.supplement.url,"<title>Winter</title><article>Exact season</article>"],
  [mustikkamaa.website,"<title>Venue</title><article>Exact Mustikkamaa</article>"],[blog,"<title>Blog</title><article>Exact seasonal announcement</article>"]]);
 const digest=u=>saunaDocument(docs.get(u)).digest;
 const spec=saunaReviews.find(r=>r.id==="fi-laguuni-keilaniemi");
 const ordinary=saunaHours({...spec,proof:digest(spec.url),supplement:{...spec.supplement,proof:digest(spec.supplement.url)}});
 const custom=mustikkamaaCurrentPool({main:digest(mustikkamaa.url),winter:digest(mustikkamaa.supplement.url),venue:digest(mustikkamaa.website),blog:digest(blog)});
 const routes=[{url:ordinary.url,finnish:ordinary},{url:custom.url,finnish:custom}];
 const shared=sharedFinnishHoursUrls(routes,r=>r);
 assert.deepEqual(shared,new Set([mustikkamaa.url,mustikkamaa.supplement.url]));
 async function run(reuse){
   const counts=new Map();
   const fetchImpl=async u=>{assert.ok(docs.has(u),u);counts.set(u,(counts.get(u)??0)+1);
     const r=new Response(docs.get(u),{headers:{"content-type":"text/html"}});Object.defineProperty(r,"url",{value:u});return r;};
   const read=finnishHoursPageReader(reuse?shared:new Set(),u=>fetchNordicSource(u,{fetchImpl}));
   const a=ordinary.parse(await read(ordinary.url),{url:ordinary.url,checkedAt:now},ordinary.id,await read(ordinary.extraUrl));
   const [html,extra]=await custom.readPages({fetchImpl,canStartSource:()=>true,...(reuse&&{readSharedPage:read})});
   const b=custom.parse(html,{url:custom.url,checkedAt:now},custom.id,extra);
   return {a,b,counts:[...counts.values()].reduce((x,y)=>x+y,0)};
 }
 const old=await run(false),fresh=await run(true);
 assert.equal(old.counts,6);assert.equal(fresh.counts,4);
 assert.deepEqual(old.a,fresh.a);assert.deepEqual(old.b,fresh.b);
 assert.notDeepEqual(fresh.a.hours,fresh.b.hours);
});

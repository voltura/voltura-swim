import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { danish42Edition, danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { winterEditions } from "../scripts/danish-42-winter-hours.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";
import { preserveVerifiedClosures } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const id="dk-sydthy-svoemmebad", url="https://www.sydthy-svbad.dk/abningstider";
const oldDigest="5d310803302096a75f430f94360a864a48412c689bf97a3374049148ca95e44f";
const newDigest="b6c100f1540af40b602dbe85af08a4b25fe5c5f0ea75f01d35b5c2eef29722bd";
const articleDigest="462427c70e2ed5a1924e73fdcd0467f46547ab609f19288b02dfc7c30a88251a";
const route=danish42Pools.find(p=>p.id===id);
const stamp="2026-12-31T21:51:22.175Z";

test("Sydthy permits only two complete reviewed winter editions", () => {
  assert.deepEqual(winterEditions[id],[[oldDigest,newDigest]]);
  assert.throws(()=>route.parse("<title>Sydthy Svømmebad</title><p>Voksen: 55 kr.</p>",{url,checkedAt:stamp},id),/edition or visible notice changed/u);
  assert.throws(()=>route.parse("",{url:"https://example.invalid/",checkedAt:stamp},id),/source identity changed/u);
});

test("current exact Sydthy edition retains real published scope and all closures", {
  skip:!process.env.VOLTURA_DK_SYDTHY_LIVE||!process.env.VOLTURA_DK_SYDTHY_SNAPSHOT
},async()=>{
  const response=await fetch(url,{redirect:"error",cache:"no-store",headers:{accept:"text/html"},signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200);assert.equal(response.url,url);
  const h=await readSourceResponse(response,"html"), source={url,checkedAt:stamp};
  assert.equal(danish42Edition(h,url,true).digest,newDigest);
  assert.equal(reviewedArticleFingerprint(h,url).digest,articleDigest);
  const parsed=route.parse(h,source,id);
  const prior=JSON.parse(readFileSync(process.env.VOLTURA_DK_SYDTHY_SNAPSHOT,"utf8"));
  const section=prior.facilities.find(f=>f.id===id).sections[0];
  const noTime=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==="checkedAt"?undefined:v));
  assert.deepEqual(noTime(parsed.hours),noTime(section.hours));
  const preserved=preserveVerifiedClosures(section.exceptions,parsed.exceptions,parsed.hours);
  assert.deepEqual(preserved,section.exceptions);
  Object.assign(section,{hours:parsed.hours,exceptions:preserved,sources:{...section.sources,hours:source}});
  validateMarketCatalogue("dk",prior,true);
  const edited=h.replace(/<\/body>/iu,"<aside><p>Åbningstider ændret.</p></aside></body>");
  assert.notEqual(danish42Edition(edited,url,true).digest,newDigest);
  assert.throws(()=>route.parse(edited,source,id),/edition or visible notice changed/u);
  assert.throws(()=>route.parse(h,source,"wrong-id"),/source identity changed/u);
});

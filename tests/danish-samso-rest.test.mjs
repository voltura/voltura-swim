import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {inspectSamsoRestGallery,readSamsoRest,samsoRestPhoto,samsoRestArticle} from "../scripts/danish-samso-rest-source.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";

const html='<html><head><title>Gratis aktiviteter | Camping og Feriecenter på Samsø</title><link rel="canonical" href="'+samsoRestArticle+'"></head><body><main><h1>Gratis aktiviteter</h1><div class="elementor-element-79f431cc" data-id="79f431cc" data-settings=\'{"animation":"fadeInLeft"}\'><h2>Swimmingpool</h2><p>En stor terrasse omkranser poolen.</p><p>Poolen er gratis at benytte når indgangsprisen er betalt samt når man overnatter på Feriecenter Samsø.</p><img class="wp-image-9835" data-lazy-srcset="'+samsoRestPhoto+' 768w"></div></main></body></html>';
test("pool photo must be in the exact publicly linked section",async()=>{
 assert.match(inspectSamsoRestGallery(html),/^[a-f0-9]{64}$/u);
 for(const changed of [html.replace("Swimmingpool","Gym"),html.replace('class="wp-image-9835"','hidden class="wp-image-9835"'),html.replace(samsoRestPhoto,"https://example.com/image.jpg"),html.replace("fadeInLeft","other")])assert.throws(()=>inspectSamsoRestGallery(changed));
 await assert.rejects(readSamsoRest(samsoRestArticle,()=>assert.fail("Wrong source must not fetch")));
});
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const rule=danishVisitorReviews.find(r=>r.url===samsoRestPhoto);
test("exact seasonal poolside rest observation preserves prior independent article note and facilities",()=>{
 const original=seed.facilities.find(f=>f.id===rule.sectionId),s=structuredClone(original.sections[0]);
 s.amenities.relaxArea={available:null};const old=structuredClone(s);
 assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
 assert.equal(s.amenities.relaxArea.available,true);
 assert.equal(s.amenities.relaxArea.source.url,samsoRestPhoto);
 assert.deepEqual(s.pools,old.pools);
 assert.deepEqual(s.hours,old.hours);
 assert.deepEqual(s.admission,old.admission);
 const prior=danishVisitorReviews.find(r=>r.url===samsoRestArticle);
 assert.equal(prior.digest,"2055e0ca3d1ca1e14f7b4c8de2477ec992b250cf0fd1509360ff37ca4b933f6c");
});

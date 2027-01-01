import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {projectKastrupSaunaArticle,kastrupSaunaOperatorArticle,kastrupSaunaOperatorUrl as url} from "../scripts/kastrup-sauna-operator-source.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";

const html='<html><head><title>Om saunaen</title></head><body><header><nav><a href="/"><span class="sr-only">Tårnby Kommune - Kastrup Lystbadehavns Sauna</span></a></nav></header><main id="main-content"><div class="relative z-10"><template id="B:0"></template></div><div class="relative z-10"><template id="B:1"></template></div></main><div hidden id="S:0"><div><h2>Om saunaen</h2></div></div><div hidden id="S:1"><section><div class="cms-richtext"><p>Kapacitet</p><p>20</p><p>Adgang</p><p>Billet</p><p>Tilgængelighed</p><p>Trin</p><p>Badebro</p><p>Ujævnt underlag</p><p>Opbevaring</p><p>Skab</p></div></section></div></body></html>';
test("project only both matching public main fragments, not hidden competing content",()=>{
 assert.match(projectKastrupSaunaArticle(html,url).text,/Tilgængelighed Trin Badebro Ujævnt underlag/u);
 for(const changed of [html.replace('id="B:1"','id="B:2"'),html.replace('id="S:1"','id="S:2"'),html.replace('<p>Trin','<p hidden>Trin'),html.replace("Kastrup Lystbadehavns Sauna","A different venue"),html.replace('id="main-content"','id="other"')])assert.throws(()=>projectKastrupSaunaArticle(changed,url));
 assert.throws(()=>kastrupSaunaOperatorArticle(html,url));
 assert.throws(()=>kastrupSaunaOperatorArticle(html.replace("</body>",'<script>$RC("B:0","S:0")</script><script>$RC("B:1","S:1")</script></body>'),url));
});
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const rule=danishVisitorReviews.find(r=>r.url===url);
test("mobility barrier note supplements exact old guidance without accessibility flag or admission changes",()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId)),s=f.sections[0],entry={facility:seed.facilities.find(f=>f.id===rule.sectionId),section:seed.facilities.find(f=>f.id===rule.sectionId).sections[0]};
 const old=structuredClone(s);assert.equal(applyNordicVisitorReview("dk",f,s,entry,"2027-01-01T12:18:00Z"),true);
 assert.deepEqual(s.visit.notes,[...old.visit.notes,rule.supplementalVisit.note]);
 assert.deepEqual(s.amenities,old.amenities);
 assert.deepEqual(s.sources.visit,old.sources.visit);
 assert.ok(s.visit.links.some(l=>l.url===url));
});

import {test} from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const id="dk-egtved-svoemmehal",r=nordicTicketReviews.get(id)[0];
const cells=[["Børn 0-1 år",0],["Gratis",51],["Børn 2-15 år",99],["Dagsbillet30kr.10 turskort250kr.6 måneder700kr.12 måneder1200kr.",142],
  ["Unge over 16 år og voksne",305],["Dagsbillet50kr.10 turskort450kr.6 måneder1200kr.12 måneder2000kr.incl. morgensvømning",340],
  ["Morgensvømning",501],["Dagsbillet50kr.10 turskort325kr.12 måneder1500kr.",552]];
const body=cells.map(([text,top])=>'<div class="float" style="top:'+top+'px;left:40px"><table><tr><td>'+text+'</td></tr></table></div>').join("");
const html='<html><head><title>Svømmehal</title></head><body><main><div class="row">'+body+'</div></main></body></html>';
test("Egtved CSS-positioned public tariff rows cannot silently switch audiences",()=>{
  assert.ok(reviewedArticleFingerprint(html,r.url).text.includes("Børn 2-15 år"));
  assert.throws(()=>reviewedArticleFingerprint(html.replace("top:142px","top:340px"),r.url),/Changed Egtved public tariff layout/);
  assert.throws(()=>reviewedArticleFingerprint(html.replace("left:40px","left:70px"),r.url),/Changed Egtved public tariff layout/);
  assert.throws(()=>reviewedArticleFingerprint(html.replace("Dagsbillet30kr.","Dagsbillet50kr."),r.url),/Changed Egtved public tariff layout/);
});
test("Egtved publishes exact child, older youth/adult and morning rate without inventing the 16-year price",()=>{
  const s={id},source={url:r.url,checkedAt:"2026-12-31T12:00:00Z"};
  assert.ok(recordNordicTicket(s,r,source,true));
  assert.deepEqual(s.admission[0].prices,["Unge over 16 år og voksne 50 kr.","Barn 2–15 år 30 kr.","Barn 0–1 år gratis.","Morgensvømning 50 kr."]);
  assert.ok(s.admission[0].terms.some(t=>t.includes("angiver ikke særskilt pris for 16-årige")));
});

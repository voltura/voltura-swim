import test from "node:test";
import assert from "node:assert/strict";
import {readHobroTariffPoster,hobroPricePoster,hobroHours} from "../scripts/mariagerfjord-pool-hours.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
const markup='<html><head><title>Åbningstider &amp; Priser - Hobro Idrætscenter</title><link rel="canonical" href="'+hobroHours+'"></head><body><div class="elementor-widget-wrap"><h1>Svømmehallens offentlige åbningstider og priser</h1><img src="'+hobroPricePoster+'"></div></body></html>';
function fake(page){
 return async (url)=>{const address=String(url);if(address===hobroHours)return new Response(page,{headers:{"content-type":"text/html"}});
  assert.equal(address,hobroPricePoster);return new Response(new Uint8Array([1,2,3]),{headers:{"content-type":"image/jpeg"}});
 };
}
test("Hobro tariff image is renewed only from its active public swim price page",async()=>{
 const data=await readHobroTariffPoster(hobroPricePoster,fake(markup));assert.deepEqual([...data],[1,2,3]);
 await assert.rejects(readHobroTariffPoster(hobroPricePoster,fake(markup.replace("<img","<img hidden"))));
 await assert.rejects(readHobroTariffPoster(hobroPricePoster,fake(markup.replace('<img src=', '<img srcset="alternate.jpg" src='))));
 await assert.rejects(readHobroTariffPoster(hobroPricePoster,fake(markup.replace(hobroPricePoster,"https://example.org/image.jpg"))));
 const id="dk-hobro-svoemmehal",r=nordicTicketReviews.get(id)[0],s={id,visit:{notes:[r.retiredPriceNote,"Keep independently sourced note"]}};
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T11:53:00Z"},true),true);
 assert.deepEqual(s.visit.notes,["Keep independently sourced note"]);
 assert.match(s.admission[0].terms[0],/3 og 15 år/);
});
test("Lem private rental, measured depth and width do not claim public admission or restamp lane proof",()=>{
 const id="dk-lem-svoemmebad",r=nordicTicketReviews.get(id)[0],s={id,sources:{},pools:[{name:"25 m bassin",kind:"lap",length:25,
   lanes:4,lanesSource:{url:"https://www.svomning.dk/haller/hallerne.php",checkedAt:"2026-12-07T22:48:28.115Z"},temperature:[33,34]}]};
 const geom=nordicPoolReviews.get(id).find(r=>r.geometryPrior),source={url:r.url,checkedAt:"2026-12-31T11:53:00Z"};
 assert.equal(recordNordicTicket(s,r,source,true),true);assert.match(s.admission[0].prices[0],/780 kr.*ekskl\. livredder/);
 assert.match(s.admission[0].terms[0],/ikke offentlig enkeltentré/);
 const lane=structuredClone(s.pools[0].lanesSource);
 assert.equal(recordNordicPoolReview(s,geom,source,true),true);assert.equal(s.pools[0].width,8);
 assert.deepEqual(s.pools[0].depth,[0.9,1.9]);assert.deepEqual(s.pools[0].lanesSource,lane);
 const independent=structuredClone(s);independent.pools[0].width=10;
 assert.equal(recordNordicPoolReview(independent,geom,source,true),false);
});
test("Vandvirke's 2026 price is never represented as 2027 and companion-card restriction is not accessibility",()=>{
 const id="dk-skanderborg-svoemmehal",r=nordicTicketReviews.get(id)[0],s={id};
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T11:53:00Z"},true),true);
 assert.match(s.admission[0].terms[0],/ikke oplysning om fysisk adgang/);
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T23:00:00Z"},true),false);
});

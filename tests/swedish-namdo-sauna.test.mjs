import {load} from "cheerio";
import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {namdoSeason,archipelagoSaunas as url} from "../scripts/namdo-sauna-season.mjs";
import {parseRegistered} from "../scripts/registered.mjs";
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
import {facilityThumbnails,gallery} from "../src/photos.ts";

const id="namdo-langvik-bastu", venue=venues.find(v=>v.id===id);
const html = `<head><link rel="canonical" href="${url}"><meta property="article:modified_time" content="2026-11-03T11:31:44+00:00"></head>
<main><div class="article__richtext"><p class="wp-block-sage-preamble">Våra bastur är nu stängda för säsongen. Tack för i år, och välkommen igen i april! I Möjaskärgården, på Träskö-Storö och på Nämdö finns Skärgårdsstiftelsens bastur som är öppna för allmänheten.</p>
<div class="wp-block-sage-emphasis"><p>Nämdö</p></div><ul><li><strong>Vilka öppettider har basturna?</strong><br>Våra bastur är nu stängda för säsongen och öppnar igen i april.</li></ul></div></main>`;
const run=(text,day)=>namdoSeason(load(text),{url},day);

test("Långvik's official seasonal closure expires before April without a made-up reopening date",()=>{
  const closure=run(html,"2026-12-13");
  assert.deepEqual([closure.from,closure.to],["2026-11-03","2027-03-31"]);
  assert.equal(run(html,"2027-04-01"),undefined);
  assert.equal(run(html,"2027-12-13"),undefined);
  assert.equal(run(html.replace("<p>Nämdö</p>","<p>Träskö-Storö</p>"),"2026-12-13"),undefined);
  assert.equal(run(html.replace("Våra bastur är nu stängda för säsongen och öppnar igen i april.","Vi öppnar snart."),"2026-12-13"),undefined);

  const facility=parseRegistered(venue,html,html,"2026-12-13","2026-12-13T04:30:01Z");
  const section=facility.sections[0];
  assert.equal(section.amenities.sauna.available,true);
  assert.deepEqual(section.hours,[]);
  assert.deepEqual(section.pools,[]);
  applyReviewedPhotos([facility],photos);
  assert.equal(facilityThumbnails([facility]).get(id)?.url,photos[id][0].url);
  assert.equal(gallery(facility)[0].license.name,"CC0 1.0");
});

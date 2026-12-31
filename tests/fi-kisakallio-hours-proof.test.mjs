import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaDocument,kisakallioScopedRoute} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {kisakallioHoursDocument} from "../scripts/fi-kisakallio-hours-proof.mjs";

const id="fi-rantasauna-lohja",review=saunaReviews.find(r=>r.id===id),url=review.url;
const season="https://kauppa.kolmekampusta.fi/tuote/kisakallion-talviuinnin-kausikortti/";
const card=(url,title,campus="Kisakallio")=>`<article class="ub-product-card"><a class="ub-product-card-link" href="${url}"><div class="ub-product-image-wrap"><img class="ub-product-image"><div class="ub-campus-badges"><span class="ub-campus-badge-label">${campus}</span></div></div><div class="ub-product-body"><h3 class="ub-product-title">${title}</h3><div class="ub-product-price">7 €</div></div></a></article>`;
const actual=card(url,"Avantouinti ja rantasauna (yleisövuorot)"),pass=card(season,"Kisakallion talviuinnin kausikortti");
const unrelated=card("https://example.test/other","Tennis course","Pajulahti");
const page=cards=>`<title>Rantasauna yleisövuorot Kisakalliossa | Kolme kampusta</title><link rel="canonical" href="${url}"><main><h1>Avantouinti ja rantasauna (yleisövuorot)</h1><div id="product-88195" class="product"><div class="woocommerce-tabs"><div id="tab-description"><h3>Yleisövuorot 3.10.2026 – 31.3.2027</h3><p>Tervetuloa nauttimaan kylmäuinnista 3.10.2026-28.3.2027 Kisakallion rantasaunoille.</p></div></div></div><div id="tk-storefront-1" class="hth-block-surface"><div class="ub-product-grid">${cards}</div></div></main><footer>Official contact</footer>`;
const html=page(actual+pass+unrelated);
const proof=saunaDocument(kisakallioHoursDocument(html,review),review).digest;
const route=kisakallioScopedRoute({...review,proof});
const source={url,checkedAt:"2026-12-31T19:24:00Z"};

test("only unrelated structurally valid catalog cards may change, all relevant dates and notices are pinned",()=>{
  const parsed=route.parse(html,source,id);
  const a=route.parse(page(unrelated.replace("Tennis course","A different sport")+pass+actual),source,id);
  assert.deepEqual(a,parsed);
  assert.equal(parsed.hours[0].validTo,"2027-03-28");
  assert.equal(hoursFor(parsed,parsed.hours[1],"2027-03-29","fi"),null);
  assert.equal(hoursFor(parsed,parsed.hours[1],"2027-03-31","fi"),null);
  assert.ok(parsed.hours.find(h=>h.kind==="entry").week.every(d=>d===null));
  assert.equal(parsed.admission,undefined);
  assert.throws(()=>route.parse(html.replace("Official contact","Kisakallion sauna suljettu"),source,id));
  assert.throws(()=>route.parse(html.replace("28.3.2027 Kisakallion","27.3.2027 Kisakallion"),source,id));
  assert.throws(()=>route.parse(html.replace('id="tab-description"','hidden id="tab-description"'),source,id));
  assert.throws(()=>route.parse(page(actual+pass+unrelated.replace("Tennis course","Sauna suljettu")),source,id));
  assert.throws(()=>route.parse(page(actual+unrelated),source,id));
  assert.throws(()=>route.parse(page(actual+pass+unrelated.replace("</a></article>","<p>Kisakallio closure</p></a></article>")),source,id));
});

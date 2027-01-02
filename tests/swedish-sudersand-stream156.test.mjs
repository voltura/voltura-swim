import test from "node:test";
import assert from "node:assert/strict";
import {sudersandVisibleArticle156,sudersandPoolUrl156,sudersandPoolCanonical156} from "../scripts/swedish-sudersand-stream156.mjs";
import {outdoorStandingRules153,outdoorStandingReceipts153,parseOutdoorStandingArticle153,parseOutdoorStandingAdmission153} from "../scripts/swedish-outdoor-standing-admission-153.mjs";
const title="Utomhuspooler & vattenrutschbana på Sudersand | Sudersand Resort";
const id="sudersands-utomhusbad",rule=outdoorStandingRules153[id],receipt=outdoorStandingReceipts153[id];
const html=content=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+sudersandPoolCanonical156+'"></head><body>'+content+'</body></html>';
test("Already visible content parses normally; unrelated hidden text is not included",()=>{
 const a=sudersandVisibleArticle156(html('<main><h1>Pool med vattenrutschbana</h1><p>Alla betalar.</p><div hidden>Gratis entré</div></main>'),sudersandPoolUrl156);
 assert.ok(a.text.includes("Alla betalar."));
 assert.ok(!a.text.includes("Gratis entré"));
 assert.throws(()=>sudersandVisibleArticle156(html('<main>Alla betalar.</main>'),"https://other.invalid"),/Wrong/);
 assert.throws(()=>sudersandVisibleArticle156(html('<main>Alla betalar.</main>').replace(title,"Other"),sudersandPoolUrl156),/identity/);
 assert.throws(()=>parseOutdoorStandingAdmission153(html('<main>Alla betalar.</main>'),rule,"2027-01-02"),/Changed/);
});
test("A loading screen plus arbitrary hidden content or fake React call is never evidence",()=>{
 const main='<main><template id="B:0"></template><p>Laddar...</p></main>';
 const fragment='<div hidden id="S:0"><p>Alla som vistas inom poolområdet behöver betala entré, även om man inte badar.</p></div>';
 for(const suffix of [fragment,fragment+'<script>$RC("B:0","S:0")</script>',
  fragment+'<script type="application/json">$RC("B:0","S:0")</script>',
  fragment+'<div hidden><script>$RC("B:0","S:0")</script></div>',
  fragment+fragment]){
  assert.throws(()=>sudersandVisibleArticle156(html(main+suffix),sudersandPoolUrl156),/Changed/);
 }
 assert.throws(()=>sudersandVisibleArticle156(html(main+fragment+'<script src="/other.js">$RC("B:0","S:0")</script>'),sudersandPoolUrl156),/Changed/);
});
test("Native exact reviewed Sudersand source records standing paid entry but no assumed new tariff",()=>{
 const a={canonical:receipt.canonical,title:receipt.title,digest:receipt.digest,text:receipt.proofs.join(" ")};
 const out=parseOutdoorStandingArticle153(a,rule,"2027-01-02");
 assert.ok(out.prices[0].includes("2027 års belopp ej bekräftat"));
 assert.ok(out.terms[0].includes("även den som inte badar"));
 assert.ok(out.terms[2].includes("aktuella belopp 2027 är inte bekräftade"));
 assert.throws(()=>parseOutdoorStandingArticle153({...a,text:a.text.replace("behöver betala entré","går in gratis")},rule,"2027-01-02"),/Changed/);
});

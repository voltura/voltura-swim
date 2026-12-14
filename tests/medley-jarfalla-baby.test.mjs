
import {jarfallabadetBabyCourse} from "../scripts/medley.mjs";
import test from "node:test";
import assert from "node:assert/strict";
const u="https://www.medley.se/jarfallabadet/babysimskola/";
const fixture='<link rel="canonical" href="'+u+'"><h1>Simskola för baby Järfällabadet</h1>'+
    '<div class="tab-panel" data-title="Babysimskola - steg 1"><h4>Babysimskola - steg 1</h4><p>Ålder: Från ca 3-11 månader, med läkt navel.</p>'+
    '<medley-product-search enable-event-search="true" event-search-name="*babysimskola steg 1*"></medley-product-search></div>';
test("Järfällabadet verifies its local baby swimming offer, not sibling or general course copy",()=>{
    assert.equal(jarfallabadetBabyCourse(fixture),true);
    assert.equal(jarfallabadetBabyCourse(fixture.replace("Järfällabadet","Täby simhall")),false);
    assert.equal(jarfallabadetBabyCourse(fixture.replace("jarfallabadet","taby-simhall")),false);
    assert.equal(jarfallabadetBabyCourse(fixture.replace("enable-event-search","disable-event-search")),false);
});

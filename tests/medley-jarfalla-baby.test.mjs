
import {collectMedleyBabyCourse, jarfallabadetBabyCourse, medleyBabyCourse} from "../scripts/medley.mjs";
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

test("Medley's shared baby course rule verifies each indoor location and preserves prior proof on failure", async () => {
    const ids = [["lidingo-simhall","Lidingö Simhall"], ["ljungsbro-fritidscenter","Ljungsbro Fritidscenter"],
      ["logarangsbadet","Lögarängsbadet"], ["abybadet","Åbybadet"], ["goco","GoCo Active"], ["nackenbadet","Näckenbadet"]];
    const stamp = "2026-12-16T14:00:00Z";
    const trySource = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };
    for (const [id, name] of ids) {
      const url = u.replace("jarfallabadet",id);
      const html = fixture.replace(u,url).replace("Järfällabadet",name);
      assert.equal(medleyBabyCourse(html,id),true);
      assert.equal(medleyBabyCourse(html.replace("*babysimskola steg 1*","*simskola*"),id),false);
      assert.equal(medleyBabyCourse(html,"unreviewed"),false);
      const section = { id:"medley-"+id, amenities:{}, visit:{links:[]}, hours:[] };
      await collectMedleyBabyCourse(id, section, undefined, async address => {
        assert.equal(address,url); return html;
      }, trySource, stamp);
      assert.deepEqual(section.amenities.babysim,{available:true,source:{url,checkedAt:stamp}});
      assert.deepEqual(section.hours,[]);
      const later = { id:section.id, amenities:{}, visit:{links:[]} };
      await collectMedleyBabyCourse(id,later,section,async()=>fixture,trySource,"2026-12-17T14:00:00Z");
      assert.deepEqual(later.amenities,section.amenities);
      assert.deepEqual(later.visit,section.visit);
      const outdoor = { id:section.id+"-utomhusbad", amenities:{}, visit:{links:[]} };
      await collectMedleyBabyCourse(id,outdoor,undefined,async()=>assert.fail("no outdoor course fetch"),trySource,stamp);
      assert.deepEqual(outdoor.amenities,{});
    }
});

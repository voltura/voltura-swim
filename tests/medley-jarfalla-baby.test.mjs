
import {collectMedleyBabyCourse, jarfallabadetBabyCourse, medleyBabyCourse, medleyBabyInventoryUrl} from "../scripts/medley.mjs";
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

test("Medley requires an upcoming exact-venue offer and retains only verified evidence on failure", async () => {
    const ids = [["hjortensbergsbadet","Hjortenbergsbadet",8342], ["logarangsbadet","Lögarängsbadet",13307],
      ["tinnerbacksbadet","Tinnerbäcksbadet",1543]];
    const stamp = "2026-12-16T14:00:00Z";
    const trySource = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };
    for (const [id, name, key] of ids) {
      const url = u.replace("jarfallabadet",id);
      const inventory = medleyBabyInventoryUrl(id);
      const html = fixture.replace(u,url).replace("Järfällabadet",name) +
        `<script>const facility = ${JSON.stringify({id:42,key,title:name,slug:id})}; window.currentFacility = facility;</script>`;
      assert.equal(medleyBabyCourse(html,id),true);
      assert.equal(medleyBabyCourse(html.replace("*babysimskola steg 1*","*simskola*"),id),false);
      assert.equal(medleyBabyCourse(html.replace('"key":'+key,'"key":9999'),id),false);
      assert.equal(medleyBabyCourse(html,"unreviewed"),false);
      const section = { id:"medley-"+id, amenities:{}, visit:{links:[]}, hours:[] };
      const events = [[{ businessUnit:{id:key},name:"Babysimskola steg 1",events:[
        {name:"Babysimskola steg 1, 8 ggr",duration:{start:"2027-01-11T00:00:00"}},
      ]}]];
      await collectMedleyBabyCourse(id, section, undefined, async (address,type) => {
        if (address===url) return html;
        assert.equal(address,inventory); assert.equal(type,"json"); return events;
      }, trySource, stamp, "2026-12-16");
      assert.deepEqual(section.amenities.babysim,{available:true,source:{url:inventory,checkedAt:stamp}});
      assert.deepEqual(section.hours,[]);
      const later = { id:section.id, amenities:{}, visit:{links:[]} };
      await collectMedleyBabyCourse(id,later,section,async()=>fixture,trySource,"2026-12-17T14:00:00Z");
      assert.deepEqual(later.amenities,section.amenities);
      assert.deepEqual(later.visit,section.visit);
      const empty = {id:section.id,amenities:{},visit:{links:[]}};
      await collectMedleyBabyCourse(id,empty,section,async address => address===url?html:[[]],
        trySource,"2026-12-17T14:00:00Z");
      assert.deepEqual(empty.amenities.babysim,
        {available:null,source:{url:inventory,checkedAt:"2026-12-17T14:00:00Z"}});
      const independent = { available: true, source: { url: "https://example.se/courses", checkedAt: stamp } };
      const lastKnown = { id: section.id, amenities: { babysim: independent }, visit: { links: [] } };
      for (const fetch of [async address => address === url ? html : [[]], async () => { throw Error("offline"); }]) {
        const next = { id: section.id, amenities: {}, visit: { links: [] } };
        await collectMedleyBabyCourse(id, next, lastKnown, fetch, trySource, "2026-12-17T14:00:00Z");
        assert.deepEqual(next.amenities.babysim, independent);
      }
      const cached = {id:section.id,amenities:{},visit:{links:[]}};
      await collectMedleyBabyCourse(id,cached,section,async()=>assert.fail("no repeat in the day"),trySource,"2026-12-16T15:00:00Z");
      assert.deepEqual(cached.amenities,section.amenities);
      const outdoor = { id:section.id+"-utomhusbad", amenities:{}, visit:{links:[]} };
      await collectMedleyBabyCourse(id,outdoor,undefined,async()=>assert.fail("no outdoor course fetch"),trySource,stamp);
      assert.deepEqual(outdoor.amenities,{});
    }
    for (const id of ["lidingo-simhall","solna-simhall","ljungsbro-fritidscenter","abybadet","svedenbadet"]) {
      assert.equal(medleyBabyInventoryUrl(id),undefined);
    }
});

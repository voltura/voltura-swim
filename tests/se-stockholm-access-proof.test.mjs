import assert from "node:assert/strict";
import test from "node:test";
import rules from "../data/accessibility-sources.json" with { type: "json" };
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";

const names = { "farsta-simhall": "Farsta simhall", "hogdalens-simhall": "Högdalens simhall", husbybadet: "Husbybadet" };
const initial = id => ({ id, amenities: { accessible: { available: true } }, hours: [{ label: "Leave existing hours unchanged" }] });
const snapshot = "2026-12-11T22:15:00Z";
const html = (name, facts) => "<main><h1>"+name+"</h1><div class='accordion-item__body'><h3>Mer om tillgängligheten</h3><ul>"+
  facts.map(f=>"<li>"+f+"</li>").join("")+"</ul></div></main>";
const standard = ["Flexomklädningsrum","Duschstol på hjul","Lyft till bassängerna","Duschstol utan hjul"];
const husby = ["Flexomklädningsrum","Duschstol på hjul","Lyft till stora bassängen","Mobil lyft","Duschstol/pall utan hjul","Tillgängligt gym"];
const refresh = (s, page, prior = new Map(), stamp = snapshot) =>
  refreshReviewedAccessibility([{name:names[s.id],sections:[s]}],rules,prior,async()=>page,
    async(_,run)=>page ? run() : undefined,stamp);

test("Stockholm names the hall before applying scope-specific lift and changing-room proof",async()=>{
  for (const [id,name] of Object.entries(names)) {
    const s=initial(id), facts=id==="husbybadet"?husby:standard;
    const good=html(name,facts);
    await refresh(s,good);
    assert.deepEqual(s.amenities.accessible,{available:true,source:{url:rules[id].url,checkedAt:snapshot}});
    assert.deepEqual(s.hours,initial(id).hours);
    if(id==="husbybadet")assert.match(s.visit.notes.join(" "),/stora bassängen.*mobil lyft/iu);
    else assert.doesNotMatch(s.visit.notes.join(" "),/stora bassängen|varje bassäng|gym/iu);
    const wrong=initial(id), changed=initial(id), held=initial(id);
    await refresh(wrong,html("En annan simhall",facts));
    await refresh(changed,html(name,facts.filter(f=>!f.includes("Lyft till"))));
    await refresh(held,"",new Map([[id,s]]),"2026-12-12T08:00:00Z");
    assert.deepEqual(wrong.amenities,initial(id).amenities);
    assert.deepEqual(changed.amenities,initial(id).amenities);
    assert.equal(wrong.visit,undefined);assert.equal(changed.visit,undefined);
    assert.deepEqual(held.amenities,s.amenities);assert.deepEqual(held.visit,s.visit);
  }
});

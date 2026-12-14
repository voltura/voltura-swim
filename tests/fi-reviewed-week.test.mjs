import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";

test("Finnish seed and existing Valkeala snapshots keep the weekend break and pool cutoffs",()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  const find=id=>seed.facilities.flatMap(f=>f.sections).find(s=>s.id===id);
  const sauna=find("fi-valkealatalon-rantasauna");
  const section=structuredClone(sauna);
  for (const i of [5,6]) {
    assert.deepEqual(sauna.hours[0].week[i],[{start:780,end:1050},{start:1080,end:1230}]);
    section.hours[0].week[i]=[{start:780,end:1230}];
  }
  const candidate={market:"fi",facilities:[{id:"fi-valkealatalon-uimahalli",sections:[section]}]};
  applyReviewedSections(candidate,seed,"2026-12-14T06:00:00Z");
  assert.deepEqual(section.hours,sauna.hours);
  assert.deepEqual(find("fi-vesimaailma-louhi").hours.map(h=>[h.kind,h.week[0][0].end]),[["swim",1170],["entry",1140]]);
  assert.deepEqual(find("fi-ylojarven-urheilutalon-uimahalli").hours.map(h=>h.kind),["swim","entry"]);
});

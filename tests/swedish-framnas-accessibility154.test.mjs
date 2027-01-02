import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";

test("Framnäs municipal inventory verifies adapted toilet but does not promise step-free pool access", async () => {
  const rules = JSON.parse(await readFile(new URL("../data/accessibility-sources.json", import.meta.url), "utf8"));
  const rule = rules.framnasbadet;
  const stamp = "2027-01-02T11:19:00Z";
  const texts = ["Fri dörrbredd: 88 cm Armstöd: vänster och höger sida",
    "Trappa för att komma i och ur bassäng: ja Personlyft: saknas"];
  async function refresh(panels, prior) {
    const section = { id: "framnasbadet", amenities: {}, visit: { notes: ["Original note"], links: [] } };
    const other = {id: "other", amenities: {}};
    await refreshReviewedAccessibility([{name:"Framnäsbadet",sections:[section,other]}],rules,
      new Map(prior ? [[section.id,prior]] : []), async()=>"",
      async(_label,fn)=>{try{return await fn()}catch{return undefined}},stamp,
      async(url,_html,paths)=>{assert.equal(url,rule.url);assert.deepEqual(paths,[["Rullstolstoalett (RWC) - Dam"],["Bassäng"]]);if(!panels)throw new Error("Unavailable");return panels});
    assert.deepEqual(other.amenities,{});
    return section;
  }
  const exact=await refresh(texts);
  assert.deepEqual(exact.amenities.accessible,{available:true,source:{url:rule.url,checkedAt:stamp}});
  assert.match(exact.visit.notes[1],/saknar personlyft.*inte stegfri tillgång till alla bassänger/u);
  assert.deepEqual(await refresh(null,exact),exact);
  assert.deepEqual((await refresh([texts[0],texts[1].replace("saknas","mobil")])).amenities,{});
});

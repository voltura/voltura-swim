import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const id = "almunge-simhall";
const category = (index, description, amount) => '<div><h5>Priskategori ' + index + '</h5><p>' + description + '</p></div><ul><li>' + amount + ' kr/timme</li></ul>';
const privateCategory = "Gäller för privatpersoner, företag och föreningar utanför kommunen.";
const page = '<main><p>Priserna är utan moms, om inget annat anges.</p><div><h4>Almunge simhall</h4>' +
  category(1, "Föreningar", 439) + category(2, "Skolor", 593) + category(3, privateCategory, 717) +
  '<h4>Annat bad</h4>' + category(3, privateCategory, 717) + '</div></main>';
async function prices(html = page) {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => {
    assert.equal(url, "https://www.uppsala.se/kultur-idrott-fritid/boka/prislista/"); return html;
  }, async (_key, run) => { try { return await run(); } catch { return undefined; } }, "2026-12-31T12:00:00Z", "2026-12-31");
  return section.admission?.flatMap(a => a.prices) ?? [];
}
test("Almunge uses its specifically labelled private pool-rental fee, including VAT basis", async () => {
  assert.deepEqual(await prices(), ["Privat bassänghyra – 717 kr/timme (exkl. moms)"]);
  assert.deepEqual(await prices(page.replace("Almunge simhall", "Annat bad")), []);
  assert.deepEqual(await prices(page.replace(privateCategory, "Endast föreningar.")), []);
  assert.deepEqual(await prices(page.replace("Priserna är utan moms", "Priserna är med moms")), []);
  assert.deepEqual(await prices(page.replace("717 kr/timme", "718 kr/timme")), []);
});

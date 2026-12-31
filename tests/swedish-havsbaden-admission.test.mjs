import test from "node:test";
import assert from "node:assert/strict";
import { parseHavsbadenAdmission } from "../scripts/havsbaden-admission.mjs";
import { hotelSpaBrowserSource, havsbadenSpaUrl } from "../scripts/hotel-spa-browser-source.mjs";

const tier = (label, amount) => '<div><span>' + label + '</span><span>fr. ' + amount + ' kr / person</span></div>';
const card = (name, weekday, weekend, note, children = "") => '<article><div><h3>' + name + '</h3><ul><li>Spaentré hela dagen</li>' + children +
  '</ul><div class="space-y-1">' + tier("Vardagar", weekday) + tier("Helger", weekend) + '<p>' + note + '</p></div></div></article>';
const family = card("Dagspa", 495, 695, "Barn 5–15 år: halva priset. Barn 0–4 år: 195 kr. Helgpriser gäller även röda dagar och aftnar.",
  "<li>Barn 5–15 år: halva priset (kl 13–17)</li><li>Barn 0–4 år: 195 kr (kl 13–17)</li>");
const sand = card("Dagspa Sand", 650, 895, "Röda dagar samt aftnar 979 kr/person med brunch efter säsong (gäller även julbrunch).");
const gold = card("Dagspa Guldkorn", "1 295", "1 595", "Bokas via mail.");
const page = '<html><head><title>Spa i Grisslehamn | Hotell Havsbaden Spa</title><link rel="canonical" href="' + havsbadenSpaUrl + '"></head><body>' + family + sand + gold + '</body></html>';
const parse = html => parseHavsbadenAdmission(html, { url: havsbadenSpaUrl });
test("Havsbaden admission keeps named day-use package, weekday/weekend, child and holiday brunch prices separate", () => {
  const values = parse(page);
  assert.equal(values.prices.length, 8);
  assert.deepEqual(values.prices.slice(0, 3), [
    "Dagspa, vardagar – fr. 495 kr / person", "Dagspa, helger – fr. 695 kr / person", "Dagspa, barn 0–4 år – 195 kr (kl. 13–17)",
  ]);
  assert.equal(values.prices[5], "Dagspa Sand, röda dagar och aftnar med brunch – 979 kr/person");
  assert.equal(values.prices[7], "Dagspa Guldkorn, helger – fr. 1 595 kr / person");
  assert.throws(() => parse(page.replace(family, family + family)), /unique/);
  assert.throws(() => parse(page.replace("<article>", "<article hidden>")), /unique/);
  assert.throws(() => parse(page.replace("Barn 5–15 år: halva priset (kl 13–17)", "Barn 0–15 år: halva priset")), /child/);
  assert.throws(() => parse(page.replace("Spaentré hela dagen", "Övernattning")), /day-entry/);
  assert.throws(() => parse(page.replace(havsbadenSpaUrl, havsbadenSpaUrl + "/other")), /Unexpected/);
});
test("Havsbaden rendering uses only exact empty official application shell and reviewed read-only routes", async () => {
  const shell = '<html><head><title>Hotell Havsbaden | Spahotell nära Stockholm i Roslagen</title><script type="module" src="/assets/app.js"></script></head><body><div id="root"></div></body></html>';
  let called = 0;
  const read = async (url, source) => {
    called++;
    assert.equal(url, havsbadenSpaUrl);
    assert.equal(source.marker, "article h3");
    assert.equal(source.title, "Dagspa Sand");
    assert.equal(source.contentApis.length, 5);
    assert.ok(source.contentApis.every(api => api.endsWith("/spa_packages") || /\/(site_content|page_visibility|theme_settings|seo_metadata)$/u.test(api)));
    return page;
  };
  assert.equal(await hotelSpaBrowserSource(havsbadenSpaUrl, shell, read), page);
  assert.equal(hotelSpaBrowserSource(havsbadenSpaUrl, shell.replace("i Roslagen", "annat"), read), undefined);
  assert.equal(hotelSpaBrowserSource(havsbadenSpaUrl + "/other", shell, read), undefined);
  assert.equal(hotelSpaBrowserSource(havsbadenSpaUrl, shell.replace("</div>", "Underhåll</div>"), read), undefined);
  assert.equal(called, 1);
});

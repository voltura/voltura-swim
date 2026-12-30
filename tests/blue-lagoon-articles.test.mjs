import assert from "node:assert/strict";
import test from "node:test";
import { blueLagoonFallback, fetchIcelandicArticle } from "../scripts/blue-lagoon-articles.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import catalogue from "../public/pilots/is/catalog.v1.json" with { type: "json" };

const children = "https://support.bluelagoon.com/hc/en-us/articles/360005869277-Children-and-the-Blue-Lagoon";
const retreat = "https://support.bluelagoon.com/hc/en-us/articles/360006000897-What-is-the-minimum-age-for-using-the-Retreat-Spa";

test("only the two Blue Lagoon public admission articles can use Chromium on the observed rejection", async () => {
  const calls = [];
  const read = url => calls.push(url);
  for (const url of [children, retreat]) {
    const fetchImpl = async () => new Response("<html>Document</html>", { headers: { "content-type": "text/html" } });
    assert.equal(await fetchIcelandicArticle(url, { fetchImpl }), "<html>Document</html>");
    await assert.rejects(fetchIcelandicArticle(url, { fetchImpl: async () => new Response("", { status: 403 }) }), /HTTP 403/);
    blueLagoonFallback(url, { status: 403 }, read);
    for (const status of [404, 429, 500, undefined]) assert.equal(blueLagoonFallback(url, { status }, read), undefined);
  }
  for (const url of [children + "?view=embed", retreat.replace("https:", "http:"),
    "https://www.bluelagoon.com/legal/safety-standards"]) {
    assert.equal(blueLagoonFallback(url, { status: 403 }, read), undefined);
  }
  assert.deepEqual(calls, [children, retreat]);
});

test("Blue Lagoon and Retreat have separate age rules and cannot inherit each other's confirmation", () => {
  const checkedAt = "2026-12-31T14:00:00Z";
  const f = structuredClone(catalogue.facilities.find(i => i.id === "is-blue-lagoon"));
  const plan = nordicReviewedArticles("is", f, checkedAt, true);
  for (const [sectionId, url, expected] of [["is-blue-lagoon", children, /two years/],
    ["is-blue-lagoon-retreat-spa", retreat, /12 years/]]) {
    const page = plan.find(p => p.url === url);
    assert.equal(page.sectionId, sectionId);
    assert.match(page.rules[0].amenities.babysim, expected);
    assert.deepEqual(page.rules[0].absent, ["babysim"]);
    const original = structuredClone(f);
    for (const section of f.sections) {
      assert.throws(() => applyNordicReviewedArticle(page, section, "<title>Age</title><article>Updated age rule</article>", checkedAt));
    }
    assert.deepEqual(f, original);
  }
});

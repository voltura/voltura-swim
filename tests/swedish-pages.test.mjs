import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/data/catalog.v1.json" with { type: "json" };
import { matchesSwedishPages, publishedSweden } from "../scripts/swedish-pages.mjs";

test("Pages pins the published Swedish catalogue and rejects a different release or inventory", async () => {
  const { generatedAt } = seed;
  const release = "20261220T221136353Z";
  const pointer = { version: 1, release, generatedAt };
  const index = { version: 1, generatedAt, ids: seed.facilities.map(({ id }) => id).sort() };
  const data = "https://voltura.se/swim/data/";
  const root = data + "releases/" + release + "/";
  const files = new Map([[data + "current.v1.json", pointer], [root + "facility-ids.v1.json", index],
    [root + "catalog.v1.json", seed]]);
  const request = async url => {
    assert.ok(files.has(url));
    return Response.json(files.get(url), { headers: {
      "access-control-allow-origin": "https://swim.voltura.se",
      "cache-control": url.startsWith(root) ? "immutable" : "no-cache",
    } });
  };
  assert.equal((await publishedSweden(request)).facilities.length, seed.facilities.length);
  index.ids.pop();
  await assert.rejects(publishedSweden(request), /disagree/u);
  index.generatedAt = "2020-01-01T00:00:00Z";
  await assert.rejects(publishedSweden(request), /facility index/u);
  pointer.release = "../bad";
  await assert.rejects(publishedSweden(request), /release pointer/u);
});

test("a new facility needs both localized URLs and unrelated markets do not count", () => {
  const catalogue = { facilities: [{ id: "palsjobaden" }] };
  const locations = ["https://swim.voltura.se/fi/bad/other/", "https://swim.voltura.se/bad/palsjobaden/"];
  assert.equal(matchesSwedishPages(catalogue, locations), false);
  locations.push("https://swim.voltura.se/sv/bad/palsjobaden/");
  assert.ok(matchesSwedishPages(catalogue, locations));
  catalogue.facilities.push({ id: "new-venue" });
  assert.equal(matchesSwedishPages(catalogue, locations), false);
});

import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const copy = await readdir(new URL("../data/catalogue-localized/", import.meta.url));
for (const file of ["registered-venues.json", "catalogue-english.json", "babysim.json", ...copy.map(name => "catalogue-localized/" + name)]) {
  test(file + " has unique keys within each JSON object", async () => {
    const text = await readFile(new URL("../data/" + file, import.meta.url), "utf8");
    JSON.parse(text);
    const containers = [];
    for (const token of text.matchAll(/"(?:\\.|[^"\\])*"\s*(:)?|[{}[\]]/gu)) {
      const first = token[0][0];
      if (first === "{") containers.push(new Set());
      if (first === "[") containers.push(null);
      if (first === "}" || first === "]") containers.pop();
      if (!token[1]) continue;
      const keys = containers.at(-1);
      const key = JSON.parse(token[0].slice(0, -1));
      assert(!keys.has(key), "Duplicate " + JSON.stringify(key) + " at character " + token.index);
      keys.add(key);
    }
  });
}

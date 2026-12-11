import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const root = new URL("../", import.meta.url);
// Captured pages can contain unrelated provider credentials. Keep this
// check on raw fixture bytes, including page captures stored as gzip.
const googleApiKey = /AIza[A-Za-z0-9_-]{35}/u;

test("saved source fixtures do not contain Google API keys", async () => {
  const fixtures = execFileSync("git", ["ls-files", "-z", "--", "tests/fixtures"], {
    cwd: fileURLToPath(root), encoding: "utf8",
  }).split("\0").filter(Boolean);
  assert.ok(fixtures.length > 0, "No tracked source fixtures were checked");
  const matches = [];
  for (const fixture of fixtures) {
    const data = await readFile(new URL(fixture, root));
    const contents = data[0] === 0x1f && data[1] === 0x8b ? gunzipSync(data) : data;
    if (googleApiKey.test(contents.toString("utf8"))) matches.push(fixture);
  }
  assert.deepEqual(matches, [], "Remove credential values from these fixtures before committing");
});


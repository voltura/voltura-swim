import { poolStatistics } from "../../src/pool-statistics.ts";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isCatalogSnapshot } from "../../scripts/catalog-snapshot.mjs";

const directory = process.argv[2];
const catalogue = JSON.parse(await readFile(join(directory, "catalog.v1.json"), "utf8"));
if (!isCatalogSnapshot(catalogue)) throw new Error("Invalid release catalogue");
const ids = catalogue.facilities.map(({ id }) => id).sort();
if (ids.some(id => !/^[a-z0-9][a-z0-9-]{0,99}$/u.test(id)) || new Set(ids).size !== ids.length) {
  throw new Error("Invalid or duplicate facility ID");
}
await writeFile(join(directory, "facility-ids.v1.json"), JSON.stringify({
  version: 1, generatedAt: catalogue.generatedAt, ids, statistics: poolStatistics(catalogue.facilities),
}));
console.log(`Validated ${ids.length} facility IDs for ${catalogue.generatedAt}`);

import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { join } from "node:path";
import { collectionHealth } from "./collection-health.mjs";
import { markets } from "../src/markets.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

import { dashboard } from "./collection-dashboard-view.mjs";
import { matchReceipts, journalReceipts } from "./collection-receipts.mjs";
import { text } from "node:stream/consumers";
import { applyFollowups } from "./collection-followup.mjs";
import { discovery } from "./collection-discovery.mjs";

const server = process.env.SWIM_LOCAL_DASHBOARD === "1";
const args = process.argv.slice(2);
const option = key => args.find(v => v.startsWith("--" + key + "="))?.split("=")[1];
const market = option("market");
const live = args.includes("--live");
const capture = args.includes("--capture");
const db = option("history");
if ((market && !Object.hasOwn(markets, market)) || (db && live) || (capture && !live) || args.some(v =>
  !/^--(market|history|at|previous)=.+$/u.test(v) && !["--live","--capture"].includes(v))) throw Error("Invalid collection audit arguments");
const now = new Date(option("at") ?? Date.now());
const directory = "reports/collection-" + (server ? "dashboard" : db ? "history" : live ? "live" : "seed") + (market ? "-" + market : "");
const json = async path => JSON.parse(await readFile(path, "utf8"));
const readLive = async url => {
  for (let n = 0; n < 3; n++) {
    await wait(n ? 4000 * n : 1200);
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "error", cache: "no-store" });
    if (response.ok) return response.json();
    await response.body?.cancel();
    if (![429, 503].includes(response.status)) throw Error(url + " HTTP " + response.status);
    if (n === 2) throw Error(url + " HTTP " + response.status);
  }
};
async function published(code) {
  const root = "https://voltura.se/swim/data/" + (code === "se" ? "" : code + "/");
  const p = await readLive(root + "current.v1.json");
  if (p.version !== 1 || !/^\d{8}T\d{9}Z$/u.test(p.release)) throw Error("Invalid pointer " + code);
  const c = await readLive(root + "releases/" + p.release + "/catalog.v1.json");
  if (c.generatedAt !== p.generatedAt) throw Error("Release mismatch " + code);
  return { catalogue: c, release: p.release, publishedAt: p.publishedAt };
}
const results = [];
const captured = new Map();
const baseline = option("previous") ? await json(join(option("previous"),"summary.json")).catch(error => {
  if (error.code === "ENOENT") return [];
  throw error;
}) : [];
if (db) {
  const { history } = await import("./collection-history.mjs");
  const h = history(db);
  results.push({ ...h, summary: h.runs[0] });
} else for (const code of market ? [market] : Object.keys(markets)) {
  const path = code === "se" ? "public/data/catalog.v1.json" : "public/pilots/" + code + "/catalog.v1.json";
  const publication = live ? await published(code) : null;
  const c = publication?.catalogue ?? await json(path);
  const previous = option("previous") ? await json(join(option("previous"), code + ".json")) : undefined;
  for (const item of [c, previous].filter(Boolean)) {
    if (!isCatalogue(item) || (item.market ?? "se") !== code) throw Error("Invalid catalogue for " + code);
  }
  const report = await collectionHealth(c, now, previous);
  const prior = baseline.find(s => s.market === code);
  if (prior && prior.generatedAt === previous.generatedAt) {
    const unassigned = new Set(prior.hoursWithoutRoute);
    report.summary.newHoursWithoutRoute = report.summary.hoursWithoutRoute.filter(id => !unassigned.has(id));
  }
  if (capture) captured.set(code, c);
  report.discovery = discovery(c, report.registry);
  if (publication) {
    report.summary.release = publication.release;
    report.summary.publishedAt = publication.publishedAt;
  }
  report.summary.compared = Boolean(previous);
  results.push(report);
}
if (server && live) {
  const receipts = journalReceipts(await text(process.stdin));
  for (const result of results) {
    result.receipts = matchReceipts(result, receipts);
    await applyFollowups(result.queue, now);
  }
}
await mkdir(directory, { recursive: true });
const out = (name, data) => writeFile(join(directory, name), data, { mode: 0o600 });
const summaries = results.map(r => r.summary);
if (capture) {
  const root = "reports/collection-snapshots";
  await mkdir(root, {recursive:true});
  const destination = await mkdtemp(join(root, new Date().toISOString().replace(/[:.]/gu,"-") + "-"));
  for (const [code,catalogue] of captured) {
    await writeFile(join(destination, code + ".json"), JSON.stringify(catalogue), {mode:0o600});
  }
  await writeFile(join(destination,"summary.json"),JSON.stringify(summaries,null,2),{mode:0o600});
  console.log("Compare with --previous=" + destination);
}
console.table(summaries.map(s => ({ market: s.market, facilities: s.facilities, unknown: s.statuses.unconfirmed ?? 0,
  gained: s.compared || db ? s.gained.length : null, lost: s.compared || db ? s.lost.length : null, unassigned: s.hoursWithoutRoute.length, newUnassigned: s.newHoursWithoutRoute.length, checked: s.at })));
for (const s of summaries) {
  if (s.newHoursWithoutRoute.length) console.warn(s.market, "New timetables to classify", s.newHoursWithoutRoute.join(", "));
}
const queue = results.flatMap(r => r.queue).sort((a,b) =>
  Number(Boolean(a.deferredUntil)) - Number(Boolean(b.deferredUntil)) || a.priority - b.priority);
await out("summary.json", JSON.stringify(summaries, null, 2));
await out("registry.json", JSON.stringify(results.flatMap(r => r.registry)));
await out("queue.json", JSON.stringify(queue));
if (!db) await out("discovery.json", JSON.stringify(results.flatMap(r=>r.discovery)));
if (db) await out("history.json", JSON.stringify({ runs: results[0].runs, downloads: results[0].downloads, repeated: results[0].repeated }));
if (server) await out("history.json", JSON.stringify(results.flatMap(r => r.receipts)));
await out("index.html", dashboard(results, {live, db, server}));
console.log(directory + "/index.html");

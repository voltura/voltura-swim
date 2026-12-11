import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { collectionHealth } from "./collection-health.mjs";
import { readReceipt, receiptPrefix } from "./collection-receipts.mjs";
import { sourceChecks } from "./source-response.mjs";

// A transport result does not assert that a timetable or field parsed.
const checks = new Map();
if (process.env.STATE_DIRECTORY && process.env.SWIM_MARKET) {
  sourceChecks.subscribe(({ key, status, ok }) => {
    if (checks.size < 10000 || checks.has(key)) checks.set(key, { status, ok, at: new Date().toISOString() });
  });
}

// Keep only the latest full registry, plus 30 days of small run summaries,
// changes and diagnostics. All data stays outside upload and snapshot paths.
export function storeRun(path, { summary, registry, queue }, diagnostics, outcomes = checks) {
  const db = new DatabaseSync(path, { timeout: 1500 });
  try {
    db.exec(`BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, at TEXT NOT NULL, summary TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS latest(id INTEGER PRIMARY KEY, registry TEXT NOT NULL, queue TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS failures(run INTEGER REFERENCES runs(id) ON DELETE CASCADE,
        message TEXT NOT NULL, PRIMARY KEY(run,message));
      CREATE TABLE IF NOT EXISTS downloads(url TEXT PRIMARY KEY, attempted TEXT NOT NULL, result TEXT NOT NULL,
        last_ok TEXT, consecutive_failures INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS outcomes(run INTEGER PRIMARY KEY REFERENCES runs(id) ON DELETE CASCADE,
        attempted INTEGER, failed INTEGER, recovered INTEGER, diagnostics INTEGER, hours INTEGER);
      CREATE TABLE IF NOT EXISTS field_changes(run INTEGER REFERENCES runs(id) ON DELETE CASCADE,
        section TEXT, field TEXT, prior TEXT, current TEXT, PRIMARY KEY(run,section,field));
      CREATE TABLE IF NOT EXISTS changes(run INTEGER REFERENCES runs(id) ON DELETE CASCADE,
        section TEXT NOT NULL, before_status TEXT, after_status TEXT NOT NULL, reason TEXT);
      CREATE INDEX IF NOT EXISTS changed_run ON changes(run);`);
    if (!db.prepare("PRAGMA table_info(downloads)").all().some(column => column.name === "last_run")) {
      db.exec("ALTER TABLE downloads ADD COLUMN last_run INTEGER");
    }
    const old = JSON.parse(db.prepare("SELECT registry FROM latest WHERE id=1").get()?.registry ?? "[]");
    const prior = new Map(old.map(s => [s.section, s]));
    const run = db.prepare("INSERT INTO runs(at,summary) VALUES (?,?)").run(summary.at, JSON.stringify(summary)).lastInsertRowid;
    const change = db.prepare("INSERT INTO changes VALUES (?,?,?,?,?)");
    const changed = db.prepare("INSERT INTO field_changes VALUES (?,?,?,?,?)");
    let hours = 0;
    for (const row of registry) {
      const last = prior.get(row.section);
      if (row.evidence.hours.checkedAt === summary.at) hours++;
      for (const [field, value] of Object.entries(row.evidence)) {
        const before = last?.evidence[field];
        if (before && (before.known !== value.known || before.available !== value.available ||
            before.url !== value.url || before.mode !== value.mode)) {
          changed.run(run,row.section,field,JSON.stringify(before),JSON.stringify(value));
        }
      }
      if (last?.status !== row.status || last?.reason !== row.reason) {
        change.run(run, row.section, last?.status ?? null, row.status, row.reason ?? null);
      }
    }
    const priorFailures = new Set(db.prepare("SELECT url FROM downloads WHERE consecutive_failures > 0").all().map(row => row.url));
    let recovered = 0, failed = 0;
    const update = db.prepare(`INSERT INTO downloads VALUES (?,?,?,?,?,?) ON CONFLICT(url) DO UPDATE SET
      last_run=excluded.last_run,
      attempted=excluded.attempted, result=excluded.result, last_ok=coalesce(excluded.last_ok, downloads.last_ok),
      consecutive_failures=CASE WHEN excluded.consecutive_failures=0 THEN 0 ELSE downloads.consecutive_failures+1 END`);
    for (const [url, outcome] of outcomes) {
      if (!outcome.ok) failed++;
      else if (priorFailures.has(url)) recovered++;
      update.run(url, outcome.at, String(outcome.status), outcome.ok ? outcome.at : null, outcome.ok ? 0 : 1, run);
    }
    db.prepare("INSERT INTO outcomes VALUES (?,?,?,?,?,?)").run(run, outcomes.size, failed, recovered, diagnostics.length, hours);
    const fail = db.prepare("INSERT OR IGNORE INTO failures VALUES (?,?)");
    for (const message of diagnostics.slice(0, 2000)) fail.run(run, message.slice(0, 1500));
    db.prepare("INSERT OR REPLACE INTO latest VALUES (1,?,?)").run(JSON.stringify(registry), JSON.stringify(queue));
    const cutoff = new Date(Date.parse(summary.at) - 30 * 86400000).toISOString();
    db.prepare("DELETE FROM runs WHERE at < ?").run(cutoff);
    db.prepare("DELETE FROM downloads WHERE attempted < ?").run(cutoff);
    db.exec("COMMIT");
    return readReceipt(db, run);
  } finally { db.close(); }
}

export function history(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const latest = db.prepare("SELECT registry,queue FROM latest WHERE id=1").get();
    const runs = db.prepare("SELECT summary FROM runs ORDER BY id DESC LIMIT 48").all().map(row => JSON.parse(row.summary));
    const repeated = db.prepare(`SELECT message, count(*) AS runs, max(at) AS lastSeen FROM failures
      JOIN runs ON failures.run=runs.id WHERE runs.id IN (SELECT id FROM runs ORDER BY id DESC LIMIT 48)
      GROUP BY message ORDER BY count(*) DESC, lastSeen DESC LIMIT 500`).all();
    const downloads = db.prepare("SELECT * FROM downloads ORDER BY consecutive_failures DESC, url").all();
    return { runs, repeated, downloads, registry: JSON.parse(latest.registry), queue: JSON.parse(latest.queue) };
  } finally { db.close(); }
}

export async function monitorCandidate(candidate, previous, now, diagnostics, refresh) {
  const market = candidate.market ?? "se";
  if (!process.env.STATE_DIRECTORY || process.env.SWIM_MARKET !== market) return;
  try {
    const dir = market === "se" ? process.env.STATE_DIRECTORY : join(process.env.STATE_DIRECTORY, market);
    const report = await collectionHealth(candidate, now, previous, refresh);
    const receipt = storeRun(join(dir, "collection.sqlite"), report, diagnostics);
    console.log(receiptPrefix + JSON.stringify(receipt));
    const { statuses, gained, lost, reasons } = report.summary;
    console.log("Collection candidate", JSON.stringify({ market, statuses, reasons, gained: gained.length,
      lost: lost.length, diagnostics: diagnostics.length }));
  } catch (error) {
    console.warn("Private collection monitoring unavailable", error.code ?? error.name);
  }
}

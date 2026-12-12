import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { collectionHealth } from "./collection-health.mjs";
import { pathId, readReceipt, receiptPrefix } from "./collection-receipts.mjs";
import { sourceChecks, sourceBodies } from "./source-response.mjs";
import { inspectBody } from "./source-monitor.mjs";

// A transport result does not assert that a timetable or field parsed.
const checks = new Map();
const pages = new Map();
if (process.env.STATE_DIRECTORY && process.env.SWIM_MARKET) {
  sourceChecks.subscribe(({ key, status, ok }) => {
    if (checks.size < 10000 || checks.has(key)) checks.set(key, { status, ok, at: new Date().toISOString() });
  });
  sourceBodies.subscribe(body => {
    try {
      if (pages.size >= 3000 || pages.has(body.key)) return;
      const sample = inspectBody(body);
      if (sample) pages.set(body.key,sample);
    } catch { /* Optional observations must not break an import. */ }
  });
}

// Keep full URLs in private SQLite only. Rotate the lead sample every run so a
// large market cannot fill the journal or monopolize its first page forever.
export function monitorLines({market,at},run,changes,observations) {
  const sourceChanges = changes.map(({url,fields}) => ({pathId:pathId(url),at,fields}));
  const sourceLeads = [];
  for (const [source,{leads}] of observations) {
    for (const {url,kind} of leads) sourceLeads.push({pathId:pathId(source),targetId:pathId(url),kind,at});
  }
  const lines = [];
  let batch = {market,at,sourceChanges:[],sourceLeads:[]};
  let size = 200;
  for (const [key,items] of [["sourceChanges",sourceChanges],["sourceLeads",sourceLeads]]) {
    const offset = key === "sourceLeads" ? (run * 71) % items.length : 0;
    for (let i=0; i<items.length; i++) {
      const item = items[(i+offset)%items.length];
      const length = JSON.stringify(item).length+1;
      if (size+length > 6600) {
        lines.push("Swim monitor "+JSON.stringify(batch));
        if (lines.length === 2) return lines;
        batch = {market,at,sourceChanges:[],sourceLeads:[]};
        size = 200;
      }
      batch[key].push(item);
      size += length;
    }
  }
  if (size > 200) lines.push("Swim monitor "+JSON.stringify(batch));
  return lines;
}

function storeSources(db,run,at,observations) {
  const previous = db.prepare("SELECT fingerprints FROM source_pages WHERE url=?");
  const save = db.prepare("INSERT OR REPLACE INTO source_pages VALUES (?,?,?,?)");
  const changed = db.prepare("INSERT INTO source_changes VALUES (?,?,?)");
  const changes = [];
  for (const [url,{fingerprints,leads}] of observations) {
    const prior = previous.get(url);
    if (prior) {
      const before = JSON.parse(prior.fingerprints);
      const fields = Object.keys({...before,...fingerprints}).filter(k => before[k] !== fingerprints[k]);
      if (fields.length) {
        changed.run(run,url,JSON.stringify(fields));
        changes.push({url,at,fields});
      }
    }
    save.run(url,at,JSON.stringify(fingerprints),JSON.stringify(leads));
  }
  return changes;
}

// Keep only the latest full registry, plus 30 days of small run summaries,
// changes and diagnostics. All data stays outside upload and snapshot paths.
export function storeRun(path, { summary, registry, queue }, diagnostics, outcomes = checks, observations = pages, emit) {
  const db = new DatabaseSync(path, { timeout: 1500 });
  try {
    db.exec(`BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, at TEXT NOT NULL, summary TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS source_pages(url TEXT PRIMARY KEY, at TEXT NOT NULL, fingerprints TEXT NOT NULL, leads TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS source_changes(run INTEGER REFERENCES runs(id) ON DELETE CASCADE,
        url TEXT NOT NULL, fields TEXT NOT NULL, PRIMARY KEY(run,url));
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
    const sourceChanges = storeSources(db,run,summary.at,observations);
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
    db.prepare("DELETE FROM source_pages WHERE at < ?").run(cutoff);
    db.exec("COMMIT");
    if (emit) monitorLines(summary,run,sourceChanges,observations).forEach(line => emit(line));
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
    const sourceChanges = [], sourceLeads = [];
    if (db.prepare("SELECT 1 FROM sqlite_schema WHERE name='source_pages'").get()) {
      for (const row of db.prepare(`SELECT url,at,fields FROM source_changes JOIN runs ON runs.id=run
        WHERE run IN (SELECT id FROM runs ORDER BY id DESC LIMIT 48) ORDER BY run DESC,url`).iterate()) {
        sourceChanges.push({url:row.url,at:row.at,fields:JSON.parse(row.fields)});
      }
      for (const {url,at,leads} of db.prepare("SELECT url,at,leads FROM source_pages ORDER BY at DESC,url").iterate()) {
        for (const lead of JSON.parse(leads)) sourceLeads.push({source:url,at,...lead});
      }
    }
    return { runs, repeated, downloads, sourceChanges, sourceLeads,
      registry: JSON.parse(latest.registry), queue: JSON.parse(latest.queue) };
  } finally { db.close(); }
}

export async function monitorCandidate(candidate, previous, now, diagnostics, refresh) {
  const market = candidate.market ?? "se";
  if (!process.env.STATE_DIRECTORY || process.env.SWIM_MARKET !== market) return;
  try {
    const dir = market === "se" ? process.env.STATE_DIRECTORY : join(process.env.STATE_DIRECTORY, market);
    const report = await collectionHealth(candidate, now, previous, refresh);
    const receipt = storeRun(join(dir, "collection.sqlite"), report, diagnostics, checks, pages, console.log);
    console.log(receiptPrefix + JSON.stringify(receipt));
    const { statuses, gained, lost, reasons } = report.summary;
    console.log("Collection candidate", JSON.stringify({ market, statuses, reasons, gained: gained.length,
      lost: lost.length, diagnostics: diagnostics.length }));
  } catch (error) {
    console.warn("Private collection monitoring unavailable", error.code ?? error.name);
  } finally {
    pages.clear();
    checks.clear();
  }
}

import { createHash } from "node:crypto";
import { markets } from "../src/markets.ts";

export const receiptPrefix = "Swim collection receipt ";
export function pathId(value) {
  try {
    const url = new URL(value);
    return createHash("sha256").update(url.origin + url.pathname).digest("hex").slice(0, 20);
  } catch { return undefined; }
}

// The journal carries only bounded counters and opaque public-path identifiers.
// Full evidence, diagnostic text and transport details remain in private SQLite.
export function readReceipt(db, run) {
  const row = db.prepare("SELECT summary FROM runs WHERE id=?").get(run);
  const s = JSON.parse(row.summary);
  const counts = db.prepare("SELECT * FROM outcomes WHERE run=?").get(run);
  const paths = db.prepare(`SELECT url, result, consecutive_failures AS streak FROM downloads
    WHERE consecutive_failures > 0 AND last_run=? ORDER BY streak DESC, url LIMIT 60`).all(run);
  const held = paths.map(p => [pathId(p.url), /^\d{3}$/u.test(p.result) ? Number(p.result) : 0, p.streak]);
  return { version: 1, market: s.market, at: s.at, generatedAt: s.generatedAt, run,
    facilities: s.facilities, unknown: s.statuses.unconfirmed ?? 0, gained: s.gained.length, lost: s.lost.length,
    attempted: counts.attempted, failed: counts.failed, recovered: counts.recovered,
    diagnostics: counts.diagnostics, verifiedHours: counts.hours, held };
}

export function parseReceipts(text) {
  const results = new Map();
  for (const line of text.split(/\r?\n/u)) {
    if (!line.startsWith(receiptPrefix) || line.length > 7000) continue;
    try {
      const row = JSON.parse(line.slice(receiptPrefix.length));
      const count = n => Number.isSafeInteger(n) && n >= 0;
      if (row.version !== 1 || !Object.hasOwn(markets,row.market) ||
          ![row.at,row.generatedAt].every(value => new Date(value).toISOString() === value) ||
          ![row.run,row.facilities,row.unknown,row.gained,row.lost,row.attempted,row.failed,row.recovered,
            row.diagnostics,row.verifiedHours].every(count) || row.unknown > row.facilities ||
          !Array.isArray(row.held) || row.held.length > 60 || !row.held.every(v => Array.isArray(v) && v.length === 3 &&
            /^[a-f0-9]{20}$/u.test(v[0]) && count(v[1]) && count(v[2]))) continue;
      const { market, at, generatedAt, run, facilities, unknown, gained, lost, attempted, failed,
        recovered, diagnostics, verifiedHours, held } = row;
      results.set(market + at, { market, at, generatedAt, run, facilities, unknown, gained, lost,
        attempted, failed, recovered, diagnostics, verifiedHours, held });
    } catch { /* Ignore incomplete lines from interrupted services. */ }
  }
  return [...results.values()].sort((a,b) => b.at.localeCompare(a.at));
}

// Match only public paths belonging to a database run. Never forward the
// journal message, invocation id, query string or arbitrary error text.
export function journalReceipts(text) {
  const entries = new Map(), issues = new Map();
  for (const line of text.split(/\r?\n/u)) {
    if (!line || line.length > 12000) continue;
    try {
      const {MESSAGE: message, _SYSTEMD_INVOCATION_ID: id} = JSON.parse(line);
      if (!/^[a-f0-9]{32}$/u.test(id) || typeof message !== "string") continue;
      if (message.startsWith(receiptPrefix)) {
        const [receipt] = parseReceipts(message);
        if (receipt) entries.set(id,receipt);
        continue;
      }
      const match = message.startsWith("Source refresh: ") ?
        [null, message.match(/https:\/\/\S+/u)?.[0]?.replace(/:$/u,""), message] :
        / · (https:\/\/\S+) · (.+)/u.exec(message);
      if (!match) continue;
      const key = pathId(match[1]);
      if (!key) continue;
      const kind = /redirect|destination/iu.test(match[2]) ? "redirect" :
        /fetch failed|timeout|timed out|HTTP [45]\d\d/iu.test(match[2]) ? "download" :
        /exception|christmas|holiday|notice/iu.test(match[2]) ? "notice" : "source-review";
      // Only a collector's explicit label scopes a parser failure. Older
      // or unlabelled source diagnostics still apply to the whole path.
      const field = match.index === undefined ? undefined :
        / · (hours|filters|admission|facts|status)$/u.exec(message.slice(0, match.index))?.[1];
      if (!issues.has(id)) issues.set(id,new Map());
      issues.get(id).set(key + "|" + (field ?? ""), field ? [key, kind, field] : [key, kind]);
    } catch { /* Skip malformed journal records. */ }
  }
  return [...entries].map(([id,row]) => ({...row, issues:[...issues.get(id)?.values() ?? []]}))
    .sort((a,b) => b.at.localeCompare(a.at));
}

export function matchReceipts(report, receipts) {
  const { summary, registry, queue } = report;
  const history = receipts.filter(row => row.market === summary.market).slice(0,48);
  const latest = history[0];
  const matching = history.find(r => r.generatedAt === summary.generatedAt && r.facilities === summary.facilities);
  summary.latestCandidate = latest?.at;
  summary.matchedRun = matching?.run;
  if (!latest) return [];
  const failed = new Map(latest.held.map(([key,status,streak]) => [key, { status, streak }]));
  const issues = new Map((latest.issues ?? []).map(([id, kind, field]) => [id + "|" + (field ?? ""), kind]));
  const existing = new Map(queue.map(t => [t.section + "|" + t.field + "|" + pathId(t.url), t]));
  for (const row of registry) {
    for (const source of row.sources) {
      const id = pathId(source.url);
      const field = source.field === "venue" ? "hours" : source.field;
      // Transport failures affect every use of a shared download.
      const incident = failed.get(id);
      const diagnostic = issues.get(id + "|" + field) ?? issues.get(id + "|");
      if (!incident && !diagnostic) continue;
      if (diagnostic) source.diagnostic = diagnostic;
      source.lastDownloadFailure = incident;
      const key = row.section + "|" + field + "|" + id;
      const task = existing.get(key);
      if (task) {
        task.download = incident;
        task.diagnostic = diagnostic;
        task.priority = 1;
      } else {
        const repair = { priority: 1, market: row.market, facility: row.facility, name: row.name, section: row.section,
          field, action: incident ? "check-download" : "check-source", adapter: source.adapter, url: source.url, download: incident, diagnostic };
        queue.push(repair);
        existing.set(key, repair);
      }
    }
  }
  queue.sort((a,b) => a.priority - b.priority || (b.download?.streak ?? 0) - (a.download?.streak ?? 0));
  return history;
}

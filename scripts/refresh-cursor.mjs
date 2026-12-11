import { createHash, randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname } from "node:path";

// Only the publisher chooses the active snapshot. A candidate may be discarded
// after collection. Its cursor applies only when we subsequently read that
// exact catalogue from a different, confirmed release directory.
function fingerprint(catalogue) {
  const { cardThumbnails: _thumbnails, ...data } = catalogue;
  return createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

export function releaseOf(input) {
  const name = basename(dirname(input));
  return /^\d{8}T\d{9}Z$/u.test(name) ? name : "";
}

export function resumeCursor(raw, snapshot, release) {
  if (!raw.trim().startsWith("{")) return raw.trim() || undefined;
  const record = JSON.parse(raw);
  if (record.version !== 1 || record.market !== snapshot.market) return;
  if (release && release !== record.base && record.digest === fingerprint(snapshot)) return record.next || undefined;
  return record.base === release ? record.resume || undefined : undefined;
}

export async function readCursor(file, snapshot, release) {
  try { return resumeCursor(await readFile(file, "utf8"), snapshot, release); }
  catch (error) {
    if (error.code !== "ENOENT") console.warn("Could not read refresh position", error.code ?? "invalid cursor");
  }
}

export async function proposeCursor(file, candidate, base, resume, next) {
  const pending = file + "." + randomUUID() + ".tmp";
  const record = { version: 1, market: candidate.market, base, resume, next, digest: fingerprint(candidate) };
  try {
    await writeFile(pending, JSON.stringify(record), { flag: "wx", mode: 0o600 });
    await rename(pending, file);
  } catch (error) {
    await rm(pending, { force: true }).catch(() => {});
    console.warn("Could not save refresh position", error.code);
  }
}

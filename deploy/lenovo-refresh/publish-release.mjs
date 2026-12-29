import { once } from "node:events";
import { createHash, randomUUID } from "node:crypto";
import { cp, lstat, mkdir, readFile, readdir, rename, rm, open, writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { brotliCompress, constants } from "node:zlib";
import ssh2 from "ssh2";
import { isInternationalVenueId, validateMarketCatalogue } from "../../scripts/market-catalogue.mjs";
import { isCatalogSnapshot } from "../../scripts/catalog-snapshot.mjs";
import { publishCardThumbnails } from "./card-thumbnails.mjs";

const releasePattern = /^\d{8}T\d{9}Z$/u;
const dictionary = /^source-text\/(?:en|da|de|es|fi|fr|is|it|ja|nb|nl|pl|pt-BR|pt-PT|zh-TW)\.v1\.json$/u;
const required = ["catalog.v1.json", "facility-ids.v1.json"];
const compressedCatalogue = "catalog.v1.json.br";
const compress = promisify(brotliCompress);

export function compressCatalogue(bytes) {
  return compress(bytes, { params: {
    [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
    [constants.BROTLI_PARAM_QUALITY]: 9,
  } });
}

const transientVerificationErrors = new Set(["EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET"]);
const transportError = (message, cause, retryAfter = 0) =>
  Object.assign(new Error(message, { cause }), { code: "PUBLICATION_TRANSPORT", retryAfter });
const compact = date => date.toISOString().replace(/[-:.]/gu, "");
export function nextRelease(now, previous = "") {
  const iso = previous.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(\d{3})Z$/u, "$1-$2-$3T$4:$5:$6.$7Z");
  return compact(new Date(Math.max(now, previous ? Date.parse(iso) + 1 : 0)));
}
export function expired(record, active) {
  return releasePattern.test(record.release) && record.release !== active.release
    && Date.parse(active.publishedAt) - Date.parse(record.publishedAt) > 600_000;
}

async function optional(path) {
  try { return await readFile(path); } catch (error) { if (error.code !== "ENOENT") throw error; }
}
async function localDirectory(path) {
  try { return (await lstat(path)).isDirectory(); } catch (error) { if (error.code !== "ENOENT") throw error; return false; }
}
async function save(path, value) {
  const f = await open(path + ".tmp", "w", 0o600);
  try { await f.writeFile(JSON.stringify(value)); await f.sync(); } finally { await f.close(); }
  await rename(path + ".tmp", path);
  if (process.platform !== "win32") {
    const dir = await open(resolve(path, ".."), "r");
    try { await dir.sync(); } finally { await dir.close(); }
  }
}

function pointerRelease(bytes) {
  if (bytes.length > 1024) return;
  try {
    const pointer = JSON.parse(bytes.toString());
    if (pointer?.version === 1 && typeof pointer.release === "string" && releasePattern.test(pointer.release)
      && Number.isFinite(Date.parse(pointer.generatedAt)) && Number.isFinite(Date.parse(pointer.publishedAt))) {
      return pointer.release;
    }
  } catch { /* Only a recognisable previous pointer can indicate publication lag. */ }
}

export async function verifyHttps(url, name, bytes, request = fetch, wait = sleep) {
  const address = url + name;
  const expectedRelease = name === "current.v1.json" ? pointerRelease(bytes) : undefined;
  const read = async () => {
    const response = await request(address, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(30000),
      headers: { Origin: "https://swim.voltura.se" } });
    if (!response.ok) return { response };
    const origin = response.headers.get("access-control-allow-origin");
    const cache = response.headers.get("cache-control") ?? "";
    if (origin !== "https://swim.voltura.se" || !(name === "current.v1.json" ? /\bno-cache\b/iu : /\bimmutable\b/iu).test(cache)) {
      await response.body?.cancel();
      throw new Error(`HTTPS headers for ${address}: HTTP ${response.status}, allow-origin=${origin}, cache-control=${cache}`);
    }
    if (name.endsWith(".br") && (response.headers.get("content-encoding") !== "br" ||
        !/^application\/json(?:;|$)/iu.test(response.headers.get("content-type") ?? ""))) {
      await response.body?.cancel();
      throw new Error("Missing Brotli JSON headers for " + address);
    }
    // Fetch decodes Content-Encoding. Verify both representations against the original JSON.
    return { response, actual: Buffer.from(await response.arrayBuffer()) };
  };
  const retry = async (reason, delay) => {
    console.warn(reason + `; retrying HTTPS read in ${delay}s`);
    await wait(delay * 1000);
  };
  await wait(1000);
  for (let attempt = 1; ; attempt++) {
    let response, actual;
    try { ({ response, actual } = await read()); }
    catch (error) {
      const code = error.cause?.code ?? error.name;
      if (code !== "TimeoutError" && !transientVerificationErrors.has(code)) throw error;
      const reason = `HTTPS read failed for ${address} (${code})`;
      if (attempt >= 3) throw transportError(reason, error);
      await retry(reason, 2 ** attempt);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      const retryAfter = response.headers.get("retry-after");
      const reason = `HTTP ${response.status} for ${address}` + (retryAfter ? ` (Retry-After: ${retryAfter})` : "");
      const seconds = retryAfter && !/^\d+$/u.test(retryAfter) ? (Date.parse(retryAfter) - Date.now()) / 1000 : Number(retryAfter);
      const newFileMissing = (name === "current.v1.json" || name.startsWith("releases/")) && response.status === 404;
      if ((!newFileMissing && ![429, 502, 503, 504].includes(response.status)) || seconds > 60) throw new Error(reason);
      if (attempt >= 3) throw transportError(reason, undefined, Number.isFinite(seconds) ? seconds : 0);
      const delay = Math.max(2 ** attempt, Number.isFinite(seconds) ? seconds : 0);
      await retry(reason, delay);
      continue;
    }
    if (!actual.equals(bytes)) {
      const servedRelease = expectedRelease && pointerRelease(actual);
      if (servedRelease && servedRelease < expectedRelease) {
        const reason = "HTTPS still serves the earlier release " + servedRelease + " for " + address;
        if (attempt >= 3) throw transportError("HTTPS content mismatch: " + reason);
        await retry(reason, 2 ** attempt);
        continue;
      }
      const describe = b => b.length + " bytes, SHA-256 " + createHash("sha256").update(b).digest("hex");
      throw new Error(`HTTPS content mismatch for ${address}: expected ${describe(bytes)}, received ${describe(actual)}`);
    }
    return;
  }
}

export async function inspectRelease(directory, market = "se", staging = false) {
  const catalogue = JSON.parse(await readFile(join(directory, required[0])));
  const index = JSON.parse(await readFile(join(directory, required[1])));
  if (market !== "se") validateMarketCatalogue(market, catalogue, !staging);
  if (market === "se" && (!isCatalogSnapshot(catalogue) || catalogue.market && catalogue.market !== "se" ||
      catalogue.facilities.some(({ id }) => isInternationalVenueId(id)))) throw new Error("Invalid Swedish catalogue");
  if (index.version !== 1 || index.generatedAt !== catalogue.generatedAt
    || !Array.isArray(index.ids) || index.ids.length !== catalogue.facilities.length
    || !catalogue.facilities.map(f => f.id).sort().every((id, i) => index.ids[i] === id && /^[a-z0-9][a-z0-9-]{0,99}$/u.test(id))) {
    throw new Error("Catalogue and facility index do not match");
  }
  let names;
  try { names = await readdir(join(directory, "source-text")); } catch (error) { if (error.code !== "ENOENT") throw error; }
  const files = [...required];
  for (const name of names ?? []) {
    const file = "source-text/" + name;
    if (!dictionary.test(file)) throw new Error("Unexpected translation filename");
    const data = JSON.parse(await readFile(join(directory, file)));
    if (data.version !== 1 || name !== data.locale + ".v1.json" || !data.texts || typeof data.texts !== "object"
      || Array.isArray(data.texts) || !Object.values(data.texts).every(v => typeof v === "string" && v.length)) {
      throw new Error("Invalid translation dictionary " + name);
    }
    files.push(file);
  }
  return { generatedAt: catalogue.generatedAt, files, catalogue };
}

export async function sftpRequest(operation, action, abort, timeoutMs = 60_000) {
  let timer;
  try {
    return await Promise.race([Promise.resolve().then(action), new Promise((_, reject) => {
      timer = setTimeout(() => {
        const error = transportError(`SFTP ${operation} timed out after ${timeoutMs} ms`);
        reject(error);
        abort(error);
      }, timeoutMs);
    })]);
  } finally { clearTimeout(timer); }
}

async function openFileSession(options, signal) {
  const client = new ssh2.Client();
  let failure;
  client.on("error", error => {
    failure ??= ["client-socket", "client-timeout"].includes(error.level) || transientVerificationErrors.has(error.code)
      ? transportError(`SFTP connection failed: ${error.message}`, error) : error;
  });
  client.on("close", () => { failure ??= transportError("SFTP connection closed"); });
  const abort = () => client.destroy();
  const close = () => { signal?.removeEventListener("abort", abort); abort(); };
  signal?.throwIfAborted();
  signal?.addEventListener("abort", abort, { once: true });
  const request = async (operation, action) => {
    signal?.throwIfAborted();
    if (failure) throw failure;
    try { return await sftpRequest(operation, action, error => { failure ??= error; abort(); }); }
    catch (error) {
      throw failure ?? (error.message === "No response from server" ? transportError(`SFTP ${operation} lost its channel`, error) : error);
    }
  };
  try {
    await request("connect", () => {
      const ready = once(client, "ready");
      client.connect(options);
      return ready;
    });
    const session = await request("open channel", promisify(client.sftp.bind(client)));
    return {
      call: (name, ...args) => request(name, () => promisify(session[name].bind(session))(...args)),
      close,
    };
  } catch (error) { close(); throw error; }
}

async function serviceCredentials() {
  const credentials = process.env.CREDENTIALS_DIRECTORY;
  return {
    pin: (await readFile(join(credentials, "host.sha256"), "utf8")).trim(),
    password: await readFile(join(credentials, "sftp-password"), "utf8"),
  };
}

export async function connectPublisher(staging, market, credentials) {
  const { pin, password } = credentials ?? await serviceCredentials();
  if (!/^(se|ax|no|fi|dk|is)$/u.test(market)) throw new Error("Unknown Swim market");
  if (!/^[a-f0-9]{64}$/u.test(pin)) throw new Error("Invalid SFTP host fingerprint");
  const options = { host: "ssh.voltura.se", username: "voltura.se", hostHash: "sha256", hostVerifier: hash => hash === pin,
    password, readyTimeout: 20000, keepaliveInterval: 10000 };
  const { call, close } = await openFileSession(options);
  try {
    const dataPath = staging ? "swim/staging/data" : "swim/data";
    const dataRoot = posix.join(await call("realpath", "."), dataPath);
    if (await call("realpath", dataRoot) !== dataRoot || !(await call("lstat", dataRoot)).isDirectory()) {
      throw new Error("Unexpected Swim data directory");
    }
    const relative = market === "se" ? dataPath : dataPath + "/" + market;
    const root = market === "se" ? dataRoot : posix.join(dataRoot, market);
    const ensureMarketDirectory = async path => {
      try { await call("lstat", path); }
      catch (error) {
        if (error.code !== 2) throw error;
        await call("mkdir", path);
      }
    };
    if (market !== "se") await ensureMarketDirectory(root);
    if (await call("realpath", root) !== root || !(await call("lstat", root)).isDirectory()) throw new Error("Unexpected Swim data directory");
    if (market !== "se") await ensureMarketDirectory(posix.join(root, "releases"));
    const path = name => posix.join(root, name);
    const url = "https://voltura.se/" + relative + "/";
    const fileOperations = call => ({
      async dir(name) { if (!(await call("lstat", path(name))).isDirectory()) throw new Error("Expected directory " + name); },
      async exists(name) {
        try { await call("lstat", path(name)); return true; } catch (error) { if (error.code !== 2) throw error; return false; }
      },
      async mkdir(name) { await call("mkdir", path(name)); },
      async get(name, signal) {
        try {
          if (!(await call("lstat", path(name))).isFile()) throw new Error("Expected regular file " + name);
          signal?.throwIfAborted();
          return await call("readFile", path(name));
        } catch (error) { if (error.code !== 2) throw error; }
      },
      async putAtomic(name, data, signal) {
        const temp = path("thumbs/." + randomUUID() + ".tmp");
        try {
          await call("writeFile", temp, data, { flag: "wx" });
          signal?.throwIfAborted();
          await call("ext_openssh_rename", temp, path(name));
        } catch (error) {
          await call("unlink", temp).catch(() => undefined);
          throw error;
        }
      },
    });
    return {
      ...fileOperations(call),
      close,
      staging,
      market,
      url,
      async openThumbnails(signal) {
        // Keep image transfers and catalogue uploads on independent transports.
        const thumbnails = await openFileSession(options, signal);
        return { ...fileOperations(thumbnails.call), close: thumbnails.close };
      },
      async removeTemp(id) {
        if (!releasePattern.test(id)) throw new Error("Invalid temporary pointer ID");
        const target = path(".current-" + id + ".json");
        try {
          if (!(await call("lstat", target)).isFile()) throw new Error("Unexpected temporary pointer type");
          await call("unlink", target);
        } catch (error) { if (error.code !== 2) throw error; }
      },
      async put(name, data) { await call("writeFile", path(name), data, { flag: "wx" }); },
      async verify(name, bytes) {
        await verifyHttps(url, name, bytes);
      },
      async verifyNoPointer() {
        const response = await fetch(url + "current.v1.json", { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(30000) });
        await response.body?.cancel();
        if (response.status !== 404) throw new Error("Expected missing HTTPS pointer, received HTTP " + response.status);
      },
      async activate(name) { await call("ext_openssh_rename", path(name), path("current.v1.json")); },
      async prune(id) {
        if (!releasePattern.test(id)) throw new Error("Invalid release path");
        const folder = "releases/" + id;
        const entries = await call("readdir", path(folder));
        const files = [];
        for (const item of entries) {
          if (item.filename === "source-text" && item.attrs.isDirectory()) {
            for (const nested of await call("readdir", path(folder + "/source-text"))) {
              const file = "source-text/" + nested.filename;
              if (!dictionary.test(file) || !nested.attrs.isFile()) throw new Error("Unexpected entry in translations");
              files.push(file);
            }
          } else if ((required.includes(item.filename) || item.filename === compressedCatalogue) && item.attrs.isFile()) files.push(item.filename);
          else throw new Error("Unexpected entry in release");
        }
        for (const file of files) await call("unlink", path(folder + "/" + file));
        if (entries.some(i => i.filename === "source-text")) await call("rmdir", path(folder + "/source-text"));
        await call("rmdir", path(folder));
      },
    };
  } catch (error) { close(); throw error; }
}

async function checkActive(remote, journal) {
  const current = await remote.get("current.v1.json");
  if ((current?.toString() ?? "") !== (journal.active ? JSON.stringify(journal.active) : "")) throw new Error("Remote pointer differs from publication journal");
  return current;
}

async function cleanUnpublished(remote, state, ledger, journal) {
  const id = journal.uploading;
  if (!releasePattern.test(id) || journal.pending || journal.active?.release === id || journal.previous?.release === id
    || journal.history.some(record => record.release === id)) throw new Error("Unsafe unpublished release ID");
  const current = await checkActive(remote, journal);
  if (current) await remote.verify("current.v1.json", current);
  else await remote.verifyNoPointer();
  await remote.dir("releases");
  const folder = "releases/" + id;
  if (await remote.exists(folder)) {
    await remote.dir(folder);
    await remote.prune(id);
  }
  await remote.removeTemp(id);
  await rm(join(state, "snapshots", id), { recursive: true, force: true });
  delete journal.uploading;
  await save(ledger, journal);
  console.log("Cleaned unpublished release locally and on one.com:", id);
}

async function pruneConfirmed(remote, state, ledger, journal) {
  for (const record of journal.history.filter(item => expired(item, journal.active))) {
    if (await remote.exists("releases/" + record.release)) {
      await remote.dir("releases/" + record.release);
      await remote.prune(record.release);
    }
    journal.history = journal.history.filter(item => item.release !== record.release);
    await save(ledger, journal);
  }
  for (const id of journal.retiredSnapshots ?? []) {
    if (!releasePattern.test(id) || id === journal.active.release || id === journal.previous?.release) throw new Error("Unsafe retired snapshot ID");
    await rm(join(state, "snapshots", id), { recursive: true, force: true });
  }
  if (journal.retiredSnapshots?.length) {
    delete journal.retiredSnapshots;
    await save(ledger, journal);
  }
}

async function confirmPending(remote, ledger, journal) {
  const pointer = journal.pending;
  const bytes = Buffer.from(JSON.stringify(pointer));
  if (!pointerRelease(bytes) || pointer.release !== journal.lastId || journal.uploading
    || journal.history.some(record => record.release === pointer.release)) throw new Error("Unsafe pending release");
  const current = await remote.get("current.v1.json");
  if (!current?.equals(bytes)) {
    // A previous attempt may have stopped before the atomic rename took effect.
    if ((current?.toString() ?? "") !== (journal.active ? JSON.stringify(journal.active) : "")) {
      throw new Error("Remote pointer differs from the active and pending releases");
    }
    const temp = ".current-" + pointer.release + ".json";
    if (!(await remote.get(temp))?.equals(bytes)) throw new Error("Pending release pointer is unavailable or differs from the journal");
    if (current) await remote.verify("current.v1.json", current);
    else await remote.verifyNoPointer();
    await remote.activate(temp);
    if (!(await remote.get("current.v1.json"))?.equals(bytes)) throw new Error("SFTP pointer confirmation failed");
  }
  await remote.verify("current.v1.json", bytes);
  if (journal.previous) {
    journal.retiredSnapshots = [...new Set([...(journal.retiredSnapshots ?? []), journal.previous.release])];
  }
  journal.previous = journal.active;
  journal.active = pointer;
  delete journal.pending;
  journal.history.push(pointer);
  await save(ledger, journal);
  console.log("Last successful publication:", pointer.publishedAt, pointer.release);
}

export async function publish(remote, state, candidate, thumbnailOptions) {
  const ledger = join(state, "publication.json");
  const journal = JSON.parse(await optional(ledger) ?? '{"history":[]}');
  const { generatedAt, files, catalogue } = await inspectRelease(candidate, remote.market, remote.staging);
  if (journal.pending) {
    console.log("Checking previously unconfirmed activation:", journal.pending.release);
    await confirmPending(remote, ledger, journal);
    if (journal.active.generatedAt === generatedAt) return;
  }
  await checkActive(remote, journal);
  await remote.dir("releases");
  if (journal.active && (journal.retiredSnapshots?.length || journal.history.some(item => expired(item, journal.active)))) {
    await remote.verify("current.v1.json", Buffer.from(JSON.stringify(journal.active)));
    await pruneConfirmed(remote, state, ledger, journal);
  }
  // The original journal reserved lastId before moving the validated snapshot.
  // Adopt only its matching snapshot, without scanning other remote folders.
  if (!journal.uploading && releasePattern.test(journal.lastId) && journal.lastId !== journal.active?.release
    && !journal.history.some(record => record.release === journal.lastId)
    && await localDirectory(join(state, "snapshots", journal.lastId))) {
    const snapshot = join(state, "snapshots", journal.lastId);
    const { files } = await inspectRelease(snapshot, remote.market, remote.staging);
    const folder = "releases/" + journal.lastId;
    if (await remote.exists(folder)) {
      await remote.dir(folder);
      for (const file of files) {
        const stored = await remote.get(folder + "/" + file);
        if (stored && !(await readFile(join(snapshot, file))).subarray(0, stored.length).equals(stored)) throw new Error("Previous partial upload does not match local snapshot");
      }
    }
    journal.uploading = journal.lastId;
    await save(ledger, journal);
  }
  if (journal.uploading) await cleanUnpublished(remote, state, ledger, journal);
  if (thumbnailOptions) {
    try {
      let previousThumbnails;
      if (journal.active) {
        try {
          if (!releasePattern.test(journal.active.release)) throw new Error("Invalid confirmed release ID");
          const path = join(state, "snapshots", journal.active.release, "catalog.v1.json");
          const previous = JSON.parse(await readFile(path));
          if (previous.generatedAt !== journal.active.generatedAt) throw new Error("Confirmed catalogue timestamp differs");
          previousThumbnails = previous.cardThumbnails;
        } catch (error) {
          console.warn("Confirmed catalogue thumbnail references unavailable:", error.message);
        }
      }
      const stems = await publishCardThumbnails(remote, state, catalogue, { ...thumbnailOptions, previousThumbnails });
      if (Object.keys(stems).length || catalogue.cardThumbnails) {
        if (Object.keys(stems).length) catalogue.cardThumbnails = stems;
        else delete catalogue.cardThumbnails;
        if (remote.market && remote.market !== "se") validateMarketCatalogue(remote.market, catalogue);
        else if (!isCatalogSnapshot(catalogue)) throw new Error("Invalid thumbnail references");
        const cataloguePath = join(candidate, "catalog.v1.json");
        const temp = cataloguePath + ".tmp";
        await writeFile(temp, JSON.stringify(catalogue));
        await rename(temp, cataloguePath);
      }
    } catch (error) {
      console.warn("Publishing catalogue without updated thumbnails:", error.message);
    }
  }
  const release = nextRelease(Date.now(), journal.lastId);
  const prefix = "releases/" + release;
  if (await remote.exists(prefix) || await remote.exists(".current-" + release + ".json")) throw new Error("Release ID already exists on one.com");
  journal.lastId = release;
  journal.uploading = release;
  await save(ledger, journal);
  const snapshot = join(state, "snapshots", release);
  const temp = ".current-" + release + ".json";
  let pointer;
  try {
    await mkdir(join(state, "snapshots"), { recursive: true });
    await cp(candidate, snapshot, { recursive: true, force: false, errorOnExist: true });
    console.log("Uploading catalogue release:", release);
    await remote.mkdir(prefix);
    if (files.length > required.length) await remote.mkdir(prefix + "/source-text");
    let hasBrotli = false;
    for (const file of files) {
      const content = await readFile(join(snapshot, file));
      await remote.put(prefix + "/" + file, content);
      await remote.verify(prefix + "/" + file, content);
      if (file === "catalog.v1.json") {
        // Old clients always read the ordinary URL. A host without the new
        // encoding rule can continue publishing that same verified release.
        const name = prefix + "/" + compressedCatalogue;
        try {
          const compressed = await compressCatalogue(content);
          await remote.put(name, compressed);
          await remote.verify(name, content);
          hasBrotli = true;
          console.log("Verified Brotli catalogue:", compressed.length, "bytes");
        } catch (error) {
          console.warn("Publishing with the ordinary catalogue only:", error.message);
        }
      }
    }
    pointer = { version: 1, release, publishedAt: new Date().toISOString(), generatedAt };
    if (hasBrotli) pointer.catalogueEncoding = "br";
    await remote.put(temp, Buffer.from(JSON.stringify(pointer)));
  } catch (error) {
    try { await cleanUnpublished(remote, state, ledger, journal); }
    catch (cleanup) { console.error("Cleanup deferred until next run:", cleanup.message); }
    throw error;
  }
  delete journal.uploading;
  journal.pending = pointer;
  await save(ledger, journal);
  await remote.activate(temp);
  await confirmPending(remote, ledger, journal);
  try {
    await pruneConfirmed(remote, state, ledger, journal);
    console.log("Retained confirmed remote releases:", journal.history.length);
  } catch (error) {
    if (error.code !== "PUBLICATION_TRANSPORT") throw error;
    console.warn("Published successfully, with retention deferred:", error.message);
  }
}

export async function publishWithRetry(connect, state, candidate, thumbnails, wait = sleep) {
  for (let attempt = 0; ; attempt++) {
    let remote, delay;
    try {
      remote = await connect();
      return await publish(remote, state, candidate, thumbnails);
    } catch (error) {
      if (attempt || error.code !== "PUBLICATION_TRANSPORT") throw error;
      delay = Math.max(15, error.retryAfter ?? 0);
      console.warn(`${error.message}; retrying publication on a new connection in ${delay}s`);
    } finally { remote?.close(); }
    await wait(delay * 1000);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const python = process.env.SWIM_THUMBNAIL_PYTHON;
  const deadlineMs = Number(process.env.SWIM_THUMBNAIL_DEADLINE_MS);
  const thumbnails = process.argv[3] === "refresh"
    ? { python, deadlineMs: python && Number.isSafeInteger(deadlineMs) ? deadlineMs : 0 }
    : undefined;
  const market = process.env.SWIM_MARKET ?? "se";
  if (!/^(se|ax|no|fi|dk|is)$/u.test(market)) throw new Error("Unknown Swim market");
  const state = process.env.STATE_DIRECTORY;
  if (!state) throw new Error("STATE_DIRECTORY is required");
  const staging = process.env.SWIM_STAGING === "1";
  if (market !== "se") await inspectRelease(process.argv[2], market, staging);
  const directory = market === "se" ? state : join(state, market);
  await mkdir(directory, { recursive: true });
  await publishWithRetry(() => connectPublisher(staging, market), directory, process.argv[2], thumbnails);
}

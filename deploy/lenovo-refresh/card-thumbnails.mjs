import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { facilityThumbnails } from "../../src/photos.ts";

const exec = promisify(execFile);
const downloader = fileURLToPath(new URL("./download-thumbnail.py", import.meta.url));
const encoder = fileURLToPath(new URL("./encode-thumbnail.mjs", import.meta.url));
const photoRoot = fileURLToPath(new URL("../../public/photos/", import.meta.url));
const maxPhotoBytes = 12 * 1024 * 1024;
const kotkaPhotos = new Set([
  "https://www.kotka.fi/wp-content/uploads/2026/09/P1111719-1-scaled.jpg",
  "https://www.kotka.fi/wp-content/uploads/2026/09/image00004-scaled.jpg",
]);
const hashPattern = /^[a-f0-9]{64}$/u;
const day = 86_400_000;
const cacheRules = Buffer.from([
  "RewriteEngine On",
  // Previously installed app versions may still request the small variant.
  "RewriteCond %{REQUEST_FILENAME} !-f",
  "RewriteRule ^([a-f0-9]{64})-160\\.webp$ $1-400.webp [L]",
  "RewriteCond %{REQUEST_FILENAME} !-f",
  "RewriteRule \\.webp$ - [R=404,L]",
  "AddType image/webp .webp",
  '<FilesMatch "^[a-f0-9]{64}-(160|400)\\.webp$">',
  '  Header set Cache-Control "public, max-age=31536000, immutable" "expr=%{REQUEST_STATUS} == 200"',
  "</FilesMatch>",
  "",
].join("\n"));

// New catalogue releases can precede GitHub Pages' static-file release.
// For our own exact tracked photo paths, use the same staged source bytes
// rather than waiting on an HTTP deployment. Never interpret arbitrary
// remote URLs, queries, percent encodings, paths or symlinks as local files.
export async function readBundledPhoto(url, signal, root = photoRoot) {
  const match = /^https:\/\/swim\.voltura\.se\/photos\/([A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp|gif|avif))$/u.exec(url);
  if (!match) return undefined;
  signal.throwIfAborted();
  const path = join(root, match[1]);
  let info;
  try { info = await lstat(path); }
  catch (error) { if (error.code === "ENOENT") return undefined; throw error; }
  if (!info.isFile() || info.size <= 0 || info.size > maxPhotoBytes) {
    throw new Error("Invalid staged photo: " + match[1]);
  }
  const bytes = await readFile(path, { signal });
  if (bytes.length !== info.size || bytes.length > maxPhotoBytes) throw new Error("Staged photo changed while reading");
  return bytes;
}

async function encode(python, url, signal) {
  const encodeBytes = async bytes => {
    const encoding = exec(process.execPath, [encoder], { encoding: "buffer", timeout: 14_000, signal, maxBuffer: 512_000 });
    encoding.child.stdin.on("error", () => {});
    encoding.child.stdin.end(bytes);
    return (await encoding).stdout;
  };
  const bundled = await readBundledPhoto(url, signal);
  if (bundled) return encodeBytes(bundled);
  try {
    const result = await exec(python, [downloader, url], { encoding: "buffer", timeout: 14_000, signal, maxBuffer: maxPhotoBytes });
    return encodeBytes(result.stdout);
  } catch (error) {
    if (signal.aborted || !kotkaPhotos.has(url)
      || !error.stderr?.toString().includes("CERTIFICATE_VERIFY_FAILED")) throw error;
  }
  // Chromium can retrieve the missing intermediate while still validating the certificate.
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 10_000 });
  try {
    signal.throwIfAborted();
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block" });
    await page.route("**/*", route => {
      const request = route.request();
      return request.isNavigationRequest() && request.frame() === page.mainFrame() && request.url() === url
        ? route.continue() : route.abort();
    });
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10_000 });
    const headers = response?.headers() ?? {};
    const size = Number(headers["content-length"]);
    if (response?.status() !== 200 || response.url() !== url || response.request().redirectedFrom()
      || !/^image\/jpeg\b/iu.test(headers["content-type"] ?? "") || !(size > 0 && size <= maxPhotoBytes)) {
      throw new Error("Unexpected Kotka browser response for " + url);
    }
    const download = await response.body();
    signal.throwIfAborted();
    if (download.length > maxPhotoBytes) throw new Error("Kotka photo exceeds the size limit");
    return await encodeBytes(download);
  } finally {
    await browser.close();
  }
}

function thumbnailFile(hash) {
  return "thumbs/" + hash + "-400.webp";
}

async function beforeDeadline(signal, action) {
  signal.throwIfAborted();
  let abort;
  const deadline = new Promise((_, reject) => {
    abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
  });
  try {
    return await Promise.race([action(), deadline]);
  } finally {
    signal.removeEventListener("abort", abort);
  }
}

export async function publishCardThumbnails(remote, state, catalogue, {
  python, budgetMs = 1_200_000, deadlineMs = Date.now() + budgetMs, now = Date.now(), generate = encode,
  previousThumbnails = catalogue.cardThumbnails,
} = {}) {
  const index = join(state, remote.staging ? "staging-thumbnails.json" : "thumbnails.json");
  const prefix = remote.url + "thumbs/";
  let previous;
  try { previous = JSON.parse(await readFile(index, "utf8")); }
  catch (error) {
    if (error.code !== "ENOENT") console.warn("Thumbnail index unavailable:", error.message);
  }
  const coverPhotos = new Map();
  const bySection = facilityThumbnails(catalogue.facilities);
  for (const facility of catalogue.facilities) for (const section of facility.sections) {
    const photo = bySection.get(section.id);
    if (photo) coverPhotos.set(photo.url, { facility: facility.name, preview: photo.preview });
  }

  const records = new Map();
  const due = [];
  for (const [url, { facility, preview }] of coverPhotos) {
    const stored = previous?.[url];
    const priorStem = previousThumbnails?.[url];
    const previousHash = typeof priorStem === "string" && priorStem.startsWith(prefix) ? priorStem.slice(prefix.length) : undefined;
    const storedHash = typeof stored?.hash === "string" && hashPattern.test(stored.hash) ? stored.hash : undefined;
    const hash = hashPattern.test(previousHash) ? previousHash : storedHash;
    const indexMatches = hash && storedHash === hash;
    const record = { hash,
      digest: indexMatches && typeof stored.digest === "string" && hashPattern.test(stored.digest) ? stored.digest : undefined,
      retryAt: indexMatches && Number.isFinite(stored.retryAt) ? stored.retryAt : 0 };
    records.set(url, record);
    if (!hash || record.retryAt <= now) due.push({ url, facility, preview, record });
  }
  // Fill missing entries before refreshing an existing thumbnail.
  due.sort((a, b) => Number(Boolean(a.record.hash)) - Number(Boolean(b.record.hash)) || a.record.retryAt - b.record.retryAt);
  let processed = 0;
  let uploaded = 0;
  const remainingMs = deadlineMs - Date.now();
  if (due.length && remainingMs > 0) {
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => controller.abort(new Error("Thumbnail time budget exhausted")), remainingMs);
    const withinBudget = action => beforeDeadline(signal, action);
    let session;
    try {
      session = remote.openThumbnails
        ? await withinBudget(() => remote.openThumbnails(signal))
        : remote;
      if (!await withinBudget(() => session.exists("thumbs"))) await withinBudget(() => session.mkdir("thumbs"));
      await withinBudget(() => session.dir("thumbs"));
      if (!(await withinBudget(() => session.get("thumbs/.htaccess", signal)))?.equals(cacheRules)) {
        await withinBudget(() => session.putAtomic("thumbs/.htaccess", cacheRules, signal));
      }
      const queue = due.values();
      const uploads = new Map();
      await Promise.all(Array.from({ length: 5 }, async () => {
        for (const { url, facility, preview, record } of queue) {
          if (signal.aborted) return;
          try {
            const bytes = await withinBudget(() => generate(python, url, signal)).catch(error => {
              if (!preview || preview === url || signal.aborted) throw error;
              return withinBudget(() => generate(python, preview, signal));
            });
            const digest = createHash("sha256").update(bytes).digest("hex");
            // Compare bytes once for older thumbnails whose filename used a hash of both sizes.
            const legacy = record.hash && !record.digest && await withinBudget(() => session.get(thumbnailFile(record.hash), signal));
            if (record.digest !== digest && !(legacy && legacy.equals(bytes))) {
              let upload = uploads.get(digest);
              if (!upload) {
                upload = (async () => {
                  const name = thumbnailFile(digest);
                  if (await withinBudget(() => session.exists(name))) return;
                  await withinBudget(() => session.putAtomic(name, bytes, signal));
                  uploaded++;
                })();
                uploads.set(digest, upload);
              }
              await upload;
              record.hash = digest;
            }
            record.digest = digest;
            record.retryAt = now + 14 * day;
            processed++;
            if (processed % 100 === 0) console.log("Card thumbnails processed:", processed);
          } catch (error) {
            if (signal.aborted) return;
            record.retryAt = now + day;
            const message = error?.stderr?.toString().trim() || error?.message || String(error);
            console.warn("Thumbnail unavailable for", facility, url, message);
          }
        }
      }));
    } catch (error) {
      if (!signal.aborted) console.warn("Thumbnail upload setup failed:", error.message);
    } finally {
      clearTimeout(timer);
      if (session !== remote) session?.close();
      if (signal.aborted) console.warn(signal.reason.message);
    }
  }

  const stems = Object.fromEntries([...records]
    .filter(([, value]) => value.hash)
    .map(([url, value]) => [url, prefix + value.hash]));
  try {
    await writeFile(index + ".tmp", JSON.stringify(Object.fromEntries(records)));
    await rename(index + ".tmp", index);
  } catch (error) {
    console.warn("Thumbnail index could not be saved:", error.message);
  }
  console.log("Card thumbnails processed:", processed, "New uploads:", uploaded,
    "Catalogue coverage:", Object.keys(stems).length + "/" + coverPhotos.size);
  return stems;
}

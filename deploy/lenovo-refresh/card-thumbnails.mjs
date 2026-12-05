import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { facilityThumbnails } from "../../src/photos.ts";

const exec = promisify(execFile);
const encoder = fileURLToPath(new URL("./encode-thumbnail.py", import.meta.url));
const widths = [160, 400];
const hashPattern = /^[a-f0-9]{64}$/u;
const day = 86_400_000;
const cacheRules = Buffer.from([
  "RewriteEngine On",
  "RewriteCond %{REQUEST_FILENAME} !-f",
  "RewriteRule \\.webp$ - [R=404,L]",
  "AddType image/webp .webp",
  '<FilesMatch "^[a-f0-9]{64}-(160|400)\\.webp$">',
  '  Header set Cache-Control "public, max-age=31536000, immutable" "expr=%{REQUEST_STATUS} == 200"',
  "</FilesMatch>",
  "",
].join("\n"));

async function encode(python, url, signal) {
  const { stdout } = await exec(python, [encoder, url], { timeout: 14_000, signal, maxBuffer: 512_000 });
  const result = JSON.parse(stdout);
  return widths.map(width => Buffer.from(result[width], "base64"));
}

export async function publishCardThumbnails(remote, state, catalogue, {
  python, limit = 48, now = Date.now(), generate = encode,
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
    if (photo) coverPhotos.set(photo.url, facility.name);
  }

  const records = new Map();
  const due = [];
  for (const [url, facility] of coverPhotos) {
    const stored = previous?.[url];
    const priorStem = catalogue.cardThumbnails?.[url];
    const previousHash = priorStem?.startsWith(prefix) ? priorStem.slice(prefix.length) : undefined;
    const hash = hashPattern.test(stored?.hash) ? stored.hash : hashPattern.test(previousHash) ? previousHash : undefined;
    const record = { hash, retryAt: Number.isFinite(stored?.retryAt) ? stored.retryAt : 0 };
    records.set(url, record);
    if (record.retryAt <= now) due.push({ url, facility, record });
  }
  // Fill missing entries before refreshing an existing thumbnail.
  due.sort((a, b) => Number(Boolean(a.record.hash)) - Number(Boolean(b.record.hash)) || a.record.retryAt - b.record.retryAt);
  let generated = 0;
  if (due.length) {
    try {
      if (!await remote.exists("thumbs")) await remote.mkdir("thumbs");
      await remote.dir("thumbs");
      if (!(await remote.get("thumbs/.htaccess"))?.equals(cacheRules)) {
        await remote.putAtomic("thumbs/.htaccess", cacheRules);
      }
      const signal = AbortSignal.timeout(65_000);
      const queue = due.slice(0, limit).values();
      await Promise.all(Array.from({ length: 5 }, async () => {
        for (const { url, facility, record } of queue) {
          if (signal.aborted) return;
          try {
            const variants = await generate(python, url, signal);
            const digest = createHash("sha256");
            for (const bytes of variants) digest.update(createHash("sha256").update(bytes).digest());
            const hash = digest.digest("hex");
            if (hash !== record.hash) {
              for (const [i, width] of widths.entries()) {
                const name = "thumbs/" + hash + "-" + width + ".webp";
                if (!await remote.exists(name)) await remote.putAtomic(name, variants[i]);
                await remote.verifyThumbnail(name, variants[i], signal);
              }
            }
            record.hash = hash;
            record.retryAt = now + 14 * day;
            generated++;
          } catch (error) {
            if (signal.aborted) return;
            record.retryAt = now + day;
            console.warn("Thumbnail unavailable for", facility, url, (error.stderr || error.message).trim());
          }
        }
      }));
    } catch (error) {
      console.warn("Thumbnail upload setup failed:", error.message);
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
  console.log("Card thumbnails verified this run:", generated, "Catalogue coverage:", Object.keys(stems).length + "/" + coverPhotos.size);
  return stems;
}

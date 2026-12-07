import assert from "node:assert/strict";
import { copyFile, readFile, writeFile } from "node:fs/promises";

const file = path => new URL(path, import.meta.url);
const [mode] = process.argv.slice(2);
const makeCopy = mode === "--write";
if (process.argv.length > 3 || (mode && !["--write", "--live"].includes(mode))) {
  throw new Error("Usage: node ios/app-store/verify.mjs [--write|--live]");
}

const listing = JSON.parse(await readFile(file("listing.json")));
const store = listing.app;
const entries = Object.entries(listing.localizations);
assert.deepEqual(entries.map(([locale]) => locale), ["sv", "en-GB"]);
assert.equal(store.primaryLanguage, "sv");
assert.equal(store.price, "Free");
assert.equal(store.release, "Manual");
for (const [locale, fields] of entries) {
  for (const [key, limit] of [["name", 30], ["subtitle", 30], ["promotionalText", 170], ["description", 4000]]) {
    const length = Array.from(fields[key]).length;
    assert(length > 0 && length <= limit, `${locale} ${key}: ${length}/${limit} characters`);
  }
  assert(Buffer.byteLength(fields.keywords) <= 100, `${locale} keywords exceed 100 UTF-8 bytes`);
  assert(fields.keywords.split(",").every(word => word.trim() === word && Array.from(word).length > 2), `${locale} keywords contain an invalid entry`);
  for (const key of ["supportURL", "privacyURL", "marketingURL"]) {
    const url = new URL(fields[key]);
    assert.equal(url.origin, "https://swim.voltura.se", `${locale} ${key}`);
    if (key !== "marketingURL") {
      await readFile(new URL(`../../public${url.pathname}index.html`, import.meta.url));
    }
  }
}

const lines = [
  "# App Store Connect copy",
  "",
  "Copy each field into App Store Connect. Swedish is the primary listing and English (U.K.) is the second localization.",
  "",
];

const fields = [["name", "App name"], ["subtitle", "Subtitle"], ["promotionalText", "Promotional text"],
  ["description", "Description"], ["keywords", "Keywords"], ["supportURL", "Support URL"],
  ["privacyURL", "Privacy policy URL"], ["marketingURL", "Marketing URL"]];
for (const [locale, copy] of entries) {
  lines.push(`## ${locale === "sv" ? "Swedish" : "English (U.K.)"}`, "");
  for (const [key, label] of fields) lines.push(`### ${label}`, "", copy[key], "");
}

const copy = lines.join("\n");
const icon = file("app-icon-1024.png");
if (makeCopy) {
  await writeFile(file("listing.md"), copy);
  await copyFile(file("../App/Generated/Assets.xcassets/AppIcon.appiconset/AppIcon.png"), icon);
} else {
  const saved = (await readFile(file("listing.md"), "utf8")).replaceAll("\r\n", "\n");
  assert.equal(saved, copy, "Regenerate listing.md with verify.mjs --write");
}

const png = await readFile(icon);
assert.equal(png.subarray(1, 4).toString("ascii"), "PNG");
assert.equal(png.readUInt32BE(16), 1024);
assert.equal(png.readUInt32BE(20), 1024);
assert.equal(png[25], 2, "The App Store icon must be opaque RGB");
const generated = file("../App/Generated/Assets.xcassets/AppIcon.appiconset/AppIcon.png");
try {
  assert((await readFile(generated)).equals(png), "The handoff icon differs from the generated build asset. Run verify.mjs --write.");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const notes = (await readFile(file("review-notes.txt"), "utf8")).trim();
assert(notes.length > 0 && notes.length <= 4000, "Review notes are missing or exceed 4,000 characters");
const config = await readFile(file("../App/App.xcconfig"), "utf8");
assert(config.split(/\r?\n/).includes(`PRODUCT_BUNDLE_IDENTIFIER = ${store.bundleID}`), "Bundle ID differs from the Xcode configuration");
assert(config.split(/\r?\n/).includes(`MARKETING_VERSION = ${store.version}`), "Version differs from the Xcode configuration");

console.log("Verified Swedish and English copy, review notes, support and privacy page sources, Xcode identity, and 1024 px RGB icon.");

if (mode === "--live") {
  const checks = await Promise.all(entries.flatMap(([, fields]) => ["supportURL", "privacyURL"].map(async key => {
    const url = new URL(fields[key]);
    const expected = await readFile(new URL(`../../public${url.pathname}index.html`, import.meta.url), "utf8");
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      const html = await response.text();
      console.log(`${response.status} ${url.href}`);
      return response.ok && html.includes(expected.match(/<title>[^<]+<\/title>/u)?.[0] ?? "\0");
    } catch (error) {
      console.error(`${url.href}: ${error.message}`);
      return false;
    }
  })));
  if (!checks.every(Boolean)) {
    console.error("Publish and verify the English and Swedish support and privacy pages before submitting.");
    process.exitCode = 1;
  }
}

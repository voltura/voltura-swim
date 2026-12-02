import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);
const base = process.env.SWIM_BASE || "/";
const canonical = "https://swim.voltura.se";
const root = await readFile(new URL("index.html", dist), "utf8");
const catalogue = JSON.parse(await readFile(new URL("data/catalog.v1.json", dist), "utf8"));
const html = value => String(value).replace(/[&<>"']/gu, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

for (const facility of catalogue.facilities) {
  if (!/^[a-z0-9-]+$/u.test(facility.id)) throw new Error("Invalid facility ID");
  const path = `bad/${facility.id}/`;
  const title = html(`${facility.name} · Voltura Swim`);
  const description = html(`${facility.name} in Stockholm. See swimming hours, pools and directions.`);
  const document = root.replace("<title>Voltura Swim</title>", `<title>${title}</title>`)
    .replace('property="og:title" content="Voltura Swim"', `property="og:title" content="${title}"`)
    .replace(/((?:name|property)="(?:description|og:description)" content=")[^"]+/gu, (_match, prefix) => prefix + description)
    .replaceAll(canonical + '/"', canonical + "/" + path + '"');
  await mkdir(new URL(path, dist), { recursive: true });
  await writeFile(new URL(path + "index.html", dist), document);
}
await writeFile(new URL("404.html", dist), root);
const assets = (await readdir(new URL("assets/", dist))).sort().map(path => "assets/" + path);
const worker = await readFile(new URL("sw.template.js", import.meta.url), "utf8");
const branding = ["icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable.png", "lane-card.webp", "manifest.webmanifest"];
for (const variant of ["baltic-dark", "slate-light", "slate-dark", "sand-light", "sand-dark"]) {
  branding.push(`manifest-${variant}.webmanifest`, ...branding.slice(0, 5).map(file => `icons/${variant}/${file}`));
}
const source = createHash("sha256").update(assets.join("\n") + worker + base + root);
for (const path of branding) source.update(await readFile(new URL(path, dist)));
const revision = source.digest("hex").slice(0, 12);
const initialAssets = ["", ...branding, "data/catalog.v1.json", ...assets].map(path => base + path);
await writeFile(new URL("sw.js", dist), worker
  .replace("__REVISION__", revision)
  .replace("__ASSETS__", JSON.stringify(initialAssets))
  .replace("__BASE__", JSON.stringify(base)));

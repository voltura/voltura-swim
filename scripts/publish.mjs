import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { colorModes, themeIds } from "../src/appearance.ts";
import { isCatalogSnapshot } from "./catalog-snapshot.mjs";

const dist = new URL("../dist/", import.meta.url);
const base = process.env.SWIM_BASE || "/";
const canonical = "https://swim.voltura.se";
const site = process.env.SWIM_SITE_URL?.replace(/^http:/u, "https:").replace(/\/$/u, "") || canonical;
const rootPath = new URL("index.html", dist);
const root = (await readFile(rootPath, "utf8")).replaceAll(canonical, site);
const catalogue = JSON.parse(await readFile(new URL("data/catalog.v1.json", dist), "utf8"));
await rm(new URL("data/", dist), { recursive: true });
if (!isCatalogSnapshot(catalogue)) throw new Error("Cannot publish an invalid catalogue.");
const html = value => String(value).replace(/[&<>"']/gu, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

for (const facility of catalogue.facilities) {
  const path = `bad/${facility.id}/`;
  const title = html(`${facility.name} · Voltura Swim`);
  const description = html(`${facility.name} in ${facility.municipality}. See swimming hours, pools and directions.`);
  const document = root.replace("<title>Voltura Swim</title>", () => `<title>${title}</title>`)
    .replace('property="og:title" content="Voltura Swim"', () => `property="og:title" content="${title}"`)
    .replace(/((?:name|property)="(?:description|og:description)" content=")[^"]+/gu, (_match, prefix) => prefix + description)
    .replaceAll(site + '/"', site + "/" + path + '"');
  await mkdir(new URL(path, dist), { recursive: true });
  await writeFile(new URL(path + "index.html", dist), document);
}
await writeFile(rootPath, root);
await writeFile(new URL("404.html", dist), root);
const assets = (await readdir(new URL("assets/", dist))).sort().map(path => "assets/" + path);
const worker = await readFile(new URL("sw.template.js", import.meta.url), "utf8");
const installIcons = ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable.png"];
const variants = themeIds.flatMap(theme => colorModes.map(mode => `${theme}-${mode}`)).filter(variant => variant !== "baltic-light");
const branding = ["icon.svg", "manifest.webmanifest", ...installIcons,
  ...variants.flatMap(variant => [`icons/${variant}/icon.svg`, `manifest-${variant}.webmanifest`])];
const optionalIcons = variants.flatMap(variant => installIcons.map(file => `icons/${variant}/${file}`));
const flags = (await readdir(new URL("flags/", dist))).filter(path => path.endsWith(".svg")).sort().map(path => `flags/${path}`);
const operatorAssets = (await readdir(new URL("operators/", dist))).sort().map(path => "operators/" + path);
const photos = (await readdir(new URL("photos/", dist))).sort().map(path => "photos/" + path);
const optionalAssets = [...optionalIcons, ...operatorAssets, ...photos];
const source = createHash("sha256").update(assets.join("\n") + worker + base + root);
for (const path of [...branding, ...flags, ...optionalAssets]) source.update(await readFile(new URL(path, dist)));
const revision = source.digest("hex").slice(0, 12);
const initialAssets = ["", ...branding, ...flags, ...assets].map(path => base + path);
await writeFile(new URL("sw.js", dist), worker
  .replace("__REVISION__", revision)
  .replace("__ASSETS__", JSON.stringify(initialAssets))
  .replace("__OPTIONAL_ASSETS__", JSON.stringify(optionalAssets.map(path => base + path)))
  .replace("__BASE__", JSON.stringify(base)));

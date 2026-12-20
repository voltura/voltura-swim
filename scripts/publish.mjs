import { createHash } from "node:crypto";
import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { colorModes, themeIds } from "../src/appearance.ts";
import { escape as html } from "../src/html.ts";
import { publishMarketPages } from "./market-pages.mjs";
import { isInternationalVenueId, validateMarketCatalogue } from "./market-catalogue.mjs";
import { isMarket } from "../src/markets.ts";
import { matchesSwedishPages, publishedSweden } from "./swedish-pages.mjs";
import { isCatalogSnapshot } from "./catalog-snapshot.mjs";
import { publishSearchPages, withAppRevision } from "./search-pages.mjs";

const dist = new URL("../dist/", import.meta.url);
const base = process.env.SWIM_BASE || "/";
const canonical = "https://swim.voltura.se";
const site = process.env.SWIM_SITE_URL?.replace(/^http:/u, "https:").replace(/\/$/u, "") || canonical;
const rootPath = new URL("index.html", dist);
const assets = (await readdir(new URL("assets/", dist))).sort().map(path => "assets/" + path);
// Fetch the app alongside the entry module instead of waiting for its dynamic import.
const appWarmup = assets.filter(path => /^assets\/main-[\w-]+\.js$/u.test(path))
  .map(path => `<link rel="modulepreload" crossorigin href="${html(base + path)}">`).join("\n    ");
const mapWarmup = assets.filter(path => /^assets\/map-[\w-]+\.(?:js|css)$/u.test(path))
  .map(path => `<meta name="voltura-swim-map-asset" content="${html(base + path)}">`).join("\n    ");
const template = (await readFile(rootPath, "utf8")).replaceAll(canonical, site)
  .replace("</head>", `${appWarmup}\n    ${mapWarmup}\n  </head>`);
const catalogue = process.env.SWIM_HOSTED_SWEDEN === "1" ? await publishedSweden() : JSON.parse(await readFile(new URL("data/catalog.v1.json", dist), "utf8"));
await rm(new URL("data/", dist), { recursive: true });
if (!isCatalogSnapshot(catalogue) || catalogue.facilities.some(({ id }) => isInternationalVenueId(id))) {
  throw new Error("Cannot publish an invalid Swedish catalogue.");
}
const worker = await readFile(new URL("sw.template.js", import.meta.url), "utf8");
const installIcons = ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable.png"];
const variants = themeIds.flatMap(theme => colorModes.map(mode => `${theme}-${mode}`)).filter(variant => variant !== "baltic-light");
const branding = ["icon.svg", "manifest.webmanifest", ...installIcons,
  ...variants.flatMap(variant => [`icons/${variant}/icon.svg`, `manifest-${variant}.webmanifest`])];
const optionalIcons = variants.flatMap(variant => installIcons.map(file => `icons/${variant}/${file}`));
const flags = (await readdir(new URL("flags/", dist))).filter(path => path.endsWith(".svg")).sort().map(path => `flags/${path}`);
const operatorAssets = (await readdir(new URL("operators/", dist))).sort().map(path => "operators/" + path);
const coatsOfArms = (await readdir(new URL("arms/", dist))).filter(path => path.endsWith(".png")).sort().map(path => "arms/" + path);
const municipalityMaps = (await readdir(new URL("municipality-maps/", dist))).filter(path => path.endsWith(".svg")).sort().map(path => "municipality-maps/" + path);
const source = createHash("sha256").update(assets.join("\n") + worker + base);
for (const path of [...branding, ...optionalIcons, ...flags, ...operatorAssets, ...coatsOfArms, ...municipalityMaps]) source.update(await readFile(new URL(path, dist)));
const marketIds = (process.env.VITE_SWIM_PUBLISHED_MARKETS ?? "").split(",").filter(Boolean);
const showPilots = process.env.VITE_SWIM_PILOTS === "1";
if (marketIds.some(id => !isMarket(id) || id === "se") || new Set(marketIds).size !== marketIds.length) throw new Error("Invalid published markets");
const marketRoots = (await readdir(new URL("pilots/", dist))).sort();
const marketCatalogues = [];
const pilotAssets = [];
for (const market of marketRoots) {
  const publicMarket = marketIds.includes(market);
  if (!publicMarket && !showPilots) continue;
  const path = `pilots/${market}/catalog.v1.json`;
  const snapshot = JSON.parse(await readFile(new URL(path, dist), "utf8"));
  validateMarketCatalogue(market, snapshot, publicMarket);
  marketCatalogues.push({ market, snapshot, pilot: !publicMarket });
  source.update(JSON.stringify(snapshot));
  if (!publicMarket) pilotAssets.push(path);
}
if (!showPilots) await rm(new URL("pilots/", dist), { recursive: true });
if (marketIds.some(id => !marketCatalogues.some(item => item.market === id))) throw new Error("Missing published market snapshot");
const { revision, locations } = await publishSearchPages({ dist, template, base, site, catalogue, production: site === canonical,
  international: marketIds.length > 0,
  createRevision: root => source.update(root).digest("hex").slice(0, 12),
});
await publishMarketPages({ dist, template, base, site, revision, catalogue, catalogues: marketCatalogues, locations, production: site === canonical });
const fallback = template.replace("</head>", '<meta name="robots" content="noindex">\n  </head>');
await writeFile(new URL("404.html", dist), withAppRevision(fallback, revision));
const creditsPage = fallback.replace("<title>Voltura Swim</title>", "<title>Image credits · Voltura Swim</title>")
  .replaceAll(site + '/"', site + '/arms/credits.html"');
await writeFile(new URL("arms/credits.html", dist), withAppRevision(creditsPage, revision));
if (!matchesSwedishPages(catalogue, locations, site)) throw new Error("Missing Swedish facility pages");
await writeFile(new URL("sitemap.xml", dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locations.map(url => `  <url><loc>${html(url)}</loc></url>`).join("\n")}
</urlset>
`);
await writeFile(new URL("robots.txt", dist), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
if (site === canonical) {
  const indexNowKey = "9bad4704811443f6a759271f2929ab5b";
  await writeFile(new URL(`${indexNowKey}.txt`, dist), indexNowKey);
}
const locationAssets = assets.filter(path => /\/(?:market-location|nordic-boundaries)-/u.test(path));
const initialAssets = ["", ...branding, ...flags, ...assets.filter(path => !locationAssets.includes(path)), ...pilotAssets].map(path => base + path);
await writeFile(new URL("sw.js", dist), worker
  .replace("__REVISION__", revision)
  .replace("__ASSETS__", JSON.stringify(initialAssets))
  .replace("__OPTIONAL_ASSETS__", JSON.stringify([...optionalIcons, ...operatorAssets, ...coatsOfArms, ...municipalityMaps, ...locationAssets].map(path => base + path)))
  .replace("__BASE__", JSON.stringify(base)));

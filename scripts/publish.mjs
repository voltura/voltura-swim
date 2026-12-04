import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { colorModes, themeIds } from "../src/appearance.ts";
import { counties, municipalityCode } from "../src/geography.ts";
import { countyPagePath, escape as html, facilityPagePath, poolMapPath } from "../src/html.ts";
import { isCatalogSnapshot } from "./catalog-snapshot.mjs";

const dist = new URL("../dist/", import.meta.url);
const base = process.env.SWIM_BASE || "/";
const canonical = "https://swim.voltura.se";
const site = process.env.SWIM_SITE_URL?.replace(/^http:/u, "https:").replace(/\/$/u, "") || canonical;
const rootPath = new URL("index.html", dist);
const template = (await readFile(rootPath, "utf8")).replaceAll(canonical, site);
const catalogue = JSON.parse(await readFile(new URL("data/catalog.v1.json", dist), "utf8"));
await rm(new URL("data/", dist), { recursive: true });
if (!isCatalogSnapshot(catalogue)) throw new Error("Cannot publish an invalid catalogue.");
const link = (path, label) => `<a href="${html(base + path)}">${html(label)}</a>`;
const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
const withContent = (document, heading, content) => document.replace('<div id="app"></div>', () =>
  `<div id="app"><main class="page"><div class="title"><h1>${html(heading)}</h1></div>${content}</main></div>`);
const locations = [site + "/"];

async function publishPage(path, heading, description, content) {
  const title = html(`${heading} · Voltura Swim`);
  const url = site + "/" + path;
  const document = template.replace("<title>Voltura Swim</title>", () => `<title>${title}</title>`)
    .replace('property="og:title" content="Voltura Swim"', () => `property="og:title" content="${title}"`)
    .replace(/((?:name|property)="(?:description|og:description)" content=")[^"]+/gu, (_match, prefix) => prefix + html(description))
    .replaceAll(site + '/"', html(url) + '"');
  await mkdir(new URL(path, dist), { recursive: true });
  await writeFile(new URL(path + "index.html", dist), withContent(document, heading, content));
  locations.push(url);
}

const byName = (a, b) => a.name.localeCompare(b.name, "sv");
const facilities = [...catalogue.facilities].sort(byName);
const countyFacilities = Map.groupBy(facilities, facility => municipalityCode(facility).slice(0, 2));
const countyLinks = list([...counties].sort(byName).map(({ code, name }) => link(countyPagePath(code), name)));
const countyDirectory = link(countyPagePath(), "Browse swimming pools by county");
const poolMap = link(poolMapPath, "Swimming pool map");
const home = site === canonical ? template.replace("</head>",
  '<meta name="google-site-verification" content="IgaWcUJSeCeBDPc2B6g16qNweuWu149sjShGiNw_Cks">\n  </head>') : template;
const root = withContent(home, "Swimming pools in Sweden",
  `<p>Find swimming pools in Sweden, with opening hours, facilities and directions.</p>${list([countyDirectory, poolMap])}`);

await publishPage(poolMapPath, "Swimming pool map of Sweden",
  "Explore swimming facilities across Sweden on the Voltura Swim map.",
  `<p>Explore swimming facilities across Sweden. Select a county to browse its facilities by name.</p>${countyLinks}`);
await publishPage(countyPagePath(), "Swimming pools by county",
  "Browse swimming facilities in all 21 Swedish counties.",
  `<p>Choose a county to find swimming facilities.</p>${countyLinks}<p>${poolMap}</p>`);
for (const { code, name } of counties) {
  const venues = countyFacilities.get(code) ?? [];
  await publishPage(countyPagePath(code), `Swimming pools in ${name}`,
    `Find swimming facilities, pool details and visitor information in ${name}, Sweden.`,
    `<p>${countyDirectory}</p>${venues.length ? list(venues.map(venue =>
      `${link(facilityPagePath(venue.id), venue.name)} · ${html(venue.municipality)}`)) : "<p>No facilities listed.</p>"}`);
}

for (const facility of facilities) {
  const countyCode = municipalityCode(facility).slice(0, 2);
  const county = counties.find(({ code }) => code === countyCode);
  const addresses = [...new Set(facility.sections.map(section => section.address).filter(Boolean))];
  const lengths = [...new Set(facility.sections.flatMap(section => section.pools)
    .map(pool => pool.swimLength ?? pool.length).filter(Boolean))].sort((a, b) => a - b);
  const description = `${facility.name} in ${facility.municipality}, Sweden. See pool details, opening hours and directions.`;
  await publishPage(facilityPagePath(facility.id), facility.name, description, `
    <p>${html(description)}</p>
    ${addresses.length ? list(addresses.map(html)) : ""}
    ${lengths.length ? `<p>Listed pool lengths: ${lengths.join("; ")} m</p>` : ""}
    <p>${county ? link(countyPagePath(county.code), `Swimming pools in ${county.name}`) : countyDirectory}</p>`);
}

await writeFile(rootPath, root);
await writeFile(new URL("404.html", dist), template.replace("</head>", '<meta name="robots" content="noindex">\n  </head>'));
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
const assets = (await readdir(new URL("assets/", dist))).sort().map(path => "assets/" + path);
const worker = await readFile(new URL("sw.template.js", import.meta.url), "utf8");
const installIcons = ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable.png"];
const variants = themeIds.flatMap(theme => colorModes.map(mode => `${theme}-${mode}`)).filter(variant => variant !== "baltic-light");
const branding = ["icon.svg", "manifest.webmanifest", ...installIcons,
  ...variants.flatMap(variant => [`icons/${variant}/icon.svg`, `manifest-${variant}.webmanifest`])];
const optionalIcons = variants.flatMap(variant => installIcons.map(file => `icons/${variant}/${file}`));
const flags = (await readdir(new URL("flags/", dist))).filter(path => path.endsWith(".svg")).sort().map(path => `flags/${path}`);
const operatorAssets = (await readdir(new URL("operators/", dist))).sort().map(path => "operators/" + path);
const source = createHash("sha256").update(assets.join("\n") + worker + base + root);
for (const path of [...branding, ...optionalIcons, ...flags, ...operatorAssets]) source.update(await readFile(new URL(path, dist)));
const revision = source.digest("hex").slice(0, 12);
const initialAssets = ["", ...branding, ...flags, ...assets].map(path => base + path);
await writeFile(new URL("sw.js", dist), worker
  .replace("__REVISION__", revision)
  .replace("__ASSETS__", JSON.stringify(initialAssets))
  .replace("__OPTIONAL_ASSETS__", JSON.stringify([...optionalIcons, ...operatorAssets].map(path => base + path)))
  .replace("__BASE__", JSON.stringify(base)));

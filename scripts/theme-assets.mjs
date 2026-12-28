import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import { colorModes, defaultTheme, themeIds, themePalettes } from "../src/appearance.ts";

const svg = content => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${content}</svg>`;
const png = (markup, size) => new Resvg(markup, {
  fitTo: { mode: "width", value: size }, font: { loadSystemFonts: false },
}).render().asPng();

async function createAssets() {
  const [logo, manifest] = await Promise.all([
    readFile(new URL("../public/icon.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/manifest.webmanifest", import.meta.url), "utf8").then(JSON.parse),
  ]);
  const paths = [...logo.matchAll(/<path[^>]+\/>/gu)].map(match => match[0]);
  if (paths.length !== 2) throw new Error("Expected two paths in the Swim mark");
  const files = new Map();
  for (const [theme, palettes] of Object.entries(themePalettes)) for (const mode of colorModes) {
    const palette = palettes[mode];
    const variant = `${theme}-${mode}`;
    const prefix = `icons/${variant}/`;
    const mark = paths[0].replace(/fill="[^"]+"/u, `fill="${palette["--on-accent"]}"`)
      + paths[1].replace(/fill="[^"]+"/u, `fill="${palette["--tint"]}"`);
    const background = `<rect width="512" height="512" fill="${palette["--accent-strong"]}"`;
    const standard = svg(background + ' rx="110"/>' + mark);
    const maskable = svg(background + '/><g transform="translate(64 64) scale(.75)">' + mark + "</g>");
    files.set(prefix + "icon.svg", { source: standard, type: "image/svg+xml" });
    files.set(prefix + "icon-192.png", { source: png(standard, 192), type: "image/png" });
    files.set(prefix + "icon-512.png", { source: png(standard, 512), type: "image/png" });
    files.set(prefix + "apple-touch-icon.png", { source: png(svg(background + "/>" + mark), 180), type: "image/png" });
    files.set(prefix + "icon-maskable.png", { source: png(maskable, 512), type: "image/png" });
    const themed = { ...manifest, background_color: palette["--background"], theme_color: palette["--background"],
      icons: manifest.icons.map(icon => ({ ...icon, src: prefix + icon.src })) };
    files.set(`manifest-${variant}.webmanifest`, { source: JSON.stringify(themed, null, 2) + "\n", type: "application/manifest+json" });
  }
  return files;
}

export function themeAssets() {
  // Include all palettes in the blocking stylesheet so a saved theme is ready
  // before the app loads. The same rules handle later changes in Settings.
  const themeCSS = Object.entries(themePalettes).flatMap(([theme, modes]) => colorModes.map(mode => {
    const properties = Object.entries(modes[mode]).map(([key, value]) => `${key}:${value}`);
    return `:root[data-theme="${theme}"][data-mode="${mode}"]{${properties.join(";")}}`;
  })).join("\n");
  let generated;
  const load = () => generated ??= createAssets();
  return {
    name: "voltura-swim-theme-assets",
    enforce: "pre",
    transform(source, id) {
      if (id.split("?", 1)[0].endsWith("/src/style.css")) return source + "\n" + themeCSS;
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const { light, dark } = themePalettes[defaultTheme];
        return html.replaceAll("%SWIM_DEFAULT_THEME%", defaultTheme)
          .replaceAll("%SWIM_THEME_IDS%", themeIds.join(" "))
          .replaceAll("%SWIM_LIGHT_BACKGROUND%", light["--background"])
          .replaceAll("%SWIM_DARK_BACKGROUND%", dark["--background"]);
      },
    },
    async configureServer(server) {
      const files = await load();
      const base = server.config.base;
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?", 1)[0];
        const asset = path?.startsWith(base) && files.get(path.slice(base.length));
        if (!asset || !["GET", "HEAD"].includes(request.method)) return next();
        response.setHeader("Content-Type", asset.type);
        response.end(asset.source);
      });
    },
    async generateBundle() {
      for (const [fileName, { source }] of await load()) this.emitFile({ type: "asset", fileName, source });
    },
  };
}

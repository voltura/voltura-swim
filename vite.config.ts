import { readFileSync, writeFileSync } from "node:fs";
import { publishedSweden } from "./scripts/swedish-pages.mjs";
import { defineConfig } from "vite";
import { themeAssets } from "./scripts/theme-assets.mjs";
import { markets } from "./src/markets.ts";

// Only production Pages opts in. Keep the offline seed untouched and use the
// same immutable release for the chooser count and the generated pages.
const sweden = process.env.SWIM_HOSTED_SWEDEN === "1" ? await publishedSweden() : undefined;
const marketCounts = Object.fromEntries(Object.keys(markets).map(market => {
  if (market === "se" && sweden) return [market, sweden.facilities.length];
  const directory = market === "se" ? "data" : `pilots/${market}`;
  const { facilities } = JSON.parse(readFileSync(new URL(`./public/${directory}/catalog.v1.json`, import.meta.url), "utf8"));
  return [market, new Set(facilities.map(({ id }: { id: string }) => id)).size];
}));

export default defineConfig({
  base: process.env.SWIM_BASE || "/",
  define: { __SWIM_MARKET_COUNTS__: JSON.stringify(marketCounts) },
  build: { target: ["chrome107", "edge107", "firefox104", "safari16"] },
  plugins: [themeAssets(), {
    name: "swim-pages",
    apply: "build",
    writeBundle() {
      if (sweden) writeFileSync(new URL("./dist/data/catalog.v1.json", import.meta.url), JSON.stringify(sweden));
    },
    transformIndexHtml(_, { bundle }) {
      // Fetch the app alongside the entry module instead of waiting for its dynamic import.
      const main = Object.keys(bundle ?? {}).find(path => /^assets\/main-[\w-]+\.js$/u.test(path));
      if (main) return [{ tag: "link", attrs: { rel: "modulepreload", crossorigin: true,
        href: (process.env.SWIM_BASE || "/") + main } }];
    },
  }, {
    name: "swim-image-credits",
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        if (request.url?.split("?")[0] === server.config.base + "arms/credits.html") {
          request.url = server.config.base + "index.html";
        }
        next();
      });
    },
  }],
});

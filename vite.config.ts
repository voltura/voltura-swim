import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { themeAssets } from "./scripts/theme-assets.mjs";
import { markets } from "./src/markets.ts";

const marketCounts = Object.fromEntries(Object.keys(markets).map(market => {
  const directory = market === "se" ? "data" : `pilots/${market}`;
  const { facilities } = JSON.parse(readFileSync(new URL(`./public/${directory}/catalog.v1.json`, import.meta.url), "utf8"));
  return [market, new Set(facilities.map(({ id }: { id: string }) => id)).size];
}));

export default defineConfig({
  base: process.env.SWIM_BASE || "/",
  define: { __SWIM_MARKET_COUNTS__: JSON.stringify(marketCounts) },
  build: { target: ["chrome107", "edge107", "firefox104", "safari16"] },
  plugins: [themeAssets(), {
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

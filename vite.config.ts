import { defineConfig } from "vite";
import { themeAssets } from "./scripts/theme-assets.mjs";

export default defineConfig({
  base: process.env.SWIM_BASE || "/",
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

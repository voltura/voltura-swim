import { defineConfig } from "vite";
import { themeAssets } from "./scripts/theme-assets.mjs";

export default defineConfig({
  base: process.env.SWIM_BASE || "/",
  build: { target: ["chrome107", "edge107", "firefox104", "safari16"] },
  plugins: [themeAssets()],
});

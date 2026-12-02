import { defineConfig } from "vite";
import { themeAssets } from "./scripts/theme-assets.mjs";

export default defineConfig({ base: process.env.SWIM_BASE || "/", plugins: [themeAssets()] });

import { defineConfig } from "astro/config";
import { wedding } from "./src/config/wedding.js";

export default defineConfig({
  site: wedding.site.url,
  output: "static",
  build: { inlineStylesheets: "never", assets: "assets" },
  vite: { build: { assetsInlineLimit: 0 } },
  // Placeholder photos are fetched from Unsplash at build time and served from this site.
  image: { layout: "constrained", domains: ["images.unsplash.com"] },
});

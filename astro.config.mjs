import { defineConfig } from "astro/config";
import { wedding } from "./src/config/wedding.js";

export default defineConfig({
  site: wedding.site.url,
  output: "static",
  build: { inlineStylesheets: "never", assets: "assets" },
  vite: { build: { assetsInlineLimit: 0 } },
  image: { layout: "constrained" },
  devToolbar: { enabled: false },
});

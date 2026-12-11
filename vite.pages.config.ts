// Static build for GitHub Pages (client-only SPA, no server). Used by: npm run build:pages
// The normal vite.config.ts is untouched, so Lovable keeps working as before.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  nitro: false,
  vite: { base: process.env.BASE_PATH ?? "/" },
  tanstackStart: {
    spa: { enabled: true, prerender: { outputPath: "/index.html", crawlLinks: false } },
  },
});

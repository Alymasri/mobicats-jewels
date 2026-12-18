import { defineConfig } from "vite";
export default defineConfig({
  // Served from GitHub Pages at /gem-studio/. Override with BASE=/ for root hosting.
  base: process.env.BASE ?? "/gem-studio/",
  build: { target: "es2022", chunkSizeWarningLimit: 800 },
});

import { defineConfig } from "vite";
import { resolve } from "node:path";
export default defineConfig({
  // Served from GitHub Pages under the repo name. Override with BASE=/ for root hosting.
  base: process.env.BASE ?? "/mobicats-jewels/",
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      input: {
        home: resolve(__dirname, "index.html"),
        ring: resolve(__dirname, "ring.html"),
        gems: resolve(__dirname, "gems.html"),
        diamonds: resolve(__dirname, "diamonds.html"),
        reference: resolve(__dirname, "reference.html"),
        learn: resolve(__dirname, "learn.html"),
        dealer: resolve(__dirname, "dealer.html"),
        identify: resolve(__dirname, "identify.html"),
      },
    },
  },
});

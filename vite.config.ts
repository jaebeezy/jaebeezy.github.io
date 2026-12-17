import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * GitHub Pages only has real files, so opening jae-young.com/about directly would 404.
 * Pages serves 404.html for any missing path, so make it a copy of the app: it boots,
 * reads the URL, and shows the right view.
 */
const spaFallback = (): Plugin => ({
  name: "spa-404-fallback",
  apply: "build",
  enforce: "post",
  generateBundle(_, bundle) {
    const index = bundle["index.html"];
    if (index?.type === "asset") this.emitFile({ type: "asset", fileName: "404.html", source: index.source });
  },
});

// Custom domain (jae-young.com) serves from the root, so base stays "/".
export default defineConfig({
  plugins: [react(), spaFallback()],
  build: {
    // three.js (the 3D cat) is lazy-loaded in its own chunk, so a large chunk is expected.
    chunkSizeWarningLimit: 1000,
  },
});

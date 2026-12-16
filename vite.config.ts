import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Custom domain (jae-young.com) serves from the root, so base stays "/".
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js (the 3D cat) is lazy-loaded in its own chunk, so a large chunk is expected.
    chunkSizeWarningLimit: 1000,
  },
});

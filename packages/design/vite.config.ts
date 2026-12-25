import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Builds what is published: the components, without the examples. */
export default defineConfig({
  plugins: [
    react(),
    {
      name: "theme",
      generateBundle() {
        const theme = readFileSync("src/theme.css", "utf8");
        // The class names end up in one file.
        const source = theme.replace('@source "./components"', '@source "./index.js"');
        this.emitFile({ type: "asset", fileName: "theme.css", source });
      },
    },
  ],
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index" },
    minify: false,
    rollupOptions: {
      // Everything from npm is installed by the app.
      external: /^[^./]/,
      // For Next.js, where components run on the server unless told otherwise.
      output: { banner: '"use client";' },
    },
  },
});

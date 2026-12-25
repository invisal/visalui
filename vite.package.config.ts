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
        // Tailwind skips node_modules, so the theme points it at the class names.
        const theme = readFileSync("src/theme.css", "utf8");
        const lastImport = theme.lastIndexOf("@import");
        const end = theme.indexOf("\n", lastImport) + 1;
        this.emitFile({
          type: "asset",
          fileName: "theme.css",
          source: `${theme.slice(0, end)}\n@source "./index.js";\n${theme.slice(end)}`,
        });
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

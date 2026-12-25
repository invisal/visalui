import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The components' source and not their build, so changes show at once.
  resolve: { conditions: ["visaldb-source", ...defaultClientConditions] },
});

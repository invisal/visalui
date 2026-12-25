import { readFile } from "node:fs/promises";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { codeToHtml } from "shiki";
import { defaultClientConditions, defineConfig, type Plugin } from "vite";

/** Import a file with ?code to get its text, plain and as highlighted HTML. */
const code: Plugin = {
  name: "code",
  enforce: "pre",
  async load(id) {
    if (!id.endsWith("?code")) return;
    const text = (await readFile(id.slice(0, -"?code".length), "utf8")).trimEnd();
    const html = await codeToHtml(text, {
      lang: "tsx",
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
    });
    return `export default ${JSON.stringify({ code: text, html })}`;
  },
};

export default defineConfig({
  plugins: [code, react(), tailwindcss()],
  // The components' source and not their build, so changes show at once.
  resolve: { conditions: ["visaldb-source", ...defaultClientConditions] },
});

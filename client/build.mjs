// Standalone static build for GitHub Pages.
// Bundles the React client to client/dist/main.js and copies index.html.
// CSS is compiled separately by the Tailwind CLI (see build:client).
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const clientDir = dirname(fileURLToPath(import.meta.url));
const outdir = join(clientDir, "dist");

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

const result = await Bun.build({
  entrypoints: [join(clientDir, "src/main.tsx")],
  outdir,
  naming: "main.js",
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

copyFileSync(join(clientDir, "index.html"), join(outdir, "index.html"));
console.log("Built client/dist (main.js + index.html); styles.css via Tailwind CLI");

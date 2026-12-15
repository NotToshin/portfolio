import { build } from "esbuild";
import { copyFileSync, mkdirSync, renameSync } from "node:fs";
const outdir = process.argv[2] || "dist";
await build({
  entryPoints: ["studio.tsx"],
  bundle: true,
  minify: true,
  outdir,
  loader: { ".woff2": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
});
const server = process.argv[3] || outdir;
mkdirSync(server, { recursive: true });
if (server !== outdir) renameSync(outdir + "/studio.js", server + "/studio.js");
copyFileSync("index.html", server + "/index.html");
copyFileSync(
  "node_modules/@fontsource-variable/inter/LICENSE",
  outdir + "/inter-license.txt",
);

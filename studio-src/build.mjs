import { build } from "esbuild";
import { copyFileSync } from "node:fs";
const outdir = process.argv[2] || "dist";
await build({
  entryPoints: ["studio.tsx"],
  bundle: true,
  minify: true,
  outdir,
  loader: { ".woff2": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
});
copyFileSync("index.html", outdir + "/index.html");
copyFileSync(
  "node_modules/@fontsource-variable/inter/LICENSE",
  outdir + "/inter-license.txt",
);

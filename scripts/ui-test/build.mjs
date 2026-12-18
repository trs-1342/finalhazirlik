// Arayüz testleri için uygulamayı tek dosyada paketler (jsdom'da çalıştırılır).
import * as esbuild from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
await esbuild.build({
  entryPoints: [path.join(here, "entry.tsx")],
  bundle: true,
  outfile: path.join(root, ".ui-test/bundle.js"),
  format: "iife",
  platform: "browser",
  jsx: "automatic",
  alias: { "@": root },
  define: { "process.env.NODE_ENV": '"development"' },
  loader: { ".css": "empty" },
  logLevel: "warning",
});

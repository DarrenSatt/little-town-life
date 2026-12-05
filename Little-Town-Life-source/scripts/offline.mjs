// Prime all local runtime assets after installation, including lazy 3D chunks.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = await readdir("out/_next/static", { recursive: true });
const urls = [
  "/",
  "/manifest.webmanifest",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  ...files
    .filter((f) => /\.(js|css|woff2|wasm)$/.test(f))
    .map((f) => "/_next/static/" + f),
];
const version = createHash("sha256")
  .update(urls.join("|"))
  .digest("hex")
  .slice(0, 12);
let sw = await readFile("public/sw.js", "utf8");
sw = sw
  .replace(
    "const cacheName='little-town-v1'",
    "const cacheName='little-town-" + version + "'",
  )
  .replace(
    "['/','/manifest.webmanifest','/assets/icon-192.png']",
    JSON.stringify(urls),
  );
await writeFile("out/sw.js", sw);

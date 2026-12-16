// `npm run build:static`: vite build --mode static, then scripts/postbuild-static.mjs.
// In this app the vite process stays alive after the shell prerender finishes (an
// open handle in the prerendered server bundle), so once "Prerendered" is printed
// we give it a moment and stop it, instead of waiting forever.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const vite = "node_modules/vite/bin/vite.js";
const child = spawn(process.execPath, [vite, "build", "--mode", "static"], {
  stdio: ["ignore", "pipe", "inherit"],
});
let done = false;
child.stdout.on("data", (chunk) => {
  const text = chunk.toString();
  process.stdout.write(text);
  if (!done && /Prerendered \d+ pages/.test(text)) {
    done = true;
    setTimeout(() => child.kill(), 3000);
  }
});
child.on("exit", (code) => {
  if (!existsSync("dist/client/_shell.html")) {
    console.error("Static build failed: dist/client/_shell.html was not produced.");
    process.exit(code || 1);
  }
  const post = spawnSync(process.execPath, ["scripts/postbuild-static.mjs"], { stdio: "inherit" });
  process.exit(post.status ?? 1);
});

// Runs after `next build`: adds a hash-based CSP to every exported HTML page
// and fails the build on anything a strict CSP would block.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { applyCsp, inlineScripts, lint } from "./csp.mjs";

const DIST = new URL("../dist/", import.meta.url).pathname;

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

let pages = 0;
const problems = [];
for await (const file of htmlFiles(DIST)) {
  const html = await readFile(file, "utf8");
  for (const issue of lint(html)) problems.push(`${file.replace(DIST, "")}: ${issue}`);
  await writeFile(file, applyCsp(html));
  pages++;
  console.log(`csp  ${file.replace(DIST, "").padEnd(24)} ${inlineScripts(html).length} inline script(s) hashed`);
}

if (pages === 0) {
  console.error("postbuild: no HTML found in dist/. Did next build run with output: 'export'?");
  process.exit(1);
}
if (problems.length) {
  console.error(`postbuild: ${problems.length} CSP problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`postbuild: CSP applied to ${pages} page(s)`);

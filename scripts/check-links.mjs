/** Checks that every site-internal link in dist/ names a page, and an id on it, that exist. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const dist = join(process.cwd(), "dist");
const pages = new Map(
  readdirSync(dist, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".html"))
    .map((name) => [join(dist, name), readFileSync(join(dist, name), "utf8")]),
);

const target = (path) => {
  const file = join(dist, path);
  return /\.\w+$/.test(path) ? file : join(file, "index.html");
};

const broken = new Set();
let links = 0;
for (const [file, html] of pages) {
  for (const [, href] of html.matchAll(/\s(?:href|src)="([/#][^"]*)"/g)) {
    links += 1;
    const [path, id] = href.split("#").map(decodeURIComponent);
    const dest = path ? target(path.split("?")[0]) : file;
    const page = pages.get(dest);
    if (!existsSync(dest)) broken.add(`${relative(dist, file)}: ${href} (no such file)`);
    else if (id && page && !page.includes(`id="${id}"`))
      broken.add(`${relative(dist, file)}: ${href} (no such id)`);
  }
}
if (links === 0) broken.add("no link found; is dist/ built?");

for (const line of [...broken].sort()) console.error(line);
process.exitCode = broken.size > 0 ? 1 : 0;

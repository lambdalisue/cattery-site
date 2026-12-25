/**
 * Cuts the windows the site shows out of shoot.sh's pictures of the whole
 * screen: node scripts/screenshots/crop.mjs <folder with the pictures>
 */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const from = process.argv[2];
if (!from) throw new Error("name the folder the pictures are in");
const to = fileURLToPath(new URL("../../src/assets/screenshots/", import.meta.url));
await mkdir(to, { recursive: true });

const terminal = { left: 160, top: 106, width: 1704, height: 1166 };
const scenes = {
  window: terminal,
  code: terminal,
  palette: terminal,
  "palette-found": terminal,
  preferences: { left: 200, top: 110, width: 1520, height: 1184 },
};
const corner = 32;

for (const [scene, at] of Object.entries(scenes))
  for (const scheme of ["light", "dark"]) {
    const mask = Buffer.from(
      `<svg width="${at.width}" height="${at.height}"><rect width="100%" height="100%" rx="${corner}"/></svg>`,
    );
    await sharp(join(from, `${scene}-${scheme}.png`))
      .extract(at)
      .ensureAlpha()
      .composite([{ input: mask, blend: "dest-in" }])
      .png({ compressionLevel: 9 })
      .toFile(join(to, `${scene}-${scheme}.png`));
  }

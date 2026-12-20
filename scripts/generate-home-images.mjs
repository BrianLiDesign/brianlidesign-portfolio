import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Run from the repo root after replacing any homepage originals.
const assets = JSON.parse(await readFile("src/content/portfolio-images.json", "utf8"));
const root = "public/assets/images";
const output = path.join(root, "home");
await mkdir(output, { recursive: true });

for (const [name, { source, widths, ratio }] of Object.entries(assets)) {
  for (const width of widths) {
    await sharp(path.join(root, source))
      .autoOrient()
      .resize(width, Math.round(width * ratio[1] / ratio[0]), {
        fit: name === "basys3" ? "contain" : "cover",
        background: "#ffffff",
      })
      .webp({ quality: 84 })
      .toFile(path.join(output, `${name}-${width}.webp`));
  }
}

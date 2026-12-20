import cars from "../src/data/cars.js";
import { withValidImages } from "../src/utils/imageUtils.js";
import fs from "node:fs";
import sharp from "sharp";
import exifr from "exifr";
const root = "public/previews";
fs.mkdirSync(root, { recursive: true });
const catalog = cars.map(withValidImages).filter((c) => c.images?.length);
const jobs = catalog.flatMap((c, index) =>
  c.images
    .slice(0, process.argv.includes("--all") || index < 18 ? undefined : 1)
    .map((src, i) => ({
      src,
      key: c.id + "-" + i,
      full: i === 0 && (index < 36 || process.argv.includes("--covers")),
    })),
);
const output = root + "/index.json";
const data = fs.existsSync(output) ? JSON.parse(fs.readFileSync(output)) : {};
const keys = new Set(jobs.map((j) => j.key));
if (process.argv.includes("--all"))
  for (const key of Object.keys(data)) if (!keys.has(key)) delete data[key];
let count = 0,
  errors = 0;
async function worker() {
  while (jobs.length) {
    const { key, src, full } = jobs.shift();
    try {
      if (
        !src.startsWith(
          "https://mycargalery-img.s3.eu-west-par.io.cloud.ovh.net/",
        )
      )
        continue;
      if (data[key]?.src === src && (!full || data[key].full)) continue;
      const r = await fetch(src, {
        headers: full ? {} : { Range: "bytes=0-98303" },
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok || (!full && r.status !== 206)) {
        await r.body?.cancel();
        errors++;
        continue;
      }
      const buffer = Buffer.from(await r.arrayBuffer());
      const {
        Model,
        FNumber,
        ExposureTime,
        ISO,
        FocalLength,
        DateTimeOriginal,
      } = (await exifr.parse(buffer, { gps: false }).catch(() => null)) || {};
      const image = full
        ? buffer
        : await exifr.thumbnail(buffer).catch(() => null);
      if (image)
        await sharp(image)
          .rotate()
          .resize({ width: 720, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(root + "/" + key + ".webp");
      data[key] = {
        src,
        full,
        preview: !!image,
        Model,
        FNumber,
        ExposureTime,
        ISO,
        FocalLength,
        year: DateTimeOriginal?.getFullYear?.(),
      };
      if (++count % 50 === 0) fs.writeFileSync(output, JSON.stringify(data));
    } catch {
      errors++;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
fs.writeFileSync(output, JSON.stringify(data));
console.log({
  count,
  errors,
  previews: Object.values(data).filter((x) => x.preview).length,
});

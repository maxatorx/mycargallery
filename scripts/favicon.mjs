import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const assets = new URL("../public/assets/", import.meta.url);
const source = readFileSync(new URL("mcg-favicon.svg", assets), "utf8");
// At 16 px, snap the lettering to whole pixels to keep the counters open.
const small = source.replace(/<!-- Letterforms[sS]*$/, `
  <path fill="white" transform="scale(4)" d="
    M1 13V8H2L3.5 10L5 8H6V13H5V10L3.5 12L2 10V13Z
    M7 8H10V9H8V12H10V13H7Z
    M11 8H15V9H12V12H14V11H13V10H15V13H11Z"/>
</svg>`);
const sizes = [16, 24, 32, 48, 64, 128, 256];
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
const images = [];
let offset = directory.length;
for (const [index, size] of sizes.entries()) {
  const png = await sharp(Buffer.from(size === 16 ? small : source), { density: 576 })
    .resize(size, size).png().toBuffer();
  const entry = 6 + index * 16;
  directory[entry] = directory[entry + 1] = size % 256;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  images.push(png);
  offset += png.length;
}
writeFileSync(new URL("favicon.ico", assets), Buffer.concat([directory, ...images]));

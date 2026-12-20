import { writeFileSync } from "node:fs";
import cars from "../src/data/cars.js";

const SITE_ROOT = "https://maxime-delmas.fr/mycargallery";
const OUTPUT_FILE = new URL("../public/sitemap.xml", import.meta.url);

function slugifyBrand(brand) {
  return String(brand || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const uniqueBrandSlugs = [...new Set(
  cars
    .filter((car) => Array.isArray(car.images) && car.images.length > 0 && car.brand)
    .map((car) => slugifyBrand(car.brand))
    .filter(Boolean)
)].sort();

const urls = [
  `${SITE_ROOT}/`,
  `${SITE_ROOT}/brands`,
  ...cars.filter(c=>c.images?.length).map(c=>SITE_ROOT+"/?car="+c.id),
  ...uniqueBrandSlugs.map((slug) => `${SITE_ROOT}/brands/${slug}`),
];

const lastmod = new Date().toISOString();

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>
    <loc>${url}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`).join("\n")}
</urlset>
`;

writeFileSync(OUTPUT_FILE, xml, "utf8");
console.log(`Sitemap generated with ${urls.length} URLs.`);

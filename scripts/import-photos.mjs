import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import exifr from "exifr";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import {
  createOvhS3Client,
  loadLocalEnv,
  getOvhS3Config,
  validateOvhS3Config,
} from "./ovh-s3.config.mjs";
import selection from "./photo-selection.js";

const upload = process.argv.includes("--upload");
const origin = "https://mycargalery-img.s3.eu-west-par.io.cloud.ovh.net/";
const folder = "photo-staging";
const target = "src/data/validatedPhotos.js";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const expectedHashes = JSON.parse(
  fs.readFileSync(folder + "/selection.json", "utf8"),
);
const manifest = [];
const files = [];
fs.mkdirSync(folder, { recursive: true });
const previewDir = upload ? folder + "/previews" : "public/previews/validated";
fs.mkdirSync(previewDir, { recursive: true });
for (const { id, path, photos, spec } of selection) {
  const images = [];
  for (const n of photos) {
    const archived = folder + "/originaux/IMG_" + n + ".jpeg";
    const input = fs.readFileSync(
      fs.existsSync(archived)
        ? archived
        : "public/assets/Nouveau dossier/IMG_" + n + ".jpeg",
    );
    const hash = digest(input);
    const expected = expectedHashes[n];
    if (hash !== expected) throw Error("Original modifié : IMG_" + n);
    const name = path.split("/")[1] + "-" + hash.slice(0, 16) + ".jpeg";
    const local = folder + "/" + name;
    const key = "cars/" + path + "/" + name;
    if (!fs.existsSync(local))
      await sharp(input)
        .rotate()
        .jpeg({ quality: 95, chromaSubsampling: "4:4:4", optimiseCoding: true })
        .toFile(local);
    const bytes = fs.readFileSync(local);
    const meta = await sharp(bytes).metadata();
    if (meta.exif || meta.xmp || meta.iptc || (await exifr.gps(bytes)))
      throw Error("Métadonnées présentes : " + local);
    files.push({ local, key, sha: digest(bytes) });
    {
      const preview = previewDir + "/" + name.replace(/\.jpeg$/, ".webp");
      if (!fs.existsSync(preview)) {
        await sharp(bytes)
          .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 85 })
          .toFile(preview);
      }
      if (upload) files.push({
        local: preview,
        key: "previews/validated/" + name.replace(/\.jpeg$/, ".webp"),
        sha: digest(fs.readFileSync(preview)),
      });
    }
    images.push(upload ? origin + key : local);
  }
  manifest.push({ id, spec, images });
}
if (upload) {
  loadLocalEnv();
  const config = getOvhS3Config();
  if (
    !validateOvhS3Config(config).isValid ||
    config.bucket !== "mycargalery-img" ||
    config.region !== "eu-west-par" ||
    new URL(config.endpoint).origin !==
      "https://s3.eu-west-par.io.cloud.ovh.net"
  )
    throw Error("Configuration OVH absente ou destination non conforme.");
  const client = await createOvhS3Client(config);
  async function publish({ local, key, sha }) {
    const current = await fetch(origin + key, { method: "HEAD" });
    if (!current.ok && ![403, 404].includes(current.status)) {
      throw Error("Vérification OVH impossible : " + key);
    }
    if (!current.ok) {
      const bytes = fs.readFileSync(local);
      if (digest(bytes) !== sha) throw Error("Copie modifiée");
      try {
        await client.send(
          new PutObjectCommand({
            Bucket: config.bucket,
            Key: key,
            Body: bytes,
            ACL: "public-read",
            ContentType: key.endsWith(".webp") ? "image/webp" : "image/jpeg",
            IfNoneMatch: "*",
          }),
        );
      } catch (e) {
        if (e.$metadata?.httpStatusCode !== 412)
          throw Error("Envoi refusé : " + key + " (" + e.name + ")");
      }
    }
    const response = await fetch(origin + key, {
      signal: AbortSignal.timeout(60000),
    });
    if (
      !response.ok ||
      digest(Buffer.from(await response.arrayBuffer())) !== sha
    )
      throw Error("Lecture publique non confirmée : " + key);
    console.log("Vérifié", key);
  }
  for (let i = 0; i < files.length; i += 3) {
    await Promise.all(files.slice(i, i + 3).map(publish));
  }
}
if (
  !upload &&
  fs.existsSync(target) &&
  fs.readFileSync(target, "utf8").includes("published = true")
)
  throw Error("Lot déjà publié");
fs.writeFileSync(
  target,
  "// Généré par scripts/import-photos.mjs\nexport const published = " +
    upload +
    ";\nexport default " +
    JSON.stringify(manifest, null, 2) +
    ";\n",
);
console.log(
  manifest.reduce((count, item) => count + item.images.length, 0) +
    " photos, " +
    manifest.length +
    " modèles. " +
    (upload ? "En ligne sur OVH." : "Prévisualisation locale uniquement."),
);

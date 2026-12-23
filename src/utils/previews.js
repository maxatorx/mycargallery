import { useEffect, useState } from "react";
import batch, { published } from "../data/validatedPhotos.js";

// Keep the full OVH JPEG for the viewer and use the OVH WebP in lists.
export const ovhPreviews = new Map();
if (published) {
  for (const { images } of batch) {
    for (const url of images) {
      const name = url.split("/").pop().replace(/\.jpeg$/, ".webp");
      ovhPreviews.set(url, new URL("/previews/validated/" + name, url).href);
    }
  }
}
let cache, request;
export function usePreview(c, i = 0, tiny = false) {
  const [, refresh] = useState(false);
  useEffect(() => {
    if (cache) return;
    request ??= fetch(import.meta.env.BASE_URL + "previews/index.json")
      .then((r) => r.json())
      .catch(() => ({}));
    request.then((data) => {
      cache = data;
      refresh(true);
    });
  }, []);
  const key = c.id + "-" + i;
  const info = cache?.[key];
  const original = c.images[i];
  if (ovhPreviews.has(original))
    return { src: ovhPreviews.get(original) };
  if (!cache) return {};
  if (info?.src !== original) return { src: original };
  return {
    info,
    src:
      info.preview && (tiny || info.full)
        ? import.meta.env.BASE_URL + "previews/" + key + ".webp"
        : original,
  };
}

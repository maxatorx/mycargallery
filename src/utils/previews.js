import { useEffect, useState } from "react";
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

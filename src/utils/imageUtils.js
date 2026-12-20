export function isValidImageSource(src) {
  if (typeof src !== "string") {
    return false;
  }

  const normalizedSrc = src.trim();

  // Fichiers refusés par le stockage OVH (HTTP 403). Conserver les URL du catalogue source.
  if (/\/(m3competitiong80-17|corvettec4-1[01])\.jpg$/.test(normalizedSrc))
    return false;
  if (!normalizedSrc) {
    return false;
  }

  return /^(https?:\/\/|blob:|data:image\/|\/|assets\/)/i.test(normalizedSrc);
}

export function getValidImages(images) {
  if (!Array.isArray(images)) {
    return [];
  }

  return images.filter(isValidImageSource);
}

export function hasValidImages(car) {
  return getValidImages(car?.images).length > 0;
}

export function withValidImages(car) {
  const validImages = getValidImages(car?.images);

  return {
    ...car,
    images: validImages,
  };
}

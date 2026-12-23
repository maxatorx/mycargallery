import { tr } from "./language.js";
const SITE_ORIGIN = "https://maxime-delmas.fr";
const BASE_PATH = import.meta.env.BASE_URL || "/";
const DEFAULT_TITLE = tr("MyCarGallery — Collection de voitures et motos de prestige");
const DEFAULT_DESCRIPTION = tr("MyCarGallery présente une collection de voitures et motos de prestige avec fiches détaillées, comparateur et favoris.");
const DEFAULT_IMAGE = `${SITE_ORIGIN}${BASE_PATH}assets/favicon.jpeg`;

function ensureMeta(selector, attributes) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  return element;
}

function ensureLink(selector, attributes) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("link");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  return element;
}

function getAbsoluteUrl(pathname = "/") {
  const normalizedPath = pathname.startsWith("/") ? pathname.slice(1) : pathname;
  return new URL(normalizedPath, `${SITE_ORIGIN}${BASE_PATH}`).toString();
}

export function setPageSeo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  pathname = "/",
  image = DEFAULT_IMAGE,
  robots = "index,follow",
  type = "website",
} = {}) {
  const url = getAbsoluteUrl(pathname);
  const resolvedImage = image || DEFAULT_IMAGE;

  document.title = title;

  ensureMeta('meta[name="description"]', { name: "description", content: description });
  ensureMeta('meta[name="robots"]', { name: "robots", content: robots });
  ensureMeta('meta[property="og:title"]', { property: "og:title", content: title });
  ensureMeta('meta[property="og:description"]', { property: "og:description", content: description });
  ensureMeta('meta[property="og:type"]', { property: "og:type", content: type });
  ensureMeta('meta[property="og:url"]', { property: "og:url", content: url });
  ensureMeta('meta[property="og:image"]', { property: "og:image", content: resolvedImage });
  ensureMeta('meta[property="twitter:title"]', { property: "twitter:title", content: title });
  ensureMeta('meta[property="twitter:description"]', { property: "twitter:description", content: description });
  ensureMeta('meta[property="twitter:image"]', { property: "twitter:image", content: resolvedImage });
  ensureLink('link[rel="canonical"]', { rel: "canonical", href: url });
}

export function resetDefaultSeo() {
  setPageSeo();
}


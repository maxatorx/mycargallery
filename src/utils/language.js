import translations from "./english.json" with { type: "json" };

function preference(param, key, options, fallback) {
  if (typeof window === "undefined") return fallback;
  const override = new URLSearchParams(window.location.search).get(param);
  if (options.includes(override)) return override;
  try {
    const saved = window.localStorage.getItem(key);
    return options.includes(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

export const language = preference("lang", "mcg.language", ["fr", "en"], "fr");
export const english = language === "en";
export const units = preference(
  "units",
  "mcg.units",
  ["eu", "us"],
  english ? "us" : "eu",
);
export const american = units === "us";
export const numberLocale = american ? "en-US" : "fr-FR";
if (typeof document !== "undefined") document.documentElement.lang = language;

export function switchLanguage() {
  changePreference("lang", "mcg.language", english ? "fr" : "en");
}

export function switchUnits() {
  changePreference("units", "mcg.units", american ? "eu" : "us");
}

function changePreference(param, key, next) {
  const url = new URL(window.location.href);
  try {
    window.localStorage.setItem(key, next);
    url.searchParams.delete(param);
  } catch {
    url.searchParams.set(param, next);
  }
  // Rebuild localised catalogue indexes and quiz options in the same language.
  if (url.href === window.location.href) window.location.reload();
  else window.location.replace(url.href);
}

// Alternate unit labels when the reader overrides the language default.
const frenchUS = {
  "Puissance min. (ch)": "Puissance min. (HP)",
  "Prix max. (€)": "Prix max. ($)",
  "Vitesse min. (km/h)": "Vitesse min. (mph)",
  "0–100 max. (s)": "0–62 mph max. (s)",
  "0–100 km/h": "0–62 mph",
  ch: "HP",
  "ch/t": "lb/HP",
  "kg/ch": "lb/HP",
  "Simuler le 0 à 100 km/h": "Simuler le 0 à 62 mph",
  "Qui atteint 100 km/h en premier, départ arrêté ?":
    "Qui atteint 62 mph en premier, départ arrêté ?",
  "Qui développe le plus de chevaux par tonne ?":
    "Quelle voiture a le moins de livres par cheval ?",
  "Qui doit déplacer le plus de kilos par cheval ?":
    "Quelle voiture a le plus de livres par cheval ?",
  ". Divise la puissance par la masse en tonnes.":
    ". Divise le poids en livres par la puissance. Le rapport le plus bas gagne.",
  ". Divise le poids en kilos par la puissance.":
    ". Divise le poids en livres par la puissance. Le rapport le plus élevé gagne.",
};
const englishEU = {
  "Puissance min. (ch)": "Min. power (PS)",
  "Prix max. (€)": "Max. price (€)",
  "Vitesse min. (km/h)": "Min. speed (km/h)",
  "0–100 max. (s)": "Max. 0–100 km/h time (s)",
  "0–100 km/h": "0–100 km/h",
  ch: "PS",
  "ch/t": "PS/t",
  "kg/ch": "kg/PS",
  "Simuler le 0 à 100 km/h": "Simulate 0–100 km/h",
  "Qui atteint 100 km/h en premier, départ arrêté ?":
    "Which car reaches 100 km/h first from a standing start?",
  "Qui développe le plus de chevaux par tonne ?":
    "Which car has the most metric horsepower per tonne?",
  "Qui doit déplacer le plus de kilos par cheval ?":
    "Which car has the most kilograms per metric horsepower?",
  ". Divise la puissance par la masse en tonnes.":
    ". Divide power by weight in tonnes.",
  ". Divise le poids en kilos par la puissance.":
    ". Divide weight in kilograms by power.",
};
const labels = english
  ? american
    ? translations
    : { ...translations, ...englishEU }
  : american
    ? frenchUS
    : {};

export function tr(text) {
  if (!text) return text;
  const key = text.trim();
  return Object.hasOwn(labels, key) ? text.replace(key, labels[key]) : text;
}

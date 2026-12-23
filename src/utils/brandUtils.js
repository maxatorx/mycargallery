import { speedUnit } from "./speed.js";
import brandDescriptions from "../data/brandDescriptions.en.js";
import { english, tr } from "./language.js";
import { hasValidImages, withValidImages } from "./imageUtils";
import { getBrandMeta } from "../data/brandsMeta";
import { brandKnownModelCounts } from "../data/brandKnownModelCounts";

const BRAND_FAVICON_MAP = {
  "rover": "rover--badge.png",
  "oqta-motors": "oqta-motors--badge.webp",
  "morris": "morris--badge.png",
  "gaz": "gaz--badge.png",
  "byd": "byd--badge.png",
  abarth: "abarth--img--favicon6.ico",
  ac: "ac--logo.svg",
  "alfa-romeo": "alpharomeo--img--favicon4.ico",
  alpine: "alpine--img--favicon1.ico",
  airstream: "airstream--logo.png",
  "aston-martin": "aston--img--favicon2.ico",
  auburn: "auburn--badge.png",
  audi: "audi--img--favico3.ico",
  "austin-healey": "austin-healey--badge.jpg",
  "avion-voisin": "avion-voisin--badge.jpg",
  aznom: "aznom--badge.png",
  baltasar: "baltasar--badge.png",
  barquette: "barquette--wordmark.svg",
  belly: "belly--wordmark.svg",
  bmw: "bmw--img--faviconbmw.ico",
  bovensiepen: "bovensiepen--badge.svg",
  brabus: "brabus--logo.svg",
  bentley: "bentley--img--faviconbentley.ico",
  bugatti: "bugatti--img--favicon8.ico",
  buick: "buick--logo.png",
  cadillac: "cadillac--img--faviconcadillac.ico",
  caterham: "caterham--badge.png",
  chevrolet: "chevrolet--img--faviconchevrolet.ico",
  chrysler: "chrysler--img--faviconchrysler.ico",
  cid: "cid--wordmark.svg",
  citroen: "citroen--logo.svg",
  checker: "checker--logo.svg",
  clenet: "clenet--wordmark.svg",
  cupra: "cupra--logo.svg",
  dallara: "dallara--logo.svg",
  delage: "delage--logo.svg",
  delahaye: "delahaye--badge.jpg",
  delorean: "delorean--logo.svg",
  devalliet: "devalliet--badge.png",
  devinci: "devinci--badge.ico",
  dfw: "dfw--wordmark.svg",
  ds: "ds--img--faviconds.ico",
  dodge: "dodge--img--favicondodge.ico",
  ducati: "ducati--logo.svg",
  excalibur: "excalibur--wordmark.svg",
  "facel-vega": "facel-vega--badge.png",
  ferrari: "ferrari--img--favicon5.ico",
  fiat: "more--fiat--img--fiat.ico",
  ford: "ford--img--faviconford.ico",
  "game-over-cycles": "game-over-cycles--badge.webp",
  geely: "geely--logo.svg",
  genesis: "genesis--badge.png",
  genty: "genty--badge.png",
  giamaro: "giamaro--badge.png",
  gmc: "more--gmc--img--gmc.ico",
  "harley-davidson": "harleydavidson--logo.svg",
  honda: "honda--img--faviconhonda.ico",
  hotchkiss: "hotchkiss--badge.jpg",
  hummer: "hummer--img--faviconhummer.ico",
  hyundai: "hyundai--logo.svg",
  infiniti: "infiniti--logo.svg",
  jaguar: "jaguar--img--faviconjaguar.ico",
  jeep: "jeep--logo.svg",
  kawasaki: "kawasaki--logo.svg",
  kia: "kia--logo.svg",
  koenigsegg: "koenigsegg--img--faviconkoenigsegg.ico",
  lada: "lada--logo.svg",
  laffite: "laffite--badge.png",
  lancia: "lancia--img--faviconlancia.ico",
  "land-rover": "landrover--img--faviconlandrover.ico",
  lexus: "lexus--img--faviconlexus.ico",
  leyat: "leyat--wordmark.svg",
  lincoln: "lincoln--img--faviconlincoln.ico",
  lindsay: "lindsay--wordmark.svg",
  lotus: "lotus--img--faviconlotus.ico",
  "lorraine-dietrich": "lorraine-dietrich--badge.jpg",
  lucid: "lucid--logo.svg",
  "lynk-co": "lynkco--logo.svg",
  mansory: "mansory--logo.svg",
  matra: "matrasimca--logo.svg",
  "matra-simca": "matrasimca--logo.svg",
  maserati: "maserati--img--faviconmaserati.ico",
  mazda: "mazda--img--faviconmazda.ico",
  mclaren: "mclaren--img--faviconmclaren.ico",
  mercedes: "merco--img--faviconmerco.ico",
  "mercedes-amg": "mercedes-amg--badge.png",
  "mercedes-benz": "merco--img--faviconmerco.ico",
  meyers: "meyers--badge.svg",
  mg: "mg--logo.svg",
  mini: "mini--img--faviconmini.ico",
  mitsubishi: "mitsubishi--img--faviconmitsubishi.ico",
  morgan: "morgan--badge.png",
  "moto-guzzi": "motoguzzi--logo.png",
  nissan: "nissan--img--faviconnissan.ico",
  oldsmobile: "oldsmobile--logo.svg",
  opel: "opel--logo.svg",
  pagani: "pagani--img--faviconpagani.ico",
  panhard: "panhard--logo.gif",
  peugeot: "peugeot--img--faviconpeugeot.ico",
  pgo: "pgo--logo.jpg",
  plymouth: "plymouth--img--faviconplymouth.ico",
  polaris: "polaris--badge.png",
  pontiac: "pontiac--img--faviconpontiac.ico",
  porsche: "porsche--img--faviconporsche.ico",
  praga: "praga--badge.png",
  qjmotor: "qjmotor--badge.png",
  renault: "renault--img--faviconrenault.ico",
  "rene-bonnet": "rene-bonnet--badge.jpg",
  riley: "riley--badge.png",
  rimac: "rimac--logo.svg",
  "rolls-royce": "rollsroyce--img--faviconrollsroyce.ico",
  saab: "saab--badge.png",
  salmson: "salmson--badge.jpg",
  seat: "seat--logo.svg",
  secma: "secma--badge.jpg",
  simca: "simca--badge.png",
  sixten: "sixten--wordmark.svg",
  skoda: "skoda--img--skoda.ico",
  studebaker: "studebaker--badge.png",
  subaru: "subaru--img--subaru.ico",
  tesla: "tesla--img--tesla.ico",
  toyota: "toyota--img--favicontoyota.ico",
  "touring-superleggera": "touring-superleggera--badge.png",
  "tp-atelier": "tp-atelier--badge.png",
  triumph: "triumph--badge.png",
  tvr: "tvr--logo.svg",
  venturi: "venturi--badge.png",
  volkswagen: "volkswagen--img--volkswagen.ico",
  volvo: "volvo--logo.svg",
  xiaomi: "xiaomi--logo.svg",
  xpeng: "xpeng--badge.png",
  yamaha: "yamaha--logo.svg",
  lamborghini: "lambo--img--faviconlambo.ico",
};

const BRAND_ALIASES = {
  "mercedes-amg": "mercedes",
  "mercedes-benz": "mercedes",
};

const BRAND_DISPLAY_NAMES = {
  mercedes: "Mercedes",
};

export function slugifyBrand(brand) {
  return String(brand || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getCanonicalBrandSlug(brand) {
  const slug = slugifyBrand(brand);

  return BRAND_ALIASES[slug] || slug;
}

export function getCanonicalBrandName(brand) {
  const slug = getCanonicalBrandSlug(brand);

  return BRAND_DISPLAY_NAMES[slug] || brand;
}

export function getBrandFaviconHref(brandSlug) {
  const fileName = BRAND_FAVICON_MAP[getCanonicalBrandSlug(brandSlug)];

  if (!fileName) {
    return null;
  }

  return `${import.meta.env.BASE_URL}assets/favicons/${fileName}`;
}

export function getBrandMonogram(brandName) {
  const parts = String(brandName || "")
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "MG";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
}

function buildGeneratedBrandDescription(brand) {
  const categoryLabel = brand.categories.length > 0
    ? brand.categories.slice(0, 3).join(", ").toLowerCase()
    : "vehicules de caractere";

  const periodLabel = brand.yearMin && brand.yearMax
    ? `de ${brand.yearMin} a ${brand.yearMax}`
    : "sur plusieurs generations";

  if (brand.modelCount <= 2) {
    return `${brand.name} apparait dans le catalogue avec une selection concise orientee autour de ${categoryLabel}, ${periodLabel}.`;
  }

  if (brand.modelCount <= 6) {
    return `${brand.name} se distingue ici par une petite collection de ${brand.modelCount} modeles autour des univers ${categoryLabel}, ${periodLabel}.`;
  }

  return `${brand.name} est representee par ${brand.modelCount} modeles couvrant principalement ${categoryLabel}, avec une presence ${periodLabel}.`;
}

function getDeterministicHash(seed) {
  return String(seed || "")
    .split("")
    .reduce((total, char, index) => total + char.charCodeAt(0) * (index + 11), 0);
}

function buildGeneratedBrandSignature(brand) {
  const firstCategory = brand.categories[0]?.toLowerCase() || "vehicule de caractere";
  const secondCategory = brand.categories[1]?.toLowerCase();
  const countryLabel = brand.country ? `depuis ${brand.country}` : "avec une origine singuliere";
  const foundedLabel = brand.founded ? `nee en ${brand.founded}` : "forgee par son histoire";
  const knownModelLabel = brand.knownModelCount
    ? `${brand.knownModelCount} modele${brand.knownModelCount > 1 ? "s" : ""} officiellement connu${brand.knownModelCount > 1 ? "s" : ""}`
    : "un nombre de modeles encore a documenter";
  const periodLabel = brand.yearMin && brand.yearMax
    ? `dans cette selection ${brand.yearMin}-${brand.yearMax}`
    : "dans cette selection";
  const fastestLabel = brand.fastestCar
    ? `${brand.fastestCar.model} donne le ton a ${brand.fastestCar.topSpeed} ${speedUnit}`
    : "chaque modele garde sa propre cadence";
  const catalogLabel = brand.modelCount > 1
    ? `${brand.modelCount} vehicules presents dans la galerie`
    : "un vehicule present dans la galerie";
  const familyLabel = secondCategory
    ? `entre ${firstCategory} et ${secondCategory}`
    : `autour de ${firstCategory}`;
  const hash = getDeterministicHash(brand.slug);
  const toneWords = [
    "precise",
    "theatrale",
    "nerveuse",
    "statutaire",
    "radicale",
    "artisanale",
    "populaire",
    "electrique",
    "classique",
    "experimentale",
    "luxueuse",
    "endurante",
    "insolente",
    "fluide",
    "methodique",
    "brute",
    "raffinee",
    "compacte",
  ];
  const objects = [
    "une silhouette",
    "une obsession mecanique",
    "un accent de route",
    "une signature de cockpit",
    "un langage de carrosserie",
    "une idee de vitesse",
    "une culture de detail",
    "une presence au premier regard",
    "une promesse de route",
    "une tension dans les lignes",
    "une maniere d'habiter l'asphalte",
    "un reflexe de collectionneur",
    "une memoire de garage",
  ];
  const motionWords = [
    "avance",
    "claque",
    "glisse",
    "s'impose",
    "s'affute",
    "respire",
    "bouscule",
    "trace",
    "attaque",
    "deroule",
    "imprime",
    "taille sa route",
  ];
  const terrains = [
    "route ouverte",
    "ligne droite",
    "atelier",
    "stand de depart",
    "boulevard",
    "col de montagne",
    "showroom",
    "paddock",
    "parking de nuit",
    "avenue",
    "ruban d'asphalte",
    "garage de passionne",
  ];
  const verbs = [
    "condense",
    "deplie",
    "met en scene",
    "aiguise",
    "projette",
    "organise",
    "fait vibrer",
    "ramene",
    "deplace",
    "revele",
    "compose",
    "bouscule",
  ];
  const tone = toneWords[(hash + 3) % toneWords.length];
  const object = objects[(hash + brand.name.length) % objects.length];
  const motion = motionWords[(hash + (brand.founded || 0)) % motionWords.length];
  const terrain = terrains[(hash + (brand.knownModelCount || 0)) % terrains.length];
  const verb = verbs[(hash + brand.modelCount) % verbs.length];
  const endings = [
    `et ${fastestLabel}`,
    `avec ${catalogLabel} pour en prendre la temperature`,
    `sans perdre son accent ${tone}`,
    `en gardant ${object} au centre du jeu`,
    `comme une note ${tone} posee sur la carrosserie`,
    `avec une identite qui ne demande pas la permission`,
    `et une facon de rendre la fiche technique presque narrative`,
    `en laissant chaque modele porter sa part de legende`,
  ];
  const ending = endings[(hash + firstCategory.length) % endings.length];
  const modelBucket = brand.knownModelCount >= 250
    ? "un repertoire immense"
    : brand.knownModelCount >= 100
      ? "une grande constellation"
      : brand.knownModelCount >= 25
        ? "une famille bien fournie"
        : brand.knownModelCount > 1
          ? "une selection resserree"
          : "une piece presque solitaire";

  const templates = [
    () => `${brand.name} ${motion} ${countryLabel}: ${knownModelLabel}, ${modelBucket}, et ici ${familyLabel} qui ${verb} ${object}.`,
    () => `${foundedLabel}, ${brand.name} a transforme ${firstCategory} en territoire ${tone}; ${knownModelLabel} au compteur, ${ending}.`,
    () => `${brand.name}, c'est ${modelBucket} plutot qu'une simple gamme: ${knownModelLabel}, ${periodLabel}, et ${object} qui reste en tete.`,
    () => `Sur son propre ${terrain}, ${brand.name} ${verb} ${knownModelLabel}; la galerie en retient ${catalogLabel}, ${familyLabel}, ${ending}.`,
    () => `${countryLabel}, ${brand.name} signe une trajectoire ${tone}: ${knownModelLabel}, ${foundedLabel}, et ${fastestLabel}.`,
    () => `${brand.name} garde le gout des contrastes: ${knownModelLabel}, ${familyLabel}, puis ${object} qui ${motion} sans trop expliquer.`,
    () => `La marque ${brand.name} ressemble ici a une carte routiere ${tone}: ${knownModelLabel}, quelques reperes ${periodLabel}, ${ending}.`,
    () => `${brand.name} ne se laisse pas reduire a son blason: ${knownModelLabel} forment ${modelBucket}, et ${catalogLabel} montrent ${object}.`,
    () => `Avec ${knownModelLabel}, ${brand.name} a de quoi remplir plus qu'un ${terrain}; cette page choisit ${familyLabel} et ${ending}.`,
    () => `${brand.name} ${verb} une histoire ${tone}, ${foundedLabel}: ${knownModelLabel}, une presence ${countryLabel}, ${fastestLabel}.`,
    () => `Chez ${brand.name}, ${firstCategory} devient presque un accent. ${knownModelLabel}, ${catalogLabel}, et ${object} pour fil conducteur.`,
    () => `${brand.name} arrive avec ${modelBucket}: ${knownModelLabel}, ${periodLabel}, et une maniere ${tone} de faire parler la route.`,
    () => `Derriere ${brand.name}, il y a ${knownModelLabel} et une grammaire ${tone}; ici, ${familyLabel}, ${ending}.`,
    () => `${brand.name} prefere les preuves aux slogans: ${knownModelLabel}, ${catalogLabel}, ${countryLabel}, et ${object} bien visible.`,
    () => `Dans la galaxie ${brand.name}, ${knownModelLabel} ne racontent pas tous la meme chose; cette selection ${verb} ${firstCategory}, ${ending}.`,
    () => `${brand.name} tient son style par accumulation: ${knownModelLabel}, ${modelBucket}, puis ${fastestLabel} pour fixer le tempo.`,
    () => `Ici, ${brand.name} prend la forme d'un ${terrain}: ${catalogLabel}, ${knownModelLabel} en arriere-plan, et ${object} ${tone}.`,
    () => `${brand.name} ne cherche pas seulement la performance; ${knownModelLabel} dessinent un univers, ${familyLabel}, ${ending}.`,
    () => `${countryLabel}, ${brand.name} a fabrique ${modelBucket}; la galerie en capte ${object}, ${periodLabel}, avec une allure ${tone}.`,
    () => `${brand.name} laisse une trace particuliere: ${knownModelLabel}, ${foundedLabel}, ${familyLabel}, et cette sensation de ${terrain}.`,
    () => `Pour ${brand.name}, ${knownModelLabel} servent de reserve d'histoires; ici ${catalogLabel} suffisent a sentir ${object}.`,
    () => `${brand.name} ${motion} entre catalogue et mythe: ${knownModelLabel}, ${modelBucket}, ${ending}.`,
    () => `La signature ${brand.name} tient dans ce melange: ${knownModelLabel}, ${firstCategory}, ${countryLabel}, et un temperament ${tone}.`,
    () => `${brand.name} pose ${knownModelLabel} sur la table, puis laisse ${catalogLabel} parler: ${familyLabel}, ${object}, ${ending}.`,
  ];

  return templates[hash % templates.length]();
}

export function getBrandsFromCars(allCars) {
  const brands = new Map();

  allCars
    .filter(hasValidImages)
    .map(withValidImages)
    .forEach((car) => {
      const slug = getCanonicalBrandSlug(car.brand);
      const entry = brands.get(slug) || {
        slug,
        name: getCanonicalBrandName(car.brand),
        cars: [],
        faviconHref: getBrandFaviconHref(slug),
      };

      entry.cars.push(car);
      brands.set(slug, entry);
    });

  return [...brands.values()]
    .map((brand) => {
      const years = brand.cars.map((car) => car.year).filter(Boolean);
      const topSpeeds = brand.cars.map((car) => car.topSpeed).filter(Boolean);
      const categories = [...new Set(brand.cars.map((car) => car.category).filter(Boolean))];
      const meta = getBrandMeta(brand.slug, brand.name);
      const knownModelCount = brandKnownModelCounts[brand.slug] ?? meta.knownModelCount ?? null;
      const fastestCar = brand.cars.reduce((currentFastest, car) => {
        if (!car.topSpeed) {
          return currentFastest;
        }

        if (!currentFastest || car.topSpeed > currentFastest.topSpeed) {
          return car;
        }

        return currentFastest;
      }, null);
      const brandSummary = {
        ...brand,
        ...meta,
        categories,
        fastestCar,
        knownModelCount,
        yearMin: years.length ? Math.min(...years) : null,
        yearMax: years.length ? Math.max(...years) : null,
        modelCount: brand.cars.length,
      };

      return {
        ...brand,
        ...meta,
        country: tr(meta.country),
        description: english ? englishBrandDescription(brandSummary) : meta.description || buildGeneratedBrandDescription(brandSummary),
        signature: english ? englishBrandSignature(brandSummary) : meta.signature || buildGeneratedBrandSignature(brandSummary),
        knownModelCount,
        coverImage: brand.cars[0]?.images?.[0] || null,
        modelCount: brand.cars.length,
        yearMin: years.length ? Math.min(...years) : null,
        yearMax: years.length ? Math.max(...years) : null,
        maxTopSpeed: topSpeeds.length ? Math.max(...topSpeeds) : null,
        categories,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function setDocumentFavicon(href) {
  const iconHref = href || `${import.meta.env.BASE_URL}assets/favicon.ico?v=2`;
  let link = document.querySelector("link[rel='icon']");

  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }

  link.removeAttribute("type");
  link.setAttribute("href", iconHref);
}

function englishBrandDescription({ name, slug, cars }) {
  if (brandDescriptions[slug]) return brandDescriptions[slug];
  const models = cars.slice(0, 3).map(car => car.model);
  const examples = new Intl.ListFormat("en-GB").format(models);
  return cars.length === 1
    ? "Explore the " + name + " " + examples + " in photographs and specifications."
    : "The " + name + " collection features the " + examples + ".";
}

function englishBrandSignature({ name, cars, fastestCar }) {
  const first = cars.reduce((a, b) => a.year < b.year ? a : b);
  const latest = cars.reduce((a, b) => a.year > b.year ? a : b);
  const highlights = first.year < latest.year
    ? "The collection spans the " + first.year + " " + first.model + " through to the " + latest.year + " " + latest.model + "."
    : "Explore the " + first.year + " " + name + " " + first.model + " in photos.";
  return fastestCar?.topSpeed ? highlights + " The " + fastestCar.model + " reaches " + fastestCar.topSpeed + " " + speedUnit + "." : highlights;
}

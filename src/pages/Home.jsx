import { formatWeight } from "../utils/weight.js";
import { ovhPreviews } from "../utils/previews.js";
import { speedUnit } from "../utils/speed.js";
import { localCars } from "../utils/catalogueLanguage.js";
import LanguageSwitch from "../components/LanguageSwitch";
import { english, numberLocale, tr } from "../utils/language.js";
import PhotoViewer from "../components/PhotoViewer";
import Sync from "../components/Sync";
import { lazy, Suspense, useRef, startTransition } from "react";
import Arcade from "../components/Arcade";
import "../components/experience.css";
import "./editorial.css";
const Explore = lazy(() => import("../components/Explore"));
import { useEffect, useMemo, useState, useDeferredValue } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../context/UserContext";
import cars from "../data/cars.js";
import "../index.css";
import CarDetails from "../components/CarDetails";
import LoginModal from "../components/Auth/Login";
import RegisterModal from "../components/Auth/Register";
import DashboardModal from "../components/User/DashboardModal";
import AddCarModal from "../components/Cars/AddCarModal";
import ComparatorModal from "../components/ComparatorModal";
import { hasValidImages, withValidImages } from "../utils/imageUtils";
import { resetDefaultSeo, setPageSeo } from "../utils/seo";
import { useSearchParams } from "react-router-dom";
import {
  FiArrowRight,
  FiArrowUp,
  FiShuffle,
  FiSliders,
  FiSearch,
  FiUser,
  FiPlus,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiHeart,
  FiAward,
  FiGrid,
  FiLayers,
  FiZap,
} from "react-icons/fi";
import { Tile, Panel } from "../components/Collection";
import { getCanonicalBrandSlug } from "../utils/brandUtils";
import { getBrandMeta } from "../data/brandsMeta";

const fieldNames = {
  brand: tr("Marque"),
  country: tr("Pays de la marque"),
  category: tr("Catégorie"),
  engine: tr("Moteur"),
  year: tr("Année min."),
  until: tr("Année max."),
  power: tr("Puissance min. (ch)"),
  price: tr("Prix max. (€)"),
  topSpeed: tr("Vitesse min. (km/h)"),
  acceleration: tr("0–100 max. (s)"),
};
const orders = {
  year: tr("Année"),
  power: tr("Puissance"),
  topSpeed: tr("Vitesse max."),
  acceleration: tr("0–100 km/h"),
  price: tr("Prix"),
  weight: tr("Poids"),
  unitsProduced: "Production",
};
const countryNames = {
  "Etats-Unis": tr("États-Unis"),
  Suede: tr("Suède"),
  Tchequie: tr("Tchéquie"),
  "Coree du Sud": tr("Corée du Sud"),
};
const catalog = cars.filter(hasValidImages).map(withValidImages);
const covers = [
  [1046, "Le ciel ouvert pour mieux entendre le V12.", "The roof down, the V12 in full voice."],
  [1045, "Quatre phares ronds, toute une époque.", "Four round headlights, unmistakably nineties."],
  [1043, "Un V8 italien sous un long capot.", "An Italian V8 beneath that long bonnet."],
  [1038, "Douze cylindres pour traverser un continent.", "Twelve cylinders for crossing continents."],
  [1037, "Un petit bout de New York sur une icône anglaise.", "A touch of New York on a British icon."],
  [1031, "Du chrome, deux places et la route devant soi.", "Chrome, two seats and the open road."],
  [1032, "Le retour du V12 sous le nom Vanquish.", "The Vanquish name returns with a V12."],
  [1033, "Les huit cylindres se cachent dans le nom.", "Eight cylinders, right there in the name."],
  [1034, "La première 911 à porter les lettres GT3.", "The first 911 to wear the GT3 badge."],
  [1044, "Une 944 aux couleurs des rallyes d’époque.", "A 944 dressed in vintage rally colours."],
  [9, "Derrière les persiennes, un V8 biturbo.", "Behind the louvres, a twin-turbo V8."],
  [179, "Un aileron en queue de canard, et la 911 change de silhouette.", "A ducktail spoiler that reshaped the 911."],
  [67, "Le dernier acte du V12 de l’Aventador.", "The final bow of the Aventador’s V12."],
  [82, "Cinq ouvertures sur le flanc, un clin d’œil à l’EB110.", "Five side vents, a nod to the EB110."],
  [106, "Sous les courbes, une coque en carbone.", "Beneath the curves, a carbon fibre tub."],
  [1, "Un hommage au V8, avec un regard vers la F40.", "A tribute to the V8 with a glance back at the F40."],
].flatMap(([id, fr, en]) => {
  const car = catalog.find((item) => item.id === id);
  if (!car) return [];
  const cover = ovhPreviews.get(car.images[0]) ??
    import.meta.env.BASE_URL + "assets/cover-" + id + ".webp";
  return [{ ...car, cover, caption: english ? en : fr }];
});

function selectFeatures() {
  const key = "mcg.lastFeatures";
  let previous = new Set();
  try {
    previous = new Set(JSON.parse(localStorage.getItem(key)));
  } catch { /* Storage is optional. */ }
  const pool = [...covers];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  pool.sort((a, b) => Number(previous.has(a.id)) - Number(previous.has(b.id)));
  const brands = new Set();
  const picks = pool.filter(({ brand }) => {
    if (brands.has(brand)) return false;
    brands.add(brand);
    return true;
  }).slice(0, 6);
  try {
    localStorage.setItem(key, JSON.stringify(picks.map(car => car.id)));
  } catch { /* Keep this selection even when storage is disabled. */ }
  return picks;
}
const featured = selectFeatures();
const ascending = new Set(["weight", "acceleration", "unitsProduced"]);
function value(c, k) {
  const raw = c[k];
  if (k === "unitsProduced" && /^(conversion )?unique$/i.test(String(raw).trim())) return 1;
  return ["price", "unitsProduced"].includes(k)
    ? Number(String(raw).replace(/\D/g, ""))
    : parseFloat(String(raw).replace(",", "."));
}
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}
export default function Home() {
  const { user, toggleFavorite } = useUser();
  const storage = "mcg-v2-" + (user?.username || user?.email || "guest");
  return <Gallery key={storage} {...{ user, toggleFavorite, storage }} />;
}
function Gallery({ user, toggleFavorite, storage }) {
  const [params, navigate] = useSearchParams();
  const [prefs, save] = useState(() => read(storage));
  const [panel, setPanel] = useState("");
  const [view, setView] = useState(tr("Galerie"));
  const [slide, setSlide] = useState(0);
  const [filters, filter] = useState({});
  const [limit, more] = useState(18);
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showAddCarModal, setShowAddCarModal] = useState(false);
  const [FuseConstructor, setFuseConstructor] = useState(null);
  const deferredSearch = useDeferredValue(search);
  const combinedCars = useMemo(
    () =>
      [
        ...catalog,
        ...localCars(user?.cars || []).filter(hasValidImages).map(withValidImages),
      ].map((c) => {
        const { country, founded } = getBrandMeta(
          getCanonicalBrandSlug(c.brand),
        );
        return { ...c, founded, country: tr(countryNames[country] || country) };
      }),
    [user?.cars],
  );
  const options = useMemo(
    () =>
      Object.fromEntries(
        ["brand", "country", "category"].map((k) => [
          k,
          [...new Set(combinedCars.map((c) => c[k]).filter(Boolean))].sort(
            (a, b) => a.localeCompare(b, "fr"),
          ),
        ]),
      ),
    [combinedCars],
  );
  const find = (id) => combinedCars.find((c) => String(c.id) === id);
  const selectedCar = find(params.get("car"));
  const photoIndex = Number(params.get("photo")) - 1;
  const viewing =
    selectedCar &&
    Number.isInteger(photoIndex) &&
    photoIndex >= 0 &&
    photoIndex < selectedCar.images.length;
  const photos = (car, i = 0) =>
    navigate(
      { car: String(car.id), photo: String(i + 1) },
      { replace: !!selectedCar },
    );
  const compareIds = [...new Set((params.get("compare") || "").split(","))]
    .map(find)
    .filter(Boolean)
    .slice(0, 3);
  const [selection, select] = useState(compareIds);
  const comparing = compareIds.length >= 2;
  const selectedForCompare = comparing ? compareIds : selection;
  const close = () => navigate({}, { replace: true });
  function open(car) {
    setPanel("");
    setShowDashboard(false);
    navigate({ car: String(car.id) }, { replace: !!selectedCar });
  }
  function toggle(car) {
    const list = selectedForCompare.some((c) => c.id === car.id)
      ? selectedForCompare.filter((c) => c.id !== car.id)
      : [...selectedForCompare, car].slice(0, 3);
    select(list);
    if (comparing)
      navigate(
        list.length >= 2 ? { compare: list.map((c) => c.id).join(",") } : {},
        { replace: true },
      );
  }
  useEffect(() => {
    try {
      localStorage.setItem(storage, JSON.stringify(prefs));
    } catch {
      /* Session only */
    }
  }, [prefs, storage]);
  useEffect(() => {
    if (selectedCar)
      save((p) => ({
        ...p,
        recent: [
          selectedCar.id,
          ...(p.recent || []).filter((id) => id !== selectedCar.id),
        ].slice(0, 30),
      }));
  }, [selectedCar]);
  const favorites = user
    ? (user.favorites || []).map((c) => c.id)
    : prefs.favorites || [];
  function favorite(car) {
    if (user) toggleFavorite(car);
    else
      save({
        ...prefs,
        favorites: favorites.includes(car.id)
          ? favorites.filter((id) => id !== car.id)
          : [...favorites, car.id],
      });
  }

  // Ajouter un champ "brandModel" pour la recherche combinée
  const carsWithBrandModel = useMemo(
    () =>
      combinedCars.map((car) => ({
        ...car,
        brandModel: `${car.brand} ${car.model}`.toLowerCase(),
      })),
    [combinedCars],
  );

  useEffect(() => {
    if (selectedCar && catalog.some((c) => c.id === selectedCar.id)) {
      const c = selectedCar;
      setPageSeo({
        title: c.brand + " " + c.model + " · " + c.year + " | MyCarGallery",
        description: [
          c.brand + " " + c.model,
          c.engine,
          c.power,
          ...(c.topSpeed ? [c.topSpeed + " " + speedUnit] : []),
          tr("Photos et fiche technique"),
        ].join(" · "),
        pathname: "/?car=" + c.id,
        image: c.images[0],
      });
    } else resetDefaultSeo();
  }, [selectedCar]);

  useEffect(() => {
    let cancelled = false;

    if (!deferredSearch.trim()) {
      return;
    }

    import("fuse.js").then(({ default: Fuse }) => {
      if (!cancelled) {
        setFuseConstructor(() => Fuse);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [deferredSearch]);

  // Initialiser Fuse.js seulement quand la recherche est utilisee
  const fuse = useMemo(() => {
    if (
      !FuseConstructor ||
      !carsWithBrandModel.length ||
      !deferredSearch.trim()
    ) {
      return null;
    }

    return new FuseConstructor(carsWithBrandModel, {
      keys: [
        { name: "brandModel", weight: 0.7 },
        { name: "brand", weight: 0.5 },
        { name: "model", weight: 0.5 },
        "category",
        "engine",
        "price",
      ],
      threshold: 0.3,
      includeScore: true,
      ignoreLocation: true,
      findAllMatches: true,
    });
  }, [FuseConstructor, carsWithBrandModel, deferredSearch]);

  // Filtrage des voitures avec Fuse.js
  const filteredCars = useMemo(() => {
    if (!deferredSearch.trim()) {
      return carsWithBrandModel;
    }

    if (!fuse) {
      return carsWithBrandModel;
    }

    return fuse.search(deferredSearch).map((result) => result.item);
  }, [deferredSearch, fuse, carsWithBrandModel]);

  const [album, setAlbum] = useState("");
  const notes = prefs.notes || {};
  const albums = [
    ...new Set(
      Object.values(notes)
        .map((n) => n.album?.trim())
        .filter(Boolean),
    ),
  ];
  const note = notes[selectedCar?.id] || {};
  function annotate(key, val) {
    save({
      ...prefs,
      notes: { ...notes, [selectedCar.id]: { ...note, [key]: val } },
    });
  }
  const recent = prefs.recent || [];
  const garage = view === "Garage";
  const ranking = view === tr("Classements");
  const active = Object.entries(filters).filter(([, v]) => v !== "");
  const results = filteredCars.filter((c) => {
    if (
      garage &&
      (album ? notes[c.id]?.album?.trim() !== album : !favorites.includes(c.id))
    )
      return false;
    if (view === tr("Historique") && !recent.includes(c.id)) return false;
    if (ranking && !(value(c, sortOption) > 0)) return false;
    return active.every(([k, v]) => {
      if (options[k]) return c[k] === v;
      if (k === "engine")
        return c.engine?.toLowerCase().includes(v.toLowerCase());
      const n = value(c, k === "until" ? "year" : k);
      return (
        n > 0 &&
        (["acceleration", "price", "until"].includes(k)
          ? n <= Number(v)
          : n >= Number(v))
      );
    });
  });
  if (sortOption)
    results.sort((a, b) => {
      const x = value(a, sortOption),
        y = value(b, sortOption);
      if (!(x > 0) || !(y > 0)) return Number(y > 0) - Number(x > 0);
      return ascending.has(sortOption) ? x - y : y - x;
    });
  else if (view === tr("Historique"))
    results.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  function reset() {
    filter({});
    setSearch("");
    more(18);
    setSortOption(ranking ? "power" : "");
  }
  function go(next) {
    reset();
    setAlbum("");
    setView(next);
    setSortOption(next === tr("Classements") ? "power" : "");
    window.scrollTo(0, 0);
  }
  const hero = featured[slide];
  const [paused, pause] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (
      paused ||
      view !== tr("Galerie") ||
      panel ||
      selectedCar ||
      search ||
      active.length ||
      comparing
    )
      return;
    const id = setInterval(() => {
      if (!document.hidden && window.scrollY < 350)
        setSlide((i) => (i + 1) % featured.length);
    }, 9500);
    return () => clearInterval(id);
  }, [paused, view, panel, selectedCar, search, active.length, comparing]);
  const brandCount = new Set(results.map((c) => c.brand)).size;
  const countryCount = new Set(results.map((c) => c.country).filter(Boolean)).size;
  const nav = (label, icon) => (
    <button aria-pressed={view === label} onClick={() => go(label)}>
      {icon}
      {label}
    </button>
  );
  const count = results.length;
  const loader = useRef(null);
  useEffect(() => {
    const target = loader.current;
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      more(count);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      startTransition(() => more(limit + 18));
    }, { rootMargin: "0px 0px 300px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [limit, count, view]);
  const controls = (
    <>
      {Object.entries(fieldNames).map(([k, label]) => (
        <label key={k}>
          {label}
          {options[k] ? (
            <select
              value={filters[k] || ""}
              onChange={(e) => filter({ ...filters, [k]: e.target.value })}
            >
              <option value="">{tr("Tous")}</option>
              {options[k].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input
              type={k === "engine" ? "text" : "number"}
              min="0"
              step="any"
              placeholder={k === "engine" ? "V8, hybrid…" : "—"}
              value={filters[k] || ""}
              onChange={(e) => filter({ ...filters, [k]: e.target.value })}
            />
          )}
        </label>
      ))}
    </>
  );
  return (
    <>
      <div
        className="mcg editorial"
        inert={
          selectedCar ||
          comparing ||
          showLoginModal ||
          showRegisterModal ||
          showDashboard ||
          showAddCarModal
            ? true
            : undefined
        }
      >
        <header>
          <div className="wrap row">
            <button className="word" onClick={() => go(tr("Galerie"))}>
              <img
                alt="MyCarGallery"
                src={import.meta.env.BASE_URL + "assets/mcg-192.png"}
              />
            </button>
            <nav>
              {nav(tr("Galerie"), <FiGrid />)}
              <Link to="/brands">
                <FiLayers />
                {tr("Marques")}
              </Link>
              {nav(tr("Classements"), <FiAward />)}
              {nav("Garage", <FiHeart />)}
              <button onClick={() => setPanel(tr("Quiz et défis"))}>
                <FiZap />
                {tr("Quiz & jeux")}
              </button>
            </nav>
            <div className="actions">
              {user && (
                <button
                  aria-label={tr("Ajouter une voiture")}
                  onClick={() => setShowAddCarModal(true)}
                >
                  <FiPlus />
                </button>
              )}
              <button
                onClick={() =>
                  user ? setShowDashboard(true) : setShowLoginModal(true)
                }
              >
                <FiUser />
                {user ? tr("Profil") : tr("Connexion")}
              </button>
              <LanguageSwitch />
            </div>
          </div>
        </header>
        <main className="wrap">
          {view === tr("Galerie") && !search && !active.length && (
            <section className="feature">
              <img
                key={hero.id}
                fetchPriority="high"
                src={hero.cover}
                alt={hero.brand + " " + hero.model}
              />
              <p className="feature-caption">{hero.caption}</p>
              <div className="intro">
                <b>
                  {hero.category === "Classic/Collectible"
                    ? "Collection"
                    : hero.category}{" "}
                  · {hero.year}
                </b>
                <h1
                  className={hero.model.length > 16 ? "longTitle" : undefined}
                >
                  {hero.brand} <em>{hero.model}</em>
                </h1>

                <p className="feature-caption">{hero.caption}</p>
                <button className="gold" onClick={() => photos(hero)}>
                  {hero.images.length === 1
                    ? tr("Voir la photo")
                    : tr("Voir les ") + hero.images.length + " photos"}{" "}
                  <FiArrowRight />
                </button>
              </div>
              <div className="arrows">
                <button
                  aria-label={paused ? tr("Lecture") : "Pause"}
                  onClick={() => pause(!paused)}
                >
                  {paused ? "▶" : "Ⅱ"}
                </button>
                <span>
                  {slide + 1}{" "}
                  <i style={{ "--progress": (slide + 1) / featured.length }} />{" "}
                  {featured.length}
                </span>
                {[-1, 1].map((n) => (
                  <button
                    key={n}
                    aria-label={n === 1 ? tr("Modèle suivant") : tr("Modèle précédent")}
                    onClick={() =>
                      setSlide((slide + n + featured.length) % featured.length)
                    }
                  >
                    {n === 1 ? <FiChevronRight /> : <FiChevronLeft />}
                  </button>
                ))}
              </div>
            </section>
          )}
          <div className="row heading">
            <div>
              <h2>
                {view === tr("Galerie")
                  ? tr("La collection")
                  : garage
                    ? tr("Mon garage")
                    : view}
              </h2>
              <span aria-live="polite">
                {count.toLocaleString(numberLocale)} {count === 1 ? tr("modèle ·") : tr("modèles ·")}{" "}
                {brandCount} {brandCount === 1 ? tr("marque ·") : tr("marques ·")}{" "}
                {countryCount} {english && countryCount === 1 ? "country" : tr("pays")}
              </span>
            </div>
            <div className="actions">
              <button onClick={() => setPanel(tr("Explorer"))}>
                <FiLayers /> {tr("Explorer")}
              </button>
              <button
                onClick={() =>
                  go(view === tr("Historique") ? tr("Galerie") : tr("Historique"))
                }
              >
                {view === tr("Historique") ? tr("Retour") : tr("Historique")}
              </button>
              <button
                disabled={!count}
                onClick={() => open(results[Math.floor(Math.random() * count)])}
              >
                <FiShuffle />
                {tr("Au hasard")}
              </button>
            </div>
          </div>
          <div hidden={!garage}>
            <Sync {...{ prefs, save, favorites }} />
          </div>

          {garage && (
            <div className="chips">
              <button aria-pressed={!album} onClick={() => setAlbum("")}>
                {tr("Favoris")}
              </button>
              {albums.map((a) => (
                <button
                  key={a}
                  aria-pressed={a === album}
                  onClick={() => setAlbum(a)}
                >
                  {a}
                </button>
              ))}
              <p>{tr("Créez un album depuis le carnet d’une fiche.")}</p>
            </div>
          )}
          {view === tr("Historique") && recent.length > 0 && (
            <button onClick={() => save({ ...prefs, recent: [] })}>
              {tr("Effacer l’historique")}
            </button>
          )}
          <div className="tools">
            <label>
              <FiSearch />
              <input
                type="search"
                placeholder={tr("Rechercher…")}
                aria-label={tr("Recherche")}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  more(18);
                }}
              />
            </label>
            <button onClick={() => setPanel(tr("Filtres"))}>
              <FiSliders />
              {tr("Filtres")} {active.length || ""}
            </button>
            <select
              aria-label={tr("Trier par")}
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              {!ranking && <option value="">{tr("Trier par")}</option>}
              {Object.entries(orders).map(([k, v]) => (
                <option value={k} key={k}>
                  {v} {ascending.has(k) ? "↑" : "↓"}
                </option>
              ))}
            </select>
          </div>
          <div className="chips">
            {active.map(([k, v]) => (
              <button key={k} onClick={() => filter({ ...filters, [k]: "" })}>
                {fieldNames[k]} · {v}
                <FiX />
              </button>
            ))}
            {(search || active.length > 0) && (
              <button onClick={reset}>{tr("Réinitialiser")}</button>
            )}
          </div>
          <div className="tiles">
            {results.slice(0, limit).map((car, index) => (
              <div key={car.id}>
                {ranking && (
                  <p>
                    {orders[sortOption]} · {sortOption === "weight" ? formatWeight(car.weight) : car[sortOption]}{" "}
                    {
                      { topSpeed: speedUnit, acceleration: "s" }[
                        sortOption
                      ]
                    }
                  </p>
                )}
                <Tile
                  photos={photos}
                  car={car}
                  rank={ranking && index + 1}
                  open={() => open(car)}
                  fav={favorites.includes(car.id)}
                  heart={() => favorite(car)}
                  selected={selection.some((c) => c.id === car.id)}
                  toggle={() => toggle(car)}
                  full={selection.length === 3}
                />
              </div>
            ))}
          </div>
          {!count && (
            <div className="empty">
              <p>
                {garage && !album && !favorites.length
                  ? tr("Cliquez sur le cœur d’une voiture pour la retrouver ici.")
                  : view === tr("Historique") && !recent.length
                    ? tr("Les fiches consultées apparaîtront ici.")
                    : tr("Aucun résultat pour cette sélection.")}
              </p>
              <button onClick={() => go(tr("Galerie"))}>{tr("Voir la collection")}</button>
            </div>
          )}
          {count > limit && (
            <div ref={loader} className="gallery-loader" role="status">
              {tr("Chargement…")}
            </div>
          )}
          <footer className="row">
            <a href="https://maxime-delmas.fr/">© Maxime Delmas</a>
            <button onClick={() => window.scrollTo(0, 0)}>
              {tr("Haut de page")} <FiArrowUp />
            </button>
          </footer>
        </main>
        {selection.length > 0 && (
          <aside>
            {selection.map((c) => (
              <button
                key={c.id}
                onClick={() => toggle(c)}
                aria-label={tr("Retirer ") + c.model}
              >
                <img src={c.images[0]} alt="" />
                <span>{c.model}</span>
                <FiX />
              </button>
            ))}
            <button
              className="gold"
              disabled={selection.length < 2}
              onClick={() =>
                navigate({ compare: selection.map((c) => c.id).join(",") })
              }
            >
              {tr("Comparer")} {selection.length}/3
            </button>
          </aside>
        )}
        {panel && (
          <Panel title={panel} close={() => setPanel("")}>
            {panel === tr("Filtres") ? (
              <>
                <div className="fields">{controls}</div>
                <div className="row">
                  <button onClick={reset}>{tr("Réinitialiser")}</button>
                  <button
                    className="gold"
                    onClick={() => {
                      more(18);
                      setPanel("");
                    }}
                  >
                    {tr("Voir les résultats (")}{count})
                  </button>
                </div>
              </>
            ) : panel === tr("Quiz et défis") ? (
              <Arcade
                cars={combinedCars.slice(0, catalog.length)}
                {...{ prefs, save, open, favorites }}
              />
            ) : (
              <Suspense fallback={<p>{tr("Chargement…")}</p>}>
                <Explore
                  cars={combinedCars}
                  {...{ notes, open }}
                  initial={panel === tr("Explorer") ? tr("Pays") : panel}
                />
              </Suspense>
            )}
          </Panel>
        )}
      </div>
      {comparing && (
        <ComparatorModal
          cars={compareIds}
          onClose={close}
          onRemoveCar={(id) => toggle(find(String(id)))}
        />
      )}
      {viewing && !comparing && (
        <PhotoViewer
          car={selectedCar}
          index={photoIndex}
          show={(i) => photos(selectedCar, i)}
          close={close}
          details={() => open(selectedCar)}
        />
      )}
      {selectedCar && !viewing && !comparing && (
        <CarDetails
          siblings={results}
          car={selectedCar}
          onBack={close}
          onSelectCar={open}
          favoriteAction={() => favorite(selectedCar)}
          saved={favorites.includes(selectedCar.id)}
        >
          {(slideIndex) => (
            <details className="journal">
              <summary>{tr("Mon carnet photo · Ajouter à un album")}</summary>
              <p>{tr("Enregistré dans ce navigateur pour cette voiture.")}</p>
              <div className="fields">
                {Object.entries({
                  album: "Album",
                  place: tr("Lieu"),
                  lat: tr("Latitude (ex. 48.8566)"),
                  lon: tr("Longitude (ex. 2.3522)"),
                  date: tr("Date de la photo"),
                  event: tr("Événement"),
                }).map(([k, label]) => (
                  <label key={k}>
                    {label}
                    <input
                      type={k === "date" ? "date" : "text"}
                      list={k === "album" ? "albums" : undefined}
                      value={note[k] || ""}
                      onChange={(e) => annotate(k, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={
                    !!note.star && Number(note.photo || 0) === slideIndex
                  }
                  onChange={(e) =>
                    save({
                      ...prefs,
                      notes: {
                        ...notes,
                        [selectedCar.id]: {
                          ...note,
                          star: e.target.checked,
                          photo: e.target.checked ? String(slideIndex) : "",
                        },
                      },
                    })
                  }
                />{" "}
                {tr("Ma photo préférée de ce modèle · n°")} {slideIndex + 1}
              </label>
              <datalist id="albums">
                {albums.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
              <textarea
                aria-label={tr("Anecdote")}
                placeholder={tr("Une anecdote à retenir…")}
                value={note.text || ""}
                onChange={(e) => annotate("text", e.target.value)}
              />
            </details>
          )}
        </CarDetails>
      )}

      {/* Modals */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onOpenRegister={() => {
            setShowLoginModal(false);
            setShowRegisterModal(true);
          }}
        />
      )}
      {showRegisterModal && (
        <RegisterModal
          onClose={() => setShowRegisterModal(false)}
          onOpenLogin={() => {
            setShowRegisterModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
      {showDashboard && user && (
        <DashboardModal
          onClose={() => setShowDashboard(false)}
          onSelectCar={(car) => {
            open(car);
            setShowDashboard(false);
          }}
        />
      )}
      {showAddCarModal && user && (
        <AddCarModal onClose={() => setShowAddCarModal(false)} />
      )}
    </>
  );
}

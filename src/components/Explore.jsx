import { tr } from "../utils/language.js";
import { useState } from "react";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-110m.json";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { usePreview } from "../utils/previews";
const world = feature(atlas, atlas.objects.countries);
const projection = geoNaturalEarth1().fitSize([700, 350], world);
const path = geoPath(projection);
const ids = {
  250: "France",
  276: tr("Allemagne"),
  380: tr("Italie"),
  392: tr("Japon"),
  840: tr("États-Unis"),
  826: tr("Royaume-Uni"),
  724: tr("Espagne"),
  752: tr("Suède"),
  156: tr("Chine"),
  410: tr("Corée du Sud"),
  203: tr("Tchéquie"),
  191: tr("Croatie"),
  616: tr("Pologne"),
  643: tr("Russie"),
};
const outlines = world.features.map((f) => ({
  name: ids[Number(f.id)],
  d: path(f),
}));
const name = (c) => c.brand + " " + c.model;
function MapView({ choose, points = [], open, selection }) {
  return (
    <svg
      viewBox="0 0 700 350"
      className="atlas"
      role="img"
      aria-label={tr("Carte du monde")}
    >
      {outlines.map(({ name, d }, i) => (
        <path
          key={i}
          d={d}
          className={
            choose && name
              ? name === selection
                ? "linked chosen"
                : "linked"
              : ""
          }
          onClick={() => name && choose?.(name)}
        >
          <title>{name}</title>
        </path>
      ))}
      {points.map(({ car, lat, lon }) => {
        const [cx, cy] = projection([Number(lon), Number(lat)]);
        return (
          <circle key={car.id} cx={cx} cy={cy} r="6" onClick={() => open(car)}>
            <title>{name(car)}</title>
          </circle>
        );
      })}
    </svg>
  );
}
function Frame({ car, open, index = 0 }) {
  const { src } = usePreview(car, car.images[index] ? index : 0);
  return (
    <button onClick={() => open(car)}>
      <img loading="lazy" src={src} alt="" />
      <span>
        {name(car)} · {car.year}
      </span>
    </button>
  );
}
const themes = {
  [tr("Cinéma et séries")]: (c) => /DMC-12|Eleanor|Bullitt|Generalee/i.test(c.model),
  Hypercars: (c) => /hypercar/i.test(c.category),
  [tr("100 exemplaires ou moins")]: (c) => {
    const n = Number(String(c.unitsProduced).replace(/\s/g, ""));
    return n > 0 && n <= 100;
  },
  [tr("Électriques")]: (c) =>
    /electric|électri/i.test(c.engine) && !/hybrid/i.test(c.engine),
  V12: (c) => /V12/i.test(c.engine),
  [tr("Signatures Porsche 911")]: (c) =>
    c.brand === "Porsche" && c.model.includes("911"),
};
export default function Explore({ cars, open, notes, initial }) {
  const [tab, set] = useState(initial);
  const [selection, choose] = useState("");
  const [limit, more] = useState(12);
  const countries = Object.groupBy(
    cars.filter((c) => c.country),
    (c) => c.country,
  );
  const decades = Object.groupBy(
    cars.filter((c) => c.year),
    (c) => Math.floor(c.year / 10) * 10,
  );
  const journal = cars
    .filter((c) => Object.values(notes[c.id] || {}).some(Boolean))
    .sort((a, b) =>
      (notes[b.id].date || "").localeCompare(notes[a.id].date || ""),
    );
  const points = journal
    .map((car) => ({ ...notes[car.id], car }))
    .filter(
      (n) =>
        n.lat?.trim() &&
        n.lon?.trim() &&
        Math.abs(Number(n.lat)) <= 90 &&
        Math.abs(Number(n.lon)) <= 180,
    );
  const events = [
    ...new Set(journal.map((c) => notes[c.id].event).filter(Boolean)),
  ];
  const visible =
    tab === tr("Pays")
      ? countries[selection] || []
      : tab === tr("Décennies")
        ? decades[selection] || []
        : tab === tr("Thèmes")
          ? cars.filter(themes[selection] || (() => false))
          : tab === tr("Carnet")
            ? journal.filter(
                (c) =>
                  !selection ||
                  (selection === "★"
                    ? notes[c.id].star
                    : notes[c.id].event === selection),
              )
            : cars;
  function change(s) {
    choose(s);
    more(12);
  }
  return (
    <div className="explore">
      <div className="chips">
        {[tr("Pays"), tr("Décennies"), tr("Thèmes"), tr("Carnet"), tr("Défilement")].map((t) => (
          <button
            key={t}
            aria-pressed={t === tab}
            onClick={() => {
              set(t);
              change("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === tr("Pays") && (
        <>
          <p>{tr("Choisis le pays d’origine des marques.")}</p>
          <MapView choose={change} selection={selection} />
        </>
      )}
      {tab === tr("Carnet") && (
        <>
          <p>
            {journal.length} {tr("fiches annotées ·")} {events.length} {tr("événements ·")}{" "}
            {points.length} {tr("lieux géolocalisés ·")}{" "}
            {journal.filter((c) => notes[c.id].star).length} {tr("coups de cœur")}
          </p>
          <MapView points={points} open={open} />
          <p>
            {tr("Ajoute une date, un lieu et ses coordonnées dans le carnet d’une fiche pour le retrouver ici.")}
          </p>
        </>
      )}
      {tab === tr("Thèmes") && (
        <p>
          {tr("La sélection cinéma rassemble des modèles associés à l’écran et des répliques.")}
        </p>
      )}
      <div className={tab === tr("Décennies") ? "chips timeline" : "chips"}>
        {(tab === tr("Pays")
          ? Object.keys(countries).sort()
          : tab === tr("Décennies")
            ? Object.keys(decades)
            : tab === tr("Thèmes")
              ? Object.keys(themes)
              : tab === tr("Carnet")
                ? ["★", ...events]
                : []
        ).map((s) => (
          <button
            key={s}
            onClick={() => change(s === selection ? "" : s)}
            aria-pressed={s === selection}
          >
            {s === "★" ? tr("★ Coups de cœur") : s}
            {tab === tr("Décennies")
              ? "–" + (+s + 9) + " (" + decades[s].length + ")"
              : ""}
          </button>
        ))}
      </div>
      {visible.length > 0 && (
        <p>{visible.length} {tr("modèles · Ouvrir une photo pour voir la fiche")}</p>
      )}
      <div className={tab === tr("Défilement") ? "stream" : "gameGrid"}>
        {[...visible]
          .sort((a, b) =>
            [tr("Décennies"), tr("Thèmes")].includes(tab) ? a.year - b.year : 0,
          )
          .slice(0, limit)
          .map((car) => (
            <div key={car.id}>
              <Frame
                car={car}
                open={open}
                index={tab === tr("Carnet") ? Number(notes[car.id].photo || 0) : 0}
              />
              {tab === tr("Carnet") && (
                <p>
                  {[
                    notes[car.id].date,
                    notes[car.id].event,
                    notes[car.id].place,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          ))}
        {limit < visible.length && (
          <button onClick={() => more(limit + 12)}>{tr("Voir la suite")}</button>
        )}
      </div>
    </div>
  );
}

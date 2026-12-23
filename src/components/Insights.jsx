import { speedUnit, displaySpeed } from "../utils/speed.js";
import { american, tr } from "../utils/language.js";
import { weightPerPower } from "../utils/weight.js";
import cars from "../data/cars";
import { usePreview } from "../utils/previews";
const pool = cars.filter((c) => c.images?.length);
const hp = (c) => parseFloat(String(c.power).replace(",", ".")) || 0;
const stories = [
  [
    (c) => c.brand === "Ferrari" && c.model === "F40",
    tr("Ferrari a dévoilé la F40 au salon de Francfort en 1987."),
    "https://cdn.ferrari.com/cms/network/media/pdf/cos_ferrari_inizio_celebrazioni_70_anni_eng.pdf#page=4",
  ],
  [
    (c) => c.brand === "Porsche" && c.model.includes("911"),
    tr("En 1963 naît la première génération de la 911. Porsche retrace huit générations de cette silhouette."),
    "https://newsroom.porsche.com/en/press-kits/911-s-t/60-years-of-the-Porsche-911.html",
  ],
  [
    (c) => c.model === "DMC-12",
    tr("Dans Retour vers le futur, la DeLorean de Doc Brown envoie Marty en 1955."),
    "https://www.backtothefuture.com/movies/backtothefuture1",
  ],
  [
    (c) => c.model.includes("Bullitt"),
    tr("La Mustang Bullitt rend hommage au film de 1968."),
    "https://media.ford.com/content/dam/fordmedia/img/MiddleEast/2024/June/Ford%20Goes%20to%20the%20Movies%20%20Iconic%20On-screen%20Moments%20over%20the%20Past%20100%20Years.pdf",
  ],
];
export function Thumb({ car, i, active, onClick }) {
  const { src } = usePreview(car, i, true);
  return (
    <button
      aria-pressed={active}
      onClick={onClick}
      aria-label={"Photo " + (i + 1)}
    >
      <img loading="lazy" src={src} width={78} height={52} alt="" />
    </button>
  );
}
export function Insights({ car, index, open }) {
  const { info } = usePreview(car, index);
  const category = pool.filter((c) => c.category === car.category && hp(c));
  const avg = category.reduce((a, c) => a + hp(c), 0) / category.length;
  const n = Number(String(car.unitsProduced).replace(/\s/g, ""));
  const story = stories.find(([match]) => match(car));
  const family = car.model.split(" ")[0];
  const relatives = pool
    .filter((c) => c.brand === car.brand && c.model.split(" ")[0] === family)
    .sort((a, b) => a.year - b.year);
  const cylinders = car.engine?.match(
    /\b(V|W|flat[- ]?|inline[- ]?)(4|6|8|10|12|16)\b/i,
  );
  const exif =
    info &&
    [
      info.Model,
      info.FNumber && "ƒ/" + info.FNumber,
      info.ExposureTime && "1/" + Math.round(1 / info.ExposureTime) + " s",
      info.ISO && "ISO " + info.ISO,
      info.FocalLength && info.FocalLength + " mm",
      info.year,
    ].filter(Boolean);
  return (
    <div className="insights">
      {exif?.length > 0 && <small>EXIF · {exif.join(" · ")}</small>}
      <div className="dials">
        {[
          [hp(car), 2200, tr("ch")],
          [car.topSpeed, displaySpeed(500), speedUnit],
        ].filter(([value]) => value > 0).map(([value, max, unit]) => (
          <div key={unit}>
            <div
              className="dial"
              style={{ "--amount": Math.min(1, value / max) * 270 + "deg" }}
            />
            <b>{value}</b> {unit}
          </div>
        ))}
        {hp(car) > 0 && car.weight > 0 && (
          <div>
            <b>{american ? weightPerPower(car.weight, hp(car)) : Math.round((hp(car) * 1000) / car.weight)}</b> {tr("ch/t")}
          </div>
        )}
      </div>
      {hp(car) > 0 && (
        <p>
          {tr("Puissance · Rang")} {1 + pool.filter((c) => hp(c) > hp(car)).length} {tr("sur")}{" "}
          {pool.filter(hp).length}{" "}
          {category.length > 1 &&
            tr(" · Moyenne ") + car.category + " : " + Math.round(avg) + tr(" ch")}
        </p>
      )}
      {n > 0 && n <= 1000 && (
        <p>
          {n === 1 ? tr("Pièce unique") : n <= 100 ? tr("Très rare") : tr("Série limitée")}{" "}
          · {n} {tr("exemplaire")}{n > 1 ? "s" : ""}
        </p>
      )}
      {cylinders && (
        <div className="cylinders" aria-label={cylinders[2] + tr(" cylindres")}>
          {cylinders[0]}{" "}
          {Array.from({ length: Number(cylinders[2]) }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      )}
      {story && <p>{story[1]}</p>}
      {car.brand === "Porsche" && family === "911" && (
        <details>
          <summary>{tr("Les huit générations de 911")}</summary>
          <ol className="lineage">
            {[
              tr("1963–1973 · Première série"),
              tr("1973–1989 · Série G"),
              "1989–1994 · 964",
              "1994–1998 · 993",
              "1998–2005 · 996",
              "2004–2012 · 997",
              "2011–2019 · 991",
              tr("Depuis 2019 · 992"),
            ].map((era) => (
              <li key={era}>{era}</li>
            ))}
          </ol>
        </details>
      )}
      {relatives.length > 1 && (
        <details>
          <summary>
            {tr("Famille")} {family} · {relatives.length} {tr("modèles par année")}
          </summary>
          {relatives.map((c) => (
            <button
              key={c.id}
              disabled={c.id === car.id}
              onClick={() => open(c)}
            >
              {c.year} · {c.model}
            </button>
          ))}
        </details>
      )}
    </div>
  );
}
export function Race({ cars }) {
  const slow = Math.max(...cars.map((c) => Number(c.acceleration)));
  if (
    !cars.every((c) => Number(c.acceleration) > 0 && Number(c.topSpeed) >= displaySpeed(100))
  )
    return null;
  return (
    <details>
      <summary>{tr("Simuler le 0 à 100 km/h")}</summary>
      <p>
        {tr("Temps de la fiche en secondes. Progression de vitesse linéaire simplifiée, sans simulation de distance.")}
      </p>
      {cars.map((c) => (
        <div key={c.id}>
          {c.brand} {c.model} · {c.acceleration} s
          <div className="race">
            <div style={{ animationDuration: c.acceleration + "s" }} />
          </div>
        </div>
      ))}
      <small>{tr("Durée ·")} {slow} {tr("s. Referme puis ouvre pour relancer.")}</small>
    </details>
  );
}

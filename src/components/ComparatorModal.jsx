import { formatWeight } from "../utils/weight.js";
import { speedUnit } from "../utils/speed.js";
import { tr } from "../utils/language.js";
import { Race } from "./Insights";
import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import { Share } from "./Collection";

const rows = [
  ["year", tr("Année")],
  ["engine", tr("Moteur")],
  ["power", tr("Puissance"), "", 1],
  ["acceleration", tr("0–100 km/h"), " s", -1],
  ["topSpeed", tr("Vitesse max."), " " + speedUnit, 1],
  ["weight", tr("Poids"), "", -1],
  ["price", tr("Prix")],
  ["category", tr("Catégorie")],
  ["unitsProduced", "Production"],
];
const colors = ["#efb36c", "#7acced", "#be9cff"];
function number(raw) {
  return parseFloat(String(raw).replace(/\s/g, "").replace(",", "."));
}
function scores(cars, key, direction) {
  const values = cars.map((c) => number(c[key]));
  const valid = values.filter((v) => v > 0);
  const min = Math.min(...valid),
    max = Math.max(...valid);
  return values.map((v) =>
    v > 0 ? (direction === 1 ? v / max : min / v) : null,
  );
}
function Radar({ cars }) {
  const axes = rows
    .filter((r) => r[3])
    .map(([key, , , dir]) => scores(cars, key, dir));
  if (axes.some((a) => a.includes(null))) return null;
  function points([a, b, c, d]) {
    return [
      [180, 120 - 90 * a],
      [180 + 90 * b, 120],
      [180, 120 + 90 * c],
      [180 - 90 * d, 120],
    ].join(" ");
  }
  return (
    <details>
      <summary>{tr("Graphique des performances")}</summary>
      <svg
        viewBox="0 0 360 245"
        role="img"
        aria-label={tr("Comparaison relative des quatre performances")}
      >
        {[0.25, 0.5, 0.75, 1].map((n) => (
          <polygon
            key={n}
            points={points([n, n, n, n])}
            stroke="#555"
            fill="none"
          />
        ))}
        {cars.map((c, i) => (
          <polygon
            key={c.id}
            points={points(axes.map((a) => a[i]))}
            stroke={colors[i]}
            strokeWidth="2"
            fill={colors[i]}
            fillOpacity=".14"
          />
        ))}
        <g fill="white" textAnchor="middle" fontSize="12">
          <text x="180" y="18">
            {tr("Puissance")}
          </text>
          <text x="315" y="124">
            0–100
          </text>
          <text x="180" y="230">
            {tr("Vitesse max.")}
          </text>
          <text x="44" y="124">
            {tr("Légèreté")}
          </text>
        </g>
      </svg>
      <p>
        {tr("Chaque axe est calculé par rapport au meilleur résultat de la sélection. Un temps court et un poids faible sont favorisés.")}
      </p>
    </details>
  );
}

export default function ComparatorModal({ cars, onClose, onRemoveCar }) {
  const [different, set] = useState(false);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="veil" onClick={onClose}>
      <section
        className="comparison"
        role="dialog"
        aria-modal="true"
        aria-label={tr("Comparateur")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="diff">
          <h2>{tr("Comparateur")}</h2>
          <button autoFocus onClick={onClose} aria-label={tr("Fermer")}>
            <FiX />
          </button>
        </div>
        <div className="diff">
          <label>
            <input
              type="checkbox"
              checked={different}
              onChange={(e) => set(e.target.checked)}
            />{" "}
            {tr("Différences uniquement")}
          </label>
          <Share query={"compare=" + cars.map((c) => c.id).join(",")} />
        </div>
        <div className="compareScroll">
          <table>
            <thead>
              <tr>
                <th>{tr("Modèles")}</th>
                {cars.map((c, i) => (
                  <th key={c.id} style={{ color: colors[i] }}>
                    <div>
                      <img src={c.images[0]} alt="" />
                      <button
                        aria-label={tr("Retirer ") + c.model}
                        onClick={() => onRemoveCar(c.id)}
                      >
                        <FiX />
                      </button>
                    </div>
                    {c.brand} {c.model}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows
                .filter(
                  ([k]) =>
                    !different ||
                    new Set(cars.map((c) => String(c[k]))).size > 1,
                )
                .map(([k, label, unit = "", dir]) => {
                  const values = dir ? scores(cars, k, dir) : [];
                  return (
                    <tr key={k}>
                      <th scope="row">{label}</th>
                      {cars.map((c, i) => (
                        <td key={c.id}>
                          {c[k] ? (k === "weight" ? formatWeight(c[k]) : c[k] + unit) : "—"}
                          {values[i] && (
                            <div className="track">
                              <div
                                style={{
                                  width: values[i] * 100 + "%",
                                  background: colors[i],
                                }}
                              />
                            </div>
                          )}
                          {values[i] === 1 &&
                            values.some((v) => v && v < 1) && (
                              <small>{tr("Meilleur")}</small>
                            )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <Race cars={cars} />
        <Radar cars={cars} />
      </section>
    </div>
  );
}

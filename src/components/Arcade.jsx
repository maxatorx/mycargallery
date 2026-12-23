import { american, english, tr } from "../utils/language.js";
import { dollars, formatMoney } from "../utils/currency.js";
import { useEffect, useState } from "react";
import Quiz from "./Quiz";
import { usePreview } from "../utils/previews";
const label = (c) => c.brand + " " + c.model;
const price = (c) => Number(String(c.price).replace(/\D/g, ""));
const budget = american ? dollars(500000) : 500000;
function Photo({ car }) {
  const { src } = usePreview(car, 0, true);
  return (
    <img
      src={src}
      alt=""
      onError={(e) => {
        if (e.target.src !== car.images[0]) e.target.src = car.images[0];
      }}
    />
  );
}
function draw(cars, n = 4) {
  const pool = [...cars],
    list = [];
  while (list.length < n && pool.length) {
    const [car] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    if (!list.some((c) => label(c) === label(car))) list.push(car);
  }
  return list;
}
function Budget({ cars, stats, update }) {
  const [text, search] = useState("");
  const garage = cars.filter((c) => stats.garage?.includes(c.id));
  const rest = budget - garage.reduce((s, c) => s + price(c), 0);
  const matches = cars
    .filter(
      (c) =>
        !garage.includes(c) &&
        price(c) > 0 &&
        price(c) <= rest &&
        label(c).toLowerCase().includes(text.toLowerCase()),
    )
    .sort((a, b) => a.brand.localeCompare(b.brand));
  function row(c, remove) {
    return (
      <button
        key={c.id}
        onClick={() =>
          update({
            garage: remove
              ? garage.filter((x) => x !== c).map((x) => x.id)
              : [...garage, c].map((x) => x.id),
          })
        }
      >
        <Photo car={c} />
        {label(c)}{" "}
        <small>
          {formatMoney(price(c))} {remove ? "−" : "+"}
        </small>
      </button>
    );
  }
  return (
    <div className="budget">
      <p>
        {tr("Choisis cinq voitures pour {budget}. Clique sur un modèle choisi pour le retirer.").replace("{budget}", formatMoney(budget))}
      </p>
      <h3>
        {garage.length}/5 · {formatMoney(rest)} {tr("disponibles")}
      </h3>
      {garage.map((c) => row(c, true))}
      {garage.length === 5 ? (
        <p>{tr("Garage complet ! Tu as débloqué le succès Collectionneur.")}</p>
      ) : (
        <>
          <input
            type="search"
            placeholder={tr("Chercher parmi les modèles abordables")}
            value={text}
            onChange={(e) => search(e.target.value)}
          />
          {matches.slice(0, 20).map((c) => row(c, false))}
          {!matches.length && (
            <p>
              {tr("Aucun modèle disponible. Modifie la recherche ou libère du budget.")}
            </p>
          )}
        </>
      )}
    </div>
  );
}
function PhotoGame({ mode, cars, stats, update }) {
  const vote = mode === "Duel",
    timed = mode === "Sprint";
  const [choices, set] = useState(() => draw(cars, vote ? 2 : 4));
  const [target, pick] = useState(() => Math.floor(Math.random() * 4));
  const [level, show] = useState(0);
  const [points, score] = useState(0);
  const [answer, select] = useState(null);
  const [end, begin] = useState(null);
  const [seconds, tick] = useState(60);
  const [feedback, report] = useState("");
  useEffect(() => {
    if (!end || !seconds) return;
    const t = setInterval(
      () => tick(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      200,
    );
    return () => clearInterval(t);
  }, [end, seconds]);
  function next() {
    set(draw(cars, vote ? 2 : 4));
    pick(Math.floor(Math.random() * 4));
    select(null);
    show(0);
  }
  if (timed && !end)
    return (
      <button className="gold" onClick={() => begin(Date.now() + 60000)}>
        {tr("Démarrer · 60 secondes")}
      </button>
    );
  if (!seconds) return <h3>{tr("Temps écoulé ·")} {points} {tr("modèles reconnus")}</h3>;
  if (vote)
    return (
      <>
        <p>{tr("Laquelle garderais-tu ?")} {stats.votes || 0} {tr("duels joués.")}</p>
        <div className="gameGrid">
          {choices.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                update({ votes: (stats.votes || 0) + 1, winner: c.id });
                next();
              }}
            >
              <Photo car={c} />
              {label(c)}
            </button>
          ))}
        </div>
        {stats.winner && (
          <p>
            {tr("Dernier choix ·")}{" "}
            {label(cars.find((c) => c.id === stats.winner) || choices[0])}
          </p>
        )}
      </>
    );
  return (
    <>
      <p>
        {timed
          ? seconds + tr(" s restantes")
          : tr("Devine le modèle · ") + (3 - level) + tr(" points en jeu")}{" "}
        · Score {points}
      </p>
      <div
        className="guess"
        style={{
          filter:
            !timed && answer === null
              ? "blur(" + [12, 5, 0][level] + "px)"
              : "none",
        }}
      >
        <Photo key={choices[target].id} car={choices[target]} />
      </div>
      {timed && <p role="status">{feedback}</p>}
      {!timed && level < 2 && answer === null && (
        <button onClick={() => show(level + 1)}>
          {tr("Dévoiler davantage (−1 pt)")}
        </button>
      )}
      <div className="gameGrid">
        {choices.map((c, i) => (
          <button
            disabled={answer !== null}
            key={c.id}
            onClick={() => {
              if (timed && Date.now() >= end) return;
              const sum = points + (i === target ? (timed ? 1 : 3 - level) : 0);
              score(sum);
              if (timed) {
                report(
                  i === target
                    ? tr("Bien vu !")
                    : tr("C’était ") + label(choices[target]),
                );
                update({ sprint: Math.max(stats.sprint || 0, sum) });
                next();
              } else {
                select(i);
                update({ mystery: Math.max(stats.mystery || 0, sum) });
              }
            }}
          >
            {label(c)}
          </button>
        ))}
      </div>
      {answer !== null && (
        <>
          <p>
            {answer === target ? tr("Bravo ! ") : tr("C’était ")}{" "}
            {label(choices[target])}
          </p>
          <button className="gold" onClick={next}>
            {tr("Photo suivante")}
          </button>
        </>
      )}
    </>
  );
}

const modes = {
  Libre: tr("Quiz classique"),
  Jour: tr("Quiz du jour"),
  Sprint: tr("Sprint photo · 60 s"),
  Mystère: tr("Photo mystère"),
  Duel: tr("Duel de préférences"),
  Budget: tr("Garage de rêve"),
};
export default function Arcade({ cars, prefs, save, open, favorites }) {
  const [mode, play] = useState("");
  const stats = prefs.stats || {};
  const date = new Date().toLocaleDateString("sv-SE");
  const update = (patch) =>
    save((p) => ({ ...p, stats: { ...p.stats, ...patch } }));
  function record(n) {
    if (mode === "Jour" && stats.day === date) return;
    update({
      games: (stats.games || 0) + 1,
      hits: (stats.hits || 0) + n,
      best: Math.max(n, stats.best || 0),
      ...(mode === "Jour" ? { day: date, daily: n } : {}),
    });
  }
  const hits = stats.hits || 0;
  const level =
    hits >= 100
      ? tr("Légende")
      : hits >= 50
        ? "Expert"
        : hits >= 15
          ? tr("Passionné")
          : tr("Amateur");
  const favBrands = cars
    .filter((c) => favorites.includes(c.id))
    .map((c) => c.brand);
  const top = Object.entries(Object.groupBy(favBrands, (b) => b)).sort(
    (a, b) => b[1].length - a[1].length,
  )[0];
  if (!mode)
    return (
      <div className="arcade">
        <h3>
          {level} · {hits} {tr("bonne")}{!english && hits > 1 ? "s" : ""} {tr("réponse")}
          {(english ? hits !== 1 : hits > 1) ? "s" : ""}
        </h3>
        {hits < 100 && (
          <div className="xp">
            <progress
              value={hits}
              max={hits < 15 ? 15 : hits < 50 ? 50 : 100}
            />
            <small>
              {hits < 15
                ? tr("Passionné à 15")
                : hits < 50
                  ? tr("Expert à 50")
                  : tr("Légende à 100")}
            </small>
          </div>
        )}
        <div className="gameGrid">
          {Object.entries(modes).map(([id, title]) => (
            <button key={id} onClick={() => play(id)}>
              {title}
              {id === "Jour" && stats.day === date
                ? " · " + stats.daily + "/10"
                : ""}
            </button>
          ))}
        </div>
        <p>
          {stats.games || 0} {tr("parties · Précision")}{" "}
          {stats.games ? Math.round((hits * 10) / stats.games) + " %" : "—"} {tr("· Record")} {stats.best || 0}/10
        </p>
        <p>
          Sprint {stats.sprint || 0} {tr("· Mystère")} {stats.mystery || 0} pts{" "}
          {top && tr(" · Marque favorite : ") + top[0]}
        </p>
        <h3>{tr("Succès")}</h3>
        {Object.entries({
          [tr("Explorateur · 10 fiches")]: prefs.recent?.length >= 10,
          [tr("Collectionneur · garage complet")]: stats.garage?.length === 5,
          [tr("Sans faute · 10/10")]: stats.best === 10,
          [tr("Photographe · un album")]: Object.values(prefs.notes || {}).some(
            (n) => n.album,
          ),
        }).map(([key, v]) => (
          <p key={key}>
            {v ? "🏆" : "○"} {key}
          </p>
        ))}
      </div>
    );
  return (
    <div className="arcade">
      <button onClick={() => play("")}>{tr("← Jeux")}</button>
      <h3>{modes[mode]}</h3>
      {mode === "Jour" && (
        <p>{tr("10 questions communes aujourd’hui. Seul le premier score compte.")}</p>
      )}
      {["Libre", "Jour"].includes(mode) ? (
        <Quiz
          cars={cars}
          day={mode === "Jour" ? date : null}
          record={record}
          open={open}
        />
      ) : mode === "Budget" ? (
        <Budget {...{ cars, stats, update }} />
      ) : (
        <PhotoGame {...{ cars, stats, update, mode }} />
      )}
    </div>
  );
}

import { english, tr } from "../utils/language.js";
import { useState, useRef, useEffect } from "react";
import { makeQuiz } from "../utils/quiz";
import "./quiz.css";

export default function Quiz({ cars, open, day, record }) {
  const [rounds, start] = useState(() => makeQuiz(cars, day));
  const [index, move] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [hint, reveal] = useState(false);
  const [broken, fail] = useState(false);
  const heading = useRef();
  const q = rounds[index];
  const answer = answers[index];
  const missed = rounds.filter(
    (r, i) => answers[i] && answers[i] !== r.correct,
  );
  const score = answers.length - missed.length;
  const last = index === rounds.length - 1;
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    heading.current.closest("dialog").scrollTop = 0;
  }, [index, rounds]);
  function next(i) {
    move(i);
    reveal(false);
    fail(false);
  }
  function replay(list) {
    start(list);
    setAnswers([]);
    next(0);
  }
  return (
    <div className="quiz">
      <div className="row">
        <b>{q ? index + 1 + " / " + rounds.length : tr("Résultats")}</b>
        <span>
          {score} {tr("bonne")}{!english && score > 1 ? "s" : ""} {tr("réponse")}{(english ? score !== 1 : score > 1) ? "s" : ""}
        </span>
      </div>
      <div className="laps">
        {rounds.map((r, i) => (
          <i
            key={r.theme}
            className={
              answers[i]
                ? answers[i] === r.correct
                  ? "rightAnswer"
                  : "wrongAnswer"
                : i === index
                  ? "current"
                  : ""
            }
          />
        ))}
      </div>
      {q ? (
        <>
          <b>{q.theme}</b>
          <h3 ref={heading} tabIndex={-1}>
            {q.title}
          </h3>
          {q.photo && !broken && (
            <img
              alt={tr("Modèle à identifier")}
              src={q.car.images[0]}
              onError={() => fail(true)}
            />
          )}
          {q.photo && !answer && !hint && !broken && (
            <button className="hint" onClick={() => reveal(true)}>
              {tr("Afficher un indice")}
            </button>
          )}
          {(q.clue || hint || broken) && (
            <p className="clue">
              {broken ? tr("Photo indisponible · ") + q.car.engine + " · " : ""}
              {q.clue || q.hint}
            </p>
          )}
          <div className="choices">
            {q.options.map((option, i) => (
              <button
                key={option}
                disabled={!!answer}
                className={
                  answer && option === q.correct
                    ? "rightAnswer"
                    : answer === option
                      ? "wrongAnswer"
                      : ""
                }
                onClick={(e) => {
                  if (last && rounds.length === 10)
                    record(score + Number(option === q.correct));
                  setAnswers([...answers, option]);
                  const panel = e.currentTarget.closest("dialog");
                  requestAnimationFrame(
                    () => (panel.scrollTop = panel.scrollHeight),
                  );
                }}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {option}
              </button>
            ))}
          </div>
          <div role="status">
            {answer && (
              <>
                <strong>
                  {answer === q.correct
                    ? tr("Bien joué !")
                    : tr("La bonne réponse était ") + q.correct + "."}
                </strong>
                <p>{q.why}</p>
                <button className="gold" onClick={() => next(index + 1)}>
                  {last ? tr("Voir mon bilan") : tr("Question suivante")} →
                </button>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <h3 ref={heading} tabIndex={-1}>
            {score} / {rounds.length} ·{" "}
            {!missed.length
              ? tr("Sans faute !")
              : score >= rounds.length * 0.7
                ? tr("Belle performance !")
                : tr("Encore un tour ?")}
          </h3>
          <div className="row">
            {missed.length > 0 && (
              <button onClick={() => replay(missed)}>{tr("Revoir mes erreurs")}</button>
            )}
            <button
              className="gold"
              onClick={() => replay(makeQuiz(cars, day))}
            >
              {day ? tr("Rejouer") : tr("Nouvelle partie")}
            </button>
          </div>
          <p>{tr("Retrouve les modèles de cette partie dans la galerie.")}</p>
          {rounds.map((r, i) => (
            <button
              className="review"
              key={r.theme}
              onClick={() => open(r.car)}
            >
              <span>
                {answers[i] === r.correct ? "✓" : "✗"} {r.theme}
              </span>
              {r.correct} ↗
            </button>
          ))}
        </>
      )}
      <small>{tr("Réponses basées sur les fiches de MyCarGallery.")}</small>
    </div>
  );
}

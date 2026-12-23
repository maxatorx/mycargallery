import { tr } from "../utils/language.js";
import { useEffect, useRef, useState } from "react";
import {
  FiX,
  FiArrowLeft,
  FiArrowRight,
  FiMaximize,
  FiMinimize,
} from "react-icons/fi";
import { Thumb } from "./Insights";

export default function PhotoViewer({ car, index, show, close, details }) {
  const ref = useRef(null);
  const stage = useRef(null);
  const start = useRef(null);
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState("");
  const total = car.images.length;
  const src = car.images[index];
  const title = car.brand + " " + car.model;
  const step = (n) => show((index + n + total) % total);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const update = () => setFull(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      dialog.close();
    };
  }, []);
  useEffect(() => {
    ref.current
      .querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index]);
  function swipe(event) {
    if (!start.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.current.clientX;
    if (
      Math.abs(dx) > 48 &&
      Math.abs(dx) > Math.abs(touch.clientY - start.current.clientY)
    )
      step(dx < 0 ? 1 : -1);
    start.current = null;
  }
  return (
    <dialog
      className="viewer"
      ref={ref}
      aria-label={tr("Photographies · ") + title}
      onCancel={close}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div ref={stage} className="viewerStage">
        <div className="viewerBar">
          <h2>{title}</h2>
          <button className="specsLink" onClick={details}>
            {tr("Fiche technique")}
          </button>
          {document.fullscreenEnabled && (
            <button
              aria-label={full ? tr("Quitter le plein écran") : tr("Plein écran")}
              onClick={() =>
                full
                  ? document.exitFullscreen()
                  : stage.current.requestFullscreen()
              }
            >
              {full ? <FiMinimize /> : <FiMaximize />}
            </button>
          )}
          <button aria-label={tr("Fermer")} onClick={close}>
            <FiX />
          </button>
        </div>
        <div
          className="viewerImage"
          onTouchStart={(e) => {
            start.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchEnd={swipe}
        >
          {failed === src ? (
            <p>{tr("Photo indisponible")}</p>
          ) : (
            <img
              key={src}
              src={src}
              fetchPriority="high"
              onError={() => setFailed(src)}
              alt={title + tr(" · Vue ") + (index + 1)}
            />
          )}
        </div>
        <div className="viewerControls">
          <button
            disabled={total < 2}
            onClick={() => step(-1)}
            aria-label={tr("Précédente")}
          >
            <FiArrowLeft />
          </button>
          <span aria-live="polite">
            {index + 1} / {total}
          </span>
          <button
            disabled={total < 2}
            onClick={() => step(1)}
            aria-label={tr("Suivante")}
          >
            <FiArrowRight />
          </button>
        </div>
        <div className="thumbs">
          {car.images.map((_, i) => (
            <Thumb
              car={car}
              key={i}
              i={i}
              active={i === index}
              onClick={() => show(i)}
            />
          ))}
        </div>
      </div>
    </dialog>
  );
}

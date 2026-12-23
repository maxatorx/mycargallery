import { tr } from "../utils/language.js";
import { usePreview } from "../utils/previews";
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiPlus,
  FiCheck,
  FiX,
  FiCamera,
  FiLink,
} from "react-icons/fi";
import { getCanonicalBrandSlug } from "../utils/brandUtils";

export function Share({ query }) {
  const [done, set] = useState(false);
  async function copy() {
    const url = new URL(import.meta.env.BASE_URL, location.origin);
    url.search = query;
    try {
      await navigator.clipboard.writeText(url.href);
      set(true);
      setTimeout(() => set(false), 2200);
    } catch {
      window.prompt(tr("Copier le lien"), url.href);
    }
  }
  return (
    <button className="shareLink" onClick={copy}>
      <FiLink /> {done ? tr("Lien copié") : tr("Copier le lien")}
    </button>
  );
}

export function Tile({
  photos,
  car,
  open,
  fav,
  heart,
  selected,
  toggle,
  full,
  rank,
}) {
  const [i, set] = useState(0);
  const { src } = usePreview(car, i);
  const [failed, fail] = useState(false);
  const name = car.brand + " " + car.model;
  function step(n) {
    fail(false);
    set((i + n + car.images.length) % car.images.length);
  }
  return (
    <article className="tile">
      <div className="frame">
        <button
          className="photo"
          onClick={open}
          aria-label={tr("Découvrir ") + name}
        >
          {failed ? (
            tr("Photo indisponible")
          ) : (
            <img
              loading="lazy"
              decoding="async"
              src={src}
              alt={name}
              onError={(e) => {
                if (e.target.src !== car.images[i])
                  e.target.src = car.images[i];
                else fail(true);
              }}
            />
          )}
        </button>
        {rank && <strong>#{rank}</strong>}
        <button
          className="heart"
          aria-label={tr("Favori ") + name}
          aria-pressed={fav}
          onClick={heart}
        >
          <FiHeart fill={fav ? "currentColor" : "none"} />
        </button>
        {car.images.length > 1 && (
          <>
            <button
              className="left"
              aria-label={tr("Photo précédente")}
              onClick={() => step(-1)}
            >
              <FiChevronLeft />
            </button>
            <button
              className="right"
              aria-label={tr("Photo suivante")}
              onClick={() => step(1)}
            >
              <FiChevronRight />
            </button>
          </>
        )}
        <button
          className="photoCount"
          onClick={() => photos(car, i)}
          aria-label={tr("Photos de ") + name}
        >
          <FiCamera /> {i + 1} / {car.images.length}
        </button>
      </div>
      <div className="caption">
        <div>
          <Link to={"/brands/" + getCanonicalBrandSlug(car.brand)}>
            {car.brand}
          </Link>
          <button className="name" onClick={open}>
            {car.model}
          </button>
          <span>
            {[car.year, car.power, car.engine].filter(Boolean).join("  ·  ")}
          </span>
        </div>
        <button
          title={full && !selected ? tr("Trois véhicules maximum") : tr("Comparer")}
          disabled={full && !selected}
          aria-label={tr("Comparer ") + name}
          aria-pressed={selected}
          onClick={toggle}
        >
          {selected ? <FiCheck /> : <FiPlus />} {tr("Comparer")}
        </button>
      </div>
    </article>
  );
}

export function Panel({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="panel"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label={tr("Fermer")} onClick={close}>
            <FiX />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}

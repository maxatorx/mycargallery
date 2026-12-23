import { formatWeight } from "../utils/weight.js";
import { speedUnit, displaySpeed } from "../utils/speed.js";
import { numberLocale, tr } from "../utils/language.js";
import { Thumb, Insights } from "./Insights";
import "./experience.css";
import { getBrandMeta } from "../data/brandsMeta";
import { FiMaximize } from "react-icons/fi";
import { Share } from "./Collection";
import { useRef, useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FaCalendarAlt,
  FaTachometerAlt,
  FaBolt,
  FaDollarSign,
  FaWeight,
  FaCogs,
  FaCarSide,
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";
import { useUser } from "../context/UserContext";
import cars from "../data/cars";
import LazyImage from "./LazyImage";
import { hasValidImages, withValidImages } from "../utils/imageUtils";
import { getCanonicalBrandSlug } from "../utils/brandUtils";

const CATEGORY_FAMILIES = [
  {
    family: "hypercar",
    tokens: ["hypercar", "hypercars", "hybride haute performance"],
  },
  {
    family: "supercar",
    tokens: [
      "supercar",
      "super sport",
      "supersport",
      "sportive",
      "coupé sport",
      "coupe sport",
    ],
  },
  {
    family: "grand-tourer",
    tokens: [
      "grand tourer",
      "grand tourisme",
      "gt",
      "cabriolet grand tourisme",
    ],
  },
  {
    family: "classic",
    tokens: ["classic", "classique", "historique", "ancienne"],
  },
  {
    family: "suv",
    tokens: ["suv", "4x4", "tout-terrain", "off-road", "pick-up", "pickup"],
  },
  {
    family: "luxury",
    tokens: ["luxury", "luxe", "limousine", "ultra-luxe", "prestige"],
  },
  {
    family: "race",
    tokens: ["race", "racing", "course", "formula", "prototype", "track"],
  },
  { family: "electric", tokens: ["electrique", "électrique", "electric"] },
  {
    family: "hatchback",
    tokens: ["hatch", "citadine", "compacte", "hot hatch"],
  },
  { family: "sedan", tokens: ["berline", "sedan", "super sedan"] },
  { family: "motorcycle", tokens: ["moto", "motorcycle"] },
];

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function parseNumber(value) {
  const normalized = String(value || "")
    .replace(/\s/g, "")
    .replace(/,/g, "")
    .match(/\d+(?:\.\d+)?/);

  return normalized ? Number(normalized[0]) : null;
}

function getCategoryFamily(category) {
  const normalized = normalizeText(category);
  const match = CATEGORY_FAMILIES.find(({ tokens }) =>
    tokens.some((token) => normalized.includes(normalizeText(token))),
  );

  return (
    match?.family ||
    normalized.split(/[^a-z0-9]+/).filter(Boolean)[0] ||
    "other"
  );
}

function getCategoryTokens(category) {
  return new Set(
    normalizeText(category)
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2),
  );
}

function getEngineTraits(engine) {
  const normalized = normalizeText(engine);
  const traits = new Set();

  if (normalized.includes("electric") || normalized.includes("electrique"))
    traits.add("electric");
  if (normalized.includes("hybrid") || normalized.includes("hybride"))
    traits.add("hybrid");
  if (
    normalized.includes("turbo") ||
    normalized.includes("biturbo") ||
    normalized.includes("twin-turbo")
  )
    traits.add("turbo");
  if (normalized.includes("v12")) traits.add("v12");
  if (normalized.includes("v10")) traits.add("v10");
  if (normalized.includes("v8")) traits.add("v8");
  if (normalized.includes("v6")) traits.add("v6");
  if (
    normalized.includes("i6") ||
    normalized.includes("inline-6") ||
    normalized.includes("6 cylindres")
  )
    traits.add("i6");
  if (
    normalized.includes("i4") ||
    normalized.includes("inline-4") ||
    normalized.includes("4 cylindres")
  )
    traits.add("i4");
  if (normalized.includes("boxer") || normalized.includes("flat"))
    traits.add("flat");
  if (normalized.includes("diesel")) traits.add("diesel");
  if (normalized.includes("rotary") || normalized.includes("wankel"))
    traits.add("rotary");

  return traits;
}

function addRangeScore(candidateValue, targetValue, thresholds) {
  if (candidateValue == null || targetValue == null) {
    return 0;
  }

  const diff = Math.abs(candidateValue - targetValue);
  const match = thresholds.find(({ max }) => diff <= max);

  return match?.score || 0;
}

function addRatioScore(candidateValue, targetValue, thresholds) {
  if (!candidateValue || !targetValue) {
    return 0;
  }

  const ratio = Math.abs(candidateValue - targetValue) / targetValue;
  const match = thresholds.find(({ max }) => ratio <= max);

  return match?.score || 0;
}

function scoreRecommendedCar(candidate, target) {
  let score = 0;
  const candidateCategoryFamily = getCategoryFamily(candidate.category);
  const targetCategoryFamily = getCategoryFamily(target.category);

  if (candidate.category === target.category) {
    score += 34;
  } else if (candidateCategoryFamily === targetCategoryFamily) {
    score += 24;
  }

  const candidateTokens = getCategoryTokens(candidate.category);
  const targetTokens = getCategoryTokens(target.category);
  const sharedCategoryTokens = [...candidateTokens].filter((token) =>
    targetTokens.has(token),
  ).length;
  score += Math.min(sharedCategoryTokens * 4, 12);

  if (
    getCanonicalBrandSlug(candidate.brand) ===
    getCanonicalBrandSlug(target.brand)
  ) {
    score += 14;
  }

  score += addRangeScore(candidate.year, target.year, [
    { max: 2, score: 16 },
    { max: 5, score: 12 },
    { max: 10, score: 8 },
    { max: 20, score: 4 },
  ]);

  score += addRangeScore(candidate.topSpeed, target.topSpeed, [
    { max: displaySpeed(10), score: 14 },
    { max: displaySpeed(25), score: 10 },
    { max: displaySpeed(45), score: 6 },
    { max: displaySpeed(70), score: 3 },
  ]);

  score += addRangeScore(candidate.acceleration, target.acceleration, [
    { max: 0.35, score: 13 },
    { max: 0.8, score: 9 },
    { max: 1.5, score: 5 },
    { max: 2.5, score: 2 },
  ]);

  score += addRatioScore(
    parseNumber(candidate.power),
    parseNumber(target.power),
    [
      { max: 0.08, score: 14 },
      { max: 0.18, score: 10 },
      { max: 0.35, score: 6 },
      { max: 0.6, score: 3 },
    ],
  );

  score += addRatioScore(
    parseNumber(candidate.weight),
    parseNumber(target.weight),
    [
      { max: 0.08, score: 8 },
      { max: 0.18, score: 5 },
      { max: 0.3, score: 2 },
    ],
  );

  score += addRatioScore(
    parseNumber(candidate.price),
    parseNumber(target.price),
    [
      { max: 0.18, score: 7 },
      { max: 0.45, score: 4 },
      { max: 0.85, score: 2 },
    ],
  );

  const candidateEngineTraits = getEngineTraits(candidate.engine);
  const targetEngineTraits = getEngineTraits(target.engine);
  const sharedEngineTraits = [...candidateEngineTraits].filter((trait) =>
    targetEngineTraits.has(trait),
  );
  score += Math.min(sharedEngineTraits.length * 5, 16);

  if (candidateCategoryFamily !== targetCategoryFamily) {
    score -= 8;
  }

  return score;
}

export default function CarDetails({
  car,
  onBack,
  onSelectCar,
  favoriteAction,
  saved,
  children,
  siblings,
}) {
  const available = siblings?.some((c) => c.id === car.id)
    ? siblings
    : cars.filter(hasValidImages);
  function browse(step) {
    const i = available.findIndex((c) => c.id === car.id);
    onSelectCar(available[(i + step + available.length) % available.length]);
  }
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imageZoom, setImageZoom] = useState(1);
  const [imagePan, setImagePan] = useState({ x: 0, y: 0 });
  const carouselRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const touchDeltaRef = useRef({ x: 0, y: 0 });
  const touchLockRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const activePanPointerIdRef = useRef(null);
  const { user, toggleFavorite } = useUser();
  const isFavorite = user?.favorites?.some((c) => c.id === car.id);
  const minImageZoom = 1;
  const maxImageZoom = 2;
  const imageZoomStep = 0.2;

  // Réinitialiser le slide quand la voiture change
  useEffect(() => {
    setCurrentSlide(0);
    setImageZoom(1);
    setImagePan({ x: 0, y: 0 });
  }, [car.id]);

  useEffect(() => {
    setImageZoom(1);
    setImagePan({ x: 0, y: 0 });
  }, [currentSlide]);

  useEffect(() => {
    if (imageZoom === 1) {
      setImagePan({ x: 0, y: 0 });
    }
  }, [imageZoom]);

  useEffect(() => {
    if (!car.images?.length) {
      return;
    }

    const nextIndex = (currentSlide + 1) % car.images.length;
    const previousIndex =
      (currentSlide - 1 + car.images.length) % car.images.length;
    const preloadTargets = [
      car.images[nextIndex],
      car.images[previousIndex],
    ].filter(Boolean);

    preloadTargets.forEach((imageSrc) => {
      const img = new Image();
      img.src = imageSrc;
    });
  }, [car.images, currentSlide]);

  useEffect(() => {
    const key = (e) => {
      if (e.key!=="Escape" && e.target.matches("input,textarea,select")) return;
      if (e.key === "Escape" && !document.fullscreenElement) onBack();
      if (e.key === "ArrowRight")
        setCurrentSlide((i) => (i + 1) % car.images.length);
      if (e.key === "ArrowLeft")
        setCurrentSlide((i) => (i + car.images.length - 1) % car.images.length);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onBack, car]);
  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % car.images.length);
  const prevSlide = () =>
    setCurrentSlide(
      (prev) => (prev - 1 + car.images.length) % car.images.length,
    );
  const zoomInImage = () =>
    setImageZoom((prev) =>
      Math.min(maxImageZoom, +(prev + imageZoomStep).toFixed(2)),
    );
  const zoomOutImage = () =>
    setImageZoom((prev) =>
      Math.max(minImageZoom, +(prev - imageZoomStep).toFixed(2)),
    );

  const clampImagePan = (x, y, zoom = imageZoom) => {
    const carousel = carouselRef.current;

    if (!carousel || zoom <= 1) {
      return { x: 0, y: 0 };
    }

    const maxX = (carousel.clientWidth * (zoom - 1)) / 2;
    const maxY = (carousel.clientHeight * (zoom - 1)) / 2;

    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const startImagePan = (event) => {
    if (
      imageZoom <= 1 ||
      !event.isPrimary ||
      event.target.closest(".image-zoom-controls")
    ) {
      return false;
    }

    activePanPointerIdRef.current = event.pointerId;
    panStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: imagePan.x,
      panY: imagePan.y,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);

    if (event.cancelable) {
      event.preventDefault();
    }

    return true;
  };

  const moveImagePan = (event) => {
    if (activePanPointerIdRef.current !== event.pointerId) {
      return false;
    }

    const nextPan = clampImagePan(
      panStartRef.current.panX + event.clientX - panStartRef.current.x,
      panStartRef.current.panY + event.clientY - panStartRef.current.y,
    );
    setImagePan(nextPan);

    if (event.cancelable) {
      event.preventDefault();
    }

    return true;
  };

  const endImagePan = (event) => {
    if (activePanPointerIdRef.current !== event.pointerId) {
      return false;
    }

    activePanPointerIdRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    return true;
  };

  const beginSwipe = (x, y) => {
    touchStartRef.current = { x, y };
    touchDeltaRef.current = { x: 0, y: 0 };
    touchLockRef.current = null;
  };

  const updateSwipe = (x, y, event) => {
    touchDeltaRef.current = {
      x: x - touchStartRef.current.x,
      y: y - touchStartRef.current.y,
    };

    const { x: deltaX, y: deltaY } = touchDeltaRef.current;

    if (!touchLockRef.current) {
      if (Math.abs(deltaX) > 12 && Math.abs(deltaX) > Math.abs(deltaY)) {
        touchLockRef.current = "horizontal";
      } else if (Math.abs(deltaY) > 12) {
        touchLockRef.current = "vertical";
      }
    }

    if (touchLockRef.current === "horizontal" && event.cancelable) {
      event.preventDefault();
    }
  };

  const finishSwipe = () => {
    const { x, y } = touchDeltaRef.current;
    const horizontalThreshold = 45;

    if (Math.abs(x) > Math.abs(y) && Math.abs(x) > horizontalThreshold) {
      if (x < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    touchDeltaRef.current = { x: 0, y: 0 };
    touchLockRef.current = null;
    activePointerIdRef.current = null;
  };

  const handleTouchCancel = () => {
    touchDeltaRef.current = { x: 0, y: 0 };
    touchLockRef.current = null;
    activePointerIdRef.current = null;
  };

  const handleTouchStart = (event) => {
    if (imageZoom > 1) {
      return;
    }

    const touch = event.touches[0];

    if (!touch) {
      return;
    }

    beginSwipe(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (event) => {
    if (imageZoom > 1) {
      return;
    }

    const touch = event.touches[0];

    if (!touch) {
      return;
    }

    updateSwipe(touch.clientX, touch.clientY, event);
  };

  const handleTouchEnd = () => {
    finishSwipe();
  };

  const handlePointerDown = (event) => {
    if (startImagePan(event)) {
      return;
    }

    if (event.pointerType !== "touch") {
      return;
    }

    activePointerIdRef.current = event.pointerId;
    beginSwipe(event.clientX, event.clientY);
  };

  const handlePointerMove = (event) => {
    if (moveImagePan(event)) {
      return;
    }

    if (
      event.pointerType !== "touch" ||
      activePointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    updateSwipe(event.clientX, event.clientY, event);
  };

  const handlePointerUp = (event) => {
    if (endImagePan(event)) {
      return;
    }

    if (
      event.pointerType !== "touch" ||
      activePointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    finishSwipe();
  };

  const handlePointerCancel = (event) => {
    if (endImagePan(event)) {
      return;
    }

    if (
      event.pointerType !== "touch" ||
      activePointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    handleTouchCancel();
  };

  const production = /^(conversion )?unique$/i.test(car.unitsProduced)
    ? 1
    : car.unitsProduced;
  const infoItems = [
    { icon: <FaCalendarAlt />, label: tr("Année"), value: car.year },
    { icon: <FaCogs />, label: tr("Moteur"), value: car.engine },
    { icon: <FaBolt />, label: tr("Puissance"), value: car.power },
    {
      icon: <FaTachometerAlt />,
      label: tr("0–100 km/h"),
      value: car.acceleration ? car.acceleration.toLocaleString(numberLocale) + " s" : null,
    },
    {
      icon: <FaTachometerAlt />,
      label: tr("Vitesse max"),
      value: car.topSpeed ? car.topSpeed + " " + speedUnit : null,
    },
    { icon: <FaDollarSign />, label: tr("Prix"), value: car.price },
    car.weight
      ? { icon: <FaWeight />, label: car.weightLabel || tr("Poids"), value: formatWeight(car.weight) }
      : null,
    /\d/.test(production)
      ? {
          icon: <FaCarSide />,
          label: tr("Unités produites"),
          value: production.toLocaleString(numberLocale),
        }
      : null,
    { icon: <FaCarSide />, label: tr("Catégorie"), value: car.category },
  ].filter(item=>item?.value);

  const recommendedCars = useMemo(() => {
    const availableCars = [...cars, ...(user?.cars || [])];

    return availableCars
      .filter((c) => c.id !== car.id && hasValidImages(c))
      .map(withValidImages)
      .map((candidate) => ({
        car: candidate,
        score: scoreRecommendedCar(candidate, car),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        return (
          Math.abs((a.car.year || 0) - (car.year || 0)) -
          Math.abs((b.car.year || 0) - (car.year || 0))
        );
      })
      .slice(0, 3)
      .map((item) => item.car);
  }, [car, user?.cars]);

  const handleRecommendedCarClick = (recommendedCar) => {
    if (onSelectCar) {
      onSelectCar(recommendedCar);
    }
  };

  return (
    <>
      {/* Overlay sombre cliquable */}
      <div
        className="popup-overlay"
        onClick={onBack}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          zIndex: 1999,
        }}
      />

      {/* Modal */}
      <div
        className="popup"
        style={{
          "--marque":
            getBrandMeta(getCanonicalBrandSlug(car.brand)).accent || "#edb777",
        }}
        role="dialog"
        aria-modal="true"
        aria-label={car.model}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="back-to-home"
          autoFocus
          aria-label={tr("Fermer")}
          onClick={onBack}
        >
          ×
        </button>

        {/* ❤️ Favoris en haut à gauche */}
        {(user || favoriteAction) && (
          <button
            aria-label={tr("Favori")}
            aria-pressed={saved ?? isFavorite}
            onClick={favoriteAction || (() => toggleFavorite(car))}
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1.5rem",
              color: (saved ?? isFavorite) ? "red" : "#fff",
              zIndex: 10,
            }}
          >
            {(saved ?? isFavorite) ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}

        <div className="car-header">
          <p className="car-brand-chip">{car.brand}</p>
          <h2 className="car-model-title">
            {car.brand} {car.model}
          </h2>
          <div className="car-brand-link-row">
            <Share query={"car=" + car.id} />
            <Link
              to={`/brands/${getCanonicalBrandSlug(car.brand)}`}
              className="brand-page-link"
            >
              {tr("Explorer l'univers")} {car.brand}
            </Link>
          </div>
        </div>

        {/* Carrousel */}
        <div
          ref={carouselRef}
          className={`carrousel ${imageZoom > 1 ? "is-zoomed" : ""}`}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div
            className="carBackdrop"
            style={{
              backgroundImage:
                "url(" + (car.images[currentSlide] || car.images[0]) + ")",
            }}
          />
          {car.images.map(
            (img, index) =>
              index === currentSlide && (
                <div
                  key={index}
                  className={`slide ${index === currentSlide ? "current" : ""}`}
                >
                  <LazyImage
                    src={img}
                    alt={`${car.brand} ${car.model}`}
                    rootMargin="100px 0px"
                    eager={index === currentSlide}
                    fetchPriority={index === currentSlide ? "high" : "auto"}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    imgStyle={{
                      transform:
                        index === currentSlide
                          ? `translate(${imagePan.x}px, ${imagePan.y}px) scale(${imageZoom})`
                          : "translate(0, 0) scale(1)",
                    }}
                  />
                </div>
              ),
          )}
          {available.length > 1 && onSelectCar && (
            <div className="browseCars">
              <button onClick={() => browse(-1)}>{tr("← Modèle")}</button>
              <button onClick={() => browse(1)}>{tr("Modèle →")}</button>
            </div>
          )}
          <div className="image-zoom-controls" aria-label={tr("Zoom image")}>
            {document.fullscreenEnabled && (
              <button
                aria-label={tr("Plein écran")}
                onClick={() =>
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : carouselRef.current.requestFullscreen()
                }
              >
                <FiMaximize />
              </button>
            )}
            <button
              type="button"
              onClick={zoomOutImage}
              disabled={imageZoom <= minImageZoom}
              aria-label={tr("Dézoomer l'image")}
            >
              −
            </button>
            <button
              type="button"
              onClick={zoomInImage}
              disabled={imageZoom >= maxImageZoom}
              aria-label={tr("Zoomer l'image")}
            >
              +
            </button>
          </div>
          {car.images.length > 1 && (
            <div className="controls">
              <button onClick={prevSlide}>‹</button>
              <button onClick={nextSlide}>›</button>
            </div>
          )}
        </div>

        {car.images.length > 1 && (
          <div className="thumbs">
            {car.images.map((_, i) => (
              <Thumb
                car={car}
                i={i}
                key={i}
                active={i === currentSlide}
                onClick={() => setCurrentSlide(i)}
              />
            ))}
          </div>
        )}

        <Insights car={car} index={currentSlide} open={onSelectCar} />
        {typeof children === "function" ? children(currentSlide) : children}
{/* Infos voiture */}
        <div className="info-magazine">
          {infoItems.map((item, index) => (
            <div key={index} className="info-magazine-item">
              <div className="icon">{item.icon}</div>
              <div className="text">
                <span className="label">{item.label}</span>
                <span className="value">{item.value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Section des voitures recommandées */}
        {recommendedCars.length > 0 && (
          <div className="recommended-section">
            <h3 className="recommended-title">{tr("VOITURES SIMILAIRES")}</h3>
            <div className="recommended-cars">
              {recommendedCars.map((recCar) => (
                <figure
                  key={recCar.id}
                  className="car-card recommended-car-card"
                  onClick={() => handleRecommendedCarClick(recCar)}
                  style={{ cursor: "pointer" }}
                >
                  <LazyImage
                    src={recCar.images[0]}
                    alt={`${recCar.brand} ${recCar.model}`}
                    fetchPriority="low"
                  />
                  <figcaption>
                    {recCar.brand} {recCar.model}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

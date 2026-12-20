import { useState } from "react";
import { getBrandMonogram } from "../utils/brandUtils";
import "./brandBadge.css";

// Les fichiers d’origine alternent entre tracés noirs, couleurs foncées et fonds opaques.
const silver = new Set(
  "aston-martin audi aznom bentley brabus bugatti checker chrysler cupra delorean devalliet devinci ds harley-davidson hummer jeep kawasaki kia lexus lincoln lucid lynk-co mazda oldsmobile rimac seat triumph xpeng".split(
    " ",
  ),
);
const satin = new Set(
  "alpine austin-healey buick delahaye ford genesis giamaro hyundai infiniti jaguar laffite lorraine-dietrich matra matra-simca mclaren morgan morris pgo plymouth polaris praga rolls-royce saab secma touring-superleggera volvo".split(
    " ",
  ),
);

export default function BrandBadge({ brand, large = false }) {
  const [failed, setFailed] = useState(null);
  const src = brand.faviconHref;
  const fallback = !src || src === failed || src.endsWith("--wordmark.svg");
  const finish = fallback
    ? "dark"
    : silver.has(brand.slug)
      ? "silver"
      : satin.has(brand.slug)
        ? "satin"
        : "dark";
  return (
    <div
      data-finish={finish}
      className={"brandBadge" + (large ? " brandBadgeLarge" : "")}
      data-brand={brand.slug}
      aria-hidden="true"
    >
      {fallback ? (
        <span>{getBrandMonogram(brand.name)}</span>
      ) : (
        <img src={src} alt="" onError={() => setFailed(src)} />
      )}
    </div>
  );
}

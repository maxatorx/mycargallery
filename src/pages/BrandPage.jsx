import { speedUnit } from "../utils/speed.js";
import { localCars } from "../utils/catalogueLanguage.js";
import LanguageSwitch from "../components/LanguageSwitch";
import { english, tr } from "../utils/language.js";
import BrandBadge from "../components/BrandBadge";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useUser } from "../context/UserContext";
import cars from "../data/cars";
import CarDetails from "../components/CarDetails";
import LazyImage from "../components/LazyImage";
import { getBrandsFromCars, setDocumentFavicon } from "../utils/brandUtils";
import { resetDefaultSeo, setPageSeo } from "../utils/seo";

export default function BrandPage() {
  const { brandSlug } = useParams();
  const { user } = useUser();
  const [selectedCar, setSelectedCar] = useState(null);

  const brands = useMemo(
    () => getBrandsFromCars([...cars, ...localCars(user?.cars || [])]),
    [user?.cars]
  );

  const brand = brands.find((item) => item.slug === brandSlug) || null;
  const brandAccent = brand?.accent || "#c49a6c";

  useEffect(() => {
    if (brand) {
      setPageSeo({
        title: `${brand.name} | MyCarGallery`,
        description: brand.description,
        pathname: `/brands/${brand.slug}`,
        image: brand.coverImage,
      });
    } else {
      setPageSeo({
        title: tr("Marque introuvable | MyCarGallery"),
        description: tr("Cette marque n'existe pas dans le catalogue actuel ou n'a pas encore d'image exploitable."),
        pathname: "/brands",
        robots: "noindex,follow",
      });
    }

    setDocumentFavicon(brand?.faviconHref || null);

    return () => {
      resetDefaultSeo();
      setDocumentFavicon(null);
    };
  }, [brand]);

  if (!brand) {
    return (
      <main style={{ minHeight: "100vh", padding: "64px 20px", color: "var(--text-primary)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <Link to="/brands" style={{ color: "var(--bronze)", textDecoration: "none", fontWeight: "700" }}>
            {tr("← Retour aux marques")}
          </Link>
          <h1 style={{ margin: "20px 0 12px", fontFamily: "inherit" }}>{tr("Marque introuvable")}</h1>
          <p style={{ color: "var(--text-secondary)" }}>
            {tr("Cette marque n'existe pas dans le catalogue actuel ou n'a pas encore d'image exploitable.")}
          </p>
        </div>
      </main>
    );
  }

  const heroStats = [
    { label: tr("Modeles"), value: brand.knownModelCount ?? "N/A" },
    { label: tr("Periode"), value: brand.yearMin && brand.yearMax ? `${brand.yearMin} - ${brand.yearMax}` : "N/A" },
    { label: tr("Vitesse max"), value: brand.maxTopSpeed ? `${brand.maxTopSpeed} ${speedUnit}` : "N/A" },
  ];

  const quickFacts = [
    { label: english ? "Country" : "Pays", value: brand.country || "N/A" },
    { label: tr("Fondation"), value: brand.founded || "N/A" },
    { label: tr("Categories"), value: brand.categories.length },
  ];

  return (
    <>
      <main style={{ minHeight: "100vh", padding: "32px 20px 80px", color: "var(--text-primary)" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
            <Link
              to="/brands"
              style={{
                color: "#fff6e8",
                textDecoration: "none",
                fontWeight: "700",
                padding: "0.9rem 1.2rem",
                borderRadius: "999px",
                background: "linear-gradient(145deg, rgba(18,18,18,0.82), rgba(54,36,18,0.72))",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,231,203,0.22)",
                boxShadow: "0 12px 26px rgba(0,0,0,0.26)",
                letterSpacing: "0.02em",
              }}
            >
              {tr("← Toutes les marques")}
            </Link>
            <Link
              to="/"
              style={{
                color: "#111",
                textDecoration: "none",
                fontWeight: "700",
                padding: "0.85rem 1.15rem",
                borderRadius: "999px",
                background: "linear-gradient(145deg, var(--bronze-light), var(--bronze))",
                boxShadow: "0 10px 20px rgba(0,0,0,0.18)",
              }}
            >
              {tr("Retour à l’accueil")}
            </Link>
              <LanguageSwitch />
          </div>

          <section
            style={{
              marginTop: "18px",
              borderRadius: "32px",
              overflow: "hidden",
              boxShadow: "0 28px 70px rgba(0,0,0,0.28)",
              background: "rgba(0,0,0,0.2)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              style={{
                minHeight: "420px",
                backgroundImage: `linear-gradient(120deg, rgba(10,10,10,0.88), rgba(10,10,10,0.22)), radial-gradient(circle at top right, ${brandAccent}66, transparent 36%), url(${brand.coverImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                padding: "34px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "24px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: 0 }}>
                <div>
                  <p style={{ margin: "0 0 12px", color: "rgba(255,255,255,0.75)", letterSpacing: "0.16em", textTransform: "uppercase", fontSize: "0.78rem" }}>
                    {tr("Page marque")}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap", marginBottom: "14px" }}>
                    <BrandBadge brand={brand} large />
                    <div>
                      <h1 style={{ margin: 0, color: "#fff", fontSize: "clamp(2.6rem, 5vw, 4.5rem)", fontFamily: "inherit", lineHeight: 1 }}>
                        {brand.name}
                      </h1>
                      <p style={{ margin: "10px 0 0", color: "rgba(255,255,255,0.78)", fontSize: "1rem" }}>
                        {brand.country ? `${brand.country}` : tr("Origine non renseignée")}
                        {brand.founded ? ` ${tr("• Depuis")} ${brand.founded}` : ""}
                      </p>
                    </div>
                  </div>

                  <p style={{ margin: "0 0 18px", maxWidth: "760px", color: "rgba(255,255,255,0.86)", lineHeight: 1.7, fontSize: "1.05rem" }}>
                    {brand.description}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                    {brand.categories.slice(0, 5).map((category) => (
                      <span
                        key={category}
                        style={{
                          padding: "0.52rem 0.85rem",
                          borderRadius: "999px",
                          background: "rgba(255,255,255,0.1)",
                          color: "#fff",
                          border: "1px solid rgba(255,255,255,0.14)",
                          fontSize: "0.84rem",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: "14px",
                    marginTop: "26px",
                  }}
                >
                  {heroStats.map((stat) => (
                    <div
                      key={stat.label}
                      style={{
                        padding: "18px",
                        borderRadius: "20px",
                        background: "rgba(255,255,255,0.12)",
                        backdropFilter: "blur(10px)",
                        color: "#fff",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                    >
                      <p style={{ margin: "0 0 8px", color: "rgba(255,255,255,0.7)", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                        {stat.label}
                      </p>
                      <p style={{ margin: 0, fontWeight: "700", fontSize: "1.25rem" }}>{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "16px" }}>
                <div
                  style={{
                    padding: "22px",
                    borderRadius: "24px",
                    background: "linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.08))",
                    border: "1px solid rgba(255,255,255,0.14)",
                    backdropFilter: "blur(14px)",
                    color: "#fff",
                  }}
                >
                  <p style={{ margin: "0 0 12px", color: "rgba(255,255,255,0.74)", textTransform: "uppercase", letterSpacing: "0.1em", fontSize: "0.8rem" }}>
                    {tr("Fiche rapide")}
                  </p>
                  {quickFacts.map((fact, index) => (
                    <div
                      key={fact.label}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                        alignItems: "center",
                        padding: "12px 0",
                        borderTop: index === 0 ? "none" : "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      <span style={{ color: "rgba(255,255,255,0.72)" }}>{fact.label}</span>
                      <strong style={{ textAlign: "right" }}>{fact.value}</strong>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    padding: "22px",
                    borderRadius: "24px",
                    background: `linear-gradient(160deg, ${brandAccent}, rgba(10,10,10,0.35))`,
                    color: "#fff",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.24)",
                  }}
                >
                  <p style={{ margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.12em", fontSize: "0.76rem", opacity: 0.82 }}>
                    Signature
                  </p>
                  <p style={{ margin: 0, lineHeight: 1.7 }}>
                    {brand.signature}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section
            style={{
              marginTop: "30px",
              padding: "24px",
              borderRadius: "28px",
              background: "linear-gradient(145deg, rgba(255,255,255,0.16), rgba(0,0,0,0.2))",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 22px 50px rgba(0,0,0,0.18)",
              backdropFilter: "blur(8px)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: "14px", alignItems: "end", flexWrap: "wrap", marginBottom: "20px" }}>
              <div>
                <p style={{ margin: "0 0 8px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.12em", fontSize: "0.8rem" }}>
                  Collection {brand.name}
                </p>
                <h2 style={{ margin: 0, fontFamily: "inherit", fontSize: "2.1rem" }}>
                  {tr("Vehicules de la marque")}
                </h2>
              </div>
              <p style={{ margin: 0, color: "var(--text-secondary)", maxWidth: "460px", lineHeight: 1.6 }}>
                {english
                  ? "Explore the " + brand.name + " collection in photos and specifications."
                  : "Une sélection de " + brand.modelCount + (brand.modelCount > 1 ? " véhicules" : " véhicule") + " pour explorer l’univers " + brand.name + "."}
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "26px",
              }}
            >
              {brand.cars.map((car) => (
                <figure
                  key={car.id}
                  className="car-card"
                  onClick={() => setSelectedCar(car)}
                  style={{ position: "relative", margin: 0 }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "14px",
                      left: "14px",
                      zIndex: 3,
                      padding: "0.4rem 0.68rem",
                      borderRadius: "999px",
                      background: "rgba(12,12,12,0.68)",
                      color: "#fff",
                      fontSize: "0.74rem",
                      fontWeight: "700",
                      letterSpacing: "0.04em",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {car.year || "N/A"}
                  </div>
                  <LazyImage
                    src={car.images[0]}
                    alt={`${car.brand} ${car.model}`}
                    fetchPriority="low"
                  />
                  <figcaption>
                    <span style={{ display: "block", fontSize: "1.1rem" }}>{car.brand} {car.model}</span>
                    <span style={{ display: "block", marginTop: "8px", color: "var(--text-secondary)", fontSize: "0.94rem", fontWeight: "600", letterSpacing: 0 }}>
                      {car.category} • {car.topSpeed ? `${car.topSpeed} ${speedUnit}` : "N/A"}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>
      </main>

      {selectedCar && (
        <CarDetails
          car={selectedCar}
          onBack={() => setSelectedCar(null)}
          onSelectCar={(car) => setSelectedCar(car)}
        />
      )}
    </>
  );
}

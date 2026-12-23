import { speedUnit } from "../utils/speed.js";
import { localCars } from "../utils/catalogueLanguage.js";
import LanguageSwitch from "../components/LanguageSwitch";
import { english, tr } from "../utils/language.js";
import BrandBadge from "../components/BrandBadge";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { FaArrowDownAZ, FaArrowDownZA } from "react-icons/fa6";
import { useUser } from "../context/UserContext";
import cars from "../data/cars";
import { getBrandsFromCars } from "../utils/brandUtils";
import { resetDefaultSeo, setPageSeo } from "../utils/seo";


export default function BrandsPage() {
  const { user } = useUser();
  const [sortDirection, setSortDirection] = useState("asc");
  const [brandSearch, setBrandSearch] = useState("");

  const brands = useMemo(
    () => getBrandsFromCars([...cars, ...localCars(user?.cars || [])]),
    [user?.cars]
  );

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase();

    if (!query) {
      return brands;
    }

    return brands.filter((brand) => {
      const haystack = [
        brand.name,
        brand.country,
        brand.description,
        ...(brand.categories || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [brands, brandSearch]);

  const sortedBrands = useMemo(() => {
    const items = [...filteredBrands];

    items.sort((a, b) =>
      sortDirection === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );

    return items;
  }, [filteredBrands, sortDirection]);

  useEffect(() => {
    setPageSeo({
      title: tr("Explorer les marques | MyCarGallery"),
      description: tr("Explore les marques du catalogue MyCarGallery avec leurs modeles, periodes couvertes et performances marquantes."),
      pathname: "/brands",
    });

    return () => {
      resetDefaultSeo();
    };
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "48px 20px 80px",
        color: "var(--text-primary)",
      }}
    >
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "center", flexWrap: "wrap", marginBottom: "28px" }}>
          <div>
            <p style={{ margin: "0 0 8px", color: "var(--text-secondary)", letterSpacing: "0.12em", textTransform: "uppercase", fontSize: "0.85rem" }}>
              {tr("Catalogue des marques")}
            </p>
            <h1 style={{ margin: 0, fontSize: "clamp(2.1rem, 4vw, 3.5rem)", fontFamily: "inherit" }}>
              {tr("Explorer par marque")}
            </h1>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() =>
                setSortDirection((current) =>
                  current === "asc" ? "desc" : "asc"
                )
              }
              title={sortDirection === "asc" ? tr("Trier de A à Z") : tr("Trier de Z à A")}
              aria-label={sortDirection === "asc" ? tr("Trier de A à Z") : tr("Trier de Z à A")}
              style={{
                padding: "0.9rem 1.2rem",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(0,0,0,0.28)",
                color: "var(--text-primary)",
                fontWeight: "700",
                cursor: "pointer",
                boxShadow: "0 8px 18px rgba(0,0,0,0.16)",
                backdropFilter: "blur(8px)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: "52px",
              }}
            >
              {sortDirection === "asc" ? <FaArrowDownAZ size={18} /> : <FaArrowDownZA size={18} />}
            </button>
            <Link
              to="/"
              style={{
                padding: "0.9rem 1.3rem",
                borderRadius: "999px",
                textDecoration: "none",
                background: "var(--bronze)",
                color: "#111",
                fontWeight: "700",
                boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
              }}
            >
              {tr("Retour a l'accueil")}
            </Link>
              <LanguageSwitch />
          </div>
        </div>

        <p style={{ margin: "0 0 20px", maxWidth: "720px", color: "var(--text-secondary)", fontSize: "1.05rem", lineHeight: 1.6 }}>
          {tr("Parcours le catalogue par constructeur, avec un acces rapide aux modeles, aux periodes couvertes et aux performances les plus marquantes.")}
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "14px",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "32px",
          }}
        >
          <input
            type="text"
            value={brandSearch}
            onChange={(event) => setBrandSearch(event.target.value)}
            placeholder={tr("Rechercher une marque, un pays, une categorie...")}
            aria-label={tr("Rechercher une marque")}
            style={{
              flex: "1 1 360px",
              minWidth: "260px",
              padding: "1rem 1.15rem",
              borderRadius: "18px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(0,0,0,0.26)",
              color: "var(--text-primary)",
              outline: "none",
              boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
              backdropFilter: "blur(8px)",
              fontSize: "1rem",
            }}
          />
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.95rem", whiteSpace: "nowrap" }}>
            {sortedBrands.length} {tr("marque")}{sortedBrands.length > 1 ? "s" : ""} {tr("affichee")}{!english && sortedBrands.length > 1 ? "s" : ""}
          </p>
        </div>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "26px",
          }}
        >
          {sortedBrands.length === 0 && (
            <div
              style={{
                gridColumn: "1 / -1",
                padding: "28px",
                borderRadius: "22px",
                background: "linear-gradient(145deg, rgba(255,255,255,0.14), rgba(0,0,0,0.24))",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "var(--text-secondary)",
                boxShadow: "0 16px 40px rgba(0,0,0,0.18)",
              }}
            >
              {tr("Aucune marque ne correspond a cette recherche.")}
            </div>
          )}
          {sortedBrands.map((brand) => (
            <Link
              key={brand.slug}
              to={`/brands/${brand.slug}`}
              style={{
                textDecoration: "none",
                color: "inherit",
                borderRadius: "22px",
                overflow: "hidden",
                background: "linear-gradient(145deg, rgba(255,255,255,0.18), rgba(0,0,0,0.28))",
                border: "1px solid rgba(255,255,255,0.18)",
                boxShadow: "0 16px 40px rgba(0,0,0,0.22)",
                backdropFilter: "blur(8px)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  minHeight: "190px",
                  background:"#111",isolation:"isolate",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <img loading="lazy" decoding="async" src={brand.coverImage} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",zIndex:-2}}/><div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#0001,#000b)",zIndex:-1}}/><BrandBadge brand={brand} />

                <div>
                  <h2 style={{ margin: "0 0 8px", color: "#fff", fontSize: "1.5rem", fontFamily: "inherit" }}>
                    {brand.name}
                  </h2>
                  <p style={{ margin: 0, color: "rgba(255,255,255,0.8)" }}>
                    {brand.modelCount} {tr("véhicule")}{brand.modelCount > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div style={{ padding: "18px 20px 22px" }}>
                <p style={{ margin: "0 0 10px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  {brand.country ? `${brand.country} • ` : ""}{brand.yearMin && brand.yearMax ? `${brand.yearMin} - ${brand.yearMax}` : tr("Période inconnue")}
                </p>
                <p style={{ margin: "0 0 12px", fontWeight: "600" }}>
                  {brand.maxTopSpeed ? `${brand.maxTopSpeed} ${speedUnit} max` : tr("Vitesse max indisponible")}
                </p>
                <p style={{ margin: 0, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  {brand.description}
                </p>
              </div>
            </Link>
          ))}
        </section>
        <a style={{color:"var(--bronze-light)"}} href={import.meta.env.BASE_URL+"assets/favicons/credits.txt"}>{tr("Crédits des logos")}</a>
      </div>
    </main>
  );
}

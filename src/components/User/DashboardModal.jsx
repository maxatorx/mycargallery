import { tr } from "../../utils/language.js";
import { useUser } from "../../context/UserContext";
import { useTheme } from "../../context/ThemeContext";
import LazyImage from "../LazyImage";
import { hasValidImages, withValidImages } from "../../utils/imageUtils";
import logoutIcon from "@/assets/icons/logout.png";
import { FaCar, FaHeart, FaCalendarAlt, FaEnvelope, FaUser, FaMoon, FaSun } from "react-icons/fa";

export default function DashboardModal({ onClose, onSelectCar }) {
  const { user, logout, setUser } = useUser();
  const { theme, toggleTheme } = useTheme();
  
  if (!user) return null;

  // Supprimer une voiture des favoris
  const removeFavorite = (carId) => {
    const newFavs = user.favorites.filter((c) => c.id !== carId);
    setUser({ ...user, favorites: newFavs });
  };

  // Sélectionner une voiture favorite
  const handleSelectCar = (car) => {
    if (onSelectCar) onSelectCar(car);
    onClose();
  };

  const visibleFavorites = (user.favorites || [])
    .filter(hasValidImages)
    .map(withValidImages);

  return (
    <div className="account"
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2000,
        padding: "1rem",
        backdropFilter: "blur(5px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: theme === 'dark' 
            ? "linear-gradient(145deg, #2a2a2a, #1a1a1a)" 
            : "linear-gradient(145deg, rgba(244, 202, 164, 1), #e5dbd2ff)",
          borderRadius: "20px",
          padding: "2rem",
          width: "90%",
          maxWidth: "800px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
          border: `1px solid ${theme === 'dark' ? '#c49a6c' : 'rgba(255, 255, 255, 0.3)'}`,
          position: "relative",
        }}
      >
        {/* En-tête avec icônes de thème et déconnexion */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          borderBottom: "1px solid #eee",
          paddingBottom: "1rem"
        }}>
          <h2 style={{
            margin: 0,
            color: theme === 'dark' ? '#ffd700' : '#333',
            fontSize: "1.8rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            <FaUser /> {tr("Tableau de bord")}
          </h2>
          
          {/* Boutons thème et déconnexion */}
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            {/* Bouton changement de thème */}
            <button
              onClick={toggleTheme}
              style={{
                background: "rgba(255, 255, 255, 0.8)",
                border: "2px solid #c49a6c",
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.2rem",
                color: theme === 'light' ? "#333" : "#ffd700",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                transition: "all 0.2s ease"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "scale(1.1)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
              }}
              title={theme === 'light' ? tr("Passer en mode sombre") : tr("Passer en mode clair")}
            >
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>

            {/* Bouton déconnexion */}
            <img
              src={logoutIcon}
              alt={tr("Déconnexion")}
              onClick={() => {
                logout();
                onClose();
              }}
              style={{
                width: "28px",
                height: "28px",
                cursor: "pointer",
                filter: "invert(45%) sepia(98%) saturate(3000%) hue-rotate(-10deg) brightness(95%) contrast(90%)",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "scale(1.1)";
                e.currentTarget.style.filter = "invert(30%) sepia(98%) saturate(3000%) hue-rotate(-10deg) brightness(95%) contrast(90%)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.filter = "invert(45%) sepia(98%) saturate(3000%) hue-rotate(-10deg) brightness(95%) contrast(90%)";
              }}
            />
          </div>
        </div>

        {/* Section informations utilisateur */}
        <div style={{
          background: theme === 'dark' ? '#1a1a1a' : '#2a2b30',
          borderRadius: "12px",
          padding: "1.5rem",
          marginBottom: "2rem",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
          border: `1px solid ${theme === 'dark' ? '#444' : '#f0f0f0'}`
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.5rem"
          }}>
            <div style={{ textAlign: "left" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", color: theme === 'dark' ? '#aaa' : '#666' }}>
                <FaUser /> <span style={{ fontWeight: "600" }}>{tr("Utilisateur")}</span>
              </div>
              <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "500", color: theme === 'dark' ? '#fff' : 'inherit' }}>{user.username}</p>
            </div>

            <div style={{ textAlign: "left" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", color: theme === 'dark' ? '#aaa' : '#666' }}>
                <FaEnvelope /> <span style={{ fontWeight: "600" }}>Email</span>
              </div>
              <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "500", color: theme === 'dark' ? '#fff' : 'inherit' }}>{user.email}</p>
            </div>

            <div style={{ textAlign: "left" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", color: theme === 'dark' ? '#aaa' : '#666' }}>
                <FaCalendarAlt /> <span style={{ fontWeight: "600" }}>{tr("Inscription")}</span>
              </div>
              <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "500", color: theme === 'dark' ? '#fff' : 'inherit' }}>
                {new Date(user.registerDate).toLocaleDateString(tr("fr-FR"), {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem"
        }}>
          <div style={{
            background: theme === 'dark' ? '#1a1a1a' : '#2a2b30',
            borderRadius: "12px",
            padding: "1.2rem",
            textAlign: "center",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
            border: `1px solid ${theme === 'dark' ? '#444' : '#f0f0f0'}`,
            transition: "transform 0.2s ease, box-shadow 0.2s ease"
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-3px)";
            e.currentTarget.style.boxShadow = "0 6px 12px rgba(0, 0, 0, 0.1)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.05)";
          }}>
            <FaCar style={{ fontSize: "1.8rem", color: "#ffb74aff", marginBottom: "0.5rem" }} />
            <h3 style={{ margin: "0.5rem 0", fontSize: "1.4rem", color: theme === 'dark' ? '#fff' : 'inherit' }}>{user.cars?.length || 0}</h3>
            <p style={{ margin: 0, color: theme === 'dark' ? '#aaa' : '#666', fontSize: "0.9rem" }}>{tr("Voitures publiées")}</p>
          </div>

          <div style={{
            background: theme === 'dark' ? '#1a1a1a' : '#2a2b30',
            borderRadius: "12px",
            padding: "1.2rem",
            textAlign: "center",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
            border: `1px solid ${theme === 'dark' ? '#444' : '#f0f0f0'}`,
            transition: "transform 0.2s ease, box-shadow 0.2s ease"
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-3px)";
            e.currentTarget.style.boxShadow = "0 6px 12px rgba(0, 0, 0, 0.1)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.05)";
          }}>
            <FaHeart style={{ fontSize: "1.8rem", color: "#ff4a6b", marginBottom: "0.5rem" }} />
            <h3 style={{ margin: "0.5rem 0", fontSize: "1.4rem", color: theme === 'dark' ? '#fff' : 'inherit' }}>{visibleFavorites.length}</h3>
            <p style={{ margin: 0, color: theme === 'dark' ? '#aaa' : '#666', fontSize: "0.9rem" }}>{tr("Favoris")}</p>
          </div>
        </div>

        {/* Section voitures favorites */}
        <div style={{ marginTop: "1.5rem" }}>
          <h3 style={{
            marginBottom: "1rem",
            color: theme === 'dark' ? '#ffd700' : '#333',
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontSize: "1.3rem"
          }}>
            <FaHeart /> {tr("Mes voitures favorites")}
          </h3>

          {visibleFavorites.length > 0 ? (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: "1.2rem",
              marginTop: "1rem"
            }}>
              {visibleFavorites.map((car) => (
                <div
                  key={car.id}
                  style={{
                    background: theme === 'dark' ? '#1a1a1a' : '#2a2b30',
                    borderRadius: "12px",
                    overflow: "hidden",
                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
                    border: `1px solid ${theme === 'dark' ? '#444' : '#f0f0f0'}`,
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    cursor: "pointer",
                    position: "relative"
                  }}
                  onClick={() => handleSelectCar(car)}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = "0 8px 16px rgba(0, 0, 0, 0.1)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.05)";
                  }}
                >
                  <div style={{ position: "relative" }}>
                    <LazyImage
                      src={car.images[0]}
                      alt={`${car.brand} ${car.model}`}
                      fetchPriority="low"
                      style={{
                        width: "100%",
                        height: "120px",
                        objectFit: "cover",
                        transition: "transform 0.3s ease"
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = "scale(1.05)";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFavorite(car.id);
                      }}
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "8px",
                        background: "rgba(130, 115, 158, 0.8)",
                        color: "#ff4a6b",
                        border: "none",
                        borderRadius: "50%",
                        width: "30px",
                        height: "30px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                        transition: "all 0.2s ease"
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.background = "rgba(117, 35, 35, 1)";
                        e.currentTarget.style.transform = "scale(1.1)";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.8)";
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                      title={tr("Retirer des favoris")}
                    >
                      ❤️
                    </button>
                  </div>
                  <div style={{
                    padding: "1rem",
                    textAlign: "center",
                    background: "linear-gradient(to bottom, rgba(255,255,255,0.1), rgba(255,255,255,0.3))"
                  }}>
                    <p style={{
                      margin: 0,
                      fontWeight: "600",
                      fontSize: "0.95rem",
                      color: theme === 'dark' ? '#fff' : '#333'
                    }}>
                      {car.brand} {car.model}
                    </p>
                    <p style={{
                      margin: "0.2rem 0 0 0",
                      fontSize: "0.8rem",
                      color: theme === 'dark' ? '#aaa' : '#666'
                    }}>
                      {car.year} • {car.category}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: "center",
              padding: "2rem",
              color: theme === 'dark' ? '#aaa' : '#666',
              background: theme === 'dark' ? '#1a1a1a' : '#f8f9fa',
              borderRadius: "12px",
              marginTop: "1rem"
            }}>
              <FaHeart style={{ fontSize: "2rem", color: "#ddd", marginBottom: "0.5rem" }} />
              <p>{tr("Aucune voiture favorite pour le moment.")}</p>
              <p style={{ fontSize: "0.9rem", marginTop: "0.5rem" }}>
                {tr("Ajoutez des voitures à vos favoris en cliquant sur ❤️")}
              </p>
            </div>
          )}
        </div>

        {/* Footer ajouté dans le modal */}
        <div style={{
          marginTop: "2rem",
          paddingTop: "1.5rem",
          borderTop: `1px solid ${theme === 'dark' ? '#444' : '#ddd'}`,
          textAlign: "center",
          fontSize: "0.8rem",
          color: theme === 'dark' ? '#aaa' : '#666'
        }}>
          <p style={{ margin: 0 }}>
            © {new Date().getFullYear()} {tr("Tous droits réservés. Développé par")}{" "}
            <a
              href="https://maxime-delmas.fr/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "#4a6bff",
                textDecoration: "none",
                fontWeight: "600",
                transition: "color 0.3s ease"
              }}
              onMouseOver={(e) => e.currentTarget.style.color = "#f72585"}
              onMouseOut={(e) => e.currentTarget.style.color = "#4a6bff"}
            >
              Maxime Delmas
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

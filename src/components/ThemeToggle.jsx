import { tr } from "../utils/language.js";
import { FaSun, FaMoon } from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        background: "var(--theme-toggle-bg)",
        color: "var(--theme-toggle-color)",
        border: "2px solid var(--border-color)",
        borderRadius: "50%",
        width: "50px",
        height: "50px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "1.5rem",
        boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
        transition: "all 0.3s ease",
        zIndex: 1000
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.1)";
        e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.4)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.3)";
      }}
      title={theme === 'light' ? tr("Passer en mode sombre") : tr("Passer en mode clair")}
    >
      {theme === 'light' ? <FaMoon /> : <FaSun />}
    </button>
  );
}
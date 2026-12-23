import { tr } from "../../utils/language.js";
import { useState } from "react";
import { useUser } from "../../context/UserContext";
import googleIcon from "@/assets/icons/search.png";

export default function LoginModal({ onClose, onOpenRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useUser();

  function handleSubmit(e) {
    e.preventDefault();
    const dummyUser = { 
      username: email.split("@")[0], 
      email,
      registerDate: new Date().toISOString(),
      favorites: [],
      cars: []
    };
    login(dummyUser);
    alert(tr("Connexion réussie !"));
    onClose();
  }

  function handleGoogleLogin() {
    const googleUser = {
      username: "google_user",
      email: "google.user@example.com",
      registerDate: new Date().toISOString(),
      favorites: [],
      cars: [],
    };

    login(googleUser);
    alert(tr("Connexion Google simulée !"));
    onClose();
  }

  return (
    <div
      className="login-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(0, 0, 0, 0.8)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2000,
        backdropFilter: "blur(8px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "450px",
          margin: "0 1rem",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Croix de fermeture */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "-15px",
            right: "-15px",
            border: "2px solid #c49a6c",
            background: "linear-gradient(145deg, #f4cab4ff, #c49a6c)",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            fontSize: "1.5rem",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            color: "#2d1c0f",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.3s ease",
            zIndex: 2001,
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "rotate(90deg) scale(1.1)";
            e.currentTarget.style.background = "linear-gradient(145deg, #d89b5e, #b2793f)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "rotate(0deg) scale(1)";
            e.currentTarget.style.background = "linear-gradient(145deg, #f4cab4ff, #c49a6c)";
          }}
        >
          ✕
        </button>

        <form
          onSubmit={handleSubmit}
          style={{
            background: "linear-gradient(145deg, #f4cab4ff, #e5dbd2ff)",
            padding: "3rem 2.5rem",
            borderRadius: "20px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            display: "flex",
            flexDirection: "column",
            gap: "1.8rem",
            fontFamily: "'Kalam', sans-serif",
            border: "2px solid #c49a6c",
          }}
        >
          <h2 style={{ 
            textAlign: "center", 
            color: "#2d1c0f", 
            marginBottom: "0.5rem",
            fontFamily: "'Playfair Display', serif",
            fontSize: "2rem",
            letterSpacing: "1px",
            textShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}>
            {tr("Connexion")}
          </h2><small>{tr("Connexion de démonstration sur cet appareil. Utilise des données fictives.")}</small>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <label style={{ 
              marginBottom: "0.6rem", 
              fontWeight: "bold", 
              color: "#3a2a17",
              fontSize: "1rem",
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder={tr("votre@email.com")}
              style={{
                padding: "0.9rem 1.2rem",
                borderRadius: "12px",
                border: "2px solid #c49a6c",
                outline: "none",
                transition: "all 0.3s ease",
                background: "rgba(255, 248, 240, 0.8)",
                color: "#3a2a17",
                fontSize: "1rem",
                fontFamily: "'Kalam', sans-serif",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#b2793f";
                e.currentTarget.style.boxShadow = "0 0 12px rgba(178,121,63,0.4)";
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.95)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#c49a6c";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.background = "rgba(255, 248, 240, 0.8)";
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <label style={{ 
              marginBottom: "0.6rem", 
              fontWeight: "bold", 
              color: "#3a2a17",
              fontSize: "1rem",
            }}>
              {tr("Mot de passe")}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              style={{
                padding: "0.9rem 1.2rem",
                borderRadius: "12px",
                border: "2px solid #c49a6c",
                outline: "none",
                transition: "all 0.3s ease",
                background: "rgba(255, 248, 240, 0.8)",
                color: "#3a2a17",
                fontSize: "1rem",
                fontFamily: "'Kalam', sans-serif",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#b2793f";
                e.currentTarget.style.boxShadow = "0 0 12px rgba(178,121,63,0.4)";
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.95)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#c49a6c";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.background = "rgba(255, 248, 240, 0.8)";
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              padding: "1rem",
              borderRadius: "15px",
              border: "2px solid #9e5b13ff",
              background: "linear-gradient(145deg, #c49a6c, #b2793f)",
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "1.1rem",
              fontFamily: "'Playfair Display', serif",
              letterSpacing: "0.5px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "linear-gradient(145deg, #d89b5e, #c49a6c)";
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "linear-gradient(145deg, #c49a6c, #b2793f)";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.2)";
            }}
          >
            {tr("Se connecter")}
          </button>

          <button
            type="button"
            onClick={handleGoogleLogin}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.8rem",
              padding: "0.9rem",
              borderRadius: "15px",
              border: "2px solid #c49a6c",
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              color: "#3a2a17",
              fontWeight: "bold",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "1rem",
              fontFamily: "'Kalam', sans-serif",
              boxShadow: "0 3px 10px rgba(0,0,0,0.15)",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "#c49a6c";
              e.currentTarget.style.color = "#fff";
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 5px 15px rgba(0,0,0,0.25)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.9)";
              e.currentTarget.style.color = "#3a2a17";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 3px 10px rgba(0,0,0,0.15)";
            }}
          >
            <img src={googleIcon} alt="Google" style={{ width: "22px", height: "22px" }} />
            {tr("Se connecter avec Google")}
          </button>

          <p style={{ 
            textAlign: "center", 
            color: "#3a2a17", 
            fontSize: "0.95rem",
            marginTop: "0.5rem",
          }}>
            {tr("Pas de compte ?")}{" "}
            <span
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              style={{ 
                color: "#b2793f", 
                textDecoration: "none", 
                cursor: "pointer",
                fontWeight: "bold",
                borderBottom: "2px solid #b2793f",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = "#d89b5e";
                e.currentTarget.style.borderBottomColor = "#d89b5e";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = "#b2793f";
                e.currentTarget.style.borderBottomColor = "#b2793f";
              }}
            >
              {tr("Créez-en un ici")}
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}

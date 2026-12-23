import { weightUnit, storedWeight } from "../../utils/weight.js";
import { speedUnit, storedSpeed } from "../../utils/speed.js";
import { tr } from "../../utils/language.js";
import { useState } from "react";
import { useUser } from "../../context/UserContext";
import cars from "../../data/cars";

export default function AddCarModal({ onClose }) {
  const [form, setForm] = useState({
    brand: "", model: "", year: "", topSpeed: "", acceleration: "",
    engine: "", power: "", price: "", category: "", weight: "",
    unitsProduced: "", images: null,
  });

  const { user, setUser } = useUser();

  const handleSubmit = (e) => {
    e.preventDefault();

    const existingIds = [...cars, ...(user?.cars || [])]
      .map((car) => Number(car.id))
      .filter((id) => Number.isFinite(id));
    const newId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    // Convertir les fichiers en URL locales
    const imageUrls = form.images
      ? Array.from(form.images).map((file) => URL.createObjectURL(file))
      : [];

    const newCar = {
      id: newId,
      ...form,
      year: parseInt(form.year, 10),
      topSpeed: storedSpeed(form.topSpeed),
      weight: storedWeight(form.weight),
      images: imageUrls,
    };

    setUser({
      ...user,
      cars: [...(user?.cars || []), newCar],
    });

    alert(tr('Voiture "') + form.brand + " " + form.model + tr('" ajoutée !'));
    onClose();
  };

  const orangeColor = "#ff9d00ff";

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0, left: 0, width: "100%", height: "100%",
        background: "rgba(0,0,0,0.3)", // quasiment transparent
        display: "flex", justifyContent: "center", alignItems: "center",
        zIndex: 2000
      }}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        style={{
          background: "rgba(255, 255, 255, 0.05)", // très transparent
          backdropFilter: "blur(12px)", // flou derrière
          padding: "2rem",
          borderRadius: "16px",
          width: "400px",
          maxHeight: "90vh",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          color: "#fff",
          boxShadow: "0 8px 30px rgba(0,0,0,0.3)"
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1rem", color: orangeColor }}>
          {tr("Ajouter une voiture")}
        </h2>

        {Object.keys(form).map((key) =>
          key === "images" ? (
            <input
              key={key}
              type="file"
              multiple
              onChange={(e) => setForm({ ...form, images: e.target.files })}
              style={{
                padding: "0.5rem",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.3)",
                background: "rgba(255, 255, 255, 0.02)",
                color: "#fff",
                cursor: "pointer"
              }}
            />
          ) : (
            <input
              key={key}
              placeholder={key === "weight" ? tr("Poids") + " (" + weightUnit + ")" :
                key === "topSpeed" ? tr("Vitesse max") + " (" + speedUnit + ")" : key.charAt(0).toUpperCase() + key.slice(1)}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              required
              style={{
                padding: "0.6rem 0.8rem",
                borderRadius: "10px",
                border: `1px solid ${orangeColor}`,
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                fontSize: "0.95rem"
              }}
            />
          )
        )}

        <button
          type="submit"
          style={{
            marginTop: "1rem",
            padding: "0.8rem",
            borderRadius: "12px",
            border: "none",
            background: "#ff8400",
            color: "#fff",
            fontWeight: "600",
            cursor: "pointer",
            transition: "transform 0.2s, box-shadow 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
        >
          {tr("Ajouter")}
        </button>
      </form>
    </div>
  );
}

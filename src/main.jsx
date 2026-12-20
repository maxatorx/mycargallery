import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "./index.css";
import "./pages/gallery.css";
import App from "./App.jsx";

const intro = document.getElementById("mcg-intro");
if (intro) {
  if (getComputedStyle(intro).visibility === "hidden") intro.remove();
  else
    intro.addEventListener("animationend", (event) => {
      if (event.target === intro) intro.remove();
    });
}

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () =>
    navigator.serviceWorker
      .register(import.meta.env.BASE_URL + "sw.js")
      .catch(() => {}),
  );
}

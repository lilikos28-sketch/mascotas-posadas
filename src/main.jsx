import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// Primera visita "limpia" (sin enlaces compartidos ni QR): la pantalla verde de presentación
// se queda un mínimo de tiempo para que se alcance a leer. Los QR (?m=) y los enlaces
// compartidos (?post=) NO esperan nada: abren al instante.
const MIN_PRESENTACION_MS = 3500;
const primeraVisitaLimpia = (() => {
  try {
    const ps = new URLSearchParams(window.location.search);
    const rastreo = ["fbclid","igshid","utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","mibextid"];
    for (const k of ps.keys()) { if (!rastreo.includes(k)) return false; }
    return !window.localStorage.getItem("mp_bienvenida_vista");
  } catch { return false; }
})();

const root = ReactDOM.createRoot(document.getElementById("root"));
const montar = () => root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (primeraVisitaLimpia) {
  const yaPaso = typeof performance !== "undefined" ? performance.now() : 0;
  setTimeout(montar, Math.max(0, MIN_PRESENTACION_MS - yaPaso));
} else {
  montar();
}

import { createRoot } from "react-dom/client";
import "./i18n";
import App from "./App";
import "./index.css";

if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    })
    .catch(() => {});
}

createRoot(document.getElementById("root")!).render(<App />);
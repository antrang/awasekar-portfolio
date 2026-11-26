import "@fontsource/geist-sans";
import "@fontsource/geist-mono";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

if (typeof document !== "undefined") {
  document.documentElement.classList.add("js");
}

if (typeof window !== "undefined" && import.meta.env.PROD) {
  console.info(
    "%c awasekar.com %c ELT >>> ETL · Press Cmd+K / Ctrl+K for the Systems Console",
    "background:#2dd4bf;color:#070a11;font-weight:700;padding:2px 6px;border-radius:4px;",
    "color:#94a3b8;font-family:monospace;"
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@/styles/globals.css";
import "@/styles/landing.css";
import { LandingApp } from "./LandingApp";

ReactDOM.createRoot(document.getElementById("landing-root") as HTMLElement).render(
  <React.StrictMode>
    <LandingApp />
  </React.StrictMode>,
);

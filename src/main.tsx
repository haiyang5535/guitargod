import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";
import "./shared/i18n"; // initialize i18next before the app renders
import AppShell from "./app/AppShell";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AppShell />
  </React.StrictMode>,
);

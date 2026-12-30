import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/index.css";
import { OverlayApp } from "./overlay/OverlayApp";
import { AdminApp } from "./admin/AdminApp";

function Root() {
  const path = window.location.pathname;
  if (path.startsWith("/admin")) return <AdminApp />;
  return <OverlayApp />; // varsayılan: /overlay ve kök dizin
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);

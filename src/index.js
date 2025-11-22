
import React from "react";
import { crearRoot } from "react-dom/client";
import App from " ./App";

const contenedor = document.getElementById("root");
if (!contenedor) {
  throw new Error('No se encontró el elemento #root en public/index.html');
}

const root = crearRoot(contenedor);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

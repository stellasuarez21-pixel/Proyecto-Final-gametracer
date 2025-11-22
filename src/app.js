
import React, { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  Link,
} from "react-router-dom";

import "./styles/app.css";
import "./styles/DarkMode.css";

import Header from "./components/header";
import { DarkModeProvider } from "./context/DarkModeContext";


import HomePage from "./pages/HomePage";
import Biblioteca from "./pages/Biblioteca";
import Resenas from "./pages/Resenas";
import Estadisticas from "./pages/Estadisticas";


function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    // 
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, search]);
  return null;
}


function NoEncontrado() {
  return (
    <div className="container not-found">
      <h1>404</h1>
      <p>La página que buscas no existe.</p>
      <p>
        <Link to="/biblioteca" className="link">
          Ir a la biblioteca
        </Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <DarkModeProvider>
      <BrowserRouter>
       
        <a className="skip-link" href="#main-content">
          Saltar al contenido
        </a>

        <Header />

        <ScrollToTop />

        <main id="main-content" className="app-main container">
          <Routes>
            
            <Route path="/" element={<HomePage />} />

            
            <Route path="/biblioteca" element={<Biblioteca />} />

            
            <Route path="/reseñas" element={<Resenas/>} />
            <Route path="/resenas" element={<Navigate to="/reseñas" replace />} />

            
            <Route path="/estadisticas" element={<Estadisticas />} />
            <Route path="/stats" element={<Navigate to="/estadisticas" replace />} />

            
            <Route path="/juegos" element={<Navigate to="/biblioteca" replace />} />

            
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </main>
      </BrowserRouter>
    </DarkModeProvider>
  );
}
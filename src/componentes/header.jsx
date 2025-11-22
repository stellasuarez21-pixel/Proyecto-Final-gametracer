
import React, { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import ToggleModoOscuro from "./ModoOscuro.jsx";
import "../estilos/header.css";

const NAV_LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/biblioteca", label: "Biblioteca" },
  { to: "/reseñas", label: "Reseñas" },
  { to: "/estadisticas", label: "Estadísticas" },
];

export default function Encabezado() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);


  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.search]);

  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`header ${scrolled ? "header--scrolled" : ""}`}>
      <div className="container header__inner">
      
        <div className="header__brand">
          <Link to="/" className="brand">
          
            <span className="brand__text">GAMETRACER</span>
          </Link>
        </div>

    
        <div className="header__controls">
       
          <ToggleModoOscuro />

     
          <button
            type="button"
            className={`menu-toggle ${isMenuOpen ? "is-open" : ""}`}
            aria-label="Abrir menú de navegación"
            aria-controls="primary-navigation"
            aria-expanded={isMenuOpen ? "true" : "false"}
            onClick={() => setIsMenuOpen((v) => !v)}
          >
            <span className="menu-toggle__bar" aria-hidden="true" />
            <span className="menu-toggle__bar" aria-hidden="true" />
            <span className="menu-toggle__bar" aria-hidden="true" />
          </button>
        </div>

        <nav
          id="primary-navigation"
          className={`nav ${isMenuOpen ? "is-open" : ""}`}
          aria-label="Navegación principal"
        >
          <ul className="nav__list">
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to} className="nav__item">
                <NavLink
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    `nav__link ${isActive ? "nav__link--active" : ""}`
                  }
                >
                  <span className="nav__label">{label}</span>
               
                  <span className="nav__underline" aria-hidden="true" />
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

   
      <div className="header__accent" aria-hidden="true" />
    </header>
  );
}


import React, { useCallback, useEffect, useMemo, useState } from "react";
import { listJuegos, listResenas } from "../api";
import Estadisticas from "../componentes/Estadisticas";
import "../estilos/PaginaEstadisticas.css";

export default function PaginaEstadisticas() {
  const [juegos, setJuegos] = useState([]);
  const [resenas, setResenas] = useState([]);

  const [cargandoJuegos, setCargandoJuegos] = useState(true);
  const [cargandoResenas, setCargandoResenas] = useState(true);

  const [errorJuegos, setErrorJuegos] = useState(null);
  const [errorResenas, setErrorResenas] = useState(null);

  const cargarJuegos = useCallback(async () => {
    setCargandoJuegos(true);
    setErrorJuegos(null);
    try {
      const data = await listJuegos();
      setJuegos(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorJuegos(err?.message || "Error al cargar juegos.");
    } finally {
      setCargandoJuegos(false);
    }
  }, []);

  const cargarResenas = useCallback(async () => {
    setCargandoResenas(true);
    setErrorResenas(null);
    try {
      const data = await listResenas();
      setResenas(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorResenas(err?.message || "Error al cargar reseñas.");
    } finally {
      setCargandoResenas(false);
    }
  }, []);

  useEffect(() => {
    cargarJuegos();
    cargarResenas();
  }, [cargarJuegos, cargarResenas]);

  const loading = cargandoJuegos || cargandoResenas;

  const errorMsg = useMemo(() => {
    if (errorJuegos && errorResenas) return `${errorJuegos} · ${errorResenas}`;
    return errorJuegos || errorResenas || null;
  }, [errorJuegos, errorResenas]);

  const totalJuegos = juegos.length;
  const totalResenas = resenas.length;

  return (
    <div className="container stats-page">
    
      <header className="stats-page__header">
        <div className="stats-page__titles">
          <h1 className="stats-page__title">Estadísticas</h1>
          <p className="stats-page__subtitle">
            {totalJuegos} {totalJuegos === 1 ? "juego" : "juegos"} · {totalResenas}{" "}
            {totalResenas === 1 ? "reseña" : "reseñas"}
          </p>
        </div>
        <div className="stats-page__actions">
          <button
            type="button"
            className="sp-btn sp-btn--ghost"
            onClick={() => {
              cargarJuegos();
              cargarResenas();
            }}
            disabled={loading}
          >
            Recargar
          </button>
        </div>
      </header>

    
      {errorMsg && <div className="state-error">{errorMsg}</div>}

    
      <section className="stats-page__panel" aria-busy={loading ? "true" : "false"}>
        {loading ? (
          <div className="state-loading">Cargando estadísticas…</div>
        ) : (
          <Estadisticas juegos={juegos} resenas={resenas} />
        )}
      </section>
    </div>
  );
}

import "../estilos/Paginalibreria.css";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { listaJuegos, crearJuego, actualizarJuego, eliminarJuego as apiEliminarJuego } from "../api";
import FiltrodeBusqueda from "../componentes/FiltrodeBusqueda.jsx";
import ListaJuegos from "../componentes/ListaJuegos.jsx";
import FormularioJuego from "../componentes/juegodofr.jsx";

const DEFAULT_FILTERS = {
  q: "",
  genero: "",
  plataforma: "",
  estado: "todos", 
  ordenarPor: "fecha", 
  orden: "desc", 
};

export default function Paginalibreria() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState(null);

  
  const cargarJuegos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listaJuegos();
      setGames(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Error al cargar los juegos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarJuegos();
  }, [cargarJuegos]);   

  
  const opcionesgenero = useMemo(() => {
    const set = new Set();
    for (const g of games) {
      if (g?.genero) set.add(g.genero);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [games]);

  const opcionesplataforma = useMemo(() => {
    const set = new Set();
    for (const g of games) {
      if (g?.plataforma) set.add(g.plataforma);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [games]);


  const filtro = useMemo(() => {
    const q = (filters.q || "").toLowerCase().trim();

    let list = games.filter((g) => {
      if (!g) return false;

     
      if (q) {
        const t = (g.titulo || "").toLowerCase();
        const d = (g.desarrollador || "").toLowerCase();
        if (!t.includes(q) && !d.includes(q)) return false;
      }

     
      if (filters.genero && g.genero !== filters.genero) return false;


      if (filters.plataforma && g.plataforma !== filters.plataforma) return false;

     
      if (filters.estado === "completados" && !g.completado) return false;
      if (filters.estado === "pendientes" && g.completado) return false;

      return true;
    });

  
    const dir = filters.orden === "asc" ? 1 : -1;
    const anolanzamiento = (g) =>
      g?.["añoLanzamiento"] ?? g?.anioLanzamiento ?? null;
    const getDate = (g) => (g?.fechaCreacion ? new Date(g.fechaCreacion).getTime() : 0);

    if (filters.ordenarPor === "titulo") {
      list.sort((a, b) => a.titulo.localeCompare(b.titulo) * dir);
    } else if (filters.ordenarPor === "anio") {
      list.sort((a, b) => {
        const av = Number(anolanzamiento(a)) || 0;
        const bv = Number(anolanzamiento(b)) || 0;
        return (av - bv) * dir;
      });
    } else if (filters.ordenarPor === "puntuacion") {
    } else {
    
      list.sort((a, b) => (getDate(a) - getDate(b)) * dir);
    }

    return list;
  }, [games, filters]);

  const cuentatotal = filtro.length;
  const cuentacompleta = filtro.filter((g) => g?.completado).length;

  
  const abrirform = () => {
    setEditing(null);
    setServerError(null);
    setFormOpen(true);
  };

  const oeditarabrir = (game) => {
    setEditing(game || null);
    setServerError(null);
    setFormOpen(true);
  };

  const cerrarformu = () => {
    setEditing(null);
    setFormOpen(false);
    setServerError(null);
  };

  const handleSubmitGame  = async (payload) => {
    try {
      setSaving(true);
      setServerError(null);
      if (editing && (editing._id || editing.id)) {
        const id = editing._id || editing.id;
        const actualizado = await actualizarJuego(id, payload);
        
        setGames((prev) =>
          prev.map((g) => (String(g._id || g.id) === String(id) ? { ...g, ...actualizado } : g))
        );
      } else {
        const created = await crearJuego(payload);
        setGames((prev) => [created, ...prev]);
      }
      cerrarformu();
    } catch (err) {
      setServerError(err?.message || "No se pudo guardar el juego.");
    } finally {
      setSaving(false);
    }
  };

  const eliminarJuego = async (id) => {
    const ok = window.confirm("¿Seguro que quieres eliminar este juego?");
    if (!ok) return;
    try {
      await apiEliminarJuego(id);
      setGames((prev) => prev.filter((g) => String(g._id || g.id) !== String(id)));
    } catch (err) {
      alert(err?.message || "No se pudo eliminar el juego.");
    }
  };

  const actualizarEstado = async (game, next) => {
    try {
      const id = game._id || game.id;
      
      setGames((prev) =>
        prev.map((g) => (String(g._id || g.id) === String(id) ? { ...g, completado: next } : g))
      );
      await actualizarJuego(id, { completado: next });
    } catch (err) {
     
      setGames((prev) =>
        prev.map((g) =>
          String(g._id || g.id) === String(game._id || game.id) ? { ...g, completado: game.completado } : g
        )
      );
      alert(err?.message || "No se pudo actualizar el estado.");
    }
  };

  return (
    <div className="container biblioteca">
     
      <header className="biblioteca__encabezado">
        <div className="library__titles">
          <h1 className="library__title">Tu biblioteca</h1>
          <p className="library__subtitle">
            {cuentatotal} {cuentatotal === 1 ? "juego" : "juegos"} · {cuentacompleta} completados
          </p>
        </div>
        <div className="library__actions">
          <button type="button" className="lib-btn lib-btn--primary" onClick={abrirform}>
            + Agregar juego
          </button>
          <button
            type="button"
            className="lib-btn lib-btn--ghost"
            onClick={cargarJuegos}
            title="Recargar"
          >
            Recargar
          </button>
        </div>
      </header>

     
      <section className="library__filters">
        <FiltrodeBusqueda
          value={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          genres={opcionesgenero}
          platforms={opcionesplataforma}
        />
      </section>

     
      {formOpen && (
        <section className="library__panel" aria-label={editing ? "Editar juego" : "Agregar juego"}>
          <FormularioJuego
            initialGame={editing}
            onSubmit={handleSubmitGame}
            onCancel={cerrarformu}
            saving={saving}
            serverError={serverError}
          />
        </section>
      )}

      
      <section className="library__list">
        <ListaJuegos
          juegos={filtro}
          loading={loading}
          error={error}
          onToggleComplete={actualizarEstado}
          onEdit={oeditarabrir}
          onDelete={eliminarJuego}
          emptyMessage={
            filtro.length === 0
              ? "Todavía no hay juegos. Agrega tu primer juego."
              : "No hay resultados para el filtro."
          }
        />
      </section>
    </div>
  );
}


import React, { useEffect, useMemo, useState } from "react";
import "../estilos/FiltrodeBusqueda.css";

const DEFAULT_VALUE = {
  q: "",
  genero: "",
  plataforma: "",
  estado: "todos",
  ordenarPor: "fecha", 
  orden: "desc",
};

const SORT_OPTIONS = [
  { value: "fecha", label: "Fecha" },
  { value: "titulo", label: "Título" },
  { value: "anio", label: "Año" },
  { value: "puntuacion", label: "Puntuación" },
];

export default function FiltrodeBusqueda  ({
  value,
  onChange,
  onReset,
  genres = [],
  platforms = [],
  disabled = false,
  showSort = true,
}) {
 
  const initial = useMemo(() => ({ ...DEFAULT_VALUE, ...(value || {}) }), [value]);
  const [form, setForm] = useState(initial);
  const [search, setSearch] = useState(initial.q || "");

  
  useEffect(() => {
    const next = { ...DEFAULT_VALUE, ...(value || {}) };
    setForm(next);
    setSearch(next.q || "");
  }, [value?.q, value?.genero, value?.plataforma, value?.estado, value?.ordenarPor, value?.orden]);

 
  const emit = (patch, { immediate = true } = {}) => {
    const next = { ...form, ...patch };
    setForm(next);
    if (immediate && typeof onChange === "function") {
      onChange(next);
    }
  };

  
  useEffect(() => {
    const next = { ...form, q: search };
    const t = setTimeout(() => {
      if (typeof onChange === "function") onChange(next);
    }, 250);
    return () => clearTimeout(t);

  }, [search]); 

  const reseteo = () => {
    setForm(DEFAULT_VALUE);
    setSearch(DEFAULT_VALUE.q);
    if (typeof onChange === "function") onChange({ ...DEFAULT_VALUE });
    if (typeof onReset === "function") onReset();
  };

  return (
    <form
      className={`filtro-de-busqueda ${disabled ? "is-disabled" : ""}`}
      onSubmit={(e) => e.preventDefault()}
      aria-label="Filtros de búsqueda"
    >
      
      <div className="sf-row">
        <div className="sf-field sf-field--search">
          <label htmlFor="sf-q" className="sf-label">
            Buscar
          </label>
          <div className="sf-input-wrap">
            <input
              id="sf-q"
              type="text"
              className="sf-input"
              placeholder="Buscar por título o desarrollador…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={disabled}
              autoComplete="off"
              inputMode="search"
            />
            {search ? (
              <button
                type="button"
                className="sf-clear"
                aria-label="Borrar búsqueda"
                onClick={() => setSearch("")}
                disabled={disabled}
              >
                ×
              </button>
            ) : null}
          </div>
        </div>

        {showSort && (
          <>
            <div className="sf-field sf-field--sort">
              <label htmlFor="sf-ordenarPor" className="sf-label">
                Ordenar por
              </label>
              <select
                id="sf-ordenarPor"
                className="sf-select"
                value={form.ordenarPor}
                onChange={(e) => emit({ ordenarPor: e.target.value })}
                disabled={disabled}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sf-field sf-field--order">
              <label htmlFor="sf-orden" className="sf-label">
                Orden
              </label>
              <select
                id="sf-orden"
                className="sf-select"
                value={form.orden}
                onChange={(e) => emit({ orden: e.target.value })}
                disabled={disabled}
              >
                <option value="asc">Asc</option>
                <option value="desc">Desc</option>
              </select>
            </div>
          </>
        )}
      </div>

    
      <div className="sf-row">
        <div className="sf-field">
          <label htmlFor="sf-genero" className="sf-label">
            Género
          </label>
          <select
            id="sf-genero"
            className="sf-select"
            value={form.genero}
            onChange={(e) => emit({ genero: e.target.value })}
            disabled={disabled}
          >
            <option value="">Todos</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="sf-field">
          <label htmlFor="sf-plataforma" className="sf-label">
            Plataforma
          </label>
          <select
            id="sf-plataforma"
            className="sf-select"
            value={form.plataforma}
            onChange={(e) => emit({ plataforma: e.target.value })}
            disabled={disabled}
          >
            <option value="">Todas</option>
            {platforms.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

      
        <div className="sf-field sf-field--status">
          <span className="sf-label">Estado</span>
          <div className="sf-chips" role="group" aria-label="Estado de juegos">
            <button
              type="button"
              className={`sf-chip ${form.estado === "todos" ? "is-active" : ""}`}
              onClick={() => emit({ estado: "todos" })}
              aria-pressed={form.estado === "todos" ? "true" : "false"}
              disabled={disabled}
            >
              Todos
            </button>
            <button
              type="button"
              className={`sf-chip ${form.estado === "completados" ? "is-active" : ""}`}
              onClick={() => emit({ estado: "completados" })}
              aria-pressed={form.estado === "completados" ? "true" : "false"}
              disabled={disabled}
            >
              Completados
            </button>
            <button
              type="button"
              className={`sf-chip ${form.estado === "pendientes" ? "is-active" : ""}`}
              onClick={() => emit({ estado: "pendientes" })}
              aria-pressed={form.estado === "pendientes" ? "true" : "false"}
              disabled={disabled}
            >
              Pendientes
            </button>
          </div>
        </div>
      </div>

      
      <div className="sf-actions">
        <button
          type="button"
          className="sf-btn sf-btn--ghost"
          onClick={reseteo}
          disabled={disabled}
          aria-label="Reiniciar filtros"
        >
          Reiniciar
        </button>
      </div>
    </form>
  );
}

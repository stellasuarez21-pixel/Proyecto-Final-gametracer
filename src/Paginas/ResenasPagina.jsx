
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { listaJuegos, listaResenas, crearResena, actualizarResena, eliminarResena as apiEliminarResena } from "../api";
import ListadeResenas from "../componentes/ListadeResenas.jsx";
import FormularioResena from "../componentes/FormularioResena";
import "../estilos/ResenasPagina.css";

const DEFAULT_FILTERS = { juegoId: "" };

export default function ResenasPagina() {
  const [resenas, setResenas] = useState([]);
  const [juegos, setJuegos] = useState([]);

  const [cargandoResenas, setCargandoResenas] = useState(true);
  const [cargandoJuegos, setCargandoJuegos] = useState(true);
  const [error, setError] = useState(null);

  const [filtros, setFiltros] = useState(DEFAULT_FILTERS);

  const [formAbierto, setFormAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState(null);

  const cargarJuegos = useCallback(async () => {
    setCargandoJuegos(true);
    try {
      const data = await listaJuegos();
      setJuegos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Error al cargar juegos.");
    } finally {
      setCargandoJuegos(false);
    }
  }, []);

  const cargarResenas = useCallback(async () => {
    setCargandoResenas(true);
    setError(null);
    try {
      const data = await listaResenas();
      const ordenadas = Array.isArray(data)
        ? [...data].sort((a, b) => {
            const aT = new Date(a?.fechaActualizacion || a?.fechaCreacion || 0).getTime();
            const bT = new Date(b?.fechaActualizacion || b?.fechaCreacion || 0).getTime();
            return bT - aT;
          })
        : [];
      setResenas(ordenadas);
    } catch (err) {
      setError(err?.message || "Error al cargar reseñas.");
    } finally {
      setCargandoResenas(false);
    }
  }, []);

  useEffect(() => {
    cargarJuegos();
    cargarResenas();
  }, [cargarJuegos, cargarResenas]);

  const juegosPorId = useMemo(() => {
    const m = {};
    for (const g of juegos) {
      const id = g?._id || g?.id;
      if (id != null) m[id] = g;
    }
    return m;
  }, [juegos]);

  const resenasFiltradas = useMemo(() => {
    const list = Array.isArray(resenas) ? resenas : [];
    if (!filtros.juegoId) return list;
    return list.filter((r) => String(r?.juegoId) === String(filtros.juegoId));
  }, [resenas, filtros.juegoId]);

  const totalResenas = resenasFiltradas.length;
  const promedioPuntuacion =
    totalResenas > 0
      ? (
          resenasFiltradas.reduce((acc, r) => acc + (Number(r?.puntuacion) || 0), 0) / totalResenas
        ).toFixed(2)
      : "0.00";

  const abrirCrear = () => {
    setEditando(null);
    setErrorServidor(null);
    setFormAbierto(true);
  };

  const abrirEditar = (resena) => {
    setEditando(resena || null);
    setErrorServidor(null);
    setFormAbierto(true);
  };

  const cerrarForm = () => {
    setFormAbierto(false);
    setEditando(null);
    setErrorServidor(null);
  };

  const manejarSubmitResena = async (payload) => {
    try {
      setGuardando(true);
      setErrorServidor(null);
      if (editando && (editando._id || editando.id)) {
        const id = editando._id || editando.id;
        const actualizado = await actualizarResena(id, payload);
        setResenas((prev) => prev.map((r) => (String(r._id || r.id) === String(id) ? { ...r, ...actualizado } : r)));
      } else {
        const creado = await crearResena(payload);
        setResenas((prev) => [creado, ...prev]);
      }
      cerrarForm();
    } catch (err) {
      setErrorServidor(err?.message || "No se pudo guardar la reseña.");
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (id) => {
    const ok = window.confirm("¿Eliminar esta reseña?");
    if (!ok) return;
    try {
      await apiEliminarResena(id);
      setResenas((prev) => prev.filter((r) => String(r._id || r.id) !== String(id)));
    } catch (err) {
      alert(err?.message || "No se pudo eliminar la reseña.");
    }
  };

  const manejarFiltroJuego = (e) => {
    setFiltros((f) => ({ ...f, juegoId: e.target.value }));
  };
  const limpiarFiltro = () => setFiltros(DEFAULT_FILTERS);

  const cargando = cargandoResenas || cargandoJuegos;

  return (
    <div className="container resenas">
      <header className="resenas__encabezado">
        <div className="resenas__titulos">
          <h1 className="resenas__titulo">Reseñas</h1>
          <p className="resenas__subtitulo">
            {totalResenas} {totalResenas === 1 ? "reseña" : "reseñas"} · promedio {promedioPuntuacion}/5
          </p>
        </div>
        <div className="resenas__acciones">
          <button type="button" className="rvw-btn rvw-btn--primary" onClick={abrirCrear} disabled={cargando}>
            + Nueva reseña
          </button>
          <button type="button" className="rvw-btn rvw-btn--ghost" onClick={cargarResenas} disabled={cargando}>
            Recargar
          </button>
        </div>
      </header>

      <section className="resenas__filtros">
        <div className="rvw-filter">
          <label htmlFor="rvw-juego" className="rvw-filter__label">Juego</label>
          <select
            id="rvw-juego"
            className="rvw-filter__select"
            value={filtros.juegoId}
            onChange={manejarFiltroJuego}
            disabled={cargando}
          >
            <option value="">Todos</option>
            {juegos.map((g) => {
              const id = g._id || g.id;
              return (
                <option key={id} value={id}>
                  {g.titulo}
                </option>
              );
            })}
          </select>

          {filtros.juegoId && (
            <button type="button" className="rvw-btn rvw-btn--ghost" onClick={limpiarFiltro} disabled={cargando}>
              Limpiar
            </button>
          )}
        </div>

        {error && <div className="state-error">{error}</div>}
      </section>

      {formAbierto && (
        <section className="resenas__panel" aria-label={editando ? "Editar reseña" : "Nueva reseña"}>
          <FormularioResena
            initialResena={editando}
            juegos={juegos}
            onSubmit={manejarSubmitResena}
            onCancel={cerrarForm}
            saving={guardando}
            serverError={errorServidor}
            allowJuegoChange={true}
          />
        </section>
      )}

      <section className="resenas__lista">
        <ListadeResenas
          resenas={resenasFiltradas}
          loading={cargandoResenas}
          error={error}
          juegosPorId={juegosPorId}
          showJuegoColumn={true}
          onEdit={abrirEditar}
          onDelete={manejarEliminar}
          emptyMessage={
            resenas.length === 0
              ? "Aún no hay reseñas. Crea la primera."
              : "No hay reseñas para el juego seleccionado."
          }
        />
      </section>
    </div>
  );
}
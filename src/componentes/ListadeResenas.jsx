
import React from "react";
import "../estilos/ListaResenas.css";

function datos(value) {
  if (!value) return "";
  try {
    const d = typeof value === "string" || typeof value === "number" ? new Date(value) : value;
    return new Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(d);
  } catch {
    return String(value);
  }
}

// Faltaba esta función: usamos el mismo formato que datos
function formatDate(value) {
  return datos(value);
}

function horas(horas) {
  const n = Number(horas) || 0;
  return `${n} h`;
}

function Estrellas({ value = 0 }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  const full = "★".repeat(v);
  const empty = "☆".repeat(5 - v);
  return (
    <span className="rv-stars" aria-label={`${v} de 5`}>
      <span className="rv-stars__full" aria-hidden="true">{full}</span>
      <span className="rv-stars__empty" aria-hidden="true">{empty}</span>
      <span className="rv-stars__num" aria-hidden="true">{v}/5</span>
    </span>
  );
}

function Dificultad({ value }) {
  if (!value) return null;
  const v = String(value).toLowerCase();
  const level =
    v.includes("fácil") || v.includes("facil") ? "easy" :
    v.includes("normal") ? "normal" :
    v.includes("difícil") || v.includes("dificil") ? "hard" :
    "unknown";
  return <span className={`rv-badge rv-badge--${level}`}>{value}</span>;
}

function Recomenda({ value }) {
  if (value === undefined || value === null) return null;
  return (
    <span className={`rv-badge rv-badge--${value ? "yes" : "no"}`}>
      {value ? "Recomendado" : "No recomendado"}
    </span>
  );
}

export default function ListadeResenas({
  resenas = [],
  loading = false,
  error = null,
  juegosPorId = null,
  showJuegoColumn = false,
  onEdit,
  onDelete,
  onSelect,
  emptyMessage = "Aún no hay reseñas.",
}) {
  const count = Array.isArray(resenas) ? resenas.length : 0;

  // Error
  if (error && !loading) {
    const msg = typeof error === "string" ? error : error?.message || "Ocurrió un error al cargar las reseñas.";
    return (
      <div className="resena-list">
        <div className="state-error">{msg}</div>
      </div>
    );
  }


  if (loading && count === 0) {
    return (
      <div className="resena-list">
        <div className="state-loading">Cargando reseñas…</div>
      </div>
    );
  }


  if (!loading && count === 0) {
    return (
      <div className="resena-list">
        <div className="state-empty">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <section className="resena-list" aria-label="Listado de reseñas">
      <div className="resena-list__meta" aria-live="polite">
        {loading ? "Actualizando…" : `${count} ${count === 1 ? "reseña" : "reseñas"}`}
      </div>

      <ul className="resena-list__items">
        {resenas.map((rv, idx) => {
          const key = rv?._id || rv?.id || String(idx);
          const texto =
            rv?.["textoReseña"] ??
            rv?.["textoResena"] ??
            ""; // soporta ambas claves
          const tituloJuego =
            showJuegoColumn && juegosPorId && rv?.juegoId && juegosPorId[rv.juegoId]
              ? juegosPorId[rv.juegoId].titulo
              : null;

          const handleEdit = () => {
            if (typeof onEdit === "function") onEdit(rv);
          };
          const handleDelete = () => {
            if (typeof onDelete === "function") onDelete(rv?._id || rv?.id);
          };
          const handleSelect = () => {
            if (typeof onSelect === "function") onSelect(rv);
          };

          return (
            <li key={key} className="resena-item">
              <article className="resena-card" onClick={handleSelect} role="group" aria-label="Reseña">
                {/* Cabecera: rating + juego + horas */}
                <header className="resena-item__header">
                  <Estrellas value={rv?.puntuacion} />
                  {tituloJuego && (
                    <span className="resena-item__juego" title={tituloJuego}>
                      {tituloJuego}
                    </span>
                  )}
                  <span className="resena-item__hours" title="Horas jugadas">
                    {horas(rv?.horasJugadas)}
                  </span>
                </header>

                {/* Badges: dificultad + recomendado */}
                <div className="resena-item__badges">
                  <Dificultad value={rv?.dificultad} />
                  <Recomenda value={rv?.recomendaria} />
                </div>

                {/* Texto de reseña */}
                {texto ? (
                  <p className="resena-item__text">{texto}</p>
                ) : (
                  <p className="resena-item__text resena-item__text--muted">Sin texto de reseña.</p>
                )}

                {/* Fechas */}
                <footer className="resena-item__footer">
                  <span className="resena-item__date" title="Fecha de creación">
                    {datos(rv?.fechaCreacion)}  
                  </span>
                  {rv?.fechaActualizacion && (
                    <span className="resena-item__date resena-item__date--muted" title="Última actualización">
                          · {formatDate(rv?.fechaActualizacion)}
                    </span>
                  )}

                  {/* Acciones */}
                  <span className="resena-item__actions" onClick={(e) => e.stopPropagation()}>
                    {typeof onEdit === "function" && (
                      <button
                        type="button"
                        className="rv-btn rv-btn--ghost"
                        onClick={handleEdit}
                        aria-label="Editar reseña"
                        title="Editar"
                      >
                        Editar
                      </button>
                    )}
                    {typeof onDelete === "function" && (
                      <button
                        type="button"
                        className="rv-btn rv-btn--danger"
                        onClick={handleDelete}
                        aria-label="Eliminar reseña"
                        title="Eliminar"
                      >
                        Eliminar
                      </button>
                    )}
                  </span>
                </footer>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

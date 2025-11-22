
import React from "react";
import "../estilos/ListadeJuegos.css";
import TarjetadeJuego from "./TarjetadeJuego.jsx";

function ListaJuegos({
  juegos = [],
  loading = false,
  error = null,
  onToggleComplete,
  onEdit,
  onDelete,
  onSelect,
  emptyMessage = "No hay juegos que coincidan con el filtro.",
}) {
  const count = Array.isArray(juegos) ? juegos.length : 0;

 
  if (error && !loading) {
    const msg = typeof error === "string" ? error : error?.message || "Ocurrió un error inesperado.";
    return (
      <div className="juego-list">
        <div className="state-error">{msg}</div>
      </div>
    );
  }

  if (loading && count === 0) {
    return (
      <div className="juego-list">
        <div className="state-loading">Cargando juegos...</div>
        
      </div>
    );
  }

 
  if (!loading && count === 0) {
    return (
      <div className="juego-list">
        <div className="state-empty">{emptyMessage}</div>
      </div>
    );
  }

 
  return (
    <section className="juego-list" aria-label="Listado de juegos">
      <div className="juego-list__meta" aria-live="polite">
        {loading ? "Actualizando..." : `${count} ${count === 1 ? "juego" : "juegos"}`}
      </div>

      <ul className="juego-list__grid">
        {juegos.map((juego, idx) => {
          const key = juego?._id || juego?.id || String(idx);
          const handleToggle = () => {
            if (typeof onToggleComplete === "function") {
              const next = !Boolean(juego?.completado);
              onToggleComplete(juego, next);
            }
          };
          const handleEdit = () => {
            if (typeof onEdit === "function") onEdit(juego);
          };
          const handleDelete = () => {
            if (typeof onDelete === "function") onDelete(juego?._id || juego?.id);
          };
          const handleSelect = () => {
            if (typeof onSelect === "function") onSelect(juego);
          };

          return (
            <li key={key} className="juego-list__item">
              <TarjetadeJuego
                juego={juego}
                onToggleComplete={handleToggle}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onClick={handleSelect}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default React.memo(ListaJuegos);
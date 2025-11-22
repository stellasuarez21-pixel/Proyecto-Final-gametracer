// src/components/CartaJuego.jsx
// Tarjeta de juego (“GameCard”):
// - Presenta portada, título, plataforma, género, año y estado (completado).
// - Botones de acción: completar/pendiente, editar, eliminar.
// - Soporta click de selección de la tarjeta (onClick) y accesible por teclado.
// - No realiza llamadas a la API; delega al padre mediante callbacks.
// - Nota: GameList.js usa un componente llamado GameCard. Si quieres usar esta tarjeta allí,
//   cambia el import a: import GameCard from "./CartaJuego";
//
// Props:
// - game: {
//     _id, titulo, genero, plataforma, añoLanzamiento|anioLanzamiento,
//     desarrollador, imagenPortada, descripcion, completado
//   }
// - onToggleComplete?: (game, nextValue) => void
// - onEdit?: (game) => void
// - onDelete?: (gameId) => void
// - onClick?: (game) => void
// - showDescription?: boolean (muestra descripción corta debajo del encabezado)

import React, { useState, useMemo } from "react";
import "../estilos/TarjetadeJuego.css";

export default function TarjetadeJuego({
  juego,
  onToggleComplete,
  onEdit,
  onDelete,
  onClick,
  showDescription = false,
}) {
  const [coverOk, setCoverOk] = useState(true);

  const {
    _id,
    id,
    titulo = "Título desconocido",
    genero,
    plataforma,
    desarrollador,
    imagenPortada,
    descripcion,
    completado = false,
  } = juego || {};

  const year = useMemo(() => {
    return juego?.["añoLanzamiento"] ?? juego?.anioLanzamiento ?? null;
  }, [juego]);

  const juegoId = _id || id;

  // Handlers de acciones (previenen click “de tarjeta”)
  const handleToggle = (e) => {
    e.stopPropagation();
    if (typeof onToggleComplete === "function") {
      onToggleComplete(juego, !Boolean(completado));
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    if (typeof onEdit === "function") onEdit(juego);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (typeof onDelete === "function") onDelete(juegoId);
  };

  const handleSelect = () => {
    if (typeof onClick === "function") onClick(juego);
  };

  const onKeyPressCard = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelect();
    }
  };

  return (
    <article
      className={`juego-card ${completado ? "is-completed" : ""}`}
      role={typeof onClick === "function" ? "button" : undefined}
      tabIndex={typeof onClick === "function" ? 0 : -1}
      onClick={handleSelect}
      onKeyDown={onKeyPressCard}
      aria-pressed={typeof onClick === "function" ? (completado ? "true" : "false") : undefined}
    >
      {/* Portada */}
      <div className="juego-card__cover">
        {imagenPortada && coverOk ? (
          <img
            src={imagenPortada}
            alt={titulo ? `Portada de ${titulo}` : "Portada del juego"}
            onError={() => setCoverOk(false)}
            loading="lazy"
          />
        ) : (
          <div className="juego-card__placeholder" aria-label="Sin portada">
            <span className="juego-card__placeholder-icon" aria-hidden="true">
              🎮
            </span>
          </div>
        )}

        {/* Badge de completado */}
        <div
          className={`juego-card__status ${completado ? "is-on" : "is-off"}`}
          title={completado ? "Completado" : "Pendiente"}
        >
          {completado ? "Completado" : "Pendiente"}
        </div>
      </div>

      {/* Contenido */}
      <div className="juego-card__body">
        <header className="juego-card__header">
          <h3 className="juego-card__title" title={titulo}>
            {titulo}
          </h3>
          {(plataforma || year) && (
            <div className="juego-card__meta">
              {plataforma && <span className="meta-chip">{plataforma}</span>}
              {year ? <span className="meta-chip">{year}</span> : null}
            </div>
          )}
        </header>

        <div className="juego-card__tags">
          {genero && <span className="tag">{genero}</span>}
          {desarrollador && <span className="tag tag--dim">{desarrollador}</span>}
        </div>

        {showDescription && descripcion ? (
          <p className="juego-card__desc" title={descripcion}>
            {descripcion}
          </p>
        ) : null}
      </div>

      {/* Acciones */}
      <footer className="juego-card__actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`gc-btn gc-btn--toggle ${completado ? "is-on" : ""}`}
          onClick={handleToggle}
          aria-pressed={completado ? "true" : "false"}
          aria-label={completado ? "Marcar como pendiente" : "Marcar como completado"}
          title={completado ? "Marcar como pendiente" : "Marcar como completado"}
        >
          {completado ? "✓ Completado" : "Marcar completado"}
        </button>

        {typeof onEdit === "function" && (
          <button
            type="button"
            className="gc-btn gc-btn--ghost"
            onClick={handleEdit}
            aria-label="Editar juego"
            title="Editar"
          >
            Editar
          </button>
        )}
        {typeof onDelete === "function" && (
          <button
            type="button"
            className="gc-btn gc-btn--danger"
            onClick={handleDelete}
            aria-label="Eliminar juego"
            title="Eliminar"
          >
            Eliminar
          </button>
        )}
      </footer>
    </article>
  );
}
